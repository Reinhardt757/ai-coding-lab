import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { AnalysisResultSchema } from '../../schema/analysis-result.js';
import type { StructuredNewsItem } from '../../schema/news-item.js';
import { renderReport } from '../../pipeline/steps/05-report.js';
import { buildReportView } from '../../pipeline/steps/buildReportView.js';

const fixturePath = join(
  dirname(fileURLToPath(import.meta.url)),
  '../fixtures/sample-analysis.json',
);

const titleById = new Map([
  ['news-test-1', '测试新闻标题'],
]);
const urlById = new Map([
  ['news-test-1', 'https://example.com/test-news'],
]);

const structuredFixture: StructuredNewsItem[] = [
  {
    id: 'news-test-1',
    topics: ['model'],
    entities: ['OpenAI'],
    sentiment: 'neutral',
    eventType: 'release',
    oneLineSummary: '测试结构化摘要',
    keyClaims: ['claim'],
    confidence: 0.9,
  },
];

describe('renderReport', () => {
  it('includes four required report sections', () => {
    const analysis = AnalysisResultSchema.parse(
      JSON.parse(readFileSync(fixturePath, 'utf-8')),
    );
    const md = renderReport(analysis, structuredFixture, titleById);
    expect(md).toContain('## 今日 AI 领域主要热点');
    expect(md).toContain('## 重要事件深度总结');
    expect(md).toContain('**背景**');
    expect(md).toContain('## 趋势判断');
    expect(md).toContain('## 风险与机会提示');
  });

  it('shows fallback when no risks', () => {
    const analysis = AnalysisResultSchema.parse(
      JSON.parse(readFileSync(fixturePath, 'utf-8')),
    );
    const md = renderReport(analysis, structuredFixture, titleById);
    expect(md).toContain('本期暂无显著风险/机会信号');
  });
});

describe('buildReportView', () => {
  it('maps analysis to ReportView with deep dives and no chart fields', () => {
    const analysis = AnalysisResultSchema.parse(
      JSON.parse(readFileSync(fixturePath, 'utf-8')),
    );
    const view = buildReportView(
      analysis,
      structuredFixture,
      titleById,
      urlById,
      'run-test',
      '2026-05-27 12:00:00',
    );
    expect(view.runId).toBe('run-test');
    expect('overview' in view).toBe(false);
    expect(view.deepDives[0]?.background).toContain('背景');
    expect(view.trends[0]).not.toHaveProperty('chart');
    expect(view.risksEmpty).toBe(true);
  });

  it('bumps impact for finance-related related news', () => {
    const analysis = AnalysisResultSchema.parse(
      JSON.parse(readFileSync(fixturePath, 'utf-8')),
    );
    const financeStructured: StructuredNewsItem[] = [
      {
        id: 'news-test-1',
        topics: ['funding'],
        entities: [],
        sentiment: 'positive',
        eventType: 'funding',
        oneLineSummary: '完成巨额融资，估值创新高。',
        keyClaims: ['融资 10 亿美元'],
        confidence: 0.9,
      },
    ];
    const view = buildReportView(
      analysis,
      financeStructured,
      titleById,
      urlById,
      'run-test',
      '2026-05-27 12:00:00',
    );
    expect(view.deepDives[0]?.impactLevel).toBe('high');
  });

  it('falls back deep dives when analysis has no deepDives', () => {
    const raw = JSON.parse(readFileSync(fixturePath, 'utf-8')) as Record<
      string,
      unknown
    >;
    delete raw.deepDives;
    const analysis = AnalysisResultSchema.parse(raw);
    const view = buildReportView(
      analysis,
      structuredFixture,
      titleById,
      urlById,
      'run-test',
      '2026-05-27 12:00:00',
    );
    expect(view.deepDives[0]?.impactAnalysis).toContain('未生成');
  });
});
