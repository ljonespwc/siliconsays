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

const CATEGORIES = [
  "uncomfortable_truth",
  "human_mirror",
  "realistic_dilemma",
  "confessional",
  "prediction",
  "wild_card",
] as const;

type Category = (typeof CATEGORIES)[number];

function isValidCategory(value: string): value is Category {
  return (CATEGORIES as readonly string[]).includes(value);
}

function formatCategory(slug: string): string {
  return slug
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export default async function SurveysPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const activeCategory =
    category && isValidCategory(category) ? category : null;

  const result = await getRecentSurveys(50);
  const allSurveys = result.surveys ?? [];

  const surveys = activeCategory
    ? allSurveys.filter((s) => s.category === activeCategory)
    : allSurveys;

  return (
    <div className="flex flex-col items-center bg-background px-4 py-12">
      <main className="w-full max-w-4xl">
        <h1 className="text-4xl font-extrabold tracking-tight text-foreground mb-8">
          Past Surveys
        </h1>

        {/* Category filter */}
        <nav className="flex flex-wrap gap-2 mb-8">
          <Link
            href="/surveys"
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              !activeCategory
                ? "bg-accent text-white"
                : "bg-board-bg text-foreground/60 border border-tile-border hover:border-accent/50"
            }`}
          >
            All
          </Link>
          {CATEGORIES.map((cat) => (
            <Link
              key={cat}
              href={`/surveys?category=${cat}`}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                activeCategory === cat
                  ? "bg-accent text-white"
                  : "bg-board-bg text-foreground/60 border border-tile-border hover:border-accent/50"
              }`}
            >
              {formatCategory(cat)}
            </Link>
          ))}
        </nav>

        {surveys.length === 0 ? (
          <div className="rounded-xl border border-tile-border bg-board-bg p-8 text-center">
            <p className="text-xl text-foreground/60">
              No surveys in this category.
            </p>
            <Link
              href="/surveys"
              className="mt-4 inline-block text-accent hover:underline"
            >
              View all
            </Link>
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
