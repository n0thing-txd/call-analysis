import type { AnalysisResult } from "./analysis";
import type { DistillationResult } from "./distillation";

export type AnalyzeMode = "mock" | "api";

export interface AnalyzeApiResponse {
  mode: AnalyzeMode;
  model: string;
  analysis: AnalysisResult;
  raw_model_output?: string;
  fallback_reason?: string;
}

export interface AnalyzeApiError {
  error: string;
  detail?: string;
  raw_model_output?: string;
}

export interface DistillApiResponse {
  mode: AnalyzeMode;
  model: string;
  distillation: DistillationResult;
  raw_model_output?: string;
  fallback_reason?: string;
}
