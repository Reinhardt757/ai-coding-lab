import { z } from 'zod';

/** 话题枚举：与 extract prompt、图表分布、产品文案一致 */
export const TopicEnum = z.enum([
  'model',
  'agent',
  'policy',
  'funding',
  'product',
  'safety',
  'opensource',
  'other',
]);

export const SentimentEnum = z.enum(['positive', 'neutral', 'negative']);

export const EventTypeEnum = z.enum([
  'release',
  'funding',
  'regulation',
  'research',
  'opinion',
  'other',
]);

export const StructuredNewsItemSchema = z.object({
  id: z.string().min(1),
  topics: z.array(TopicEnum).min(1).max(5),
  entities: z.array(z.string()).max(10),
  sentiment: SentimentEnum,
  eventType: EventTypeEnum,
  oneLineSummary: z.string().min(8).max(300),
  keyClaims: z.array(z.string()).min(1).max(5),
  confidence: z.number().min(0).max(1),
});

export type StructuredNewsItem = z.infer<typeof StructuredNewsItemSchema>;

export const RawNewsItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  content: z.string().optional(),
  summary: z.string().optional(),
  source: z.string().optional(),
  published_at: z.string().optional(),
  url: z.string().optional(),
  language: z.string().optional(),
});

export const NormalizedNewsItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  source: z.string(),
  publishedAt: z.string(),
  url: z.string().optional(),
  language: z.string().optional(),
  contentTruncated: z.string(),
});

export type NormalizedNewsItem = z.infer<typeof NormalizedNewsItemSchema>;
