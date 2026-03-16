// Survey detail page — /surveys/{date}
// Shows full board with clusters, model breakdown, reasoning samples

export default async function SurveyPage({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  const { date } = await params;

  return (
    <div className="flex min-h-screen flex-col items-center bg-background px-4 py-16">
      <main className="w-full max-w-2xl">
        <p className="text-sm text-foreground/40 mb-2">
          Survey — {date}
        </p>
        <p className="text-xl text-foreground/60">
          Board coming soon.
        </p>
      </main>
    </div>
  );
}
