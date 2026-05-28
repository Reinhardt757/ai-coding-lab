import { z } from 'zod';

/**
 * analyze 阶段 LLM 输出契约；落盘为 logs/<runId>/analysis.json。
 * 含新闻 id 引用，供 buildReportView / renderReport 映射为标题后再对外暴露。
 */

/** analyze 输出的单条热点（短摘要） */
const HotspotSchema = z.object({
  title: z.string(),
  summary: z.string(),
  relatedNewsIds: z.array(z.string()).min(1),
  impactLevel: z.enum(['high', 'medium', 'low']).optional(),
});

/** analyze 输出的单条深度总结（背景 + 影响，不得复制热点 summary） */
const DeepDiveSchema = z.object({
  title: z.string(),
  background: z.string().min(20),
  impactAnalysis: z.string().min(20),
  relatedNewsIds: z.array(z.string()).min(1),
  impactLevel: z.enum(['high', 'medium', 'low']).optional(),
});

/** analyze 输出的单条趋势 */
const TrendSchema = z.object({
  dimension: z.enum(['technology', 'application', 'policy', 'capital']),
  insight: z.string(),
  evidenceNewsIds: z.array(z.string()).optional(),
});

/** analyze 输出的单条风险或机会 */
const RiskOrOpportunitySchema = z.object({
  type: z.enum(['risk', 'opportunity']),
  description: z.string(),
  evidenceNewsIds: z.array(z.string()).optional(),
});

export const AnalysisResultSchema = z.object({
  hotspots: z.array(HotspotSchema).min(1).max(8),
  /** 新版 analyze 必填；旧落盘可无，由 buildReportView 从热点回退 */
  deepDives: z.array(DeepDiveSchema).min(1).max(8).optional(),
  trends: z.array(TrendSchema).min(1).max(8),
  risksOrOpportunities: z.array(RiskOrOpportunitySchema).max(8),
});

export type AnalysisResult = z.infer<typeof AnalysisResultSchema>;
