import type { ThemeId } from "@/lib/og/types";
import type { ClusterResult } from "@/types/database";
import BoardBoard from "./BoardBoard";
import BoardBroadsheet from "./BoardBroadsheet";
import BoardDataDrop from "./BoardDataDrop";
import BoardStatCard from "./BoardStatCard";
import BoardNeonDiner from "./BoardNeonDiner";

export type BoardThemeProps = {
  clusters: ClusterResult[];
  question: string;
  totalResponses: number;
  date?: string;
};

export const BOARD_THEMES: Record<ThemeId, React.ComponentType<BoardThemeProps>> = {
  board: BoardBoard,
  broadsheet: BoardBroadsheet,
  datadrop: BoardDataDrop,
  statcard: BoardStatCard,
  neondiner: BoardNeonDiner,
};
