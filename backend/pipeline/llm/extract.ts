/**
 * 单条新闻结构化抽取（extract 阶段）。
 *
 * Prompt 组合（两次独立 API 调用，非多轮对话）：
 *   首次：extract.system.md + extract.user.md
 *   重试：extract.system.md + extract.retry.user.md（附带 Zod 校验错误）
 *
 * 缓存：ENABLE_EXTRACT_CACHE=1 时首次成功结果写入 .cache/extract/；重试轮次不走缓存。
 */
import { existsSync, readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { CONFIG, PATHS } from '../config.js';
import { getLlmLogDir } from '../util/resolveRunDir.js';
import type { NormalizedNewsItem } from '../../schema/news-item.js';
import { chatCompletion } from './deepseekClient.js';
import { parseJsonResponse } from './parseJsonResponse.js';
import { loadPrompt, renderTemplate } from '../util/promptTemplate.js';
import { validateStructured } from '../steps/03-validate.js';

/**
 * 对单条新闻发起一次 DeepSeek extract 调用。
 * @param isRetry 为 true 时使用 extract.retry.user.md，并传入上次 Zod 错误
 * @returns 模型原始 JSON（尚未 Zod 校验）
 */
export async function extractOne(
  item: NormalizedNewsItem,
  runId: string,
  isRetry: boolean,
  validationErrors?: string,
): Promise<unknown> {
  const logDir = getLlmLogDir(runId);
  mkdirSync(logDir, { recursive: true });

  // 重试不走缓存，避免沿用首次错误 JSON；提交样例建议 ENABLE_EXTRACT_CACHE=0
  if (CONFIG.enableExtractCache && !isRetry) {
    const cached = readExtractCache(item);
    if (cached) return cached;
  }

  const messages = buildExtractMessages(item, isRetry, validationErrors);
  const content = await chatCompletion({
    messages,
    temperature: CONFIG.tempExtract,
    maxTokens: CONFIG.maxTokensExtract,
  });
  const raw = parseJsonResponse(content);

  const logPayload = {
    newsId: item.id,
    retry: isRetry,
    at: new Date().toISOString(),
    response: raw,
  };
  writeFileSync(
    join(logDir, `extract-${item.id}.json`),
    JSON.stringify(logPayload, null, 2),
  );

  if (CONFIG.enableExtractCache && !isRetry) {
    writeExtractCache(item, raw);
  }

  return raw;
}

/**
 * 组装发往 DeepSeek 的 messages 数组（固定 2 条：system + user）。
 * system 始终为 extract.system.md；user 在首次/重试间二选一。
 */
function buildExtractMessages(
  item: NormalizedNewsItem,
  isRetry: boolean,
  validationErrors?: string,
) {
  const system = loadPrompt(join(PATHS.prompts, 'extract.system.md'));
  const vars = {
    newsId: item.id,
    title: item.title,
    source: item.source,
    publishedAt: item.publishedAt,
    contentTruncated: item.contentTruncated,
    validationErrors: validationErrors ?? '',
  };

  // 第二次调用附带 Zod 错误信息，约束模型修正字段；不携带首次 assistant 回复
  if (isRetry) {
    return [
      { role: 'system' as const, content: system },
      {
        role: 'user' as const,
        content: renderTemplate(
          loadPrompt(join(PATHS.prompts, 'extract.retry.user.md')),
          vars,
        ),
      },
    ];
  }

  return [
    { role: 'system' as const, content: system },
    {
      role: 'user' as const,
      content: renderTemplate(
        loadPrompt(join(PATHS.prompts, 'extract.user.md')),
        vars,
      ),
    },
  ];
}

/** 缓存键：newsId + 截断正文 + prompt 版本；任一变更则自然 miss */
function cacheKey(item: NormalizedNewsItem): string {
  const hash = createHash('sha256')
    .update(`${item.id}|${item.contentTruncated}|${CONFIG.promptVersion}`)
    .digest('hex');
  return join(PATHS.cache, `${hash}.json`);
}

function readExtractCache(item: NormalizedNewsItem): unknown | null {
  const path = cacheKey(item);
  if (!existsSync(path)) return null;
  return JSON.parse(readFileSync(path, 'utf-8'));
}

function writeExtractCache(item: NormalizedNewsItem, raw: unknown): void {
  mkdirSync(PATHS.cache, { recursive: true });
  writeFileSync(cacheKey(item), JSON.stringify(raw));
}

/**
 * extract + Zod 校验的对外入口；每条新闻最多 2 次 LLM。
 * 仍失败时由 runPipeline 调用 writeExtractFailureLog 隔离，不抛错中断整批。
 */
export async function extractAndValidate(
  item: NormalizedNewsItem,
  runId: string,
): Promise<
  | { ok: true; data: import('../../schema/news-item.js').StructuredNewsItem }
  | { ok: false; reason: string }
> {
  let raw = await extractOne(item, runId, false);
  let result = validateStructured(raw, item.id);
  if (result.ok) return result;

  raw = await extractOne(item, runId, true, result.errors);
  result = validateStructured(raw, item.id);
  if (result.ok) return result;

  return { ok: false, reason: result.errors };
}
