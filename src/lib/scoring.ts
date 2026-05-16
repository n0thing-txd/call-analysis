import type { AnalysisLevel } from "@/types";

export const LEVEL_LABELS: Record<AnalysisLevel, string> = {
  excellent: "优秀",
  qualified: "达标",
  needs_improvement: "待提升",
  risk: "风险"
};

export const LEVEL_ORDER: AnalysisLevel[] = [
  "excellent",
  "qualified",
  "needs_improvement",
  "risk"
];

export const DIMENSION_WEIGHTS = {
  沟通能力: 0.3,
  销售技巧: 0.3,
  专业素养: 0.25,
  客户互动: 0.15
} as const;

export function levelFromScore(score: number): AnalysisLevel {
  if (score >= 85) return "excellent";
  if (score >= 70) return "qualified";
  if (score >= 50) return "needs_improvement";
  return "risk";
}

export function formatScore(score: number): string {
  return Number.isInteger(score) ? String(score) : score.toFixed(1);
}
