/**
 * 与后端 schema、API 响应字段对齐的类型（前端独立维护，不跨包 import）。
 * DashboardData 对应一次流水线完成后的三件套。
 */
export type Topic =
  | 'model'
  | 'agent'
  | 'policy'
  | 'funding'
  | 'product'
  | 'safety'
  | 'opensource'
  | 'other';

export type StructuredNewsItem = {
  id: string;
  topics: Topic[];
  entities: string[];
  sentiment: 'positive' | 'neutral' | 'negative';
  eventType:
    | 'release'
    | 'funding'
    | 'regulation'
    | 'research'
    | 'opinion'
    | 'other';
  oneLineSummary: string;
  keyClaims: string[];
  confidence: number;
};

export type ChartsData = {
  topicDistribution: { label: string; count: number }[];
  sentimentBreakdown: { label: string; count: number }[];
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

export type DashboardData = {
  structured: {
    items: StructuredNewsItem[];
    meta: { runId: string; itemCount: number; generatedAt: string };
  };
  charts: ChartsData;
  report: { markdown: string; generatedAt: string; runId: string };
};
