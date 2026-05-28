import type { StructuredNewsItem } from './types';

export type ChartListFilter = {
  dimension: 'topic' | 'eventType';
  label: string;
};

export function filterStructuredByChart(
  items: StructuredNewsItem[],
  filter: ChartListFilter | null,
): StructuredNewsItem[] {
  if (!filter) return items;
  if (filter.dimension === 'topic') {
    return items.filter((item) => item.topics.includes(filter.label));
  }
  return items.filter((item) => item.eventTypeLabel === filter.label);
}
