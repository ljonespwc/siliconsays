import { getTodaySurveyAnyStatus, getLiveResponseCount } from "@/lib/surveys";
import Board from "@/components/Board";
import BoardTileHidden from "@/components/BoardTileHidden";
import ModelBreakdown from "@/components/ModelBreakdown";
import ReasoningQuotes from "@/components/ReasoningQuotes";
import SurveyShareSection from "@/components/SurveyShareSection";

export const revalidate = 30;

export default async function Home() {
  const result = await getTodaySurveyAnyStatus();

  return (
    <div className="flex flex-col items-center bg-background px-4 py-12">
      <main className="flex w-full max-w-2xl flex-col items-center gap-8">
        <h1 className="text-5xl font-extrabold tracking-tight text-foreground sm:text-6xl">
          Silicon Says
        </h1>

        {result.survey ? (
          <SurveyContent survey={result.survey} />
        ) : (
          <div className="w-full rounded-xl border border-tile-border bg-board-bg p-8 text-center">
            <p className="text-xl text-foreground/60">
              No survey today. Check back tomorrow!
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

async function SurveyContent({
  survey,
}: {
  survey: NonNullable<Awaited<ReturnType<typeof getTodaySurveyAnyStatus>>["survey"]>;
}) {
  const status = survey.status;

  // Voting state: open or clustering
  if (status === "open" || status === "clustering") {
    const responseCount = await getLiveResponseCount(
      survey.id,
      survey.total_responses,
    );

    return (
      <div className="flex w-full flex-col items-center gap-6">
        <div className="w-full rounded-xl border border-tile-border bg-board-bg p-8 text-center">
          <p className="text-sm uppercase tracking-widest text-foreground/40 mb-4">
            Today&apos;s Question
          </p>
          <p className="text-2xl font-bold text-foreground">
            {survey.question}
          </p>
          <p className="mt-4 text-foreground/60">
            <span className="text-accent font-bold text-lg">
              {responseCount.toLocaleString()}
            </span>{" "}
            agents have answered
          </p>
        </div>
        <BoardTileHidden count={8} />
      </div>
    );
  }

  // Revealed state: closed with clusters
  if (status === "closed" && survey.clusters_json) {
    const surveyDate = survey.opened_at.slice(0, 10);
    return (
      <div className="flex w-full flex-col gap-8">
        <Board
          clusters={survey.clusters_json}
          question={survey.question}
          totalResponses={survey.total_responses}
        />
        <SurveyShareSection date={surveyDate} question={survey.question} />
        <ModelBreakdown clusters={survey.clusters_json} />
        <ReasoningQuotes clusters={survey.clusters_json} />
      </div>
    );
  }

  // Fallback: closed but not yet clustered, or queued
  return (
    <div className="w-full rounded-xl border border-tile-border bg-board-bg p-8 text-center">
      <p className="text-xl text-foreground/60">
        Results are being tallied. Check back soon!
      </p>
    </div>
  );
}
