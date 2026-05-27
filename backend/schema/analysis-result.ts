import { z } from 'zod';

/**
 * analyze 阶段 LLM 输出契约；落盘为 logs/<runId>/analysis.json。
 * 含新闻 id 引用，供 buildReportView / renderReport 映射为标题后再对外暴露。
 */

/** analyze 输出的单条热点 */
const HotspotSchema = z.object({
  /** 热点标题 */
  title: z.string(),
  /** 热点摘要 */
  summary: z.string(),
  /** 关联新闻 id，至少 1 条；ReportView 中映射为 relatedTitles */
  relatedNewsIds: z.array(z.string()).min(1),
  /** 影响程度：high / medium / low；可选 */
  impactLevel: z.enum(['high', 'medium', 'low']).optional(),
});

/** analyze 输出的单条趋势 */
const TrendSchema = z.object({
  /** 趋势维度：technology | application | policy | capital */
  dimension: z.enum(['technology', 'application', 'policy', 'capital']),
  /** 该维度趋势洞察 */
  insight: z.string(),
  /** 支撑洞察的新闻 id 列表；ReportView 中映射为 evidenceTitles */
  evidenceNewsIds: z.array(z.string()).optional(),
});

/** analyze 输出的单条风险或机会 */
const RiskOrOpportunitySchema = z.object({
  /** 类型：risk | opportunity */
  type: z.enum(['risk', 'opportunity']),
  /** 风险或机会描述 */
  description: z.string(),
  /** 支撑判断的新闻 id 列表；ReportView 中映射为 evidenceTitles */
  evidenceNewsIds: z.array(z.string()).optional(),
});

/** analyze 阶段完整结果（GET /api/analysis 与 analysis.json） */
export const AnalysisResultSchema = z.object({
  /** 热点列表，1～8 条 */
  hotspots: z.array(HotspotSchema).min(1).max(8),
  /** 趋势列表，1～8 条 */
  trends: z.array(TrendSchema).min(1).max(8),
  /** 风险与机会列表，0～8 条；空时 ReportView.risksEmpty 为 true */
  risksOrOpportunities: z.array(RiskOrOpportunitySchema).max(8),
});

export type AnalysisResult = z.infer<typeof AnalysisResultSchema>;
