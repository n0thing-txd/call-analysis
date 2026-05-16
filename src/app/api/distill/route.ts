import { NextRequest, NextResponse } from "next/server";
import type {
  AnalysisResult,
  CallTranscript,
  DistillApiResponse,
  AnalyzeApiError
} from "@/types";
import { DEFAULT_DISTILLATION_SKILL_DOCUMENT } from "@/data/defaultDistillationSkill";
import { distillWithSecondModel } from "@/lib/distillModel";
import { getMockDistillation } from "@/lib/mockDistillation";

export const runtime = "nodejs";

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function normalizeTranscript(value: unknown): CallTranscript {
  const candidate = isRecord(value) && isRecord(value.transcript) ? value.transcript : value;

  if (!isRecord(candidate)) {
    throw new Error("请求体缺少 transcript 通话转写对象。");
  }

  if (typeof candidate.call_id !== "string" || typeof candidate.agent_id !== "string") {
    throw new Error("通话 JSON 缺少 call_id 或 agent_id。");
  }

  if (!Array.isArray(candidate.turns) || candidate.turns.length === 0) {
    throw new Error("通话 JSON 需要包含非空 turns 数组。");
  }

  return candidate as unknown as CallTranscript;
}

function errorResponse(status: number, error: string, detail?: string) {
  const payload: AnalyzeApiError = {
    error,
    detail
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

  if (!isRecord(body)) {
    return errorResponse(400, "请求体必须是对象。");
  }

  let transcript: CallTranscript;
  try {
    transcript = normalizeTranscript(body.transcript);
  } catch (error) {
    const detail = error instanceof Error ? error.message : "通话 JSON 格式错误。";
    return errorResponse(400, "通话 JSON 格式错误。", detail);
  }

  const skillDocument =
    typeof body.skillDocument === "string" && body.skillDocument.trim()
      ? body.skillDocument
      : DEFAULT_DISTILLATION_SKILL_DOCUMENT;
  const analysis = isRecord(body.analysis) ? (body.analysis as unknown as AnalysisResult) : null;

  try {
    const result = await distillWithSecondModel({
      skillDocument,
      transcript,
      analysis
    });
    const payload: DistillApiResponse = {
      mode: "api",
      model: result.model,
      distillation: result.distillation,
      raw_model_output: result.rawModelOutput
    };

    return NextResponse.json(payload);
  } catch (error) {
    const fallbackReason = error instanceof Error ? error.message : "未知蒸馏模型调用错误。";
    const distillation = getMockDistillation(transcript);
    const payload: DistillApiResponse = {
      mode: "mock",
      model: "local-mock-distiller",
      distillation,
      raw_model_output: JSON.stringify(distillation, null, 2),
      fallback_reason: fallbackReason
    };

    return NextResponse.json(payload);
  }
}
