/**
 * 与后端 schema、API 响应字段对齐的类型（前端独立维护，不跨包 import）。
 * DashboardData 对应一次流水线完成后的三件套。
 *
 * GET /api/structured 经后端 enrich：`topics`、`sentiment`、`eventTypeLabel` 为中文展示值；
 * `sentimentKey`、`eventType` 供筛选与样式；`title` 为新闻标题。
 */
export type NewsReference = {
  title: string;
  sourceUrl?: string;
};

export type StructuredNewsItem = {
  id: string;
  title: string;
  /** 原文链接（GET /api/structured enrich 后） */
  sourceUrl?: string;
  /** 中文话题标签（API enrich 后） */
  topics: string[];
  entities: string[];
  /** 中文情感文案（API enrich 后） */
  sentiment: string;
  /** 原始情感枚举，供 CSS modifier */
  sentimentKey: 'positive' | 'neutral' | 'negative';
  eventType:
    | 'release'
    | 'funding'
    | 'regulation'
    | 'research'
    | 'opinion'
    | 'other';
  /** 中文事件类型（API enrich 后，与图表 label 一致） */
  eventTypeLabel: string;
  oneLineSummary: string;
  keyClaims: string[];
  confidence: number;
};

export type ChartsData = {
  /** 中文标签（后端 charts.json / enrich 后） */
  topicDistribution: { label: string; count: number }[];
  eventTypeDistribution: { label: string; count: number }[];
  sourceCount?: number;
};

export type RunStatus = 'idle' | 'running' | 'failed' | 'done';

export type RunStatusResponse = {
  status: RunStatus;
  runId?: string;
  progress?: {
    phase: 'extract' | 'analyze';
    current: number;
    total: number;
  };
  error?: string;
};

export type ReportHotspot = {
  title: string;
  summary: string;
  relatedNews: NewsReference[];
  impactLevel?: 'high' | 'medium' | 'low';
};

export type ReportDeepDive = {
  title: string;
  summary: string;
  impactLevel?: 'high' | 'medium' | 'low';
};

export type ReportTrend = {
  dimension: 'technology' | 'application' | 'policy' | 'capital';
  dimensionLabel: string;
  insight: string;
  evidenceNews: NewsReference[];
};

export type ReportRiskOrOpportunity = {
  type: 'risk' | 'opportunity';
  typeLabel: string;
  description: string;
  evidenceNews: NewsReference[];
};

/** 与 GET /api/report、backend schema/report-view 对齐 */
export type ReportView = {
  runId: string;
  generatedAt: string;
  hotspots: ReportHotspot[];
  deepDives: ReportDeepDive[];
  trends: ReportTrend[];
  risksOrOpportunities: ReportRiskOrOpportunity[];
  risksEmpty: boolean;
};

export type DashboardData = {
  structured: {
    items: StructuredNewsItem[];
    meta: { runId: string; itemCount: number; generatedAt: string };
  };
  charts: ChartsData;
  report: ReportView;
};
