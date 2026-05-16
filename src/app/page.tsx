"use client";

import { useMemo, useRef, useState, type ChangeEvent, type CSSProperties } from "react";
import {
  AlertTriangle,
  BarChart3,
  Bot,
  Brain,
  CheckCircle2,
  ClipboardList,
  FileJson,
  GraduationCap,
  Loader2,
  MessageSquareText,
  Play,
  ShieldAlert,
  Sparkles,
  Tags,
  Upload,
  UserRound
} from "lucide-react";
import { DEFAULT_DISTILLATION_SKILL_DOCUMENT } from "@/data/defaultDistillationSkill";
import { exampleCalls } from "@/data/examples";
import { formatScore, LEVEL_LABELS, LEVEL_ORDER } from "@/lib/scoring";
import type {
  AnalysisLevel,
  AnalysisResult,
  AnalyzeApiError,
  AnalyzeApiResponse,
  CallTranscript,
  DistillApiResponse,
  DistillationResult,
  EvidenceItem
} from "@/types";

function formatMs(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isCallTranscript(value: unknown): value is CallTranscript {
  return (
    isRecord(value) &&
    typeof value.call_id === "string" &&
    typeof value.agent_id === "string" &&
    Array.isArray(value.turns) &&
    value.turns.length > 0
  );
}

function sanitizeCallId(input: string): string {
  const baseName = input.replace(/\.json$/i, "").replace(/[^a-zA-Z0-9_-]/g, "_");
  return baseName ? `call_${baseName}` : "call_uploaded_json";
}

function toNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function normalizeAsrSource(value: unknown, sourceName = "uploaded_json"): CallTranscript | null {
  if (!isRecord(value) || !Array.isArray(value.sentences) || value.sentences.length === 0) {
    return null;
  }

  const sentences = value.sentences
    .filter(isRecord)
    .map((item) => ({
      text: typeof item.text === "string" ? item.text.trim() : "",
      speakerId: String(item.speaker ?? item.channel ?? "unknown"),
      channel: typeof item.channel === "string" ? item.channel : "unknown",
      start_ms: toNumber(item.start_ms),
      end_ms: toNumber(item.end_ms, toNumber(item.start_ms))
    }))
    .filter((item) => item.text)
    .sort((a, b) => a.start_ms - b.start_ms || a.end_ms - b.end_ms);

  if (!sentences.length) return null;

  const speakerCounts = sentences.reduce<Record<string, number>>((acc, item) => {
    acc[item.speakerId] = (acc[item.speakerId] ?? 0) + 1;
    return acc;
  }, {});

  const agentSpeakerId =
    Object.entries(speakerCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? sentences[0].speakerId;
  const customerSpeakerId =
    sentences.find((item) => item.speakerId !== agentSpeakerId)?.speakerId ?? "customer_unknown";

  const merged: Array<{
    speakerId: string;
    channel: string;
    start_ms: number;
    end_ms: number;
    text: string;
  }> = [];

  sentences.forEach((item) => {
    const previous = merged[merged.length - 1];
    if (previous && previous.speakerId === item.speakerId && item.start_ms - previous.end_ms <= 1200) {
      previous.text = `${previous.text}${previous.text.match(/[，。？！,.?!]$/) ? "" : "，"}${item.text}`;
      previous.end_ms = Math.max(previous.end_ms, item.end_ms);
      return;
    }

    merged.push({ ...item });
  });

  const turns = merged.map((item, index) => {
    const isAgent = item.speakerId === agentSpeakerId;
    return {
      turn_id: `t${String(index + 1).padStart(3, "0")}`,
      role: isAgent ? "agent" : "customer",
      speaker: isAgent ? "客服/销售" : "客户",
      start_ms: item.start_ms,
      end_ms: item.end_ms,
      text: item.text,
      asr_confidence: 0.85
    } satisfies CallTranscript["turns"][number];
  });

  const durationSeconds = Math.ceil(Math.max(...sentences.map((item) => item.end_ms)) / 1000);

  return {
    call_id: sanitizeCallId(sourceName),
    agent_id: `speaker_${agentSpeakerId}`,
    agent_name: `未知客服/销售（speaker_${agentSpeakerId}）`,
    customer_id: `speaker_${customerSpeakerId}`,
    business_type: "待确认业务类型",
    call_time: "未知",
    duration_seconds: durationSeconds,
    metadata: {
      channel: "phone",
      scenario: "上传 JSON 自动识别",
      region: "未知",
      asr_engine: "uploaded_json",
      source_file: sourceName,
      source_format: "asr_sentences",
      source_sentence_count: sentences.length,
      merged_turn_count: turns.length,
      role_mapping_assumption: `系统将发言轮次最多的 speaker_${agentSpeakerId} 暂定为客服/销售；如角色不符，请在 JSON 中调整 role 后再分析。`,
      rewrite_strategy: "按 start_ms 排序，合并相邻同说话人短句，保留原始口语和 ASR 文本以便证据追溯。"
    },
    turns
  };
}

function extractTranscript(value: unknown, sourceName?: string): CallTranscript | null {
  if (isCallTranscript(value)) return value;
  if (isRecord(value) && isCallTranscript(value.transcript)) return value.transcript;
  return normalizeAsrSource(value, sourceName);
}

function tryParseTranscript(rawJson: string): CallTranscript | null {
  try {
    return extractTranscript(JSON.parse(rawJson));
  } catch {
    return null;
  }
}

function LevelBadge({ level }: { level: AnalysisLevel }) {
  return <span className={`levelBadge level-${level}`}>{LEVEL_LABELS[level]}</span>;
}

function ScorePill({ score, level }: { score: number; level: AnalysisLevel }) {
  return (
    <div className={`scorePill level-${level}`}>
      <strong>{formatScore(score)}</strong>
      <span>分</span>
    </div>
  );
}

function EmptyAnalysis() {
  return (
    <div className="emptyState">
      <Bot size={36} />
      <h2>等待分析</h2>
      <p>选择示例、上传 JSON 文件或编辑左侧 JSON 后，点击分析即可生成结构化画像。</p>
    </div>
  );
}

function TagGroup({
  level,
  tags
}: {
  level: AnalysisLevel;
  tags: AnalysisResult["tags"];
}) {
  return (
    <div className={`tagGroup level-${level}`}>
      <div className="tagGroupTitle">
        <LevelBadge level={level} />
        <span>{tags.length}</span>
      </div>
      <div className="tagList">
        {tags.length ? (
          tags.map((tag) => (
            <div className="tagItem" key={`${tag.tag_name}-${tag.dimension}`}>
              <div>
                <strong>{tag.tag_name}</strong>
                <span>{tag.dimension} / {tag.sub_dimension}</span>
              </div>
              <span>{Math.round(tag.confidence * 100)}%</span>
            </div>
          ))
        ) : (
          <span className="mutedText">暂无</span>
        )}
      </div>
    </div>
  );
}

export default function HomePage() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const skillFileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedCallId, setSelectedCallId] = useState(exampleCalls[0].call_id);
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [skillFileName, setSkillFileName] = useState("内置优秀员工蒸馏 Skill");
  const [skillDocument, setSkillDocument] = useState(DEFAULT_DISTILLATION_SKILL_DOCUMENT);
  const [rawJson, setRawJson] = useState(JSON.stringify(exampleCalls[0], null, 2));
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [distillation, setDistillation] = useState<DistillationResult | null>(null);
  const [mode, setMode] = useState<AnalyzeApiResponse["mode"] | "idle">("idle");
  const [distillMode, setDistillMode] = useState<DistillApiResponse["mode"] | "idle">("idle");
  const [model, setModel] = useState("未调用");
  const [distillModel, setDistillModel] = useState("未调用");
  const [fallbackReason, setFallbackReason] = useState("");
  const [distillFallbackReason, setDistillFallbackReason] = useState("");
  const [rawModelOutput, setRawModelOutput] = useState("");
  const [rawDistillOutput, setRawDistillOutput] = useState("");
  const [error, setError] = useState("");
  const [distillError, setDistillError] = useState("");
  const [loading, setLoading] = useState(false);
  const [distillLoading, setDistillLoading] = useState(false);

  const transcript = useMemo(() => tryParseTranscript(rawJson), [rawJson]);

  const tagGroups = useMemo(() => {
    const groups = Object.fromEntries(
      LEVEL_ORDER.map((level) => [level, [] as AnalysisResult["tags"]])
    ) as Record<AnalysisLevel, AnalysisResult["tags"]>;

    analysis?.tags.forEach((tag) => {
      groups[tag.level].push(tag);
    });

    return groups;
  }, [analysis]);

  const evidenceList = useMemo(() => {
    if (!analysis) return [];

    return analysis.tags.flatMap((tag) =>
      tag.evidence.map((item: EvidenceItem) => ({
        ...item,
        tag_name: tag.tag_name,
        level: tag.level
      }))
    );
  }, [analysis]);

  function handleSelectCall(callId: string) {
    const nextCall = exampleCalls.find((item) => item.call_id === callId) ?? exampleCalls[0];
    setSelectedCallId(callId);
    setUploadedFileName("");
    setRawJson(JSON.stringify(nextCall, null, 2));
    setAnalysis(null);
    setDistillation(null);
    setMode("idle");
    setDistillMode("idle");
    setModel("未调用");
    setDistillModel("未调用");
    setFallbackReason("");
    setDistillFallbackReason("");
    setRawModelOutput("");
    setRawDistillOutput("");
    setError("");
    setDistillError("");
  }

  async function handleUploadJson(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setError("");
    setFallbackReason("");
    setRawModelOutput("");

    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as unknown;
      const normalized = extractTranscript(parsed, file.name);

      if (!normalized) {
        throw new Error("未识别到 CallTranscript、{ transcript } 或 ASR sentences 格式。");
      }

      setSelectedCallId("");
      setUploadedFileName(file.name);
      setRawJson(JSON.stringify(normalized, null, 2));
      setAnalysis(null);
      setDistillation(null);
      setMode("idle");
      setDistillMode("idle");
      setModel("未调用");
      setDistillModel("未调用");
    } catch (uploadError) {
      const detail = uploadError instanceof Error ? uploadError.message : "文件读取失败。";
      setError(`上传 JSON 文件失败：${detail}`);
    }
  }

  async function handleUploadSkillDocument(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setDistillError("");
    setDistillFallbackReason("");

    try {
      const text = await file.text();
      if (!text.trim()) {
        throw new Error("skill 文档内容为空。");
      }
      setSkillFileName(file.name);
      setSkillDocument(text);
      setDistillation(null);
      setDistillMode("idle");
      setRawDistillOutput("");
    } catch (uploadError) {
      const detail = uploadError instanceof Error ? uploadError.message : "文件读取失败。";
      setDistillError(`上传 skill 文档失败：${detail}`);
    }
  }

  async function handleAnalyze() {
    setError("");
    setFallbackReason("");
    setRawModelOutput("");

    let payload: CallTranscript;
    try {
      const parsed = JSON.parse(rawJson) as unknown;
      const normalized = extractTranscript(parsed, uploadedFileName || "manual_json");
      if (!normalized) {
        throw new Error("缺少 call_id、agent_id 或 turns。");
      }
      payload = normalized;
    } catch (parseError) {
      const detail = parseError instanceof Error ? parseError.message : "JSON 解析失败。";
      setError(`原始通话 JSON 不合法：${detail}`);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const data = (await response.json()) as AnalyzeApiResponse | AnalyzeApiError;
      if (!response.ok || "error" in data) {
        const errorData = data as AnalyzeApiError;
        setRawModelOutput(errorData.raw_model_output ?? "");
        throw new Error(
          errorData.detail ? `${errorData.error} ${errorData.detail}` : errorData.error
        );
      }

      setAnalysis(data.analysis);
      setMode(data.mode);
      setModel(data.model);
      setFallbackReason(data.fallback_reason ?? "");
      setRawModelOutput(data.raw_model_output ?? JSON.stringify(data.analysis, null, 2));
    } catch (requestError) {
      const detail = requestError instanceof Error ? requestError.message : "分析请求失败。";
      setError(detail);
    } finally {
      setLoading(false);
    }
  }

  async function handleDistill() {
    setDistillError("");
    setDistillFallbackReason("");
    setRawDistillOutput("");

    let payloadTranscript: CallTranscript | null = transcript;
    try {
      payloadTranscript =
        payloadTranscript ?? extractTranscript(JSON.parse(rawJson), uploadedFileName || "manual_json");
    } catch {
      payloadTranscript = null;
    }

    if (!payloadTranscript) {
      setDistillError("当前 JSON 不是可蒸馏的通话转写格式，请先上传或修正通话 JSON。");
      return;
    }

    if (!skillDocument.trim()) {
      setDistillError("skill 文档为空，请上传或填写蒸馏规则。");
      return;
    }

    setDistillLoading(true);
    try {
      const response = await fetch("/api/distill", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          skillDocument,
          transcript: payloadTranscript,
          analysis
        })
      });

      const data = (await response.json()) as DistillApiResponse | AnalyzeApiError;
      if (!response.ok || "error" in data) {
        const errorData = data as AnalyzeApiError;
        throw new Error(
          errorData.detail ? `${errorData.error} ${errorData.detail}` : errorData.error
        );
      }

      setDistillation(data.distillation);
      setDistillMode(data.mode);
      setDistillModel(data.model);
      setDistillFallbackReason(data.fallback_reason ?? "");
      setRawDistillOutput(data.raw_model_output ?? JSON.stringify(data.distillation, null, 2));
    } catch (requestError) {
      const detail = requestError instanceof Error ? requestError.message : "蒸馏请求失败。";
      setDistillError(detail);
    } finally {
      setDistillLoading(false);
    }
  }

  return (
    <main className="appShell">
      <header className="topBar">
        <div>
          <div className="eyebrow">
            <Sparkles size={16} />
            qwen3-max compatible analysis
          </div>
          <h1>通话智能分析与人员画像 Demo</h1>
        </div>
        <div className="topActions">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="fileInput"
            onChange={handleUploadJson}
          />
          <select
            value={selectedCallId}
            onChange={(event) => handleSelectCall(event.target.value)}
            aria-label="示例通话选择器"
          >
            <option value="" disabled>
              {uploadedFileName ? `已上传：${uploadedFileName}` : "选择示例通话"}
            </option>
            {exampleCalls.map((call) => (
              <option value={call.call_id} key={call.call_id}>
                {call.call_id} · {call.agent_name} · {call.metadata.scenario}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={loading}
            className="secondaryButton"
          >
            <Upload size={18} />
            上传 JSON
          </button>
          <button onClick={handleAnalyze} disabled={loading} className="primaryButton">
            {loading ? <Loader2 className="spin" size={18} /> : <Play size={18} />}
            一键分析
          </button>
          <span className={`modeChip ${mode === "api" ? "api" : mode === "mock" ? "mock" : ""}`}>
            {mode === "idle" ? "模式：待调用" : `模式：${mode === "api" ? "API" : "Mock"}`}
          </span>
        </div>
      </header>

      {error ? (
        <div className="errorBanner">
          <AlertTriangle size={18} />
          <span>{error}</span>
        </div>
      ) : null}

      {fallbackReason ? (
        <div className="fallbackBanner">
          <AlertTriangle size={18} />
          <span>大模型调用失败，已自动切换为 mock 模式：{fallbackReason}</span>
        </div>
      ) : null}

      {distillError ? (
        <div className="errorBanner">
          <AlertTriangle size={18} />
          <span>{distillError}</span>
        </div>
      ) : null}

      {distillFallbackReason ? (
        <div className="fallbackBanner">
          <AlertTriangle size={18} />
          <span>蒸馏模型调用失败，已自动切换为 mock 模式：{distillFallbackReason}</span>
        </div>
      ) : null}

      <section className="workspaceGrid">
        <aside className="leftColumn">
          <section className="panel jsonPanel">
            <div className="panelHeader">
              <div>
                <FileJson size={18} />
                <h2>原始通话 JSON</h2>
              </div>
              <span>{transcript?.call_id ?? "JSON 暂不可解析"}</span>
            </div>
            <textarea
              value={rawJson}
              onChange={(event) => setRawJson(event.target.value)}
              spellCheck={false}
              className="jsonEditor"
            />
          </section>

          <section className="panel distillConfigPanel">
            <div className="panelHeader">
              <div>
                <Brain size={18} />
                <h2>优秀员工蒸馏 Skill</h2>
              </div>
              <span>{skillFileName}</span>
            </div>
            <input
              ref={skillFileInputRef}
              type="file"
              accept=".txt,.md,.json,text/plain,text/markdown,application/json"
              className="fileInput"
              onChange={handleUploadSkillDocument}
            />
            <textarea
              value={skillDocument}
              onChange={(event) => setSkillDocument(event.target.value)}
              spellCheck={false}
              className="skillEditor"
            />
            <div className="distillActions">
              <button
                type="button"
                className="secondaryButton"
                disabled={distillLoading}
                onClick={() => skillFileInputRef.current?.click()}
              >
                <Upload size={18} />
                上传 Skill
              </button>
              <button
                type="button"
                className="distillButton"
                disabled={distillLoading || !transcript}
                onClick={handleDistill}
              >
                {distillLoading ? <Loader2 className="spin" size={18} /> : <Brain size={18} />}
                蒸馏当前通话
              </button>
              <span className={`modeChip ${distillMode === "api" ? "api" : distillMode === "mock" ? "mock" : ""}`}>
                {distillMode === "idle" ? "蒸馏：待调用" : `蒸馏：${distillMode === "api" ? "API" : "Mock"}`}
              </span>
            </div>
          </section>

          <section className="panel transcriptPanel">
            <div className="panelHeader">
              <div>
                <MessageSquareText size={18} />
                <h2>通话文本</h2>
              </div>
              <span>{transcript ? `${transcript.duration_seconds}s` : "无预览"}</span>
            </div>
            <div className="turnList">
              {transcript ? (
                transcript.turns.map((turn) => (
                  <article className={`turnBubble ${turn.role}`} key={turn.turn_id}>
                    <div className="turnMeta">
                      <span>{turn.turn_id}</span>
                      <span>{turn.speaker}</span>
                      <span>{formatMs(turn.start_ms)} - {formatMs(turn.end_ms)}</span>
                    </div>
                    <p>{turn.text}</p>
                  </article>
                ))
              ) : (
                <p className="mutedText">原始 JSON 修正后会恢复通话气泡预览。</p>
              )}
            </div>
          </section>
        </aside>

        <section className="rightColumn">
          {!analysis ? (
            <EmptyAnalysis />
          ) : (
            <>
              <section className="summaryGrid">
                <article className="panel overallPanel">
                  <div className="panelHeader">
                    <div>
                      <BarChart3 size={18} />
                      <h2>综合评分</h2>
                    </div>
                    <LevelBadge level={analysis.overall.overall_level} />
                  </div>
                  <div
                    className={`scoreRing level-${analysis.overall.overall_level}`}
                    style={{ "--score": analysis.overall.overall_score } as CSSProperties}
                  >
                    <span>{formatScore(analysis.overall.overall_score)}</span>
                    <small>overall</small>
                  </div>
                  <h3>{analysis.overall.style_type}</h3>
                  <p>{analysis.overall.summary}</p>
                  <div className="splitList">
                    <div>
                      <strong>优势</strong>
                      {analysis.overall.key_strengths.map((item) => (
                        <span key={item}>{item}</span>
                      ))}
                    </div>
                    <div>
                      <strong>短板</strong>
                      {analysis.overall.key_weaknesses.map((item) => (
                        <span key={item}>{item}</span>
                      ))}
                    </div>
                  </div>
                </article>

                <article className="panel personaPanel">
                  <div className="panelHeader">
                    <div>
                      <UserRound size={18} />
                      <h2>人员画像</h2>
                    </div>
                    <span>{model}</span>
                  </div>
                  <h3>{analysis.persona.persona_name}</h3>
                  <p>{analysis.persona.summary}</p>
                  <dl className="personaFacts">
                    <div>
                      <dt>沟通</dt>
                      <dd>{analysis.persona.communication_style}</dd>
                    </div>
                    <div>
                      <dt>销售</dt>
                      <dd>{analysis.persona.sales_style}</dd>
                    </div>
                    <div>
                      <dt>专业</dt>
                      <dd>{analysis.persona.professional_style}</dd>
                    </div>
                    <div>
                      <dt>互动</dt>
                      <dd>{analysis.persona.customer_interaction_style}</dd>
                    </div>
                  </dl>
                </article>
              </section>

              <section className="panel">
                <div className="panelHeader">
                  <div>
                    <BarChart3 size={18} />
                    <h2>四大维度能力评分</h2>
                  </div>
                </div>
                <div className="dimensionGrid">
                  {analysis.dimension_scores.map((dimension) => (
                    <article className="dimensionCard" key={dimension.dimension}>
                      <div className="dimensionTop">
                        <strong>{dimension.dimension}</strong>
                        <ScorePill score={dimension.score} level={dimension.level} />
                      </div>
                      <p>{dimension.summary}</p>
                      <div className="subScoreList">
                        {dimension.sub_dimensions.map((sub) => (
                          <div className="subScore" key={`${dimension.dimension}-${sub.name}`}>
                            <div>
                              <span>{sub.name}</span>
                              <b>{formatScore(sub.score)}</b>
                            </div>
                            <div className="barTrack">
                              <span
                                className={`barFill level-${sub.level}`}
                                style={{ width: `${Math.max(0, Math.min(sub.score, 100))}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </article>
                  ))}
                </div>
              </section>

              <section className="panel">
                <div className="panelHeader">
                  <div>
                    <Tags size={18} />
                    <h2>标签分级展示</h2>
                  </div>
                </div>
                <div className="tagGroupGrid">
                  {LEVEL_ORDER.map((level) => (
                    <TagGroup level={level} tags={tagGroups[level]} key={level} />
                  ))}
                </div>
              </section>

              <section className="bottomGrid">
                <article className="panel">
                  <div className="panelHeader">
                    <div>
                      <ClipboardList size={18} />
                      <h2>证据片段</h2>
                    </div>
                    <span>{evidenceList.length}</span>
                  </div>
                  <div className="evidenceList">
                    {evidenceList.map((item, index) => (
                      <div className="evidenceItem" key={`${item.tag_name}-${item.turn_id}-${index}`}>
                        <div>
                          <LevelBadge level={item.level} />
                          <strong>{item.tag_name}</strong>
                          <span>{item.turn_id}</span>
                        </div>
                        <blockquote>{item.quote}</blockquote>
                        <p>{item.reason}</p>
                      </div>
                    ))}
                  </div>
                </article>

                <article className="panel">
                  <div className="panelHeader">
                    <div>
                      <GraduationCap size={18} />
                      <h2>培训推荐</h2>
                    </div>
                  </div>
                  <div className="recommendationList">
                    {analysis.training_recommendations.map((item) => (
                      <div className="recommendationItem" key={`${item.priority}-${item.problem}`}>
                        <span className={`priority ${item.priority}`}>{item.priority}</span>
                        <strong>{item.target_dimension}</strong>
                        <p>{item.problem}</p>
                        <small>{item.recommended_training}</small>
                        <small>{item.practice_task}</small>
                        <small>{item.expected_improvement}</small>
                      </div>
                    ))}
                  </div>
                </article>
              </section>

              <section className="bottomGrid">
                <article className="panel">
                  <div className="panelHeader">
                    <div>
                      <CheckCircle2 size={18} />
                      <h2>管理建议</h2>
                    </div>
                  </div>
                  <div className="managementList">
                    {analysis.management_suggestions.map((item) => (
                      <div className="managementItem" key={`${item.type}-${item.suggestion}`}>
                        <strong>{item.type}</strong>
                        <p>{item.suggestion}</p>
                        <span>{item.reason}</span>
                      </div>
                    ))}
                  </div>
                </article>

                <article className="panel">
                  <div className="panelHeader">
                    <div>
                      <ShieldAlert size={18} />
                      <h2>合规风险</h2>
                    </div>
                    <span>{analysis.compliance_risks.length}</span>
                  </div>
                  {analysis.compliance_risks.length ? (
                    <div className="riskList">
                      {analysis.compliance_risks.map((risk) => (
                        <div className={`riskItem severity-${risk.severity}`} key={risk.risk_type}>
                          <div>
                            <strong>{risk.risk_type}</strong>
                            <span>{risk.severity}</span>
                          </div>
                          <p>{risk.description}</p>
                          <small>{risk.suggested_action}</small>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="cleanRisk">
                      <CheckCircle2 size={24} />
                      <span>{analysis.overall.risk_summary}</span>
                    </div>
                  )}
                </article>
              </section>

              <section className="panel customerPanel">
                <div className="panelHeader">
                  <div>
                    <MessageSquareText size={18} />
                    <h2>客户洞察</h2>
                  </div>
                  <span>{analysis.customer_insights.customer_sentiment}</span>
                </div>
                <div className="insightGrid">
                  <div>
                    <strong>需求</strong>
                    {analysis.customer_insights.customer_needs.map((item) => (
                      <span key={item}>{item}</span>
                    ))}
                  </div>
                  <div>
                    <strong>痛点</strong>
                    {analysis.customer_insights.customer_pain_points.map((item) => (
                      <span key={item}>{item}</span>
                    ))}
                  </div>
                  <div>
                    <strong>转化意向</strong>
                    <p>{analysis.customer_insights.purchase_or_conversion_intent}</p>
                  </div>
                  <div>
                    <strong>下一步</strong>
                    <p>{analysis.customer_insights.next_best_action}</p>
                  </div>
                </div>
              </section>

              <details className="panel rawOutput">
                <summary>
                  <FileJson size={18} />
                  原始模型 JSON 输出
                </summary>
                <pre>{rawModelOutput || JSON.stringify(analysis, null, 2)}</pre>
              </details>
            </>
          )}

          {distillation ? (
            <section className="panel distillResultPanel">
              <div className="panelHeader">
                <div>
                  <Brain size={18} />
                  <h2>优秀员工能力蒸馏</h2>
                </div>
                <span>{distillModel}</span>
              </div>
              <div className="distillHero">
                <div>
                  <strong>{distillation.excellence_profile.profile_name}</strong>
                  <p>{distillation.excellence_profile.summary}</p>
                </div>
                <span>{distillation.source_call_id}</span>
              </div>
              <div className="distillGrid">
                <article>
                  <h3>说话方式</h3>
                  {distillation.speech_patterns.map((pattern) => (
                    <div className="distillCard" key={pattern.name}>
                      <strong>{pattern.name}</strong>
                      <span>{pattern.scenario}</span>
                      <p>{pattern.principle}</p>
                      <small>{pattern.how_to_apply}</small>
                    </div>
                  ))}
                </article>
                <article>
                  <h3>销售技巧</h3>
                  {distillation.sales_skills.map((skill) => (
                    <div className="distillCard" key={skill.name}>
                      <strong>{skill.name}</strong>
                      <span>{skill.scenario}</span>
                      <p>{skill.principle}</p>
                      <small>{skill.how_to_apply}</small>
                    </div>
                  ))}
                </article>
              </div>
              <div className="distillGrid">
                <article>
                  <h3>可复用话术</h3>
                  {distillation.reusable_scripts.map((script) => (
                    <div className="scriptCard" key={`${script.scenario}-${script.script}`}>
                      <strong>{script.scenario}</strong>
                      <blockquote>{script.script}</blockquote>
                      <small>{script.usage_notes}</small>
                    </div>
                  ))}
                </article>
                <article>
                  <h3>训练任务</h3>
                  {distillation.coaching_playbook.map((drill) => (
                    <div className="distillCard" key={drill.name}>
                      <strong>{drill.name}</strong>
                      <p>{drill.objective}</p>
                      <small>{drill.steps.join(" / ")}</small>
                    </div>
                  ))}
                </article>
              </div>
              <div className="distillEvidence">
                <h3>证据索引</h3>
                {distillation.evidence_index.map((item, index) => (
                  <div className="evidenceItem" key={`${item.turn_id}-${index}`}>
                    <div>
                      <strong>{item.turn_id}</strong>
                      <span>{item.role}</span>
                    </div>
                    <blockquote>{item.quote}</blockquote>
                    <p>{item.lesson}</p>
                  </div>
                ))}
              </div>
              <div className="distillBoundary">
                <div>
                  <strong>合规边界</strong>
                  {distillation.risk_boundaries.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </div>
                <div>
                  <strong>不要照抄</strong>
                  {distillation.do_not_copy.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </div>
              </div>
              <details className="rawOutput nestedRawOutput">
                <summary>
                  <FileJson size={18} />
                  原始蒸馏 JSON 输出
                </summary>
                <pre>{rawDistillOutput || JSON.stringify(distillation, null, 2)}</pre>
              </details>
            </section>
          ) : null}
        </section>
      </section>
    </main>
  );
}
