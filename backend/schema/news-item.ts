import { z } from 'zod';

/**
 * 单条新闻话题标签。
 * 与 extract prompt、charts 话题分布、前端 Topic 类型一致。
 */
export const TopicEnum = z.enum([
  /** 大模型 / 基础模型 */
  'model',
  /** Agent / 智能体 */
  'agent',
  /** 监管 / 政策 */
  'policy',
  /** 融资 / 资本 */
  'funding',
  /** 产品发布 / 应用产品 */
  'product',
  /** 安全 / 对齐 */
  'safety',
  /** 开源 */
  'opensource',
  /** 研究 / 论文 / 学术 */
  'research',
  /** 行业应用 / 落地 */
  'application',
  /** 算力 / 基础设施 */
  'infrastructure',
  /** 观点 / 评论 */
  'opinion',
  /** 其他（仅当以上均不适用） */
  'other',
]);

/** 情感倾向枚举 */
export const SentimentEnum = z.enum([
  /** 正面 */
  'positive',
  /** 中性 */
  'neutral',
  /** 负面 */
  'negative',
]);

/**
 * 事件类型。
 * 与 extract prompt、前端 eventType 一致。
 */
export const EventTypeEnum = z.enum([
  /** 产品/模型发布 */
  'release',
  /** 融资 */
  'funding',
  /** 监管 */
  'regulation',
  /** 研究/论文 */
  'research',
  /** 观点/评论 */
  'opinion',
  /** 其他 */
  'other',
]);

/**
 * 单条 extract 成功后的结构化结果；写入 structured.json.items[]。
 * 字段与 extract prompt、前端 Dashboard 列表及图表统计一致。
 */
export const StructuredNewsItemSchema = z.object({
  /** 新闻唯一 id，与 raw/normalized 及 analyze 引用一致 */
  id: z.string().min(1),
  /** 新闻标题（pipeline 写入；旧 run 可由 API enrich 补全） */
  title: z.string().min(1).optional(),
  /** 原文链接（pipeline 从 normalized 写入；旧 run 可由 API enrich 补全） */
  url: z.string().min(1).optional(),
  /** 话题标签，1～5 个 */
  topics: z.array(TopicEnum).min(1).max(5),
  /** 提及实体（公司、产品、人物等），最多 10 个 */
  entities: z.array(z.string()).max(10),
  /** 情感倾向 */
  sentiment: SentimentEnum,
  /** 事件类型 */
  eventType: EventTypeEnum,
  /** 单行摘要，8～300 字 */
  oneLineSummary: z.string().min(8).max(300),
  /** 关键事实/主张，1～5 条 */
  keyClaims: z.array(z.string()).min(1).max(5),
  /** 抽取置信度，0～1 */
  confidence: z.number().min(0).max(1),
});

export type StructuredNewsItem = z.infer<typeof StructuredNewsItemSchema>;

/** fetch 脚本写入 news_raw.json 的单条原始形态 */
export const RawNewsItemSchema = z.object({
  /** 新闻唯一 id */
  id: z.string(),
  /** 标题 */
  title: z.string(),
  /** 正文（可选，抓取源未必提供） */
  content: z.string().optional(),
  /** 摘要（可选） */
  summary: z.string().optional(),
  /** 来源名称，如 Hacker News、TechCrunch */
  source: z.string().optional(),
  /** 发布时间 ISO 字符串（字段名与抓取脚本一致） */
  published_at: z.string().optional(),
  /** 原文链接 */
  url: z.string().optional(),
  /** 语言代码，如 en、zh */
  language: z.string().optional(),
});

/** ingest 清洗后送入 extract 的形态 */
export const NormalizedNewsItemSchema = z.object({
  /** 新闻唯一 id */
  id: z.string(),
  /** 清洗后的标题 */
  title: z.string(),
  /** 来源名称 */
  source: z.string(),
  /** 发布时间（ingest 规范化后的字段名） */
  publishedAt: z.string(),
  /** 原文链接 */
  url: z.string().optional(),
  /** 语言代码 */
  language: z.string().optional(),
  /** 截断后的正文，长度受 INGEST_MAX_CHARS 限制 */
  contentTruncated: z.string(),
});

export type NormalizedNewsItem = z.infer<typeof NormalizedNewsItemSchema>;
