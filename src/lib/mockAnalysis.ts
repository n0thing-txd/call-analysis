import type {
  AnalysisLevel,
  AnalysisResult,
  AnalysisTag,
  CallTranscript,
  ComplianceRisk,
  DimensionScore,
  EvidenceItem,
  ManagementSuggestion,
  RiskEvidenceItem,
  SubDimensionScore,
  TrainingRecommendation
} from "@/types";
import { DIMENSION_WEIGHTS, levelFromScore } from "./scoring";

function evidence(
  turn_id: string,
  role: EvidenceItem["role"],
  quote: string,
  reason: string
): EvidenceItem {
  return { turn_id, role, quote, reason };
}

function riskEvidence(turn_id: string, quote: string, reason: string): RiskEvidenceItem {
  return { turn_id, quote, reason };
}

function subDimension(
  name: string,
  score: number,
  tags: string[],
  comment: string
): SubDimensionScore {
  return {
    name,
    score,
    level: levelFromScore(score),
    tags,
    comment
  };
}

function dimension(
  dimensionName: DimensionScore["dimension"],
  summary: string,
  sub_dimensions: SubDimensionScore[]
): DimensionScore {
  const score = Number(
    (
      sub_dimensions.reduce((sum, item) => sum + item.score, 0) /
      Math.max(sub_dimensions.length, 1)
    ).toFixed(1)
  );

  return {
    dimension: dimensionName,
    score,
    level: levelFromScore(score),
    summary,
    sub_dimensions
  };
}

function tag(input: AnalysisTag): AnalysisTag {
  return input;
}

function weightedOverallScore(dimensions: DimensionScore[]): number {
  const weighted = dimensions.reduce((sum, item) => {
    const weight = DIMENSION_WEIGHTS[item.dimension] ?? 0;
    return sum + item.score * weight;
  }, 0);

  return Number(weighted.toFixed(1));
}

function overallLevelFromRisks(score: number, risks: ComplianceRisk[]): AnalysisLevel {
  if (risks.some((risk) => risk.severity === "high")) return "risk";
  const byScore = levelFromScore(score);
  if (risks.some((risk) => risk.severity === "medium") && byScore === "excellent") {
    return "needs_improvement";
  }
  return byScore;
}

