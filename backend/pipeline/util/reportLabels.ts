/**
 * 报告与 API 展示用的中文标签、标题解析。
 *
 * 核心约定：
 *   - 证据链展示用「原文标题」，不用 oneLineSummary 顶替
 *   - relatedNewsIds / evidenceNewsIds 由 analyze 产出，此处映射为标题
 *   - 过滤形如 rss-/hn- 的内部 id，避免 Dashboard 展示脏数据
 */
import type { z } from 'zod';
import { ingestAll } from '../steps/01-ingest.js';
import type { StructuredNewsItem } from '../../schema/news-item.js';
import {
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

/** 由全量 raw 构建 id→标题；可叠加当次 normalized 覆盖 */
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

/** 从复合 id（如 source_p_123）提取后缀，用于模糊匹配 raw 标题 */
function extractIdSuffix(id: string): string | null {
  const rssMatch = id.match(/_p_\d+$/);
  if (rssMatch) return rssMatch[0];
  const hnMatch = id.match(/^hn-\d+$/);
  if (hnMatch) return hnMatch[0];
  return null;
}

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

/** 将 newsId 列表转为标题列表；无法解析或仍为 id 形态的条目跳过 */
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

export type StructuredNewsItemView = Omit<
  StructuredNewsItem,
  'topics' | 'sentiment'
> & {
  title: string;
  topics: string[];
  sentiment: string;
  sentimentKey: z.infer<typeof SentimentEnum>;
};

/** GET /api/structured 返回前：补 title 并将 topics/sentiment 本地化为中文 */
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

/** GET /api/charts 返回前：将 label 本地化为中文（兼容旧英文落盘） */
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
