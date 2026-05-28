/**
 * ingest 阶段：读取 raw 新闻并规范化为送 extract 的形态。
 *
 * 输入：data/raw/news_raw.json（由 fetch_news.py 生成）
 * 输出：NormalizedNewsItem[]（含 contentTruncated，不含 HTML）
 *
 * 正文选择策略：摘要 ≥200 字时优先用 summary，否则 content → summary → title，
 * 以减少 token 且摘要通常已去噪（见仓库根 docs/ai-usage.md）。
 *
 * 过滤：对非「专源」条目按标题（优先）+ 正文做 AI 关键词过滤，与 fetch_news.py 一致，
 * 避免非 AI 条目进入 extract（抓取漏网或旧 raw 数据）。
 */
import { readFileSync, existsSync } from 'node:fs';
import { CONFIG, PATHS } from '../config.js';
import { RawNewsItemSchema, type NormalizedNewsItem } from '../../schema/news-item.js';
import { isAiRelated, shouldSkipIngestAiFilter } from '../util/isAiRelated.js';
import { stripHtml } from '../util/stripHtml.js';

type RawFile = {
  items?: unknown[];
};

/**
 * 读取 raw 新闻并截断正文。
 * @param limit 可选条数上限（pipeline opts.limit / 调试）
 * @param rawFilePath 默认 PATHS.rawNewsPath；单测可传入 fixture 路径
 */
export function ingestAll(
  limit?: number,
  rawFilePath: string = PATHS.rawNewsPath,
): NormalizedNewsItem[] {
  if (!existsSync(rawFilePath)) {
    throw new Error(
      `未找到原始新闻文件：${rawFilePath}。请先执行 npm run fetch:news 或 npm run pipeline`,
    );
  }
  const raw = JSON.parse(readFileSync(rawFilePath, 'utf-8')) as RawFile;
  const items = (raw.items ?? []).map((item) => RawNewsItemSchema.parse(item));

  const normalized: NormalizedNewsItem[] = [];
  for (const item of items) {
    const title = item.title?.trim();
    if (!title) continue;

    const summary = item.summary?.trim() ?? '';
    const contentRaw = item.content?.trim() ?? '';
    const bodySource =
      summary.length >= 200 ? summary : contentRaw || summary || title;
    const cleaned = stripHtml(bodySource);
    const contentTruncated = cleaned.slice(0, CONFIG.ingestMaxChars);
    const source = item.source ?? 'unknown';

    if (
      !shouldSkipIngestAiFilter(source) &&
      !isAiRelated(title, contentTruncated)
    ) {
      continue;
    }

    normalized.push({
      id: item.id,
      title,
      source,
      publishedAt: item.published_at ?? new Date().toISOString(),
      url: item.url,
      language: item.language,
      contentTruncated,
    });
  }

  const sliced = limit ? normalized.slice(0, limit) : normalized;
  return dedupeById(sliced);
}

/** 按 id 去重，保留首次出现顺序（多源抓取可能重复同一 id） */
function dedupeById(items: NormalizedNewsItem[]): NormalizedNewsItem[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}