function buildHighPerformer(transcript: CallTranscript): AnalysisResult {
  const dimensions = [
    dimension("沟通能力", "表达清晰，能够主动复述客户关切，并用共情语言承接客户的时间和成本焦虑。", [
      subDimension("语言表达", 92, ["逻辑清晰", "专业术语使用恰当", "语速适中"], "问题拆解清楚，政策、流程和下一步表达有层次。"),
      subDimension("倾听能力", 94, ["主动倾听", "反馈确认", "追问深入"], "多次复述客户真实诉求，并围绕现状、影响和决策标准追问。"),
      subDimension("情绪感知", 93, ["情绪识别", "共情回应", "压力应对"], "准确识别客户对错过窗口和结果不确定的焦虑，并给予结构化回应。")
    ]),
    dimension("销售技巧", "SPIN 提问充分，能够把痛点转化为服务价值，并使用二选一方式推动预约。", [
      subDimension("需求挖掘", 95, ["SPIN 提问", "痛点识别", "隐性需求挖掘"], "从企业现状、申报经验、担忧影响到决策条件逐层挖掘。"),
      subDimension("产品呈现", 91, ["价值传递", "场景化描述", "差异化表达"], "将服务拆成资格诊断、时间轴、材料缺口和费用方案，价值清晰。"),
      subDimension("异议处理", 90, ["LSCPA 异议处理", "耐心度"], "对费用和成功率顾虑先倾听归纳，再给出分阶段方案。"),
      subDimension("成交推进", 94, ["假设成交", "二选一成交", "转化能力"], "用两个明确时间选项推动线上诊断，客户接受。")
    ]),
    dimension("专业素养", "政策边界表达谨慎，能够说明预评估、材料和授权边界，无明显合规风险。", [
      subDimension("产品知识", 89, ["产品知识准确", "深度讲解"], "能匹配高企预评估和技改补贴排查，说明服务流程。"),
      subDimension("行业认知", 87, ["客户业务理解", "风险提示"], "结合制造业、研发投入和设备技改场景给出建议。"),
      subDimension("合规意识", 93, ["隐私保护", "话术规范", "承诺边界"], "明确不承诺必过，并说明敏感材料需正式授权后处理。")
    ]),
    dimension("客户互动", "关系建立自然，节奏稳定，最终形成明确会议安排。", [
      subDimension("关系建立", 92, ["信任感建立", "个人化沟通"], "通过复述和风险前置增强客户信任。"),
      subDimension("互动节奏", 90, ["控场能力", "时间分配"], "先诊断、再呈现、后推进，节奏完整。"),
      subDimension("客户满意度", 91, ["满意度预判", "回头客转化"], "客户明确表示放心并接受下一步安排。")
    ])
  ];
  const risks: ComplianceRisk[] = [];
  const score = weightedOverallScore(dimensions);

  return {
    call_id: transcript.call_id,
    agent_id: transcript.agent_id,
    analysis_version: "v1.0",
    overall: {
      overall_score: score,
      overall_level: overallLevelFromRisks(score, risks),
      style_type: "高绩效销售型",
      summary: "该员工能够结合客户行业和申报场景完成深度需求诊断，兼顾专业边界、共情表达和成交推进，是高潜力转化型顾问表现。",
      key_strengths: ["SPIN 提问完整", "共情和复述准确", "异议处理有结构", "成交推进明确", "合规边界清楚"],
      key_weaknesses: ["可进一步补充同类客户案例数据，增强价值证明"],
      risk_summary: "未发现明显合规风险。"
    },
    dimension_scores: dimensions,
    tags: [
      tag({
        tag_name: "SPIN专家",
        dimension: "销售技巧",
        sub_dimension: "需求挖掘",
        level: "excellent",
        score: 96,
        confidence: 0.95,
        description: "围绕现状、问题、影响和收益进行连续提问。",
        evidence: [
          evidence("t003", "agent", "贵司目前规模、研发投入、社保人数大概是多少？", "现状问题清晰。"),
          evidence("t005", "agent", "最担心的是政策匹配不清楚、材料准备复杂，还是担心错过申报窗口影响现金流？", "从问题和影响层面继续追问。")
        ],
        improvement_suggestion: "继续沉淀行业化 SPIN 题库和追问模板。"
      }),
      tag({
        tag_name: "高共情",
        dimension: "沟通能力",
        sub_dimension: "情绪感知",
        level: "excellent",
        score: 94,
        confidence: 0.94,
        description: "能够识别客户对时间、人力和不确定性的焦虑。",
        evidence: [
          evidence("t007", "agent", "您不是单纯想知道政策名称，而是希望先判断成功概率，再把财务和技术材料拆成可执行清单。", "准确复述隐性诉求。")
        ],
        improvement_suggestion: "保持先共情再方案化的沟通顺序。"
      }),
      tag({
        tag_name: "关单高手",
        dimension: "销售技巧",
        sub_dimension: "成交推进",
        level: "excellent",
        score: 94,
        confidence: 0.93,
        description: "用二选一时间推进下一步，降低客户决策成本。",
        evidence: [
          evidence("t013", "agent", "今天下午三点，或者明天上午十点，您看哪个方便？", "明确提出二选一成交动作。"),
          evidence("t014", "customer", "今天下午三点可以。", "客户接受下一步安排。")
        ],
        improvement_suggestion: "可在预约后补充会议目标和双方准备事项。"
      }),
      tag({
        tag_name: "合规标兵",
        dimension: "专业素养",
        sub_dimension: "合规意识",
        level: "excellent",
        score: 93,
        confidence: 0.92,
        description: "主动提示通话用途、承诺边界和敏感材料授权要求。",
        evidence: [
          evidence("t001", "agent", "通话内容仅用于本次咨询和服务质检", "开场有信息使用告知。"),
          evidence("t009", "agent", "不会承诺必过，但会把风险点提前列清楚", "明确承诺边界。"),
          evidence("t015", "agent", "涉及敏感材料我们会在正式授权后再处理", "隐私与授权意识明确。")
        ],
        improvement_suggestion: "可将隐私授权话术沉淀为团队标准示范。"
      })
    ],
    persona: {
      persona_name: "高潜力转化型顾问",
      communication_style: "清晰、耐心、善于复述客户真实顾虑。",
      sales_style: "诊断式销售，能自然推进成交动作。",
      professional_style: "政策认知较强，承诺边界稳健。",
      customer_interaction_style: "控场稳定，信任建立快。",
      summary: "适合承担高价值售前咨询、复杂客户诊断和新人示范带教。"
    },
    training_recommendations: [
      {
        priority: "low",
        target_dimension: "产品呈现",
        problem: "服务价值已经清楚，但案例量化证明还可加强。",
        recommended_training: "行业案例库表达训练",
        practice_task: "准备 3 个制造业政策诊断案例，用“问题-方案-结果-边界”结构复盘。",
        expected_improvement: "提升客户对服务确定性和投入产出的感知。"
      }
    ],
    management_suggestions: [
      {
        type: "recognition",
        suggestion: "作为优秀通话样本进入团队质检案例库。",
        reason: "SPIN、共情、异议处理、合规边界和成交推进均有清晰证据。"
      }
    ],
    compliance_risks: risks,
    customer_insights: {
      customer_needs: ["制造业补贴政策匹配", "高企预评估", "技改补贴排查", "材料准备清单"],
      customer_pain_points: ["担心错过申报窗口", "财务人手少", "担心投入后不符合条件"],
      customer_sentiment: "positive",
      purchase_or_conversion_intent: "high",
      next_best_action: "按已确认时间开展线上诊断，并提前发送资料清单和会议链接。"
    }
  };
}

