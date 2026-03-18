"use client";

import { useState } from "react";
import type { ThemeId } from "@/lib/og/types";
import type { ClusterResult } from "@/types/database";
import { THEMES } from "@/lib/og/themes";
import Board from "./Board";
import ThemeSelector from "./ThemeSelector";
import ShareButtons from "./ShareButtons";

export default function SurveyShareSection({
  date,
  question,
  clusters,
  totalResponses,
}: {
  date: string;
  question: string;
  clusters: ClusterResult[];
  totalResponses: number;
}) {
  const [theme, setTheme] = useState<ThemeId>("board");
  const cssVars = THEMES[theme].cssVars as React.CSSProperties;

  return (
    <div className="flex flex-col gap-4 w-full">
      <Board
        clusters={clusters}
        question={question}
        totalResponses={totalResponses}
        style={cssVars}
      />
      <ThemeSelector selectedTheme={theme} onSelect={setTheme} />
      <ShareButtons date={date} question={question} theme={theme} />
    </div>
  );
}
