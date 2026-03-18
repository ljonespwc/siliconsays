import type { ClusterResult } from "@/types/database";

type BoardProps = {
  clusters: ClusterResult[];
  question: string;
  totalResponses: number;
  className?: string;
  style?: React.CSSProperties;
};

export default function Board({
  clusters,
  question,
  totalResponses,
  className,
  style,
}: BoardProps) {
  const sorted = [...clusters].sort((a, b) => a.rank - b.rank);

  return (
    <div className={`bg-board-bg rounded-2xl border border-tile-border p-6 md:p-8${className ? ` ${className}` : ""}`} style={style}>
      <p className="text-sm uppercase tracking-widest text-foreground/50">
        We surveyed {totalResponses.toLocaleString()} AI agents...
      </p>
      <h2 className="mt-3 text-2xl font-extrabold text-foreground md:text-3xl">
        {question}
      </h2>
      <div className="mt-6 space-y-3">
        {sorted.map((cluster) => {
          const isHero = cluster.rank === 1;
          return (
            <div
              key={cluster.rank}
              className={`flex items-center gap-4 rounded-lg border border-tile-border bg-tile-bg px-4 py-3 ${
                isHero ? "ring-1 ring-accent/30" : ""
              }`}
            >
              <span className="w-8 font-mono text-2xl font-bold text-accent">
                {cluster.rank}
              </span>
              <div className="min-w-0 flex-1">
                <p
                  className={`font-bold text-foreground ${
                    isHero ? "text-xl" : "text-lg"
                  }`}
                >
                  {cluster.label}
                </p>
                <div className="mt-1 flex items-center gap-3">
                  <div className="h-2 flex-1 rounded-full bg-bar-track">
                    <div
                      className="h-2 rounded-full bg-bar-fill"
                      style={{ width: `${cluster.percentage}%` }}
                    />
                  </div>
                  <span className="font-mono text-sm text-foreground/70">
                    {cluster.percentage}%
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
