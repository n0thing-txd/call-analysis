import type { AnalysisResult, CallTranscript } from "@/types";
import { ANALYSIS_SYSTEM_PROMPT, buildAnalysisUserPrompt } from "./prompt";
import { parseAnalysisJson } from "./json";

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

export interface QwenAnalyzeResult {
  model: string;
  analysis: AnalysisResult;
  rawModelOutput: string;
}

function getQwenConfig() {
  const apiKey = process.env.DASHSCOPE_API_KEY;
  const baseUrl =
    process.env.QWEN_BASE_URL ?? "https://dashscope.aliyuncs.com/compatible-mode/v1";
  const model = process.env.QWEN_MODEL ?? "qwen3-max";

  return {
    apiKey,
    baseUrl: baseUrl.replace(/\/$/, ""),
    model
  };
}

export async function analyzeWithQwen(transcript: CallTranscript): Promise<QwenAnalyzeResult> {
  const { apiKey, baseUrl, model } = getQwenConfig();

  if (!apiKey) {
    throw new Error("DASHSCOPE_API_KEY 未配置，无法调用 qwen3-max。");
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
          content: ANALYSIS_SYSTEM_PROMPT
        },
        {
          role: "user",
          content: buildAnalysisUserPrompt(transcript)
        }
      ],
      temperature: 0.2,
      response_format: {
        type: "json_object"
      }
    })
  });

  const responseText = await response.text();

  if (!response.ok) {
    throw new Error(`qwen3-max 调用失败：HTTP ${response.status} ${responseText}`);
  }

  let payload: ChatCompletionResponse;
  try {
    payload = JSON.parse(responseText) as ChatCompletionResponse;
  } catch {
    throw new Error(`qwen3-max 返回非 JSON 响应：${responseText}`);
  }

  if (payload.error?.message) {
    throw new Error(`qwen3-max 返回错误：${payload.error.message}`);
  }

  const rawModelOutput = payload.choices?.[0]?.message?.content;
  if (!rawModelOutput) {
    throw new Error(`qwen3-max 响应缺少 choices[0].message.content：${responseText}`);
  }

  return {
    model,
    rawModelOutput,
    analysis: parseAnalysisJson(rawModelOutput)
  };
}
