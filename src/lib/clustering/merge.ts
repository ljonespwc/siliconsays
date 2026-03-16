import { cosineSimilarity } from "./kmeans";

export type MergeResult = {
  assignments: number[];
  centroids: number[][];
  clusterSizes: number[];
};

export function mergeSimilarClusters(
  centroids: number[][],
  assignments: number[],
  threshold = 0.85,
): MergeResult {
  let currentCentroids = centroids.map((c) => [...c]);
  let currentAssignments = [...assignments];
  let merged = true;

  while (merged) {
    merged = false;
    const k = currentCentroids.length;

    // Find the most similar pair
    let bestI = -1;
    let bestJ = -1;
    let bestSim = -Infinity;

    for (let i = 0; i < k; i++) {
      for (let j = i + 1; j < k; j++) {
        const sim = cosineSimilarity(currentCentroids[i], currentCentroids[j]);
        if (sim > bestSim) {
          bestSim = sim;
          bestI = i;
          bestJ = j;
        }
      }
    }

    if (bestSim > threshold && bestI !== -1) {
      merged = true;

      // Merge bestJ into bestI: reassign all bestJ points to bestI
      currentAssignments = currentAssignments.map((a) =>
        a === bestJ ? bestI : a,
      );

      // Remove centroid bestJ and remap assignments
      currentCentroids.splice(bestJ, 1);
      currentAssignments = currentAssignments.map((a) =>
        a > bestJ ? a - 1 : a,
      );

      // Recompute merged centroid as mean of assigned vectors
      // (We don't have vectors here, so just average the two centroids)
      const dims = currentCentroids[bestI].length;
      const countI = currentAssignments.filter((a) => a === bestI).length;
      // Simple average of centroids (weighted would be better but this is fine for v1)
      if (countI > 0) {
        // Centroid is already in place; we'll let the pipeline re-center if needed
        // For now, average the two old centroids
        const oldI = centroids[bestI] || currentCentroids[bestI];
        const oldJ = centroids[bestJ] || currentCentroids[bestI];
        for (let d = 0; d < dims; d++) {
          currentCentroids[bestI][d] = (oldI[d] + oldJ[d]) / 2;
        }
        // Normalize
        let norm = 0;
        for (let d = 0; d < dims; d++) {
          norm += currentCentroids[bestI][d] * currentCentroids[bestI][d];
        }
        norm = Math.sqrt(norm);
        if (norm > 0) {
          for (let d = 0; d < dims; d++) {
            currentCentroids[bestI][d] /= norm;
          }
        }
      }
    }
  }

  // Compact: ensure assignments are 0..k-1
  const uniqueClusters = [...new Set(currentAssignments)].sort((a, b) => a - b);
  const remap = new Map<number, number>();
  uniqueClusters.forEach((old, idx) => remap.set(old, idx));

  const finalAssignments = currentAssignments.map((a) => remap.get(a)!);
  const finalCentroids = uniqueClusters.map((old) => currentCentroids[old]);
  const finalSizes = new Array<number>(finalCentroids.length).fill(0);
  for (const a of finalAssignments) {
    finalSizes[a]++;
  }

  return {
    assignments: finalAssignments,
    centroids: finalCentroids,
    clusterSizes: finalSizes,
  };
}
