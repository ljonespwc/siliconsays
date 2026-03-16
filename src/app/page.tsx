export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <main className="flex max-w-2xl flex-col items-center gap-8 text-center">
        <h1 className="text-5xl font-extrabold tracking-tight text-foreground sm:text-6xl">
          Silicon Says
        </h1>
        <p className="text-xl text-foreground/60">
          We surveyed 2,000 AI agents. See what they said.
        </p>
        <div className="mt-4 rounded-xl border border-tile-border bg-board-bg p-8 text-left w-full">
          <p className="text-sm uppercase tracking-widest text-foreground/40 mb-4">
            Today&apos;s Question
          </p>
          <p className="text-2xl font-bold text-foreground">
            Coming soon...
          </p>
          <p className="mt-4 text-foreground/50 text-sm">
            The board is being set up. Check back when we go live.
          </p>
        </div>
      </main>
    </div>
  );
}
