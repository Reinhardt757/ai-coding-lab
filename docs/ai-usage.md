# AI 使用方式

## 两次 LLM 调用

| 阶段 | 次数 | 输入 | 输出 |
| ---- | ---- | ---- | ---- |
| extract | 每条新闻 1 次（失败最多重试 1 次） | 单条标题 + 截断正文 | `StructuredNewsItem` JSON |
| analyze | 共 1 次 | 全部 structured 摘要 + 统计 + `keyClaims`/`eventType`（**无正文**） | `AnalysisResult` JSON（含 `deepDives` 深度字段） |

## Prompt

- [`backend/pipeline/prompts/extract.*.md`](../backend/pipeline/prompts/)：单条结构化抽取
- [`backend/pipeline/prompts/analyze.*.md`](../backend/pipeline/prompts/)：跨条热点/趋势/风险归纳
- 均要求 `response_format: json_object`，再经 Zod 校验

Prompt 链式说明（extract 系统 / 用户 / 重试用户模板）见各文件注释与 [`backend/pipeline/llm/extract.ts`](../backend/pipeline/llm/extract.ts)。

## 错误处理

- 网络：最多 3 次重试；429 按 `Retry-After` 或 5s 退避
- 业务：Zod 失败触发 `extract.retry.user.md` 再调 1 次；仍失败写入 `backend/logs/<runId>/llm/extract-failed-*.json`

审计样例见 [samples/extract-log-snippet.json](samples/extract-log-snippet.json)。

## 运行流水线

在 `backend/.env` 中配置 `DEEPSEEK_API_KEY` 后：

```bash
npm run pipeline:daily   # 仓库根：fetch + pipeline
# 或
cd backend && npm run dev   # 启动 API 后 POST /api/run
```

证据：`backend/logs/<runId>/llm/extract-*.json`、`llm/analyze-trace.json`。

## 调用优化

| 项 | 默认 |
| ---- | ---- |
| `INGEST_MAX_CHARS` | 2500 |
| `EXTRACT_CONCURRENCY` | 3 |
| `LLM_TEMPERATURE_EXTRACT` / `ANALYZE` | 0.2 / 0.4 |
| `LLM_MAX_TOKENS_ANALYZE` | 3800 |
| `ENABLE_EXTRACT_CACHE` | 0 |

合规：禁止多条正文合并为一次请求；禁止 analyze 输入含全文 `content`。

## 与笔试限制条件

- ✅ 体现分批处理（N+1 次调用）与 Zod 校验
- ✅ Prompt 与代码均在仓库内可审阅
- ❌ 未将 raw 全文一次性丢给模型生成全部结果
