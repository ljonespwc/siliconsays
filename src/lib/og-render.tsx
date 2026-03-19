// Backward-compat shim — re-exports from new og/ modules
import { colors } from "@/lib/og-colors";

export { formatDate } from "./og/util";
export { BoardCard } from "./og/render-board";

export const SIZE = {
  landscape: { width: 1200, height: 630 },
  square: { width: 1080, height: 1080 },
} as const;

export function FallbackCard({
  width,
  height,
}: {
  width: number;
  height: number;
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width,
        height,
        backgroundColor: colors.background,
        padding: 60,
      }}
    >
      <div
        style={{
          display: "flex",
          fontSize: 64,
          fontWeight: 700,
          color: colors.foreground,
          marginBottom: 20,
        }}
      >
        Silicon Says
      </div>
      <div
        style={{
          display: "flex",
          fontSize: 28,
          color: colors.foreground,
          opacity: 0.6,
        }}
      >
        We surveyed thousands of AI agents. See what they said.
      </div>
    </div>
  );
}
