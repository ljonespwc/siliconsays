type BoardTileHiddenProps = {
  count?: number;
};

export default function BoardTileHidden({ count = 8 }: BoardTileHiddenProps) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          className="flex items-center gap-4 rounded-lg border border-dashed border-tile-border bg-tile-bg/50 px-4 py-3 opacity-60"
        >
          <span className="w-8 font-mono text-2xl font-bold text-accent">
            {i + 1}
          </span>
          <div className="h-6 flex-1" />
        </div>
      ))}
    </div>
  );
}
