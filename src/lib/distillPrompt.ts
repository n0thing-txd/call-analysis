import type { AnalysisResult, CallTranscript } from "@/types";

export const DISTILLATION_SYSTEM_PROMPT = `你是一名销售培训专家、客服质检专家和优秀员工能力蒸馏专家。现在给你一份 skill 文档、一段优秀员工通话转写 JSON，以及可选的通话分析结果。请你提炼该员工可复制的说话方式、销售技巧、专业表达和客户互动方法。

要求：
1. 只能基于输入的通话文本、分析结果和 skill 文档进行提炼，不能编造不存在的事实。
2. 每条可学习能力必须绑定证据片段，包括 turn_id、role、quote、lesson。
3. 蒸馏的是底层方法和可训练动作，不要求新人照搬个人口头禅。
4. 必须区分“值得学习”和“不要照抄”的部分。
5. 如果通话中存在合规风险，不得把风险话术作为优秀经验沉淀。
6. 输出必须是严格 JSON，不要输出 Markdown，不要输出解释性文本。

请严格输出以下 JSON Schema：
{
  "distillation_version": "v1.0",
  "source_call_id": "string",
  "source_agent_id": "string",
  "skill_document_summary": "string",
  "excellence_profile": {
    "profile_name": "string",
    "summary": "string",
    "communication_traits": ["string"],
    "sales_traits": ["string"],
    "professional_traits": ["string"]
  },
  "speech_patterns": [
    {
      "name": "string",
      "scenario": "string",
      "principle": "string",
      "how_to_apply": "string",
      "evidence": [
        {
          "turn_id": "string",
          "role": "agent | customer",
          "quote": "string",
          "lesson": "string"
        }
      ]
    }
  ],
  "sales_skills": [
    {
      "name": "string",
      "scenario": "string",
      "principle": "string",
      "how_to_apply": "string",
      "evidence": [
        {
          "turn_id": "string",
          "role": "agent | customer",
          "quote": "string",
          "lesson": "string"
        }
      ]
    }
  ],
  "reusable_scripts": [
    {
      "scenario": "string",
      "script": "string",
      "usage_notes": "string"
    }
  ],
  "coaching_playbook": [
    {
      "name": "string",
      "objective": "string",
      "steps": ["string"],
      "evaluation_criteria": ["string"]
    }
  ],
  "risk_boundaries": ["string"],
  "do_not_copy": ["string"],
  "evidence_index": [
    {
      "turn_id": "string",
      "role": "agent | customer",
      "quote": "string",
      "lesson": "string"
    }
  ],
  "next_practice_plan": ["string"]
}`;

export function buildDistillationUserPrompt(input: {
  skillDocument: string;
  transcript: CallTranscript;
  analysis?: AnalysisResult | null;
}): string {
  return `请根据以下材料进行优秀员工能力蒸馏，并返回严格 JSON。

【Skill 文档】
${input.skillDocument}

【优秀员工通话转写 JSON】
${JSON.stringify(input.transcript, null, 2)}

【可选通话分析结果】
${input.analysis ? JSON.stringify(input.analysis, null, 2) : "未提供"}`;
}
