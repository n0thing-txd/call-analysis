import type { SpeakerRole } from "./call";

export type AnalysisLevel =
  | "excellent"
  | "qualified"
  | "needs_improvement"
  | "risk";

export type TrainingPriority = "high" | "medium" | "low";

export type ManagementSuggestionType =
  | "coaching"
  | "observation"
  | "compliance_review"
  | "recognition";

export type RiskSeverity = "high" | "medium" | "low";

export type CustomerSentiment = "positive" | "neutral" | "negative" | "mixed";

export type ConversionIntent = "high" | "medium" | "low" | "unknown";

export interface EvidenceItem {
  turn_id: string;
  role: SpeakerRole;
  quote: string;
  reason: string;
}

export interface RiskEvidenceItem {
  turn_id: string;
  quote: string;
  reason: string;
}

export interface SubDimensionScore {
  name: string;
  score: number;
  level: AnalysisLevel;
  tags: string[];
  comment: string;
}

export interface DimensionScore {
  dimension: "沟通能力" | "销售技巧" | "专业素养" | "客户互动";
  score: number;
  level: AnalysisLevel;
  summary: string;
  sub_dimensions: SubDimensionScore[];
}

export interface AnalysisTag {
  tag_name: string;
  dimension: string;
  sub_dimension: string;
  level: AnalysisLevel;
  score: number;
  confidence: number;
  description: string;
  evidence: EvidenceItem[];
  improvement_suggestion: string;
}

export interface Persona {
  persona_name: string;
  communication_style: string;
  sales_style: string;
  professional_style: string;
  customer_interaction_style: string;
  summary: string;
}

export interface TrainingRecommendation {
  priority: TrainingPriority;
  target_dimension: string;
  problem: string;
  recommended_training: string;
  practice_task: string;
  expected_improvement: string;
}

export interface ManagementSuggestion {
  type: ManagementSuggestionType;
  suggestion: string;
  reason: string;
}

export interface ComplianceRisk {
  risk_type: string;
  severity: RiskSeverity;
  description: string;
  evidence: RiskEvidenceItem[];
  suggested_action: string;
}

export interface AnalysisResult {
  call_id: string;
  agent_id: string;
  analysis_version: "v1.0";
  overall: {
    overall_score: number;
    overall_level: AnalysisLevel;
    style_type: string;
    summary: string;
    key_strengths: string[];
    key_weaknesses: string[];
    risk_summary: string;
  };
  dimension_scores: DimensionScore[];
  tags: AnalysisTag[];
  persona: Persona;
  training_recommendations: TrainingRecommendation[];
  management_suggestions: ManagementSuggestion[];
  compliance_risks: ComplianceRisk[];
  customer_insights: {
    customer_needs: string[];
    customer_pain_points: string[];
    customer_sentiment: CustomerSentiment;
    purchase_or_conversion_intent: ConversionIntent;
    next_best_action: string;
  };
}
