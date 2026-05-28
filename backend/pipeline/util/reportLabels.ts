/**
 * 报告与 API 展示用的中文标签、标题解析。
 *
 * 核心约定：
 *   - 证据链展示用「原文标题」，不用 oneLineSummary 顶替
 *   - relatedNewsIds / evidenceNewsIds 由 analyze 产出，此处映射为标题
 *   - 过滤形如 rss-/hn- 的内部 id，避免 Dashboard 展示脏数据
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { z } from 'zod';
import { ingestAll } from '../steps/01-ingest.js';
import type { StructuredNewsItem } from '../../schema/news-item.js';
import {
  EventTypeEnum,
  NormalizedNewsItemSchema,
  SentimentEnum,
  TopicEnum,
  type NormalizedNewsItem,
} from '../../schema/news-item.js';

/** analyze.trends[].dimension → 中文 */
export const DIMENSION_LABEL: Record<string, string> = {
  technology: '技术',
  application: '应用',
  policy: '政策',
  capital: '资本',
};

export const RISK_TYPE_LABEL: Record<'risk' | 'opportunity', string> = {
  risk: '风险',
  opportunity: '机会',
};

export const TOPIC_LABEL: Record<z.infer<typeof TopicEnum>, string> = {
  model: '大模型',
  agent: '智能体',
  policy: '政策',
  funding: '融资',
  product: '产品',
  safety: '安全',
  opensource: '开源',
  research: '研究学术',
  application: '行业应用',
  infrastructure: '算力基建',
  opinion: '观点评论',
  other: '其他',
};

export const EVENT_TYPE_LABEL: Record<z.infer<typeof EventTypeEnum>, string> = {
  release: '发布',
  funding: '融资',
  regulation: '监管',
  research: '研究',
  opinion: '观点',
  other: '其他',
};

export const SENTIMENT_LABEL: Record<z.infer<typeof SentimentEnum>, string> = {
  positive: '正面',
  neutral: '中性',
  negative: '负面',
};

/** 单条证据最多展示几条标题，避免 UI 过长 */
const MAX_EVIDENCE_TITLES = 3;

const INTERNAL_ID_PATTERN = /^(rss-|hn-)/;

export const ORIGINAL_TITLE_MISSING = '（原文标题缺失）';

/** 历史 refresh 可能把 oneLineSummary 截断写入 title 字段，需识别并回退到 raw 标题 */
export function isLikelySummaryAsTitle(
  title: string,
  oneLineSummary: string,
): boolean {
  const t = title.trim();
  const s = oneLineSummary.trim();
  if (!t || !s) return false;
  return s.startsWith(t) && t.length <= 85;
}

/** 解析单条新闻的展示标题：优先落盘 title，其次 id→标题映射 */
export function resolveOriginalTitle(
  item: { id: string; title?: string; oneLineSummary: string },
  titleById: Map<string, string>,
): string {
  const fromMap = resolveNewsTitle(item.id, titleById);
  const fromDisk = item.title?.trim();

  if (fromDisk && !isLikelySummaryAsTitle(fromDisk, item.oneLineSummary)) {
    return fromDisk;
  }
  if (fromMap) return fromMap;
  return ORIGINAL_TITLE_MISSING;
}

/** 读取当次 run 落盘的 ingest 快照（避免 API 用「当前 raw」解析历史 run） */
export function loadNormalizedSnapshot(
  runDir: string,
): NormalizedNewsItem[] | undefined {
  const path = join(runDir, 'normalized.json');
  if (!existsSync(path)) return undefined;
  const doc = JSON.parse(readFileSync(path, 'utf-8')) as {
    items?: unknown[];
  };
  return (doc.items ?? []).map((item) => NormalizedNewsItemSchema.parse(item));
}

/** 由全量 raw 构建 id→标题；当次 run 的 normalized 快照优先覆盖 */
export function buildTitleById(
  normalized?: NormalizedNewsItem[],
): Map<string, string> {
  const map = new Map<string, string>();
  if (normalized) {
    for (const n of normalized) {
      map.set(n.id, n.title);
    }
  }
  for (const n of ingestAll()) {
    if (!map.has(n.id)) map.set(n.id, n.title);
  }
  return map;
}

type StructuredTitleSource = {
  id: string;
  title?: string;
  url?: string;
  oneLineSummary?: string;
};

