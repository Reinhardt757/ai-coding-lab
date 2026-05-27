import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { AnalysisResultSchema } from '../../schema/analysis-result.js';
import { renderReport } from '../../pipeline/steps/05-report.js';

const fixturePath = join(
  dirname(fileURLToPath(import.meta.url)),
  '../fixtures/sample-analysis.json',
);

describe('renderReport', () => {
  it('includes four required report sections', () => {
    const analysis = AnalysisResultSchema.parse(
      JSON.parse(readFileSync(fixturePath, 'utf-8')),
    );
    const md = renderReport(analysis);
    expect(md).toContain('## 今日 AI 领域主要热点');
    expect(md).toContain('## 重要事件深度总结');
    expect(md).toContain('## 趋势判断');
    expect(md).toContain('## 风险与机会提示');
  });

  it('shows fallback when no risks', () => {
    const analysis = AnalysisResultSchema.parse(
      JSON.parse(readFileSync(fixturePath, 'utf-8')),
    );
    const md = renderReport(analysis);
    expect(md).toContain('本期暂无显著风险/机会信号');
  });
});
