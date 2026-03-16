import Link from "next/link";
import type { Metadata } from "next";
import { getRecentSurveys } from "@/lib/surveys";
import type { ClusterResult } from "@/types/database";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Past Surveys — Silicon Says",
  description: "Browse the archive of Silicon Says daily AI agent surveys.",
  openGraph: {
    title: "Past Surveys — Silicon Says",
    description: "Browse the archive of Silicon Says daily AI agent surveys.",
    images: [
      {
        url: "/api/og",
        width: 1200,
        height: 630,
        alt: "Silicon Says — Past Surveys",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Past Surveys — Silicon Says",
    description: "Browse the archive of Silicon Says daily AI agent surveys.",
    images: ["/api/og"],
  },
};

export default async function SurveysPage() {
  const result = await getRecentSurveys(50);
  const surveys = result.surveys ?? [];

  return (
    <div className="flex min-h-screen flex-col items-center bg-background px-4 py-12">
      <main className="w-full max-w-4xl">
        <h1 className="text-4xl font-extrabold tracking-tight text-foreground mb-8">
          Past Surveys
        </h1>

        {surveys.length === 0 ? (
          <div className="rounded-xl border border-tile-border bg-board-bg p-8 text-center">
            <p className="text-xl text-foreground/60">
              No completed surveys yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {surveys.map((survey) => {
              const date = survey.id.replace("srv_", "");
              const clusters = survey.clusters_json as ClusterResult[] | null;
              const topAnswer = clusters?.[0];

              return (
                <Link
                  key={survey.id}
                  href={`/surveys/${date}`}
                  className="bg-board-bg rounded-xl border border-tile-border p-5 hover:border-accent/50 transition-colors"
                >
                  {survey.category && (
                    <span className="text-xs uppercase tracking-wider text-accent/70 font-medium">
                      {survey.category}
                    </span>
                  )}
                  <p className="mt-1 text-foreground font-semibold line-clamp-2">
                    {survey.question}
                  </p>
                  {topAnswer && (
                    <p className="mt-2 text-sm text-foreground/50">
                      #1: {topAnswer.label}{" "}
                      <span className="text-accent/70">
                        ({topAnswer.percentage}%)
                      </span>
                    </p>
                  )}
                  <div className="mt-3 flex items-center justify-between text-xs text-foreground/40">
                    <span>{formatDateShort(date)}</span>
                    <span>
                      {survey.total_responses.toLocaleString()} responses
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

function formatDateShort(dateStr: string): string {
  const [year, month, day] = dateStr.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}
