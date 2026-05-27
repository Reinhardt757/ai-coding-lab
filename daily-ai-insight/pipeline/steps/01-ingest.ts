import { readFileSync, existsSync } from 'node:fs';
import { CONFIG, PATHS } from '../config.js';
import { RawNewsItemSchema, type NormalizedNewsItem } from '../../schema/news-item.js';
import { stripHtml } from '../util/stripHtml.js';

type RawFile = {
  items?: unknown[];
};

/**
 * 读取 raw 新闻并截断正文。
 * 默认读 `data/raw/news_raw.json`（须先 fetch）；单测可传入 fixture 路径。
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
    // 长摘要优先：减少 extract token，且摘要往往已去噪（见 docs/ai-usage 调用优化）
    const bodySource =
      summary.length >= 200 ? summary : contentRaw || summary || title;
    const cleaned = stripHtml(bodySource);
    const contentTruncated = cleaned.slice(0, CONFIG.ingestMaxChars);

    normalized.push({
      id: item.id,
      title,
      source: item.source ?? 'unknown',
      publishedAt: item.published_at ?? new Date().toISOString(),
      url: item.url,
      language: item.language,
      contentTruncated,
    });
  }

  const sliced = limit ? normalized.slice(0, limit) : normalized;
  return dedupeById(sliced);
}

/** 按 id 去重，保留首次出现顺序（raw 源可能重复抓取） */
function dedupeById(items: NormalizedNewsItem[]): NormalizedNewsItem[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}
