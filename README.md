# 通话智能分析与人员画像 Demo

这是一个本地可运行的客服/销售录音转写文本智能分析 Demo。输入为通话转写 JSON，后端优先通过 OpenAI Chat Completions 兼容格式调用 `qwen3-max`，输出结构化分析 JSON；如果大模型调用失败，会自动降级为本地 mock，保证前端仍可完整展示。

## 技术栈

- TypeScript
- Next.js App Router
- React
- 服务端 API：`POST /api/analyze`
- 蒸馏 API：`POST /api/distill`
- 模型适配：`src/lib/qwen.ts`
- 第二模型适配：`src/lib/distillModel.ts`
- 内置 Prompt：`src/lib/prompt.ts`
- Mock 分析：`src/lib/mockAnalysis.ts`
- Mock 蒸馏：`src/lib/mockDistillation.ts`
- 示例通话：`src/data/examples.ts`

## 安装依赖

```bash
npm install
```

## 启动项目

```bash
npm run dev
```

默认访问：

```text
http://localhost:3000
```

## 接入 qwen3-max

复制环境变量示例：

```bash
cp .env.example .env.local
```

在 `.env.local` 中配置：

```env
DASHSCOPE_API_KEY=你的 DashScope API Key
QWEN_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
QWEN_MODEL=qwen3-max

# 可选：优秀员工能力蒸馏使用的第二大模型
DISTILL_API_KEY=
DISTILL_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
DISTILL_MODEL=qwen-plus
```

代码中固定从服务端环境变量 `DASHSCOPE_API_KEY` 读取 API Key，不会读取前端变量，也不会暴露到浏览器。

## 优秀员工能力蒸馏

系统新增 `POST /api/distill`，用于根据 skill 文档、优秀员工通话转写和可选分析结果，蒸馏可复制的说话方式、销售技巧、可复用话术、训练任务和合规边界。

前端左侧有“优秀员工蒸馏 Skill”区域：

- 可以直接编辑内置 skill 文档
- 可以上传 `.txt`、`.md`、`.json` 格式的 skill 文档
- 上传或选择优秀通话 JSON 后，点击“蒸馏当前通话”

蒸馏接口默认调用第二大模型：

- `DISTILL_MODEL` 默认是 `qwen-plus`
- `DISTILL_API_KEY` 为空时，会复用 `DASHSCOPE_API_KEY`
- 第二模型调用失败时，会自动降级为本地 mock 蒸馏结果

接口请求示例：

```json
{
  "skillDocument": "# 优秀客服/销售能力蒸馏 Skill...",
  "transcript": {
    "call_id": "call_001",
    "agent_id": "agent_001",
    "turns": []
  },
  "analysis": {}
}
```

返回结果包含：

- `excellence_profile`：优秀员工画像
- `speech_patterns`：说话方式
- `sales_skills`：销售技巧
- `reusable_scripts`：可复用话术
- `coaching_playbook`：训练任务
- `risk_boundaries`：合规边界
- `do_not_copy`：不建议照搬的表达
- `evidence_index`：证据索引

## Mock 降级逻辑

系统默认先调用 qwen3-max。以下情况会自动切换为本地 mock：

- 未配置 `DASHSCOPE_API_KEY`
- DashScope 接口网络失败或返回非 2xx
- 模型响应缺少 `choices[0].message.content`
- 模型输出不是可解析的结构化 JSON

接口响应中：

- `mode: "api"` 表示真实大模型分析成功
- `mode: "mock"` 表示已降级到本地 mock
- `fallback_reason` 会说明降级原因

## API 使用

接口：

```http
POST /api/analyze
Content-Type: application/json
```

## 网页上传 JSON 文件

前端页面顶部提供“上传 JSON”按钮，可以直接选择本地 `.json` 文件。

当前支持三类文件：

- 标准 `CallTranscript` JSON
- `{ "transcript": CallTranscript }` 包装格式
- ASR 原始格式：包含 `sentences` 数组，且每条句子有 `text`、`speaker`、`channel`、`start_ms`、`end_ms`

如果上传的是 ASR 原始格式，页面会自动按时间排序并合并相邻同说话人的短句，转换成 `CallTranscript` 后再展示和分析。系统会默认将发言轮次最多的说话人暂定为客服/销售人员；如果角色不符，可以在左侧 JSON 编辑区手动调整 `role` 后再点击“一键分析”。

请求体可以直接传通话转写 JSON：

```json
{
  "call_id": "call_001",
  "agent_id": "agent_001",
  "agent_name": "张晴",
  "customer_id": "customer_001",
  "business_type": "企业服务咨询",
  "call_time": "2026-05-07 10:30:00",
  "duration_seconds": 620,
  "metadata": {
    "channel": "phone",
    "scenario": "售前转化",
    "region": "江苏",
    "asr_engine": "mock"
  },
  "turns": []
}
```

也可以传：

```json
{
  "transcript": {
    "call_id": "call_001",
    "agent_id": "agent_001",
    "turns": []
  }
}
```

返回格式：

```json
{
  "mode": "mock",
  "model": "local-mock",
  "fallback_reason": "DASHSCOPE_API_KEY 未配置，无法调用 qwen3-max。",
  "analysis": {
    "call_id": "call_001",
    "agent_id": "agent_001",
    "analysis_version": "v1.0"
  },
  "raw_model_output": "{...}"
}
```

## 接入真实通话 JSON

真实 ASR 转写数据只需要映射为 `CallTranscript`：

- `call_id`
- `agent_id`
- `agent_name`
- `customer_id`
- `business_type`
- `call_time`
- `duration_seconds`
- `metadata`
- `turns`

每个 `turn` 需要：

- `turn_id`
- `role`: `agent` 或 `customer`
- `speaker`
- `start_ms`
- `end_ms`
- `text`
- `asr_confidence`

前端左侧 JSON 编辑区可以直接粘贴真实通话 JSON，然后点击“一键分析”。后续接入真实录音转写服务时，可以把 ASR 输出先转换成该结构，再调用 `/api/analyze`。

## 校验

```bash
npm run typecheck
npm run build
```
