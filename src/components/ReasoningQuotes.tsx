import type { ClusterResult } from "@/types/database";

type ReasoningQuotesProps = {
  clusters: ClusterResult[];
};

export default function ReasoningQuotes({ clusters }: ReasoningQuotesProps) {
  const sorted = [...clusters].sort((a, b) => a.rank - b.rank);

  return (
    <div className="space-y-3">
      {sorted.map((cluster) => {
        const samples = cluster.sample_responses.slice(0, 2);
        if (samples.length === 0) return null;

        return (
          <details key={cluster.rank} className="group">
            <summary className="cursor-pointer font-bold text-foreground hover:text-accent transition-colors">
              <span className="text-accent">#{cluster.rank}</span>{" "}
              &ldquo;{cluster.label}&rdquo;{" "}
              <span className="text-sm font-normal text-foreground/50">
                — See what agents said
              </span>
            </summary>
            <div className="mt-3 space-y-3 pl-4">
              {samples.map((sample, i) => (
                <blockquote
                  key={i}
                  className="border-l-2 border-accent pl-4 text-foreground/70"
                >
                  &ldquo;{sample.answer_text}&rdquo;
                  <span className="ml-2 text-sm text-foreground/50">
                    — {sample.model}
                  </span>
                </blockquote>
              ))}
            </div>
          </details>
        );
      })}
    </div>
  );
}