/** 为指定 run 构建标题/链接映射：优先 normalized 快照 + structured 落盘 */
export function buildEvidenceMapsForRun(
  runDir: string,
  structuredItems: StructuredTitleSource[],
): { titleById: Map<string, string>; urlById: Map<string, string> } {
  const normalized = loadNormalizedSnapshot(runDir);
  const titleById = mergeStructuredTitles(
    buildTitleById(normalized),
    structuredItems,
  );
  const urlById = mergeStructuredUrls(
    buildUrlById(normalized),
    structuredItems,
  );
  return { titleById, urlById };
}

/** 写回 structured 时解析标题：不落盘占位文案，尽量保留已有 title */
export function resolveStructuredDiskTitle(
  item: StructuredNewsItem & { title?: string },
  titleById: Map<string, string>,
): string | undefined {
  const resolved = resolveOriginalTitle(item, titleById);
  if (resolved !== ORIGINAL_TITLE_MISSING) return resolved;
  const fromDisk = item.title?.trim();
  return fromDisk || undefined;
}

/** 由全量 raw 构建 id→原文链接；可叠加当次 normalized 覆盖 */
export function buildUrlById(
  normalized?: NormalizedNewsItem[],
): Map<string, string> {
  const map = new Map<string, string>();
  for (const n of ingestAll()) {
    if (n.url?.trim()) map.set(n.id, n.url.trim());
  }
  if (normalized) {
    for (const n of normalized) {
      if (n.url?.trim()) map.set(n.id, n.url.trim());
    }
  }
  return map;
}

export type NewsReference = {
  title: string;
  sourceUrl?: string;
};

export function labelTopic(key: string): string {
  const parsed = TopicEnum.safeParse(key);
  if (parsed.success) return TOPIC_LABEL[parsed.data];
  return TOPIC_LABEL[key as keyof typeof TOPIC_LABEL] ?? key;
}

export function labelSentiment(key: string): string {
  const parsed = SentimentEnum.safeParse(key);
  if (parsed.success) return SENTIMENT_LABEL[parsed.data];
  return SENTIMENT_LABEL[key as keyof typeof SENTIMENT_LABEL] ?? key;
}

export function labelEventType(key: string): string {
  const parsed = EventTypeEnum.safeParse(key);
  if (parsed.success) return EVENT_TYPE_LABEL[parsed.data];
  return EVENT_TYPE_LABEL[key as keyof typeof EVENT_TYPE_LABEL] ?? key;
}

/** 从复合 id（如 source_p_123）提取后缀，用于模糊匹配 raw 标题 */
function extractIdSuffix(id: string): string | null {
  const rssMatch = id.match(/_p_\d+$/);
  if (rssMatch) return rssMatch[0];
  const hnMatch = id.match(/^hn-\d+$/);
  if (hnMatch) return hnMatch[0];
  return null;
}

function resolveFromIdMap(
  id: string,
  valueById: Map<string, string>,
): string | undefined {
  const exact = valueById.get(id);
  if (exact) return exact;

  const suffix = extractIdSuffix(id);
  if (!suffix) return undefined;

  const candidates: string[] = [];
  for (const [key, value] of valueById) {
    if (key.endsWith(suffix) || key === suffix) {
      candidates.push(value);
    }
  }
  if (candidates.length === 1) return candidates[0];
  return undefined;
}

export function resolveNewsTitle(
  id: string,
  titleById: Map<string, string>,
): string | undefined {
  return resolveFromIdMap(id, titleById);
}

export function resolveNewsUrl(
  id: string,
  urlById: Map<string, string>,
): string | undefined {
  return resolveFromIdMap(id, urlById);
}

function looksLikeInternalId(value: string, sourceId?: string): boolean {
  if (sourceId && value === sourceId) return true;
  return INTERNAL_ID_PATTERN.test(value);
}

/** 将 newsId 列表转为标题列表；无法解析或仍为 id 形态的条目跳过 */
export function labelsForNewsIds(
  ids: string[],
  titleById: Map<string, string>,
): string[] {
  return newsRefsForNewsIds(ids, titleById, new Map()).map((ref) => ref.title);
}

/** 将 newsId 列表转为标题 + 原文链接；无法解析或仍为 id 形态的条目跳过 */
export function newsRefsForNewsIds(
  ids: string[],
  titleById: Map<string, string>,
  urlById: Map<string, string>,
): NewsReference[] {
  const refs: NewsReference[] = [];
  for (const id of ids) {
    if (refs.length >= MAX_EVIDENCE_TITLES) break;
    const title = resolveNewsTitle(id, titleById);
    if (!title || looksLikeInternalId(title, id)) continue;
    const sourceUrl = resolveNewsUrl(id, urlById);
    refs.push({
      title,
      ...(sourceUrl ? { sourceUrl } : {}),
    });
  }
  return refs;
}

