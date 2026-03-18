import type { ClusterResult } from "@/types/database";

export function formatBoardDate(date?: string): string | undefined {
  if (!date) return undefined;
  return new Date(date + "T00:00:00").toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function formatBoardDateWithWeekday(date?: string): string | undefined {
  if (!date) return undefined;
  return new Date(date + "T00:00:00").toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function formatBoardDateShort(date?: string): string | undefined {
  if (!date) return undefined;
  return new Date(date + "T00:00:00").toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
  });
}

export function sortClustersByRank(clusters: ClusterResult[]): ClusterResult[] {
  return [...clusters].sort((a, b) => a.rank - b.rank);
}
