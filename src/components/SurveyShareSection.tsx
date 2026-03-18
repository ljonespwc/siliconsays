"use client";

import { useState } from "react";
import type { ThemeId } from "@/lib/og/types";
import type { ClusterResult } from "@/types/database";
import { BOARD_THEMES } from "./board-themes";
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
  const BoardComponent = BOARD_THEMES[theme];

  return (
    <div className="flex flex-col gap-4 w-full">
      <BoardComponent
        clusters={clusters}
        question={question}
        totalResponses={totalResponses}
        date={date}
      />
      <ThemeSelector selectedTheme={theme} onSelect={setTheme} />
      <ShareButtons date={date} question={question} theme={theme} />
    </div>
  );
}
