import type { ClusterResult } from "@/types/database";

export type ThemeId =
  | "board"
  | "broadsheet"
  | "datadrop"
  | "statcard"
  | "neondiner";

export type CardProps = {
  question: string;
  clusters: ClusterResult[];
  totalResponses: number;
  date: string;
  width: number;
  height: number;
};

export type FontSpec = {
  name: string;
  weight: 400 | 700;
  url: string;
};

export type ThemeConfig = {
  id?: ThemeId;
  label: string;
  description: string;
  fonts: FontSpec[];
  cssVars: Record<string, string>;
  render: (props: CardProps) => React.ReactElement;
};
