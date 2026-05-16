import type { AnalysisResult } from "@/types";

export class ModelJsonParseError extends Error {
  rawResponse: string;

  constructor(message: string, rawResponse: string) {
    super(message);
    this.name = "ModelJsonParseError";
    this.rawResponse = rawResponse;
  }
}

function stripCodeFence(value: string): string {
  const trimmed = value.trim();
  if (!trimmed.startsWith("```")) return trimmed;

  return trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

function extractFirstJsonObject(value: string): string {
  const text = stripCodeFence(value);
  const start = text.indexOf("{");
  if (start < 0) {
    throw new ModelJsonParseError("模型响应中未找到 JSON 对象。", value);
  }

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let index = start; index < text.length; index += 1) {
    const char = text[index];

    if (escaped) {
      escaped = false;
      continue;
    }

    if (char === "\\") {
      escaped = true;
      continue;
    }

    if (char === '"') {
      inString = !inString;
      continue;
    }

    if (inString) continue;

    if (char === "{") depth += 1;
    if (char === "}") depth -= 1;

    if (depth === 0) {
      return text.slice(start, index + 1);
    }
  }

  throw new ModelJsonParseError("模型响应中的 JSON 对象不完整。", value);
}

export function parseModelJsonObject(rawResponse: string): unknown {
  const jsonText = extractFirstJsonObject(rawResponse);

  try {
    return JSON.parse(jsonText) as unknown;
  } catch (error) {
    const message = error instanceof Error ? error.message : "未知 JSON 解析错误。";
    throw new ModelJsonParseError(`模型返回了非法 JSON：${message}`, rawResponse);
  }
}

function assertAnalysisResult(value: unknown, rawResponse: string): asserts value is AnalysisResult {
  const candidate = value as Partial<AnalysisResult>;
  if (!candidate || typeof candidate !== "object") {
    throw new ModelJsonParseError("模型 JSON 不是对象。", rawResponse);
  }
  if (typeof candidate.call_id !== "string") {
    throw new ModelJsonParseError("模型 JSON 缺少 call_id。", rawResponse);
  }
  if (!candidate.overall || typeof candidate.overall.overall_score !== "number") {
    throw new ModelJsonParseError("模型 JSON 缺少 overall.overall_score。", rawResponse);
  }
  if (!Array.isArray(candidate.dimension_scores)) {
    throw new ModelJsonParseError("模型 JSON 缺少 dimension_scores。", rawResponse);
  }
  if (!Array.isArray(candidate.tags)) {
    throw new ModelJsonParseError("模型 JSON 缺少 tags。", rawResponse);
  }
}

export function parseAnalysisJson(rawResponse: string): AnalysisResult {
  try {
    const parsed = parseModelJsonObject(rawResponse);
    assertAnalysisResult(parsed, rawResponse);
    return parsed;
  } catch (error) {
    if (error instanceof ModelJsonParseError) throw error;
    const message = error instanceof Error ? error.message : "未知 JSON 解析错误。";
    throw new ModelJsonParseError(`模型返回了非法 JSON：${message}`, rawResponse);
  }
}