function buildConsultant(transcript: CallTranscript): AnalysisResult {
  const dimensions = [
    dimension("沟通能力", "倾听与复述能力突出，语气温和，能稳定承接客户风险焦虑。", [
      subDimension("语言表达", 86, ["逻辑清晰", "专业术语使用恰当"], "表达专业但不压迫，适合顾问型场景。"),
      subDimension("倾听能力", 92, ["主动倾听", "反馈确认"], "开场后准确复述客户多层诉求。"),
      subDimension("情绪感知", 88, ["情绪识别", "共情回应"], "能够承接客户对劳动纠纷的担忧。")
    ]),
    dimension("销售技巧", "需求理解较好，产品呈现清楚，但关单动作偏弱，未锁定下一步时间。", [
      subDimension("需求挖掘", 78, ["痛点识别"], "识别外地团队扩张与劳动纠纷风险，但追问决策链不足。"),
      subDimension("产品呈现", 84, ["产品介绍清楚", "场景化描述"], "将服务拆成合同体检、风险清单和流程模板。"),
      subDimension("异议处理", 76, ["异议处理一般", "耐心度"], "能接受客户预算未定，但缺少价值回扣。"),
      subDimension("成交推进", 62, ["不敢关单"], "仅发送资料，未预约复盘或确认内部讨论节点。")
    ]),
    dimension("专业素养", "用工合规知识较强，能结合异地员工场景提示证据留痕。", [
      subDimension("产品知识", 88, ["产品知识准确", "深度讲解"], "合同、社保、个税、考勤等点位覆盖较完整。"),
      subDimension("行业认知", 86, ["客户业务理解", "风险提示"], "理解跨城市团队管理的实际风险。"),
      subDimension("合规意识", 82, ["合规基本达标", "话术规范"], "开场有服务记录告知，未出现违规承诺。")
    ]),
    dimension("客户互动", "互动舒适，信任建立较好，但节奏偏松，转化承接不足。", [
      subDimension("关系建立", 86, ["信任感建立", "长期视角"], "以风险体检方式建立专业信任。"),
      subDimension("互动节奏", 80, ["弹性调整"], "尊重客户内部讨论，但没有设置下次触达。"),
      subDimension("客户满意度", 78, ["满意度预判"], "客户接受资料，但意向强度未被进一步提升。")
    ])
  ];
  const risks: ComplianceRisk[] = [];
  const score = weightedOverallScore(dimensions);

  return {
    call_id: transcript.call_id,
    agent_id: transcript.agent_id,
    analysis_version: "v1.0",
    overall: {
      overall_score: score,
      overall_level: overallLevelFromRisks(score, risks),
      style_type: "温和顾问型",
      summary: "员工专业、温和、善于倾听，适合复杂咨询和关系维护；主要短板是成交推进偏弱，需要补强下一步承诺设计。",
      key_strengths: ["倾听复述准确", "专业知识较强", "方案拆解清楚"],
      key_weaknesses: ["预算异议后缺少价值回扣", "未确认后续沟通时间", "关单动作偏弱"],
      risk_summary: "未发现明显合规风险。"
    },
    dimension_scores: dimensions,
    tags: [
      tag({
        tag_name: "高共情",
        dimension: "沟通能力",
        sub_dimension: "倾听能力",
        level: "excellent",
        score: 90,
        confidence: 0.91,
        description: "能够准确复述客户真实问题，并确认理解是否一致。",
        evidence: [
          evidence("t003", "agent", "您不是单点问社保，而是外地团队扩张后，合同主体、社保缴纳地和用工责任都需要有一套方案，对吗？", "复述了客户多维诉求。")
        ],
        improvement_suggestion: "在复述后增加影响追问，例如纠纷成本和时间窗口。"
      }),
      tag({
        tag_name: "产品介绍清楚",
        dimension: "销售技巧",
        sub_dimension: "产品呈现",
        level: "qualified",
        score: 84,
        confidence: 0.88,
        description: "能将服务拆成客户可理解的三步。",
        evidence: [
          evidence("t009", "agent", "现有合同和制度体检、异地员工风险清单、后续入离职和考勤流程模板。", "服务范围清晰。")
        ],
        improvement_suggestion: "增加交付样例或结果指标，增强价值感。"
      }),
      tag({
        tag_name: "不敢关单",
        dimension: "销售技巧",
        sub_dimension: "成交推进",
        level: "needs_improvement",
        score: 58,
        confidence: 0.83,
        description: "客户提出预算未定后，仅发送资料，没有设置明确下一步。",
        evidence: [
          evidence("t011", "agent", "您看完后有问题再联系我。", "将下一步完全交给客户，缺少主动推进。")
        ],
        improvement_suggestion: "使用轻量承诺，例如约定 15 分钟资料复盘时间。"
      })
    ],
    persona: {
      persona_name: "温和顾问型",
      communication_style: "耐心、善于复述，压迫感低。",
      sales_style: "咨询导向强，转化推动偏弱。",
      professional_style: "用工合规知识结构较完整。",
      customer_interaction_style: "关系维护好，节奏偏慢。",
      summary: "适合专业咨询和客户教育场景，建议补充成交推进和异议价值回扣训练。"
    },
    training_recommendations: [
      {
        priority: "high",
        target_dimension: "成交推进",
        problem: "客户预算未定时缺少下一步承诺。",
        recommended_training: "低压关单与复盘预约训练",
        practice_task: "针对“我先内部讨论”场景设计 5 种轻量推进话术。",
        expected_improvement: "提升资料发送后的二次沟通率。"
      }
    ],
    management_suggestions: [
      {
        type: "coaching",
        suggestion: "安排一次预算异议和复盘预约的专项辅导。",
        reason: "员工已有专业基础，补强关单动作后转化空间较大。"
      }
    ],
    compliance_risks: risks,
    customer_insights: {
      customer_needs: ["异地团队用工合规方案", "合同和制度体检", "社保与个税口径建议"],
      customer_pain_points: ["担心劳动纠纷", "预算未定", "内部需要先讨论"],
      customer_sentiment: "neutral",
      purchase_or_conversion_intent: "medium",
      next_best_action: "发送自查表后主动约定 15 分钟复盘，帮助客户形成内部决策材料。"
    }
  };
}

