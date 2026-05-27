import type { z } from 'zod';
import { ingestAll } from '../steps/01-ingest.js';
import type { StructuredNewsItem } from '../../schema/news-item.js';
import {
  SentimentEnum,
  TopicEnum,
  type NormalizedNewsItem,
} from '../../schema/news-item.js';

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
  other: '其他',
};

export const SENTIMENT_LABEL: Record<z.infer<typeof SentimentEnum>, string> = {
  positive: '正面',
  neutral: '中性',
  negative: '负面',
};

const MAX_EVIDENCE_TITLES = 3;

const INTERNAL_ID_PATTERN = /^(rss-|hn-)/;

/** 无原文标题时的 API 展示占位（不用 oneLineSummary 顶替） */
export const ORIGINAL_TITLE_MISSING = '（原文标题缺失）';

/** 判断落盘 title 是否实为摘要截断（历史 refresh 污染） */
export function isLikelySummaryAsTitle(
  title: string,
  oneLineSummary: string,
): boolean {
  const t = title.trim();
  const s = oneLineSummary.trim();
  if (!t || !s) return false;
  return s.startsWith(t) && t.length <= 85;
}

/** 原文标题：仅来自落盘 title 或 id→标题映射，不用大模型摘要 */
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

/** 由全量 raw 构建 id → 标题映射（不限于当次 pipeline limit）；可合并当次 normalized */
export function buildTitleById(
  normalized?: NormalizedNewsItem[],
): Map<string, string> {
  const map = new Map(ingestAll().map((n) => [n.id, n.title]));
  if (normalized) {
    for (const n of normalized) {
      map.set(n.id, n.title);
    }
  }
  return map;
}

/** 话题枚举 → 中文展示名 */
export function labelTopic(key: string): string {
  const parsed = TopicEnum.safeParse(key);
  if (parsed.success) return TOPIC_LABEL[parsed.data];
  return TOPIC_LABEL[key as keyof typeof TOPIC_LABEL] ?? key;
}

/** 情感枚举 → 中文展示名 */
export function labelSentiment(key: string): string {
  const parsed = SentimentEnum.safeParse(key);
  if (parsed.success) return SENTIMENT_LABEL[parsed.data];
  return SENTIMENT_LABEL[key as keyof typeof SENTIMENT_LABEL] ?? key;
}

function extractIdSuffix(id: string): string | null {
  const rssMatch = id.match(/_p_\d+$/);
  if (rssMatch) return rssMatch[0];
  const hnMatch = id.match(/^hn-\d+$/);
  if (hnMatch) return hnMatch[0];
  return null;
}

/** 解析单条新闻 id 为标题；无法解析时返回 undefined */
export function resolveNewsTitle(
  id: string,
  titleById: Map<string, string>,
): string | undefined {
  const exact = titleById.get(id);
  if (exact) return exact;

  const suffix = extractIdSuffix(id);
  if (!suffix) return undefined;

  const candidates: string[] = [];
  for (const [key, title] of titleById) {
    if (key.endsWith(suffix) || key === suffix) {
      candidates.push(title);
    }
  }
  if (candidates.length === 1) return candidates[0];
  return undefined;
}

function looksLikeInternalId(value: string, sourceId?: string): boolean {
  if (sourceId && value === sourceId) return true;
  return INTERNAL_ID_PATTERN.test(value);
}

/** 将新闻 id 映射为标题；无法解析或仍为 id 形态则过滤 */
export function labelsForNewsIds(
  ids: string[],
  titleById: Map<string, string>,
): string[] {
  const titles: string[] = [];
  for (const id of ids) {
    if (titles.length >= MAX_EVIDENCE_TITLES) break;
    const title = resolveNewsTitle(id, titleById);
    if (!title || looksLikeInternalId(title, id)) continue;
    titles.push(title);
  }
  return titles;
}

/** API 展示用结构化条目（topics/sentiment 已为中文） */
export type StructuredNewsItemView = Omit<
  StructuredNewsItem,
  'topics' | 'sentiment'
> & {
  title: string;
  topics: string[];
  sentiment: string;
  sentimentKey: z.infer<typeof SentimentEnum>;
};

/** 单条 structured 补标题并本地化 topics/sentiment */
export function enrichStructuredItem(
  item: StructuredNewsItem & { title?: string },
  titleById: Map<string, string>,
): StructuredNewsItemView {
  const title = resolveOriginalTitle(item, titleById);
  const sentimentKey = SentimentEnum.parse(item.sentiment);

  return {
    ...item,
    title,
    topics: item.topics.map((t) => labelTopic(t)),
    sentiment: labelSentiment(sentimentKey),
    sentimentKey,
  };
}

/** 将当次 run 的 structured 标题并入映射（优先于全量 raw） */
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

export function enrichStructuredForApi(
  items: (StructuredNewsItem & { title?: string })[],
  titleById?: Map<string, string>,
): StructuredNewsItemView[] {
  const map = titleById ?? mergeStructuredTitles(buildTitleById(), items);
  return items.map((item) => enrichStructuredItem(item, map));
}

export type ChartsRow = { label: string; count: number };

export type ChartsOutput = {
  topicDistribution: ChartsRow[];
  sentimentBreakdown: ChartsRow[];
  sourceCount?: number;
};

/** 将 charts 行 label 本地化为中文（兼容旧英文落盘） */
export function enrichChartsForApi(charts: ChartsOutput): ChartsOutput {
  return {
    ...charts,
    topicDistribution: charts.topicDistribution.map((row) => ({
      ...row,
      label: labelTopic(row.label),
    })),
    sentimentBreakdown: charts.sentimentBreakdown.map((row) => ({
      ...row,
      label: labelSentiment(row.label),
    })),
  };
}
