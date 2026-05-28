import { z } from 'zod';

/**
 * GET /api/report 与 logs/<runId>/report.json 的契约。
 * 由 buildReportView 从 AnalysisResult 生成；引用字段为新闻标题 + 可选原文链接。
 * 四节与笔试日报、report.md 标题对齐：热点 / 深度 / 趋势 / 风险与机会。
 */

/** 证据链单条：标题 + 可选原文 URL（API 字段名 sourceUrl） */
export const NewsReferenceSchema = z.object({
  title: z.string(),
  sourceUrl: z.string().optional(),
});

export type NewsReference = z.infer<typeof NewsReferenceSchema>;

/** 「今日 AI 领域主要热点」单条（Top 5，与 analyze 热点一一对应） */
const ReportHotspotSchema = z.object({
  title: z.string(),
  summary: z.string(),
  relatedNews: z.array(NewsReferenceSchema),
  impactLevel: z.enum(['high', 'medium', 'low']).optional(),
});

/** 「重要事件深度总结」单条（与热点同序，内容可复用 summary） */
const ReportDeepDiveSchema = z.object({
  title: z.string(),
  summary: z.string(),
  impactLevel: z.enum(['high', 'medium', 'low']).optional(),
});

/** 「趋势判断」单条 */
const ReportTrendSchema = z.object({
  dimension: z.enum(['technology', 'application', 'policy', 'capital']),
  dimensionLabel: z.string(),
  insight: z.string(),
  evidenceNews: z.array(NewsReferenceSchema),
});

/** 「风险与机会提示」单条 */
const ReportRiskOrOpportunitySchema = z.object({
  type: z.enum(['risk', 'opportunity']),
  typeLabel: z.string(),
  description: z.string(),
  evidenceNews: z.array(NewsReferenceSchema),
});

/** 日报四节结构化视图（API 与 report.json 根对象） */
export const ReportViewSchema = z.object({
  runId: z.string(),
  generatedAt: z.string(),
  hotspots: z.array(ReportHotspotSchema),
  deepDives: z.array(ReportDeepDiveSchema),
  trends: z.array(ReportTrendSchema),
  risksOrOpportunities: z.array(ReportRiskOrOpportunitySchema),
  risksEmpty: z.boolean(),
});

export type ReportView = z.infer<typeof ReportViewSchema>;