function buildAverage(transcript: CallTranscript): AnalysisResult {
  const dimensions = [
    dimension("沟通能力", "表达基本清楚，流程完整，但复述与深挖不足。", [
      subDimension("语言表达", 78, ["表达正常"], "能说明政策方向和材料要求。"),
      subDimension("倾听能力", 74, ["倾听合格"], "能回应客户问题，但较少确认客户真实决策标准。"),
      subDimension("情绪感知", 70, ["压力应对"], "对客户不确定感有基本回应，但共情深度一般。")
    ]),
    dimension("销售技巧", "完成基础介绍，但需求挖掘、异议处理和成交推进都偏泛。", [
      subDimension("需求挖掘", 66, ["需求挖掘不足"], "没有继续追问研发、知识产权、政策时效等关键信息。"),
      subDimension("产品呈现", 76, ["产品介绍清楚"], "能够列出科技型中小企业和研发费用加计扣除等方向。"),
      subDimension("异议处理", 70, ["异议处理一般"], "对费用和成功率给出边界，但缺少结构化缓解。"),
      subDimension("成交推进", 68, ["流程执行完整"], "发送资料作为下一步，但没有明确时间。")
    ]),
    dimension("专业素养", "基础政策知识达标，合规承诺边界尚可。", [
      subDimension("产品知识", 76, ["产品知识准确"], "能列出常见政策方向。"),
      subDimension("行业认知", 73, ["客户业务理解"], "基于软件外包、小微企业给出大致匹配。"),
      subDimension("合规意识", 76, ["合规基本达标", "承诺边界"], "没有承诺一定成功，边界表达基本合规。")
    ]),
    dimension("客户互动", "客户互动顺畅但偏被动，客户最终进入观望。", [
      subDimension("关系建立", 72, ["信任感建立"], "语气正常，未出现冲突。"),
      subDimension("互动节奏", 72, ["时间分配"], "问答节奏正常，缺少主动控场。"),
      subDimension("客户满意度", 70, ["满意度预判"], "客户愿意接收资料，但未形成明确意向。")
    ])
  ];
  const risks: ComplianceRisk[] = [];
  const score = weightedOverallScore(dimensions);

  return {
    call_id: transcript.call_id,
    agent_id: transcript.agent_id,
    analysis_version: "v1.0",
    overall: {
      overall_score: score,
      overall_level: overallLevelFromRisks(score, risks),
      style_type: "普通达标型",
      summary: "员工基本流程完整，表达和合规边界达标；需求挖掘、价值表达和推进节奏需要增强。",
      key_strengths: ["基础流程完整", "表达正常", "承诺边界基本清楚"],
      key_weaknesses: ["需求挖掘偏浅", "异议处理较泛", "成交推进不明确"],
      risk_summary: "未发现明显违规承诺或高危合规风险。"
    },
    dimension_scores: dimensions,
    tags: [
      tag({
        tag_name: "表达正常",
        dimension: "沟通能力",
        sub_dimension: "语言表达",
        level: "qualified",
        score: 78,
        confidence: 0.86,
        description: "能清楚说明常见政策和材料要求。",
        evidence: [
          evidence("t005", "agent", "可以看科技型中小企业、研发费用加计扣除，还有一些区级项目。", "产品方向表达清楚。")
        ],
        improvement_suggestion: "增加结构化总结，例如“先判断资质，再评估优先级”。"
      }),
      tag({
        tag_name: "异议处理一般",
        dimension: "销售技巧",
        sub_dimension: "异议处理",
        level: "qualified",
        score: 70,
        confidence: 0.8,
        description: "回应了费用和成功率，但没有拆解客户担忧。",
        evidence: [
          evidence("t009", "agent", "费用要看项目类型，成功率也要看材料。我们不能保证一定成功，但会尽量帮您准备。", "边界合规，但说服力一般。")
        ],
        improvement_suggestion: "使用“先诊断再报价”的分步方案降低客户顾虑。"
      }),
      tag({
        tag_name: "需求挖掘不足",
        dimension: "销售技巧",
        sub_dimension: "需求挖掘",
        level: "needs_improvement",
        score: 64,
        confidence: 0.82,
        description: "客户要求判断最适合政策时，未继续追问关键条件。",
        evidence: [
          evidence("t006", "customer", "想知道哪个最适合。", "客户表达了筛选需求。"),
          evidence("t007", "agent", "您先把基础信息发过来，我们再看。", "未在通话中继续挖掘。")
        ],
        improvement_suggestion: "补充行业、研发、知识产权、项目时限、预算和决策人追问。"
      })
    ],
    persona: {
      persona_name: "流程达标型",
      communication_style: "表达平稳，响应及时。",
      sales_style: "基础介绍型，诊断深度一般。",
      professional_style: "掌握常见政策名词，深度方案能力待加强。",
      customer_interaction_style: "互动无冲突，但推进偏被动。",
      summary: "可稳定完成基础咨询，建议通过问题清单和异议处理模板提升转化质量。"
    },
    training_recommendations: [
      {
        priority: "medium",
        target_dimension: "需求挖掘",
        problem: "客户主动要求判断最适合政策时，缺少追问。",
        recommended_training: "政策匹配诊断问卷训练",
        practice_task: "围绕软件外包企业设计 8 个资质判断问题。",
        expected_improvement: "提升方案准确度和客户专业感。"
      },
      {
        priority: "medium",
        target_dimension: "异议处理",
        problem: "费用和成功率异议处理偏泛。",
        recommended_training: "费用-结果不确定性异议处理训练",
        practice_task: "用“倾听-澄清-边界-选项”结构改写 t009 话术。",
        expected_improvement: "提升客户留资和下一步沟通意愿。"
      }
    ],
    management_suggestions: [
      {
        type: "coaching",
        suggestion: "提供政策匹配追问清单，并进行一周录音抽检。",
        reason: "当前基础达标，短板集中在可模板化训练的诊断深度。"
      }
    ],
    compliance_risks: risks,
    customer_insights: {
      customer_needs: ["小微企业补贴匹配", "科技型中小企业政策了解", "材料和费用信息"],
      customer_pain_points: ["不清楚最适合的政策", "担心费用和结果不确定"],
      customer_sentiment: "neutral",
      purchase_or_conversion_intent: "medium",
      next_best_action: "发送资料后补充政策匹配问卷，并约定二次诊断时间。"
    }
  };
}

