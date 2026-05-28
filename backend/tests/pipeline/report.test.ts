import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { AnalysisResultSchema } from '../../schema/analysis-result.js';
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

describe('renderReport', () => {
  it('includes four required report sections', () => {
    const analysis = AnalysisResultSchema.parse(
      JSON.parse(readFileSync(fixturePath, 'utf-8')),
    );
    const md = renderReport(analysis, titleById);
    expect(md).toContain('## 今日 AI 领域主要热点');
    expect(md).toContain('## 重要事件深度总结');
    expect(md).toContain('## 趋势判断');
    expect(md).toContain('## 风险与机会提示');
  });

  it('shows fallback when no risks', () => {
    const analysis = AnalysisResultSchema.parse(
      JSON.parse(readFileSync(fixturePath, 'utf-8')),
    );
    const md = renderReport(analysis, titleById);
    expect(md).toContain('本期暂无显著风险/机会信号');
  });

  it('uses news titles instead of raw ids in evidence clauses', () => {
    const analysis = AnalysisResultSchema.parse(
      JSON.parse(readFileSync(fixturePath, 'utf-8')),
    );
    const md = renderReport(analysis, titleById);
    expect(md).toContain('测试新闻标题');
    expect(md).not.toContain('news-test-1');
  });
});

describe('buildReportView', () => {
  it('maps analysis to ReportView with title labels', () => {
    const analysis = AnalysisResultSchema.parse(
      JSON.parse(readFileSync(fixturePath, 'utf-8')),
    );
    const view = buildReportView(
      analysis,
      titleById,
      urlById,
      'run-test',
      '2026-05-27 12:00:00',
    );
    expect(view.runId).toBe('run-test');
    expect(view.hotspots[0]?.relatedNews[0]?.title).toBe('测试新闻标题');
    expect(view.hotspots[0]?.relatedNews[0]?.sourceUrl).toBe(
      'https://example.com/test-news',
    );
    expect(view.trends[0]?.evidenceNews[0]?.title).toBe('测试新闻标题');
    expect(view.risksEmpty).toBe(true);
    expect(view.deepDives.length).toBe(view.hotspots.length);
  });

  it('does not expose raw news ids when title is missing', () => {
    const analysis = AnalysisResultSchema.parse(
      JSON.parse(readFileSync(fixturePath, 'utf-8')),
    );
    const emptyMap = new Map<string, string>();
    const view = buildReportView(
      analysis,
      emptyMap,
      new Map(),
      'run-test',
      '2026-05-27 12:00:00',
    );
    const allTitles = [
      ...view.hotspots.flatMap((h) => h.relatedNews.map((n) => n.title)),
      ...view.trends.flatMap((t) => t.evidenceNews.map((n) => n.title)),
      ...view.risksOrOpportunities.flatMap((r) =>
        r.evidenceNews.map((n) => n.title),
      ),
    ];
    for (const title of allTitles) {
      expect(title).not.toMatch(/^(rss-|hn-)/);
    }
  });
});
