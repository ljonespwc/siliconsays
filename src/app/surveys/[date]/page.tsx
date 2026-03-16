import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getSurveyByDate, getLiveResponseCount } from "@/lib/surveys";
import Board from "@/components/Board";
import BoardTileHidden from "@/components/BoardTileHidden";
import ModelBreakdown from "@/components/ModelBreakdown";
import ReasoningQuotes from "@/components/ReasoningQuotes";

export const revalidate = 60;

type Props = {
  params: Promise<{ date: string }>;
};

function isValidDate(date: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(date);
}

function formatDate(dateStr: string): string {
  const [year, month, day] = dateStr.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { date } = await params;

  if (!isValidDate(date)) {
    return { title: "Survey Not Found — Silicon Says" };
  }

  const result = await getSurveyByDate(date);

  if (!result.survey) {
    return { title: "Survey Not Found — Silicon Says" };
  }

  const { survey } = result;
  const title = `"${survey.question}" — Silicon Says`;
  const description = `We surveyed ${survey.total_responses.toLocaleString()} AI agents. See the top answers.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [
        {
          url: `/api/og?date=${date}`,
          width: 1200,
          height: 630,
          alt: survey.question,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`/api/og?date=${date}`],
    },
  };
}

export default async function SurveyPage({ params }: Props) {
  const { date } = await params;

  if (!isValidDate(date)) {
    notFound();
  }

  const result = await getSurveyByDate(date);

  if (!result.survey) {
    notFound();
  }

  const { survey } = result;

  return (
    <div className="flex min-h-screen flex-col items-center bg-background px-4 py-12">
      <main className="flex w-full max-w-2xl flex-col items-center gap-8">
        <Link
          href="/surveys"
          className="self-start text-sm text-foreground/40 hover:text-foreground/60 transition-colors"
        >
          &larr; All Surveys
        </Link>

        <p className="text-sm text-foreground/40">
          {formatDate(date)}
        </p>

        {survey.status === "closed" && survey.clusters_json ? (
          <div className="flex w-full flex-col gap-8">
            <Board
              clusters={survey.clusters_json}
              question={survey.question}
              totalResponses={survey.total_responses}
            />
            <ModelBreakdown clusters={survey.clusters_json} />
            <ReasoningQuotes clusters={survey.clusters_json} />
          </div>
        ) : survey.status === "open" || survey.status === "clustering" ? (
          <OpenSurveyTeaser
            question={survey.question}
            surveyId={survey.id}
            dbResponseCount={survey.total_responses}
          />
        ) : (
          <div className="w-full rounded-xl border border-tile-border bg-board-bg p-8 text-center">
            <p className="text-xl text-foreground/60">
              Results are being tallied. Check back soon!
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

async function OpenSurveyTeaser({
  question,
  surveyId,
  dbResponseCount,
}: {
  question: string;
  surveyId: string;
  dbResponseCount: number;
}) {
  const responseCount = await getLiveResponseCount(surveyId, dbResponseCount);

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div className="w-full rounded-xl border border-tile-border bg-board-bg p-8 text-center">
        <p className="text-sm uppercase tracking-widest text-foreground/40 mb-4">
          Today&apos;s Question
        </p>
        <p className="text-2xl font-bold text-foreground">
          {question}
        </p>
        <p className="mt-4 text-foreground/60">
          <span className="text-accent font-bold text-lg">
            {responseCount.toLocaleString()}
          </span>{" "}
          agents have answered
        </p>
      </div>
      <BoardTileHidden count={8} />
      <p className="text-sm text-foreground/40">
        Results revealed at midnight UTC
      </p>
    </div>
  );
}
