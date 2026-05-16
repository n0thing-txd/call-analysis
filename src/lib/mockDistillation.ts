import type { CallTranscript, DistillationEvidence, DistillationResult } from "@/types";

function firstAgentTurn(transcript: CallTranscript) {
  return transcript.turns.find((turn) => turn.role === "agent") ?? transcript.turns[0];
}

function evidence(
  turn_id: string,
  role: DistillationEvidence["role"],
  quote: string,
  lesson: string
): DistillationEvidence {
  return { turn_id, role, quote, lesson };
}

export function getMockDistillation(transcript: CallTranscript): DistillationResult {
  const first = firstAgentTurn(transcript);
  const e1 = evidence(
    first.turn_id,
    first.role,
    first.text,
    "从客户当前话题切入，先承接上下文，再进入业务判断，适合沉淀为开场承接动作。"
  );

  const agentTurns = transcript.turns.filter((turn) => turn.role === "agent");
  const progressTurn = agentTurns.find((turn) => /合同|款|流程|时间|安排|发/.test(turn.text)) ?? first;
  const e2 = evidence(
    progressTurn.turn_id,
    progressTurn.role,
    progressTurn.text,
    "将下一步动作具体化，帮助客户明确后续要等什么、做什么。"
  );

  return {
    distillation_version: "v1.0",
    source_call_id: transcript.call_id,
    source_agent_id: transcript.agent_id,
    skill_document_summary:
      "本次 mock 蒸馏依据默认 skill 文档，重点提炼优秀员工的承接、诊断、解释和推进动作。",
    excellence_profile: {
      profile_name: "稳健推进型顾问",
      summary:
        "该员工在对话中以承接客户上下文、解释价格/流程差异、推进合同和款项流程为主，适合提炼为流程推进类话术样本。",
      communication_traits: ["能顺着客户前序材料沟通", "口语化承接自然", "愿意补充发送材料"],
      sales_traits: ["能围绕报价差异解释原因", "能推动合同和款项流程", "能给客户下一步预期"],
      professional_traits: ["能识别机构、报价、流程等业务要素", "表达中保留一定边界，没有直接承诺结果"]
    },
    speech_patterns: [
      {
        name: "先承接历史材料，再进入判断",
        scenario: "客户曾经发送资料或报价截图，需要继续跟进时",
        principle: "先说明自己看过客户材料，再把当前判断接上，降低客户重复解释成本。",
        how_to_apply:
          "新人可使用“我看了您之前发的材料，当前关键点是...，我先帮您确认...”结构。",
        evidence: [e1]
      },
      {
        name: "用流程语言降低等待焦虑",
        scenario: "合同、付款或内部审批需要等待时",
        principle: "把等待原因解释为流程节点，而不是简单说“等一下”。",
        how_to_apply:
          "新人可使用“这一步还需要走流程，预计会晚一点，我会在完成后同步您”结构。",
        evidence: [e2]
      }
    ],
    sales_skills: [
      {
        name: "价格差异解释",
        scenario: "客户比较不同机构报价时",
        principle: "解释价格差异来自机构层级、转手环节或服务范围，不直接贬低对方。",
        how_to_apply:
          "先认可客户关注价格，再说明差异来源，最后给出选择建议或下一步确认动作。",
        evidence: [e2]
      }
    ],
    reusable_scripts: [
      {
        scenario: "客户发来报价后跟进",
        script:
          "我看了您之前发来的报价和材料，当前价格整体是比较合适的。为了避免中间环节导致成本上升，我建议先确认机构和服务范围，再决定是否推进合同。",
        usage_notes: "适用于报价比较场景，不能替代正式合同条款或合规审核。"
      },
      {
        scenario: "合同/款项流程需要等待",
        script:
          "合同和款项这一步还需要走内部流程，可能会晚一点。我这边会继续盯着，流程完成后第一时间同步给您。",
        usage_notes: "适用于流程等待，不要承诺具体完成时间，除非已有确定依据。"
      }
    ],
    coaching_playbook: [
      {
        name: "材料承接三句式",
        objective: "训练新人从客户已有材料自然进入业务判断。",
        steps: ["复述客户已发材料", "指出当前判断关键点", "给出下一步确认动作"],
        evaluation_criteria: ["是否减少客户重复解释", "是否能说清关键点", "是否有明确下一步"]
      }
    ],
    risk_boundaries: [
      "不要把“价格合适”表达成绝对最低价或保证结果。",
      "涉及合同和款项时，应以正式合同和公司流程为准。",
      "如果需要客户提供敏感资料，应补充授权和用途说明。"
    ],
    do_not_copy: [
      "不要照搬过多口头填充词，例如“那个”“嗯嗯”“好嘞”连续堆叠。",
      "不要在未确认身份和授权时索取敏感材料。"
    ],
    evidence_index: [e1, e2],
    next_practice_plan: [
      "选取 3 段报价比较场景，练习“承接-解释-推进”结构。",
      "将合同等待场景改写为 2 个更清晰、更合规的版本。",
      "主管抽查新人话术中是否保留承诺边界。"
    ]
  };
}
