import { z } from 'zod';

/**
 * GET /api/report 与 logs/<runId>/report.json 的契约。
 * 由 buildReportView 从 AnalysisResult 生成；引用字段为新闻标题，不含 raw id。
 * 四节与笔试日报、report.md 标题对齐：热点 / 深度 / 趋势 / 风险与机会。
 */

/** 「今日 AI 领域主要热点」单条（Top 5，与 analyze 热点一一对应） */
const ReportHotspotSchema = z.object({
  /** 热点标题（来自 analyze.hotspots[].title） */
  title: z.string(),
  /** 热点一两句摘要（来自 analyze.hotspots[].summary） */
  summary: z.string(),
  /** 相关新闻标题列表，最多 3 条；由 relatedNewsIds 经 titleById 映射 */
  relatedTitles: z.array(z.string()),
  /** 影响程度：high / medium / low；缺省则不展示 */
  impactLevel: z.enum(['high', 'medium', 'low']).optional(),
});

/** 「重要事件深度总结」单条（与热点同序，内容可复用 summary） */
const ReportDeepDiveSchema = z.object({
  /** 深度总结对应事件标题 */
  title: z.string(),
  /** 深度叙述正文 */
  summary: z.string(),
  /** 影响程度：high / medium / low；缺省则不展示 */
  impactLevel: z.enum(['high', 'medium', 'low']).optional(),
});

/** 「趋势判断」单条 */
const ReportTrendSchema = z.object({
  /** 趋势维度枚举：technology | application | policy | capital */
  dimension: z.enum(['technology', 'application', 'policy', 'capital']),
  /** 维度中文展示名，如「技术」「应用」 */
  dimensionLabel: z.string(),
  /** 该维度下的趋势洞察文案 */
  insight: z.string(),
  /** 支撑洞察的新闻标题列表，最多 3 条 */
  evidenceTitles: z.array(z.string()),
});

/** 「风险与机会提示」单条 */
const ReportRiskOrOpportunitySchema = z.object({
  /** 类型枚举：risk | opportunity */
  type: z.enum(['risk', 'opportunity']),
  /** 类型中文展示名：「风险」或「机会」 */
  typeLabel: z.string(),
  /** 风险或机会的具体描述 */
  description: z.string(),
  /** 支撑判断的新闻标题列表，最多 3 条 */
  evidenceTitles: z.array(z.string()),
});

/** 日报四节结构化视图（API 与 report.json 根对象） */
export const ReportViewSchema = z.object({
  /** 本次流水线运行 id，与 meta.json.runId 一致 */
  runId: z.string(),
  /** 报告生成时间，与 meta.json.generatedAt 一致；格式 YYYY-MM-DD HH:mm:ss（本地时间） */
  generatedAt: z.string(),
  /** 第一节：今日主要热点列表 */
  hotspots: z.array(ReportHotspotSchema),
  /** 第二节：重要事件深度总结列表 */
  deepDives: z.array(ReportDeepDiveSchema),
  /** 第三节：趋势判断列表 */
  trends: z.array(ReportTrendSchema),
  /** 第四节：风险与机会条目列表（可为空数组） */
  risksOrOpportunities: z.array(ReportRiskOrOpportunitySchema),
  /** 无风险/机会条目时为 true，前端展示兜底文案 */
  risksEmpty: z.boolean(),
});

export type ReportView = z.infer<typeof ReportViewSchema>;
