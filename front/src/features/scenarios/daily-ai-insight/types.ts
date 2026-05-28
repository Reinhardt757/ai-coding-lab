/**
 * 与后端 schema、API 响应字段对齐的类型（前端独立维护，不跨包 import）。
 */
export type NewsReference = {
  title: string;
  sourceUrl?: string;
};

export type StructuredNewsItem = {
  id: string;
  title: string;
  sourceUrl?: string;
  topics: string[];
  entities: string[];
  sentiment: string;
  sentimentKey: 'positive' | 'neutral' | 'negative';
  eventType:
    | 'release'
    | 'funding'
    | 'regulation'
    | 'research'
    | 'opinion'
    | 'other';
  eventTypeLabel: string;
  oneLineSummary: string;
  keyClaims: string[];
  confidence: number;
};

export type DistributionRow = { label: string; count: number };

export type ChartsData = {
  topicDistribution: DistributionRow[];
  eventTypeDistribution: DistributionRow[];
  sentimentBreakdown?: DistributionRow[];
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
  background: string;
  impactAnalysis: string;
  relatedNews: NewsReference[];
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
