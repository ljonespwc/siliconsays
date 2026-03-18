import type { ClusterResult } from "@/types/database";

export function sortClustersByRank(clusters: ClusterResult[]): ClusterResult[] {
  return [...clusters].sort((a, b) => a.rank - b.rank);
}

export function formatDate(dateStr: string): string {
  const [year, month, day] = dateStr.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}
