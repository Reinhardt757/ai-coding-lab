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
 * 单条新闻 → StructuredNewsItem（1 次 DeepSeek）。
 * 审计日志写入 logs/<runId>/llm/extract-<newsId>.json。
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

/** 组装 extract 或 extract.retry 的 system/user 消息列表 */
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

  // 第二次调用附带 Zod 错误信息，约束模型修正字段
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

/** 缓存键：newsId + 截断正文 + prompt 版本，内容变更则失效 */
function cacheKey(item: NormalizedNewsItem): string {
  const hash = createHash('sha256')
    .update(`${item.id}|${item.contentTruncated}|${CONFIG.promptVersion}`)
    .digest('hex');
  return join(PATHS.cache, `${hash}.json`);
}

/** 读取本地 extract 缓存；未命中返回 null */
function readExtractCache(item: NormalizedNewsItem): unknown | null {
  const path = cacheKey(item);
  if (!existsSync(path)) return null;
  return JSON.parse(readFileSync(path, 'utf-8'));
}

/** 将模型返回的 JSON 写入 `.cache/extract/` */
function writeExtractCache(item: NormalizedNewsItem, raw: unknown): void {
  mkdirSync(PATHS.cache, { recursive: true });
  writeFileSync(cacheKey(item), JSON.stringify(raw));
}

/** 单条 extract + Zod；业务上每条最多 2 次 LLM，仍失败则 extract-failed 日志 */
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