export type StructuredNewsItemView = Omit<
  StructuredNewsItem,
  'topics' | 'sentiment' | 'url' | 'eventType'
> & {
  title: string;
  sourceUrl?: string;
  topics: string[];
  sentiment: string;
  sentimentKey: z.infer<typeof SentimentEnum>;
  eventType: z.infer<typeof EventTypeEnum>;
  eventTypeLabel: string;
};

function resolveSourceUrl(
  item: { id: string; url?: string },
  urlById: Map<string, string>,
): string | undefined {
  const fromDisk = item.url?.trim();
  if (fromDisk) return fromDisk;
  return resolveNewsUrl(item.id, urlById);
}

/** GET /api/structured 返回前：补 title/sourceUrl 并将 topics/sentiment 本地化为中文 */
export function enrichStructuredItem(
  item: StructuredNewsItem & { title?: string; url?: string },
  titleById: Map<string, string>,
  urlById: Map<string, string>,
): StructuredNewsItemView {
  const title = resolveOriginalTitle(item, titleById);
  const sentimentKey = SentimentEnum.parse(item.sentiment);
  const sourceUrl = resolveSourceUrl(item, urlById);

  const { url: _url, sentiment, topics, eventType, ...rest } = item;

  return {
    ...rest,
    title,
    ...(sourceUrl ? { sourceUrl } : {}),
    topics: topics.map((t) => labelTopic(t)),
    sentiment: labelSentiment(sentimentKey),
    sentimentKey,
    eventType,
    eventTypeLabel: labelEventType(eventType),
  };
}

/** 当次 run 的 structured 标题优先并入映射（覆盖全量 raw 中的同名 id） */
export function mergeStructuredTitles(
  titleById: Map<string, string>,
  items: { id: string; title?: string; oneLineSummary?: string }[],
): Map<string, string> {
  const merged = new Map(titleById);
  for (const item of items) {
    const summary = item.oneLineSummary ?? '';
    const fromDisk = item.title?.trim();
    if (fromDisk && !isLikelySummaryAsTitle(fromDisk, summary)) {
      merged.set(item.id, fromDisk);
      continue;
    }
    const resolved = resolveNewsTitle(item.id, merged);
    if (resolved) {
      merged.set(item.id, resolved);
    }
  }
  return merged;
}

/** 当次 run 的 structured 原文链接优先并入映射 */
export function mergeStructuredUrls(
  urlById: Map<string, string>,
  items: { id: string; url?: string }[],
): Map<string, string> {
  const merged = new Map(urlById);
  for (const item of items) {
    const fromDisk = item.url?.trim();
    if (fromDisk) {
      merged.set(item.id, fromDisk);
      continue;
    }
    const resolved = resolveNewsUrl(item.id, merged);
    if (resolved) {
      merged.set(item.id, resolved);
    }
  }
  return merged;
}

export function enrichStructuredForApi(
  items: (StructuredNewsItem & { title?: string; url?: string })[],
  titleById?: Map<string, string>,
  urlById?: Map<string, string>,
): StructuredNewsItemView[] {
  const titleMap = titleById ?? mergeStructuredTitles(buildTitleById(), items);
  const urlMap = urlById ?? mergeStructuredUrls(buildUrlById(), items);
  return items.map((item) => enrichStructuredItem(item, titleMap, urlMap));
}

export type ChartsRow = { label: string; count: number };

export type ChartsOutput = {
  topicDistribution: ChartsRow[];
  eventTypeDistribution: ChartsRow[];
  sentimentBreakdown?: ChartsRow[];
  sourceCount?: number;
};

/** GET /api/charts 返回前：将 label 本地化为中文（兼容旧英文落盘） */
export function enrichChartsForApi(charts: ChartsOutput): ChartsOutput {
  return {
    ...charts,
    topicDistribution: charts.topicDistribution.map((row) => ({
      ...row,
      label: labelTopic(row.label),
    })),
    eventTypeDistribution: (charts.eventTypeDistribution ?? []).map(
      (row) => ({
        ...row,
        label: labelEventType(row.label),
      }),
    ),
    sentimentBreakdown: (charts.sentimentBreakdown ?? []).map((row) => ({
      ...row,
      label: labelSentiment(row.label),
    })),
  };
}
