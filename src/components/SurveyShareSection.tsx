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

  return (
    <div className="flex flex-col gap-4 w-full">
      <ThemeSelector date={date} selectedTheme={theme} onSelect={setTheme} />
      <ShareButtons date={date} question={question} theme={theme} />
    </div>
  );
}
