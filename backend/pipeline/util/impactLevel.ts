import type { StructuredNewsItem } from '../../schema/news-item.js';

export type ImpactLevel = 'high' | 'medium' | 'low';

const FINANCE_TEXT_PATTERN =
  /融资|估值|亿元|万美元|IPO|并购|收购|风投|VC|PE|资本市场|募资|轮次|领投/i;

/** 单条 structured 是否与金融/经济相关 */
export function isFinanceRelevantItem(item: StructuredNewsItem): boolean {
  if (item.topics.includes('funding')) return true;
  if (item.eventType === 'funding') return true;
  const text = [item.oneLineSummary, ...item.keyClaims].join(' ');
  return FINANCE_TEXT_PATTERN.test(text);
}

function isStrongFinanceSignal(item: StructuredNewsItem): boolean {
  if (item.eventType === 'funding') return true;
  if (item.topics.includes('funding') && item.topics.length <= 2) return true;
  return false;
}

function rank(level: ImpactLevel): number {
  if (level === 'high') return 3;
  if (level === 'medium') return 2;
  return 1;
}

function maxLevel(a: ImpactLevel, b: ImpactLevel): ImpactLevel {
  return rank(a) >= rank(b) ? a : b;
}

function structuredByIdMap(
  structured: StructuredNewsItem[],
): Map<string, StructuredNewsItem> {
  return new Map(structured.map((item) => [item.id, item]));
}

/**
 * 合并模型 impactLevel 与金融/经济规则：关联条含融资信号时抬高档位。
 */
export function resolveImpactLevel(
  llm: ImpactLevel | undefined,
  relatedNewsIds: string[],
  structured: StructuredNewsItem[],
): ImpactLevel {
  const byId = structuredByIdMap(structured);
  let level: ImpactLevel = llm ?? 'medium';

  let hasFinance = false;
  let hasStrongFinance = false;

  for (const id of relatedNewsIds) {
    const item = byId.get(id);
    if (!item) continue;
    if (isFinanceRelevantItem(item)) hasFinance = true;
    if (isStrongFinanceSignal(item)) hasStrongFinance = true;
  }

  if (hasStrongFinance) {
    level = maxLevel(level, 'high');
  } else if (hasFinance) {
    level = maxLevel(level, 'medium');
  }

  return level;
}
