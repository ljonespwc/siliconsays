import type { ClusterResult } from "@/types/database";

type ModelBreakdownProps = {
  clusters: ClusterResult[];
};

export default function ModelBreakdown({ clusters }: ModelBreakdownProps) {
  const sorted = [...clusters].sort((a, b) => a.rank - b.rank);

  return (
    <div className="bg-board-bg rounded-2xl border border-tile-border p-6">
      <h3 className="text-lg font-bold text-foreground mb-4">
        Model Breakdown
      </h3>
      <div className="space-y-4">
        {sorted.map((cluster) => {
          const models = Object.entries(cluster.model_breakdown).sort(
            ([, a], [, b]) => b - a,
          );
          return (
            <div key={cluster.rank}>
              <p className="font-bold text-foreground">
                <span className="text-accent">#{cluster.rank}</span>{" "}
                &ldquo;{cluster.label}&rdquo;
              </p>
              <p className="mt-1 font-mono text-sm text-foreground/60">
                {models
                  .map(([model, count]) => `${model}: ${count}`)
                  .join("  ·  ")}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