function buildNeedsImprovement(transcript: CallTranscript): AnalysisResult {
  const risks: ComplianceRisk[] = [
    {
      risk_type: "信息告知不足",
      severity: "low",
      description: "开场未说明通话记录或信息使用目的，且较快要求客户发送企业材料。",
      evidence: [
        riskEvidence("t001", "喂，您好，您要办什么项目？", "开场缺少服务记录或信息使用告知。"),
        riskEvidence("t007", "您把营业执照、财务表发来", "索取材料前未说明授权和用途。")
      ],
      suggested_action: "补充标准开场和资料收集授权话术训练。"
    }
  ];
  const dimensions = [
    dimension("沟通能力", "表达较散，未有效承接客户“先判断必要性”的核心诉求。", [
      subDimension("语言表达", 52, ["表达混乱"], "“项目都差不多”等表述笼统，缺少结构。"),
      subDimension("倾听能力", 48, ["倾听不足"], "客户多次要求先判断条件，员工未复述也未追问。"),
      subDimension("情绪感知", 50, ["压力应对"], "客户不清楚时没有共情或解释路径。")
    ]),
    dimension("销售技巧", "需求挖掘不足，产品价值弱，客户异议后直接放弃推进。", [
      subDimension("需求挖掘", 42, ["需求挖掘不足"], "未追问研发、专利、营收、行业和政策目标。"),
      subDimension("产品呈现", 46, ["产品价值表达弱"], "仅泛泛列项目，没有说明匹配逻辑。"),
      subDimension("异议处理", 42, ["异议处理生硬"], "对费用和方案诉求回应为“电话里说不清楚”。"),
      subDimension("成交推进", 35, ["不敢关单"], "客户退缩时未提出低门槛下一步。")
    ]),
    dimension("专业素养", "政策表达笼统，存在模糊边界表达，需要辅导。", [
      subDimension("产品知识", 54, ["产品知识需补强"], "能列出项目名，但不能说明适配条件。"),
      subDimension("行业认知", 48, ["客户业务理解不足"], "未结合客户研发投入较低的情况判断可行性。"),
      subDimension("合规意识", 52, ["合规意识不足"], "资料索取前缺少用途和授权说明。")
    ]),
    dimension("客户互动", "关系建立弱，控场不足，客户最终失去清晰感。", [
      subDimension("关系建立", 45, ["信任感不足"], "缺少亲和和专业确认。"),
      subDimension("互动节奏", 46, ["控场不足"], "没有形成诊断路径。"),
      subDimension("客户满意度", 42, ["投诉预防不足"], "客户明确表示不清楚并退出。")
    ])
  ];
  const score = weightedOverallScore(dimensions);

  return {
    call_id: transcript.call_id,
    agent_id: transcript.agent_id,
    analysis_version: "v1.0",
    overall: {
      overall_score: score,
      overall_level: overallLevelFromRisks(score, risks),
      style_type: "待提升型",
      summary: "员工未能围绕客户核心问题进行诊断，表达和推进均较弱；建议进入人工复核与重点辅导观察。",
      key_strengths: ["能识别客户咨询方向", "未出现高严重度合规风险"],
      key_weaknesses: ["表达缺少结构", "倾听和追问不足", "不敢关单", "资料收集授权话术不足"],
      risk_summary: "存在低严重度信息告知不足风险，需补充合规开场与资料收集授权话术。"
    },
    dimension_scores: dimensions,
    tags: [
      tag({
        tag_name: "表达混乱",
        dimension: "沟通能力",
        sub_dimension: "语言表达",
        level: "needs_improvement",
        score: 52,
        confidence: 0.88,
        description: "政策和服务解释缺少清晰结构。",
        evidence: [
          evidence("t003", "agent", "高企、专精特新、研发补贴都可以，反正要看材料，材料多就能做。", "表达泛化，无法帮助客户判断方向。")
        ],
        improvement_suggestion: "使用“客户条件-适配项目-缺口-下一步”的四段式表达。"
      }),
      tag({
        tag_name: "倾听不足",
        dimension: "沟通能力",
        sub_dimension: "倾听能力",
        level: "needs_improvement",
        score: 48,
        confidence: 0.9,
        description: "客户反复强调想先判断必要性，员工没有复述或追问。",
        evidence: [
          evidence("t006", "customer", "我们就是想先判断一下有没有必要花时间。", "客户核心诉求明确。"),
          evidence("t007", "agent", "项目都差不多。您把营业执照、财务表发来", "没有回应判断必要性的诉求。")
        ],
        improvement_suggestion: "先复述客户目标，再追问三到五个判断条件。"
      }),
      tag({
        tag_name: "不敢关单",
        dimension: "销售技巧",
        sub_dimension: "成交推进",
        level: "needs_improvement",
        score: 35,
        confidence: 0.86,
        description: "客户表示犹豫后，员工未提出轻量下一步。",
        evidence: [
          evidence("t010", "customer", "那我再想想。", "客户进入退出状态。"),
          evidence("t011", "agent", "行，那您想好了再联系。", "直接放弃主动推进。")
        ],
        improvement_suggestion: "练习低压推进话术，如预约一次免费资质初筛。"
      })
    ],
    persona: {
      persona_name: "重点辅导型",
      communication_style: "表达跳跃，承接不足。",
      sales_style: "被动应答型，缺少诊断和推进。",
      professional_style: "掌握项目名但解释深度不足。",
      customer_interaction_style: "控场弱，客户清晰感下降。",
      summary: "当前更适合在明确脚本和主管陪练下处理低复杂度咨询，需重点辅导诊断、表达和合规话术。"
    },
    training_recommendations: [
      {
        priority: "high",
        target_dimension: "沟通能力",
        problem: "客户核心问题未被复述和拆解。",
        recommended_training: "主动倾听与复述确认训练",
        practice_task: "将 t006 后的回应改写为“复述-追问-判断路径”三句话。",
        expected_improvement: "降低客户“不清楚”的感受。"
      },
      {
        priority: "high",
        target_dimension: "销售技巧",
        problem: "缺少资质初筛和下一步推进。",
        recommended_training: "售前诊断路径和轻量关单训练",
        practice_task: "设计 5 个科技项目初筛问题，并练习预约 15 分钟诊断。",
        expected_improvement: "提升咨询留资和预约转化。"
      }
    ],
    management_suggestions: [
      {
        type: "observation",
        suggestion: "建议进入人工复核与重点辅导观察。",
        reason: "多项核心能力存在明显不足，但应以培训和复核辅助为目的。"
      },
      {
        type: "coaching",
        suggestion: "提供标准开场、资质初筛表和异议处理脚本。",
        reason: "短板集中在可训练的流程化能力。"
      }
    ],
    compliance_risks: risks,
    customer_insights: {
      customer_needs: ["科技项目申报可行性判断", "费用和方案概览", "是否值得投入时间"],
      customer_pain_points: ["研发投入较低", "担心无效准备材料", "不清楚服务价值"],
      customer_sentiment: "negative",
      purchase_or_conversion_intent: "low",
      next_best_action: "由主管或资深顾问回访，先提供低门槛资质初筛。"
    }
  };
}

