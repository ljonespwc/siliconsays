"use client";

import type { ThemeId } from "@/lib/og/types";
import { THEMES, THEME_IDS } from "@/lib/og/themes";

export default function ThemeSelector({
  selectedTheme,
  onSelect,
}: {
  selectedTheme: ThemeId;
  onSelect: (id: ThemeId) => void;
}) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 justify-center flex-wrap">
      {THEME_IDS.map((id) => {
        const theme = THEMES[id];
        const vars = theme.cssVars;
        const isSelected = id === selectedTheme;

        return (
          <button
            key={id}
            onClick={() => onSelect(id)}
            className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-150 cursor-pointer ${
              isSelected
                ? "ring-2 ring-accent bg-tile-bg text-foreground"
                : "border border-tile-border text-foreground/60 hover:text-foreground hover:border-foreground/30"
            }`}
            aria-label={`Select ${theme.label} theme`}
          >
            <span className="flex gap-0.5">
              {[vars["--board-bg"], vars["--accent"], vars["--foreground"]].map(
                (color, i) => (
                  <span
                    key={i}
                    className="inline-block h-3 w-3 rounded-full border border-white/10"
                    style={{ backgroundColor: color }}
                  />
                ),
              )}
            </span>
            <span>{theme.label}</span>
          </button>
        );
      })}
    </div>
  );
}
