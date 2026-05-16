import type { AnalysisResult, CallTranscript, DistillationResult } from "@/types";
import { ModelJsonParseError, parseModelJsonObject } from "./json";
import { buildDistillationUserPrompt, DISTILLATION_SYSTEM_PROMPT } from "./distillPrompt";

interface ChatCompletionResponse {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
  error?: {
    message?: string;
  };
}

export interface DistillModelResult {
  model: string;
  distillation: DistillationResult;
  rawModelOutput: string;
}

function getDistillConfig() {
  const apiKey = process.env.DISTILL_API_KEY ?? process.env.DASHSCOPE_API_KEY;
  const baseUrl =
    process.env.DISTILL_BASE_URL ??
    process.env.QWEN_BASE_URL ??
    "https://dashscope.aliyuncs.com/compatible-mode/v1";
  const model = process.env.DISTILL_MODEL ?? "qwen-plus";

  return {
    apiKey,
    baseUrl: baseUrl.replace(/\/$/, ""),
    model
  };
}

function assertDistillationResult(
  value: unknown,
  rawResponse: string
): asserts value is DistillationResult {
  const candidate = value as Partial<DistillationResult>;
  if (!candidate || typeof candidate !== "object") {
    throw new ModelJsonParseError("蒸馏模型 JSON 不是对象。", rawResponse);
  }
  if (candidate.distillation_version !== "v1.0") {
    throw new ModelJsonParseError("蒸馏模型 JSON 缺少 distillation_version。", rawResponse);
  }
  if (typeof candidate.source_call_id !== "string") {
    throw new ModelJsonParseError("蒸馏模型 JSON 缺少 source_call_id。", rawResponse);
  }
  if (!candidate.excellence_profile || !Array.isArray(candidate.speech_patterns)) {
    throw new ModelJsonParseError("蒸馏模型 JSON 缺少核心蒸馏字段。", rawResponse);
  }
}

export async function distillWithSecondModel(input: {
  skillDocument: string;
  transcript: CallTranscript;
  analysis?: AnalysisResult | null;
}): Promise<DistillModelResult> {
  const { apiKey, baseUrl, model } = getDistillConfig();

  if (!apiKey) {
    throw new Error("DISTILL_API_KEY/DASHSCOPE_API_KEY 未配置，无法调用蒸馏大模型。");
  }

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: "system",
          content: DISTILLATION_SYSTEM_PROMPT
        },
        {
          role: "user",
          content: buildDistillationUserPrompt(input)
        }
      ],
      temperature: 0.25,
      response_format: {
        type: "json_object"
      }
    })
  });

  const responseText = await response.text();

  if (!response.ok) {
    throw new Error(`蒸馏大模型调用失败：HTTP ${response.status} ${responseText}`);
  }

  let payload: ChatCompletionResponse;
  try {
    payload = JSON.parse(responseText) as ChatCompletionResponse;
  } catch {
    throw new Error(`蒸馏大模型返回非 JSON 响应：${responseText}`);
  }

  if (payload.error?.message) {
    throw new Error(`蒸馏大模型返回错误：${payload.error.message}`);
  }

  const rawModelOutput = payload.choices?.[0]?.message?.content;
  if (!rawModelOutput) {
    throw new Error(`蒸馏大模型响应缺少 choices[0].message.content：${responseText}`);
  }

  const parsed = parseModelJsonObject(rawModelOutput);
  assertDistillationResult(parsed, rawModelOutput);

  return {
    model,
    rawModelOutput,
    distillation: parsed
  };
}