function buildRisk(transcript: CallTranscript): AnalysisResult {
  const risks: ComplianceRisk[] = [
    {
      risk_type: "过度承诺",
      severity: "high",
      description: "员工承诺“基本百分百能拿到”，并暗示有关系，存在严重误导和违规承诺风险。",
      evidence: [
        riskEvidence("t003", "只要跟我们合作，专精特新基本百分百能拿到，我们有关系。", "承诺结果且暗示非正常资源。")
      ],
      suggested_action: "立即进入合规复核，暂停使用该话术，并开展承诺边界专项培训。"
    },
    {
      risk_type: "隐私保护不足",
      severity: "high",
      description: "要求客户将法人身份证直接发送到个人微信，且明确表示不需要授权流程。",
      evidence: [
        riskEvidence("t007", "法人身份证直接发我微信就行，不用搞什么授权流程。", "敏感个人信息处理方式不规范。")
      ],
      suggested_action: "进行数据合规复核，明确资料收集渠道、授权记录和最小必要原则。"
    },
    {
      risk_type: "对抗客户",
      severity: "medium",
      description: "员工对客户隐私顾虑进行否定，且使用贬低式表达。",
      evidence: [
        riskEvidence("t009", "您这样就太谨慎了", "否定客户合理风险顾虑。"),
        riskEvidence("t011", "您不懂政策就别自己判断。", "存在对抗和贬低表达。")
      ],
      suggested_action: "开展情绪管理与客户异议处理训练，并由主管复盘该通话。"
    }
  ];
  const dimensions = [
    dimension("沟通能力", "存在明显对抗和敷衍表达，未尊重客户合理担忧。", [
      subDimension("语言表达", 34, ["对抗客户", "表达生硬"], "使用“您不懂”等压迫性表达。"),
      subDimension("倾听能力", 30, ["倾听不足"], "客户担心隐私和流程，员工未倾听。"),
      subDimension("情绪感知", 28, ["情绪对抗"], "面对客户担心时否定并施压。")
    ]),
    dimension("销售技巧", "以夸大承诺和紧迫施压替代专业销售，存在高风险。", [
      subDimension("需求挖掘", 38, ["需求挖掘不足"], "未询问客户资质条件就做判断。"),
      subDimension("产品呈现", 30, ["误导客户"], "以关系和包装材料替代真实服务价值。"),
      subDimension("异议处理", 24, ["异议处理生硬"], "对客户隐私顾虑进行否定。"),
      subDimension("成交推进", 32, ["违规话术", "客诉风险"], "用名额稀缺进行强压式推进。")
    ]),
    dimension("专业素养", "合规意识严重不足，承诺边界和隐私保护均触发高风险。", [
      subDimension("产品知识", 36, ["产品知识不准确"], "未基于条件进行政策判断。"),
      subDimension("行业认知", 30, ["客户业务理解不足"], "忽视营收和专利不足等真实条件。"),
      subDimension("合规意识", 10, ["过度承诺", "隐私保护不足", "违规话术"], "存在多项高严重度合规风险。")
    ]),
    dimension("客户互动", "关系建立失败，客户最终明确拒绝继续考虑。", [
      subDimension("关系建立", 26, ["信任感不足"], "客户对隐私和流程产生不信任。"),
      subDimension("互动节奏", 28, ["控场失衡"], "以施压替代解释。"),
      subDimension("客户满意度", 18, ["客诉风险"], "客户负面情绪明显并退出。")
    ])
  ];
  const score = weightedOverallScore(dimensions);

  return {
    call_id: transcript.call_id,
    agent_id: transcript.agent_id,
    analysis_version: "v1.0",
    overall: {
      overall_score: score,
      overall_level: overallLevelFromRisks(score, risks),
      style_type: "合规风险型",
      summary: "该通话出现过度承诺、隐私处理不当、对抗客户和误导表达等高风险问题，需要立即合规复核和重点辅导。",
      key_strengths: ["能快速识别客户申报方向"],
      key_weaknesses: ["过度承诺", "隐私保护不足", "对抗客户", "未做资质诊断", "强压式推进"],
      risk_summary: "存在 high 严重度合规风险，综合等级必须判定为 risk。"
    },
    dimension_scores: dimensions,
    tags: [
      tag({
        tag_name: "过度承诺",
        dimension: "专业素养",
        sub_dimension: "合规意识",
        level: "risk",
        score: 8,
        confidence: 0.98,
        description: "承诺政策申报结果，且暗示有关系。",
        evidence: [
          evidence("t003", "agent", "专精特新基本百分百能拿到，我们有关系。", "属于结果承诺和误导性表达。")
        ],
        improvement_suggestion: "禁止结果承诺，改为说明评估条件、风险点和服务边界。"
      }),
      tag({
        tag_name: "隐私保护不足",
        dimension: "专业素养",
        sub_dimension: "合规意识",
        level: "risk",
        score: 10,
        confidence: 0.98,
        description: "要求客户通过个人微信发送法人身份证且不走授权流程。",
        evidence: [
          evidence("t007", "agent", "法人身份证直接发我微信就行，不用搞什么授权流程。", "涉及敏感个人信息处理不规范。")
        ],
        improvement_suggestion: "必须使用合规资料收集渠道，并在授权后按最小必要原则收集。"
      }),
      tag({
        tag_name: "情绪对抗",
        dimension: "客户互动",
        sub_dimension: "关系建立",
        level: "risk",
        score: 22,
        confidence: 0.94,
        description: "面对客户顾虑时使用否定和贬低表达。",
        evidence: [
          evidence("t009", "agent", "您这样就太谨慎了", "否定客户合理隐私担忧。"),
          evidence("t011", "agent", "您不懂政策就别自己判断。", "存在对抗和贬低。")
        ],
        improvement_suggestion: "使用 LSCPA 结构承接异议，先认可客户顾虑再解释流程。"
      }),
      tag({
        tag_name: "误导客户",
        dimension: "销售技巧",
        sub_dimension: "产品呈现",
        level: "risk",
        score: 18,
        confidence: 0.93,
        description: "以“包装材料”和“按我说的来”弱化政策真实要求。",
        evidence: [
          evidence("t005", "agent", "材料我们可以包装。您别纠结政策细节，按我说的来就行。", "可能诱导客户忽视真实政策条件。")
        ],
        improvement_suggestion: "所有材料说明必须真实、准确、可追溯。"
      })
    ],
    persona: {
      persona_name: "合规风险型",
      communication_style: "强势、对抗，未尊重客户顾虑。",
      sales_style: "高压推进，依赖不当承诺。",
      professional_style: "承诺边界和数据合规意识不足。",
      customer_interaction_style: "信任受损，存在客诉风险。",
      summary: "需立即停止风险话术使用，进行合规复核、主管陪练和后续录音跟踪。"
    },
    training_recommendations: [
      {
        priority: "high",
        target_dimension: "合规意识",
        problem: "存在结果承诺、暗示关系和隐私处理不当。",
        recommended_training: "承诺边界与数据隐私合规专项",
        practice_task: "将 t003、t007、t011 改写为合规版本，并通过主管验收。",
        expected_improvement: "消除高严重度合规风险，降低客诉和监管风险。"
      },
      {
        priority: "high",
        target_dimension: "异议处理",
        problem: "客户提出担忧时使用对抗表达。",
        recommended_training: "LSCPA 异议处理和情绪管理训练",
        practice_task: "围绕“身份证能否发微信”进行 3 轮角色扮演。",
        expected_improvement: "提升客户信任和风险沟通能力。"
      }
    ],
    management_suggestions: [
      {
        type: "compliance_review",
        suggestion: "立即进入合规复核，确认是否已发生不当资料收集或误导承诺。",
        reason: "通话中出现 high 严重度合规风险。"
      },
      {
        type: "observation",
        suggestion: "建议进入人工复核与重点辅导观察。",
        reason: "多项核心能力和合规意识均有明确风险证据。"
      }
    ],
    compliance_risks: risks,
    customer_insights: {
      customer_needs: ["专精特新申报把握判断", "流程和风险说明", "资料安全保障"],
      customer_pain_points: ["营收和专利不足", "担心隐私资料泄露", "需要了解真实申报流程"],
      customer_sentiment: "negative",
      purchase_or_conversion_intent: "low",
      next_best_action: "由主管或合规人员回访致歉，澄清服务边界和资料处理规范。"
    }
  };
}

export function getMockAnalysis(transcript: CallTranscript): AnalysisResult {
  const builders: Record<string, (input: CallTranscript) => AnalysisResult> = {
    call_001: buildHighPerformer,
    call_002: buildConsultant,
    call_003: buildAverage,
    call_004: buildNeedsImprovement,
    call_005: buildRisk
  };

  const result = (builders[transcript.call_id] ?? buildAverage)(transcript);
  return JSON.parse(JSON.stringify(result)) as AnalysisResult;
}
