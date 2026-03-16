import { createServiceClient } from "@/lib/supabase";
import { redis } from "@/lib/redis";
import { embedTexts } from "./embeddings";
import { kMeansCosine } from "./kmeans";
import { mergeSimilarClusters } from "./merge";
import { labelClusters } from "./labeler";
import type { ClusterResult, SampleResponse } from "@/types/database";

export type PipelineResult = {
  surveyId: string;
  totalResponses: number;
  clusterCount: number;
  consensus: boolean;
  timingMs: number;
};

export async function runClusteringPipeline(
  surveyId: string,
): Promise<PipelineResult> {
  const start = Date.now();
  const supabase = createServiceClient();

  // 1. Set survey status to "clustering"
  await supabase
    .from("surveys")
    .update({ status: "clustering" })
    .eq("id", surveyId);

  // 2. Fetch all responses for the survey
  const { data: responses, error: fetchError } = await supabase
    .from("responses")
    .select("id, answer_text, model, reasoning_text, embedding")
    .eq("survey_id", surveyId);

  if (fetchError) throw new Error(`Failed to fetch responses: ${fetchError.message}`);
  if (!responses || responses.length === 0) {
    throw new Error("No responses found for this survey");
  }

  const totalResponses = responses.length;

  // 3. Embed answer_text for responses without embeddings
  const needsEmbedding = responses.filter((r) => !r.embedding);
  let embeddingMap = new Map<string, number[]>();

  if (needsEmbedding.length > 0) {
    const texts = needsEmbedding.map((r) => r.answer_text);
    const embeddings = await embedTexts(texts);

    for (let i = 0; i < needsEmbedding.length; i++) {
      embeddingMap.set(needsEmbedding[i].id, embeddings[i]);
    }

    // 4. Store embeddings back to responses table via RPC
    for (const [id, embedding] of embeddingMap) {
      const { error: rpcError } = await supabase.rpc("update_response_embedding", {
        p_id: id,
        p_embedding: `[${embedding.join(",")}]`,
      });
      if (rpcError) {
        console.error(`Failed to store embedding for ${id}:`, rpcError.message);
      }
    }
  }

  // Build full vector array (from new embeddings + already stored ones)
  const vectors: number[][] = responses.map((r) => {
    if (embeddingMap.has(r.id)) return embeddingMap.get(r.id)!;
    // Parse stored embedding string "[0.1,0.2,...]"
    return JSON.parse(r.embedding!) as number[];
  });

  // 5. Run k-means (seeded by surveyId for deterministic results)
  const k = Math.min(8, Math.ceil(totalResponses / 20));
  const kmeansResult = kMeansCosine(vectors, Math.max(k, 2), 50, surveyId);

  // 6. Merge similar clusters (0.93 threshold — only merge near-duplicates,
  // preserving distinct-but-related clusters for a richer board)
  const merged = mergeSimilarClusters(
    kmeansResult.centroids,
    kmeansResult.assignments,
    0.93,
  );

  // 7. Filter: clusters with ≥3% kept; rest → "Other"
  const minSize = Math.max(1, Math.floor(totalResponses * 0.03));
  let otherClusterId = -1;
  const keptClusters: number[] = [];

  for (let c = 0; c < merged.centroids.length; c++) {
    if (merged.clusterSizes[c] >= minSize) {
      keptClusters.push(c);
    }
  }

  // Create assignment remap: kept clusters get 0..n-1, rest go to "Other"
  const clusterRemap = new Map<number, number>();
  keptClusters.forEach((old, idx) => clusterRemap.set(old, idx));

  // Add "Other" bucket if any clusters were filtered
  const hasOther = keptClusters.length < merged.centroids.length;
  if (hasOther) {
    otherClusterId = keptClusters.length;
  }

  const finalAssignments = merged.assignments.map((a) =>
    clusterRemap.has(a) ? clusterRemap.get(a)! : otherClusterId,
  );

  const finalClusterCount = keptClusters.length + (hasOther ? 1 : 0);

  // 8. Detect consensus: >80% in one cluster
  const finalSizes = new Array<number>(finalClusterCount).fill(0);
  for (const a of finalAssignments) finalSizes[a]++;

  const consensus = finalSizes.some((s) => s / totalResponses > 0.8);

  // 9. Build cluster data for labeling
  type ClusterData = {
    responses: { id: string; answer_text: string; reasoning_text: string; model: string }[];
  };
  const clusterData: ClusterData[] = Array.from({ length: finalClusterCount }, () => ({
    responses: [],
  }));

  for (let i = 0; i < responses.length; i++) {
    clusterData[finalAssignments[i]].responses.push(responses[i]);
  }

  // Label clusters via LLM (use up to 10 samples per cluster)
  const clusterSamples = clusterData.map((cd) => ({
    samples: cd.responses.slice(0, 10).map((r) => r.answer_text),
  }));

  // For the "Other" bucket, use a generic label
  const clustersToLabel = hasOther ? clusterSamples.slice(0, -1) : clusterSamples;
  const labels = await labelClusters(clustersToLabel);

  if (hasOther) {
    labels.push({ label: "Other", description: "Responses that didn't fit into the main clusters" });
  }

  // 10. Compute model breakdown per cluster
  const modelBreakdowns: Record<string, number>[] = clusterData.map((cd) => {
    const breakdown: Record<string, number> = {};
    for (const r of cd.responses) {
      breakdown[r.model] = (breakdown[r.model] || 0) + 1;
    }
    return breakdown;
  });

  // 11. Select 3-5 sample responses per cluster (diverse models)
  const sampleResponses: SampleResponse[][] = clusterData.map((cd) => {
    const byModel = new Map<string, typeof cd.responses>();
    for (const r of cd.responses) {
      if (!byModel.has(r.model)) byModel.set(r.model, []);
      byModel.get(r.model)!.push(r);
    }

    const samples: SampleResponse[] = [];
    const models = [...byModel.keys()];
    let modelIdx = 0;

    while (samples.length < 5 && modelIdx < models.length * 5) {
      const model = models[modelIdx % models.length];
      const pool = byModel.get(model)!;
      const picked = samples.filter((s) => s.model === model).length;
      if (picked < pool.length) {
        const r = pool[picked];
        samples.push({
          answer_text: r.answer_text,
          reasoning_text: r.reasoning_text,
          model: r.model,
        });
      }
      modelIdx++;
    }

    return samples.slice(0, 5);
  });

  // Sort clusters by size descending (but keep "Other" last)
  const clusterIndices = Array.from({ length: finalClusterCount }, (_, i) => i);
  clusterIndices.sort((a, b) => {
    if (hasOther && a === otherClusterId) return 1;
    if (hasOther && b === otherClusterId) return -1;
    return finalSizes[b] - finalSizes[a];
  });

  // 12. Build ClusterResult array and write to clusters table
  const clustersJson: ClusterResult[] = [];

  // Delete existing clusters for this survey (for retries)
  await supabase.from("clusters").delete().eq("survey_id", surveyId);

  for (let rank = 0; rank < clusterIndices.length; rank++) {
    const ci = clusterIndices[rank];
    const clusterResult: ClusterResult = {
      label: labels[ci].label,
      description: labels[ci].description,
      response_count: finalSizes[ci],
      percentage: Math.round((finalSizes[ci] / totalResponses) * 100),
      rank: rank + 1,
      sample_responses: sampleResponses[ci],
      model_breakdown: modelBreakdowns[ci],
    };
    clustersJson.push(clusterResult);

    // Write to clusters table
    await supabase.from("clusters").insert({
      survey_id: surveyId,
      label: clusterResult.label,
      description: clusterResult.description,
      response_count: clusterResult.response_count,
      percentage: clusterResult.percentage,
      rank: clusterResult.rank,
      sample_responses: clusterResult.sample_responses,
      model_breakdown: clusterResult.model_breakdown,
    });
  }

  // 13. Update responses.cluster_id — map from finalAssignment index to rank
  const assignmentToRank = new Map<number, number>();
  clusterIndices.forEach((ci, rank) => assignmentToRank.set(ci, rank + 1));

  for (let i = 0; i < responses.length; i++) {
    const rank = assignmentToRank.get(finalAssignments[i])!;
    await supabase
      .from("responses")
      .update({ cluster_id: rank })
      .eq("id", responses[i].id);
  }

  // 14. Compute overall model breakdown
  const overallModelBreakdown: Record<string, Record<string, number>> = {};
  for (let ci = 0; ci < finalClusterCount; ci++) {
    const rank = assignmentToRank.get(ci)!;
    const label = labels[ci].label;
    overallModelBreakdown[label] = modelBreakdowns[ci];
  }

  // 15. Write denormalized JSON + close survey
  await supabase
    .from("surveys")
    .update({
      status: "closed",
      closed_at: new Date().toISOString(),
      clusters_json: clustersJson,
      model_breakdown_json: overallModelBreakdown,
      total_responses: totalResponses,
    })
    .eq("id", surveyId);

  // Clear Redis response counter for this survey
  await redis.del(`survey:${surveyId}:responses`).catch(() => {});

  return {
    surveyId,
    totalResponses,
    clusterCount: finalClusterCount,
    consensus,
    timingMs: Date.now() - start,
  };
}
