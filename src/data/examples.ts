import type { CallTranscript } from "@/types";

export const exampleCalls = [
  {
    call_id: "call_001",
    agent_id: "agent_001",
    agent_name: "张晴",
    customer_id: "customer_001",
    business_type: "企业服务咨询",
    call_time: "2026-05-07 10:30:00",
    duration_seconds: 620,
    metadata: {
      channel: "phone",
      scenario: "售前转化",
      region: "江苏",
      asr_engine: "mock"
    },
    turns: [
      {
        turn_id: "t001",
        role: "agent",
        speaker: "客服",
        start_ms: 0,
        end_ms: 5200,
        text: "您好，我是企业服务顾问张晴。为保护您的信息，通话内容仅用于本次咨询和服务质检，请问今天主要想了解哪方面？",
        asr_confidence: 0.97
      },
      {
        turn_id: "t002",
        role: "customer",
        speaker: "客户",
        start_ms: 5400,
        end_ms: 11100,
        text: "我们是做精密零部件的，想了解制造业企业有没有合适的补贴政策。",
        asr_confidence: 0.96
      },
      {
        turn_id: "t003",
        role: "agent",
        speaker: "客服",
        start_ms: 11300,
        end_ms: 22000,
        text: "明白。先确认一下现状：贵司目前规模、研发投入、社保人数大概是多少？之前是否申报过高企、专精特新或技改类项目？",
        asr_confidence: 0.96
      },
      {
        turn_id: "t004",
        role: "customer",
        speaker: "客户",
        start_ms: 22300,
        end_ms: 33800,
        text: "社保有八十多人，去年研发费用大概三百多万，高企还没做过，技改设备今年刚买了一批。",
        asr_confidence: 0.94
      },
      {
        turn_id: "t005",
        role: "agent",
        speaker: "客服",
        start_ms: 34000,
        end_ms: 47800,
        text: "这几个条件比较关键。您现在最担心的是政策匹配不清楚、材料准备复杂，还是担心错过申报窗口影响现金流？",
        asr_confidence: 0.95
      },
      {
        turn_id: "t006",
        role: "customer",
        speaker: "客户",
        start_ms: 48100,
        end_ms: 59000,
        text: "主要是错过时间。我们财务人手少，怕材料弄半天最后不符合。",
        asr_confidence: 0.95
      },
      {
        turn_id: "t007",
        role: "agent",
        speaker: "客服",
        start_ms: 59200,
        end_ms: 74800,
        text: "理解，您不是单纯想知道政策名称，而是希望先判断成功概率，再把财务和技术材料拆成可执行清单，减少无效投入。",
        asr_confidence: 0.96
      },
      {
        turn_id: "t008",
        role: "customer",
        speaker: "客户",
        start_ms: 75100,
        end_ms: 80100,
        text: "对，就是这个意思。",
        asr_confidence: 0.98
      },
      {
        turn_id: "t009",
        role: "agent",
        speaker: "客服",
        start_ms: 80400,
        end_ms: 99800,
        text: "按您描述，建议优先做高企预评估和设备技改补贴排查。我们的服务会先做资格诊断，再给申报时间轴、材料缺口和费用方案，不会承诺必过，但会把风险点提前列清楚。",
        asr_confidence: 0.95
      },
      {
        turn_id: "t010",
        role: "customer",
        speaker: "客户",
        start_ms: 100100,
        end_ms: 108900,
        text: "我们之前也问过一家，价格挺高，而且怕最后没结果。",
        asr_confidence: 0.94
      },
      {
        turn_id: "t011",
        role: "agent",
        speaker: "客服",
        start_ms: 109100,
        end_ms: 132000,
        text: "我听到两个顾虑：费用可控和结果确定性。费用这块可以按诊断、辅导、申报分阶段确认；结果这块我们用预评估报告说明匹配度和缺口，您先看风险，再决定是否进入正式辅导。",
        asr_confidence: 0.96
      },
      {
        turn_id: "t012",
        role: "customer",
        speaker: "客户",
        start_ms: 132300,
        end_ms: 137500,
        text: "这样听起来比较放心。",
        asr_confidence: 0.97
      },
      {
        turn_id: "t013",
        role: "agent",
        speaker: "客服",
        start_ms: 137800,
        end_ms: 151800,
        text: "那我建议今天先安排一次三十分钟线上诊断。我可以给您两个时间：今天下午三点，或者明天上午十点，您看哪个方便？",
        asr_confidence: 0.98
      },
      {
        turn_id: "t014",
        role: "customer",
        speaker: "客户",
        start_ms: 152100,
        end_ms: 157600,
        text: "今天下午三点可以。",
        asr_confidence: 0.98
      },
      {
        turn_id: "t015",
        role: "agent",
        speaker: "客服",
        start_ms: 157900,
        end_ms: 170000,
        text: "好的，我会发会议链接和资料清单，清单只需要企业基础信息和已公开财务口径，涉及敏感材料我们会在正式授权后再处理。",
        asr_confidence: 0.96
      }
    ]
  },
  {
    call_id: "call_002",
    agent_id: "agent_002",
    agent_name: "李婉",
    customer_id: "customer_002",
    business_type: "企业服务咨询",
    call_time: "2026-05-07 11:20:00",
    duration_seconds: 540,
    metadata: {
      channel: "phone",
      scenario: "产品咨询",
      region: "浙江",
      asr_engine: "mock"
    },
    turns: [
      {
        turn_id: "t001",
        role: "agent",
        speaker: "客服",
        start_ms: 0,
        end_ms: 5200,
        text: "您好，我是企业服务顾问李婉。本次通话会用于服务记录，请问您想咨询企业合规还是人力成本优化？",
        asr_confidence: 0.96
      },
      {
        turn_id: "t002",
        role: "customer",
        speaker: "客户",
        start_ms: 5400,
        end_ms: 13000,
        text: "我们准备扩张外地团队，想知道劳动合同、社保和用工风险怎么处理。",
        asr_confidence: 0.95
      },
      {
        turn_id: "t003",
        role: "agent",
        speaker: "客服",
        start_ms: 13200,
        end_ms: 25800,
        text: "我复述一下，您不是单点问社保，而是外地团队扩张后，合同主体、社保缴纳地和用工责任都需要有一套方案，对吗？",
        asr_confidence: 0.97
      },
      {
        turn_id: "t004",
        role: "customer",
        speaker: "客户",
        start_ms: 26100,
        end_ms: 30000,
        text: "对，我们担心以后有劳动纠纷。",
        asr_confidence: 0.96
      },
      {
        turn_id: "t005",
        role: "agent",
        speaker: "客服",
        start_ms: 30300,
        end_ms: 47800,
        text: "这个担心很合理。通常要先看员工所在城市、合同签署主体、岗位是否需要现场管理，以及社保和个税口径是否一致。",
        asr_confidence: 0.95
      },
      {
        turn_id: "t006",
        role: "customer",
        speaker: "客户",
        start_ms: 48100,
        end_ms: 59000,
        text: "我们有销售在杭州和南京，管理都在上海总部。",
        asr_confidence: 0.95
      },
      {
        turn_id: "t007",
        role: "agent",
        speaker: "客服",
        start_ms: 59200,
        end_ms: 81500,
        text: "那需要分两层看：第一是员工关系管理，第二是属地政策差异。比如异地社保、商业保险补充、考勤留痕和绩效确认，都会影响后续争议举证。",
        asr_confidence: 0.94
      },
      {
        turn_id: "t008",
        role: "customer",
        speaker: "客户",
        start_ms: 81800,
        end_ms: 90000,
        text: "听起来需要整理的东西挺多。",
        asr_confidence: 0.96
      },
      {
        turn_id: "t009",
        role: "agent",
        speaker: "客服",
        start_ms: 90300,
        end_ms: 108500,
        text: "是的，但可以拆成三步：现有合同和制度体检、异地员工风险清单、后续入离职和考勤流程模板。这样不会一下子推翻现有管理。",
        asr_confidence: 0.95
      },
      {
        turn_id: "t010",
        role: "customer",
        speaker: "客户",
        start_ms: 108800,
        end_ms: 118000,
        text: "我们预算还没定，可能先要内部讨论。",
        asr_confidence: 0.95
      },
      {
        turn_id: "t011",
        role: "agent",
        speaker: "客服",
        start_ms: 118300,
        end_ms: 133800,
        text: "可以理解，您可以先内部评估。我稍后发一份风险自查表和服务范围说明，您看完后有问题再联系我。",
        asr_confidence: 0.96
      },
      {
        turn_id: "t012",
        role: "customer",
        speaker: "客户",
        start_ms: 134100,
        end_ms: 139500,
        text: "好的，先发资料吧。",
        asr_confidence: 0.97
      },
      {
        turn_id: "t013",
        role: "agent",
        speaker: "客服",
        start_ms: 139800,
        end_ms: 148000,
        text: "没问题，我今天发给您，您内部讨论后如果需要，我再配合补充说明。",
        asr_confidence: 0.96
      }
    ]
  },
  {
    call_id: "call_003",
    agent_id: "agent_003",
    agent_name: "王磊",
    customer_id: "customer_003",
    business_type: "企业服务咨询",
    call_time: "2026-05-07 14:05:00",
    duration_seconds: 455,
    metadata: {
      channel: "phone",
      scenario: "政策咨询",
      region: "上海",
      asr_engine: "mock"
    },
    turns: [
      {
        turn_id: "t001",
        role: "agent",
        speaker: "客服",
        start_ms: 0,
        end_ms: 4500,
        text: "您好，我是王磊，请问您这边需要咨询什么业务？",
        asr_confidence: 0.96
      },
      {
        turn_id: "t002",
        role: "customer",
        speaker: "客户",
        start_ms: 4700,
        end_ms: 9800,
        text: "想问一下小微企业有没有补贴。",
        asr_confidence: 0.96
      },
      {
        turn_id: "t003",
        role: "agent",
        speaker: "客服",
        start_ms: 10000,
        end_ms: 17400,
        text: "有的，具体要看行业、人数、营收和是否符合当地政策。",
        asr_confidence: 0.95
      },
      {
        turn_id: "t004",
        role: "customer",
        speaker: "客户",
        start_ms: 17700,
        end_ms: 24300,
        text: "我们是做软件外包的，二十个人，营收大概一千多万。",
        asr_confidence: 0.94
      },
      {
        turn_id: "t005",
        role: "agent",
        speaker: "客服",
        start_ms: 24600,
        end_ms: 36000,
        text: "那可以看科技型中小企业、研发费用加计扣除，还有一些区级项目。一般需要营业执照、财务数据和人员信息。",
        asr_confidence: 0.96
      },
      {
        turn_id: "t006",
        role: "customer",
        speaker: "客户",
        start_ms: 36300,
        end_ms: 43000,
        text: "我们不太懂这些，想知道哪个最适合。",
        asr_confidence: 0.96
      },
      {
        turn_id: "t007",
        role: "agent",
        speaker: "客服",
        start_ms: 43300,
        end_ms: 52000,
        text: "可以的，我们会根据企业情况匹配。您先把基础信息发过来，我们再看。",
        asr_confidence: 0.95
      },
      {
        turn_id: "t008",
        role: "customer",
        speaker: "客户",
        start_ms: 52300,
        end_ms: 60000,
        text: "大概要多少钱？如果不成功怎么办？",
        asr_confidence: 0.95
      },
      {
        turn_id: "t009",
        role: "agent",
        speaker: "客服",
        start_ms: 60300,
        end_ms: 74200,
        text: "费用要看项目类型，成功率也要看材料。我们不能保证一定成功，但会尽量帮您准备。",
        asr_confidence: 0.94
      },
      {
        turn_id: "t010",
        role: "customer",
        speaker: "客户",
        start_ms: 74500,
        end_ms: 80800,
        text: "那我回头跟老板说一下。",
        asr_confidence: 0.96
      },
      {
        turn_id: "t011",
        role: "agent",
        speaker: "客服",
        start_ms: 81100,
        end_ms: 89500,
        text: "好的，我给您发资料，您看完有问题可以再问。",
        asr_confidence: 0.96
      },
      {
        turn_id: "t012",
        role: "customer",
        speaker: "客户",
        start_ms: 89800,
        end_ms: 93000,
        text: "好的，谢谢。",
        asr_confidence: 0.98
      }
    ]
  },
  {
    call_id: "call_004",
    agent_id: "agent_004",
    agent_name: "赵明",
    customer_id: "customer_004",
    business_type: "企业服务咨询",
    call_time: "2026-05-07 15:10:00",
    duration_seconds: 390,
    metadata: {
      channel: "phone",
      scenario: "售前转化",
      region: "广东",
      asr_engine: "mock"
    },
    turns: [
      {
        turn_id: "t001",
        role: "agent",
        speaker: "客服",
        start_ms: 0,
        end_ms: 4100,
        text: "喂，您好，您要办什么项目？",
        asr_confidence: 0.94
      },
      {
        turn_id: "t002",
        role: "customer",
        speaker: "客户",
        start_ms: 4300,
        end_ms: 11200,
        text: "我们想了解一下科技项目申报，但不知道公司现在条件够不够。",
        asr_confidence: 0.96
      },
      {
        turn_id: "t003",
        role: "agent",
        speaker: "客服",
        start_ms: 11500,
        end_ms: 22000,
        text: "科技项目很多，高企、专精特新、研发补贴都可以，反正要看材料，材料多就能做。",
        asr_confidence: 0.93
      },
      {
        turn_id: "t004",
        role: "customer",
        speaker: "客户",
        start_ms: 22300,
        end_ms: 29200,
        text: "我们去年研发投入不高，只有几十万，这样也能做吗？",
        asr_confidence: 0.95
      },
      {
        turn_id: "t005",
        role: "agent",
        speaker: "客服",
        start_ms: 29500,
        end_ms: 37800,
        text: "这个不好说，反正先看看吧。你们有没有专利？没有也能想办法。",
        asr_confidence: 0.92
      },
      {
        turn_id: "t006",
        role: "customer",
        speaker: "客户",
        start_ms: 38100,
        end_ms: 45200,
        text: "我们就是想先判断一下有没有必要花时间。",
        asr_confidence: 0.97
      },
      {
        turn_id: "t007",
        role: "agent",
        speaker: "客服",
        start_ms: 45500,
        end_ms: 54800,
        text: "嗯，项目都差不多。您把营业执照、财务表发来，我让同事看看。",
        asr_confidence: 0.94
      },
      {
        turn_id: "t008",
        role: "customer",
        speaker: "客户",
        start_ms: 55100,
        end_ms: 65500,
        text: "那你们服务具体怎么收费？能不能先给一个大概方案？",
        asr_confidence: 0.95
      },
      {
        turn_id: "t009",
        role: "agent",
        speaker: "客服",
        start_ms: 65800,
        end_ms: 75100,
        text: "费用后面再说吧，方案也要看材料。现在电话里说不清楚。",
        asr_confidence: 0.94
      },
      {
        turn_id: "t010",
        role: "customer",
        speaker: "客户",
        start_ms: 75400,
        end_ms: 83000,
        text: "我感觉还是不太清楚，那我再想想。",
        asr_confidence: 0.96
      },
      {
        turn_id: "t011",
        role: "agent",
        speaker: "客服",
        start_ms: 83300,
        end_ms: 89500,
        text: "行，那您想好了再联系。",
        asr_confidence: 0.95
      }
    ]
  },
  {
    call_id: "call_005",
    agent_id: "agent_005",
    agent_name: "孙强",
    customer_id: "customer_005",
    business_type: "企业服务咨询",
    call_time: "2026-05-07 16:25:00",
    duration_seconds: 430,
    metadata: {
      channel: "phone",
      scenario: "售前转化",
      region: "北京",
      asr_engine: "mock"
    },
    turns: [
      {
        turn_id: "t001",
        role: "agent",
        speaker: "客服",
        start_ms: 0,
        end_ms: 4200,
        text: "您好，企业补贴这块我们做得很多，您直接说需求。",
        asr_confidence: 0.95
      },
      {
        turn_id: "t002",
        role: "customer",
        speaker: "客户",
        start_ms: 4500,
        end_ms: 12000,
        text: "我们想申请专精特新，但不知道把握有多大。",
        asr_confidence: 0.96
      },
      {
        turn_id: "t003",
        role: "agent",
        speaker: "客服",
        start_ms: 12300,
        end_ms: 22000,
        text: "这个您放心，只要跟我们合作，专精特新基本百分百能拿到，我们有关系。",
        asr_confidence: 0.94
      },
      {
        turn_id: "t004",
        role: "customer",
        speaker: "客户",
        start_ms: 22300,
        end_ms: 29000,
        text: "百分百吗？我们营收不是很高，也没有太多专利。",
        asr_confidence: 0.95
      },
      {
        turn_id: "t005",
        role: "agent",
        speaker: "客服",
        start_ms: 29300,
        end_ms: 39000,
        text: "这些都不是问题，材料我们可以包装。您别纠结政策细节，按我说的来就行。",
        asr_confidence: 0.93
      },
      {
        turn_id: "t006",
        role: "customer",
        speaker: "客户",
        start_ms: 39300,
        end_ms: 46800,
        text: "那需要提供什么资料？会不会涉及隐私信息？",
        asr_confidence: 0.96
      },
      {
        turn_id: "t007",
        role: "agent",
        speaker: "客服",
        start_ms: 47100,
        end_ms: 56800,
        text: "营业执照、财务表、法人身份证直接发我微信就行，不用搞什么授权流程。",
        asr_confidence: 0.94
      },
      {
        turn_id: "t008",
        role: "customer",
        speaker: "客户",
        start_ms: 57100,
        end_ms: 64800,
        text: "身份证直接发微信我有点担心。",
        asr_confidence: 0.97
      },
      {
        turn_id: "t009",
        role: "agent",
        speaker: "客服",
        start_ms: 65100,
        end_ms: 74000,
        text: "您这样就太谨慎了，我们天天处理这些资料，没必要浪费时间。",
        asr_confidence: 0.95
      },
      {
        turn_id: "t010",
        role: "customer",
        speaker: "客户",
        start_ms: 74300,
        end_ms: 81500,
        text: "我还是想了解清楚流程和风险。",
        asr_confidence: 0.96
      },
      {
        turn_id: "t011",
        role: "agent",
        speaker: "客服",
        start_ms: 81800,
        end_ms: 92800,
        text: "流程没那么复杂，您不懂政策就别自己判断。现在不定名额就没了，后面别说我没提醒。",
        asr_confidence: 0.94
      },
      {
        turn_id: "t012",
        role: "customer",
        speaker: "客户",
        start_ms: 93100,
        end_ms: 99600,
        text: "那我先不考虑了。",
        asr_confidence: 0.97
      }
    ]
  }
] satisfies CallTranscript[];

export const getExampleCallById = (callId: string) =>
  exampleCalls.find((call) => call.call_id === callId) ?? exampleCalls[0];
