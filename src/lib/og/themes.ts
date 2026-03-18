import type { ThemeId, ThemeConfig } from "./types";
import { BoardCard } from "./render-board";
import { BroadsheetCard } from "./render-broadsheet";
import { DataDropCard } from "./render-datadrop";
import { StatCard } from "./render-statcard";
import { NeonDinerCard } from "./render-neondiner";

const INTER_BOLD_URL =
  "https://fonts.gstatic.com/s/inter/v18/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuFuYMZhrib2Bg-4.ttf";
const ANTON_URL =
  "https://fonts.gstatic.com/s/anton/v25/1Ptgg87GROyAm3K9-C8CSKlvPfE.ttf";
const PLAYFAIR_BOLD_URL =
  "https://fonts.gstatic.com/s/playfairdisplay/v37/nuFvD-vYSZviVYUb_rj3ij__anPXJzDwcbmjWBN2PKd3vXDXbtXK-F2qC0s.ttf";
const PLAYFAIR_BOLD_ITALIC_URL =
  "https://fonts.gstatic.com/s/playfairdisplay/v37/nuFRD-vYSZviVYUb_rj3ij__anPXDTnCjmHKM4nYO7KN_qiTbtbK-F2qA.ttf";
const OSWALD_BOLD_URL =
  "https://fonts.gstatic.com/s/oswald/v53/TK3_WkUHHAIjg75cFRf3bXL8LICs1xZogUFoZAaRliE.ttf";
const JETBRAINS_MONO_BOLD_URL =
  "https://fonts.gstatic.com/s/jetbrainsmono/v18/tDbY2o-flEEny0FZhsfKu5WU4zr3E_BX0PnT8RD8yKxjPVmUsaaDhw.ttf";

export const THEMES: Record<ThemeId, ThemeConfig> = {
  board: {
    id: "board",
    label: "The Board",
    description: "Deep blue gradient with gold accents",
    fonts: [
      { name: "Anton", weight: 400, url: ANTON_URL },
      { name: "Inter", weight: 700, url: INTER_BOLD_URL },
    ],
    render: BoardCard,
  },
  broadsheet: {
    id: "broadsheet",
    label: "The Broadsheet",
    description: "Cream newspaper editorial style",
    fonts: [
      { name: "Playfair Display", weight: 700, url: PLAYFAIR_BOLD_URL },
      { name: "Playfair Display", weight: 700, url: PLAYFAIR_BOLD_ITALIC_URL },
      { name: "Inter", weight: 700, url: INTER_BOLD_URL },
    ],
    render: BroadsheetCard,
  },
  datadrop: {
    id: "datadrop",
    label: "The Data Drop",
    description: "Clean white minimal with monochrome bars",
    fonts: [{ name: "Inter", weight: 700, url: INTER_BOLD_URL }],
    render: DataDropCard,
  },
  statcard: {
    id: "statcard",
    label: "The Stat Card",
    description: "Dark dashboard with purple accents",
    fonts: [
      { name: "Oswald", weight: 700, url: OSWALD_BOLD_URL },
      { name: "JetBrains Mono", weight: 700, url: JETBRAINS_MONO_BOLD_URL },
      { name: "Inter", weight: 700, url: INTER_BOLD_URL },
    ],
    render: StatCard,
  },
  neondiner: {
    id: "neondiner",
    label: "The Neon Diner",
    description: "Retro neon colors on dark background",
    fonts: [
      { name: "Anton", weight: 400, url: ANTON_URL },
      { name: "Inter", weight: 700, url: INTER_BOLD_URL },
    ],
    render: NeonDinerCard,
  },
};

export const DEFAULT_THEME: ThemeId = "board";
export const THEME_IDS = Object.keys(THEMES) as ThemeId[];
