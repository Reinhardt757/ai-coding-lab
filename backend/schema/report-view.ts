import { z } from 'zod';

/**
 * GET /api/report 与 logs/<runId>/report.json 的契约。
 * 由 buildReportView 从 AnalysisResult + structured 生成（不含图表字段）。
 */

export const NewsReferenceSchema = z.object({
  title: z.string(),
  sourceUrl: z.string().optional(),
});

export type NewsReference = z.infer<typeof NewsReferenceSchema>;

const ReportHotspotSchema = z.object({
  title: z.string(),
  summary: z.string(),
  relatedNews: z.array(NewsReferenceSchema),
  impactLevel: z.enum(['high', 'medium', 'low']).optional(),
});

const ReportDeepDiveSchema = z.object({
  title: z.string(),
  background: z.string(),
  impactAnalysis: z.string(),
  relatedNews: z.array(NewsReferenceSchema),
  impactLevel: z.enum(['high', 'medium', 'low']).optional(),
});

const ReportTrendSchema = z.object({
  dimension: z.enum(['technology', 'application', 'policy', 'capital']),
  dimensionLabel: z.string(),
  insight: z.string(),
  evidenceNews: z.array(NewsReferenceSchema),
});

const ReportRiskOrOpportunitySchema = z.object({
  type: z.enum(['risk', 'opportunity']),
  typeLabel: z.string(),
  description: z.string(),
  evidenceNews: z.array(NewsReferenceSchema),
});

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
