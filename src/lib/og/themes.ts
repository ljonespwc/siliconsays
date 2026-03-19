import type { ThemeId, ThemeConfig } from "./types";
import { BoardCard } from "./render-board";
import { BroadsheetCard } from "./render-broadsheet";
import { DataDropCard } from "./render-datadrop";
import { StatCard } from "./render-statcard";
import { NeonDinerCard } from "./render-neondiner";

const INTER_REGULAR_URL =
  "https://fonts.gstatic.com/s/inter/v20/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuLyfMZg.ttf";
const INTER_BOLD_URL =
  "https://fonts.gstatic.com/s/inter/v18/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuFuYMZhrib2Bg-4.ttf";
const ANTON_URL =
  "https://fonts.gstatic.com/s/anton/v27/1Ptgg87LROyAm0K0.ttf";
const PLAYFAIR_BOLD_URL =
  "https://fonts.gstatic.com/s/playfairdisplay/v40/nuFvD-vYSZviVYUb_rj3ij__anPXJzDwcbmjWBN2PKeiukDQ.ttf";
const PLAYFAIR_BOLD_ITALIC_URL =
  "https://fonts.gstatic.com/s/playfairdisplay/v40/nuFRD-vYSZviVYUb_rj3ij__anPXDTnCjmHKM4nYO7KN_k-UbtY.ttf";
const OSWALD_BOLD_URL =
  "https://fonts.gstatic.com/s/oswald/v53/TK3_WkUHHAIjg75cFRf3bXL8LICs1xZogUFoZAaRliE.ttf";
const JETBRAINS_MONO_BOLD_URL =
  "https://fonts.gstatic.com/s/jetbrainsmono/v18/tDbY2o-flEEny0FZhsfKu5WU4zr3E_BX0PnT8RD8yKxjPVmUsaaDhw.ttf";

export const THEMES: Record<ThemeId, ThemeConfig> = {
  board: {
    label: "The Board",
    description: "Deep blue gradient with gold accents",
    fonts: [
      { name: "Anton", weight: 400, url: ANTON_URL },
      { name: "Inter", weight: 400, url: INTER_REGULAR_URL },
      { name: "Inter", weight: 700, url: INTER_BOLD_URL },
    ],
    cssVars: {
      "--board-bg": "#0f172a",
      "--tile-bg": "#1e293b",
      "--tile-border": "#334155",
      "--accent": "#3b82f6",
      "--bar-fill": "#3b82f6",
      "--bar-track": "rgba(51, 65, 85, 0.3)",
      "--foreground": "#ededed",
    },
    render: BoardCard,
  },
  broadsheet: {
    label: "The Broadsheet",
    description: "Cream newspaper editorial style",
    fonts: [
      { name: "Playfair Display", weight: 700, url: PLAYFAIR_BOLD_URL },
      { name: "Playfair Display", weight: 700, url: PLAYFAIR_BOLD_ITALIC_URL },
      { name: "Inter", weight: 400, url: INTER_REGULAR_URL },
      { name: "Inter", weight: 700, url: INTER_BOLD_URL },
    ],
    cssVars: {
      "--board-bg": "#f5f0e8",
      "--tile-bg": "#ede8dc",
      "--tile-border": "#d4cdc0",
      "--accent": "#1a1a1a",
      "--bar-fill": "#1a1a1a",
      "--bar-track": "#e0d8cc",
      "--foreground": "#1a1a1a",
    },
    render: BroadsheetCard,
  },
  datadrop: {
    label: "The Data Drop",
    description: "Clean white minimal with monochrome bars",
    fonts: [
      { name: "Inter", weight: 400, url: INTER_REGULAR_URL },
      { name: "Inter", weight: 700, url: INTER_BOLD_URL },
    ],
    cssVars: {
      "--board-bg": "#ffffff",
      "--tile-bg": "#f8f8f8",
      "--tile-border": "#e5e5e5",
      "--accent": "#0a0a0a",
      "--bar-fill": "#0a0a0a",
      "--bar-track": "#f0f0f0",
      "--foreground": "#0a0a0a",
    },
    render: DataDropCard,
  },
  statcard: {
    label: "The Stat Card",
    description: "Dark dashboard with purple accents",
    fonts: [
      { name: "Oswald", weight: 700, url: OSWALD_BOLD_URL },
      { name: "JetBrains Mono", weight: 700, url: JETBRAINS_MONO_BOLD_URL },
      { name: "Inter", weight: 400, url: INTER_REGULAR_URL },
      { name: "Inter", weight: 700, url: INTER_BOLD_URL },
    ],
    cssVars: {
      "--board-bg": "#0a0a0f",
      "--tile-bg": "#141420",
      "--tile-border": "#1e1b4b",
      "--accent": "#818cf8",
      "--bar-fill": "#818cf8",
      "--bar-track": "rgba(129, 140, 248, 0.1)",
      "--foreground": "#ededed",
    },
    render: StatCard,
  },
  neondiner: {
    label: "The Neon Diner",
    description: "Retro neon colors on dark background",
    fonts: [
      { name: "Anton", weight: 400, url: ANTON_URL },
      { name: "Inter", weight: 400, url: INTER_REGULAR_URL },
      { name: "Inter", weight: 700, url: INTER_BOLD_URL },
    ],
    cssVars: {
      "--board-bg": "#0d0208",
      "--tile-bg": "#1a0a12",
      "--tile-border": "#2d1520",
      "--accent": "#ff2d78",
      "--bar-fill": "#ff2d78",
      "--bar-track": "rgba(255, 45, 120, 0.1)",
      "--foreground": "#ededed",
    },
    render: NeonDinerCard,
  },
};

export const DEFAULT_THEME: ThemeId = "board";
export const THEME_IDS = Object.keys(THEMES) as ThemeId[];
