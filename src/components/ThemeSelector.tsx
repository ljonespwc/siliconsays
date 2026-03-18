"use client";

import { useState } from "react";
import type { ThemeId } from "@/lib/og/types";
import { THEMES, THEME_IDS } from "@/lib/og/themes";

export default function ThemeSelector({
  date,
  selectedTheme,
  onSelect,
}: {
  date: string;
  selectedTheme: ThemeId;
  onSelect: (id: ThemeId) => void;
}) {
  return (
    <div className="flex gap-3 overflow-x-auto pb-2 justify-center flex-wrap">
      {THEME_IDS.map((id) => (
        <ThemePreview
          key={id}
          id={id}
          date={date}
          isSelected={id === selectedTheme}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}

function ThemePreview({
  id,
  date,
  isSelected,
  onSelect,
}: {
  id: ThemeId;
  date: string;
  isSelected: boolean;
  onSelect: (id: ThemeId) => void;
}) {
  const [loaded, setLoaded] = useState(false);
  const theme = THEMES[id];

  return (
    <button
      onClick={() => onSelect(id)}
      className={`relative flex-shrink-0 rounded-lg overflow-hidden transition-all duration-200 cursor-pointer ${
        isSelected
          ? "ring-2 ring-accent scale-[1.03]"
          : "border border-tile-border opacity-70 hover:opacity-100"
      }`}
      style={{ width: 240, height: 126 }}
      aria-label={`Select ${theme.label} theme`}
    >
      {/* Skeleton */}
      {!loaded && (
        <div className="absolute inset-0 bg-board-bg animate-pulse" />
      )}

      {/* Thumbnail */}
      <img
        src={`/api/surveys/${date}/card?size=landscape&theme=${id}`}
        alt={theme.label}
        width={240}
        height={126}
        onLoad={() => setLoaded(true)}
        className={`w-full h-full object-cover transition-opacity duration-300 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Label overlay */}
      <div className="absolute bottom-0 left-0 right-0 bg-black/60 px-2 py-1">
        <span className="text-xs font-medium text-white">{theme.label}</span>
      </div>
    </button>
  );
}
