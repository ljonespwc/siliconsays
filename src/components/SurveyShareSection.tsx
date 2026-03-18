"use client";

import { useState } from "react";
import type { ThemeId } from "@/lib/og/types";
import ThemeSelector from "./ThemeSelector";
import ShareButtons from "./ShareButtons";

export default function SurveyShareSection({
  date,
  question,
}: {
  date: string;
  question: string;
}) {
  const [theme, setTheme] = useState<ThemeId>("board");
  const [previewLoaded, setPreviewLoaded] = useState(false);

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Main card preview */}
      <div className="relative w-full rounded-xl overflow-hidden border border-tile-border">
        {!previewLoaded && (
          <div className="w-full aspect-square bg-board-bg animate-pulse" />
        )}
        <img
          key={theme}
          src={`/api/surveys/${date}/card?size=square&theme=${theme}`}
          alt={`Survey results card — ${theme} theme`}
          width={1080}
          height={1080}
          onLoad={() => setPreviewLoaded(true)}
          className={`w-full h-auto transition-opacity duration-300 ${
            previewLoaded ? "opacity-100" : "opacity-0 absolute inset-0"
          }`}
        />
      </div>

      <ThemeSelector date={date} selectedTheme={theme} onSelect={(id) => { setPreviewLoaded(false); setTheme(id); }} />
      <ShareButtons date={date} question={question} theme={theme} />
    </div>
  );
}
