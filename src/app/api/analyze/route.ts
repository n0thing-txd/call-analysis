import { NextRequest, NextResponse } from "next/server";
import type { AnalyzeApiError, AnalyzeApiResponse, CallTranscript } from "@/types";
import { getMockAnalysis } from "@/lib/mockAnalysis";
import { analyzeWithQwen } from "@/lib/qwen";

export const runtime = "nodejs";

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function normalizeTranscript(body: unknown): CallTranscript {
  const candidate = isRecord(body) && isRecord(body.transcript) ? body.transcript : body;

  if (!isRecord(candidate)) {
    throw new Error("请求体必须是通话转写 JSON 对象，或 { transcript: 通话转写 JSON }。");
  }

  if (typeof candidate.call_id !== "string" || typeof candidate.agent_id !== "string") {
    throw new Error("通话 JSON 缺少 call_id 或 agent_id。");
  }

  if (!Array.isArray(candidate.turns) || candidate.turns.length === 0) {
    throw new Error("通话 JSON 需要包含非空 turns 数组。");
  }

  return candidate as unknown as CallTranscript;
}

function errorResponse(
  status: number,
  error: string,
  detail?: string,
  raw_model_output?: string
) {
  const payload: AnalyzeApiError = {
    error,
    detail,
    raw_model_output
  };

  return NextResponse.json(payload, { status });
}

export async function POST(request: NextRequest) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return errorResponse(400, "请求体不是合法 JSON。");
  }

  let transcript: CallTranscript;
  try {
    transcript = normalizeTranscript(body);
  } catch (error) {
    const detail = error instanceof Error ? error.message : "通话 JSON 格式错误。";
    return errorResponse(400, "通话 JSON 格式错误。", detail);
  }

  try {
    const result = await analyzeWithQwen(transcript);
    const payload: AnalyzeApiResponse = {
      mode: "api",
      model: result.model,
      analysis: result.analysis,
      raw_model_output: result.rawModelOutput
    };

    return NextResponse.json(payload);
  } catch (error) {
    const fallbackReason = error instanceof Error ? error.message : "未知模型调用错误。";
    const analysis = getMockAnalysis(transcript);
    const payload: AnalyzeApiResponse = {
      mode: "mock",
      model: "local-mock",
      analysis,
      raw_model_output: JSON.stringify(analysis, null, 2),
      fallback_reason: fallbackReason
    };

    return NextResponse.json(payload);
  }
}
