export interface DistillationEvidence {
  turn_id: string;
  role: "agent" | "customer";
  quote: string;
  lesson: string;
}

export interface DistilledPattern {
  name: string;
  scenario: string;
  principle: string;
  how_to_apply: string;
  evidence: DistillationEvidence[];
}

export interface ReusableScript {
  scenario: string;
  script: string;
  usage_notes: string;
}

export interface PracticeDrill {
  name: string;
  objective: string;
  steps: string[];
  evaluation_criteria: string[];
}

export interface DistillationResult {
  distillation_version: "v1.0";
  source_call_id: string;
  source_agent_id: string;
  skill_document_summary: string;
  excellence_profile: {
    profile_name: string;
    summary: string;
    communication_traits: string[];
    sales_traits: string[];
    professional_traits: string[];
  };
  speech_patterns: DistilledPattern[];
  sales_skills: DistilledPattern[];
  reusable_scripts: ReusableScript[];
  coaching_playbook: PracticeDrill[];
  risk_boundaries: string[];
  do_not_copy: string[];
  evidence_index: DistillationEvidence[];
  next_practice_plan: string[];
}
