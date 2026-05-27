import type { AnalysisResult } from '../../schema/analysis-result.js';

const DIMENSION_LABEL: Record<string, string> = {
  technology: '技术',
  application: '应用',
  policy: '政策',
  capital: '资本',
};

/** 日报四节标题固定，与笔试第四节及前端 Report 展示一致，禁止拼接 oneLineSummary */
export function renderReport(analysis: AnalysisResult): string {
  const hotspots = analysis.hotspots.slice(0, 5);
  const lines: string[] = [
    '# AI 舆情分析日报',
    '',
    '## 今日 AI 领域主要热点',
    '',
  ];

  hotspots.forEach((h, i) => {
    lines.push(
      `${i + 1}. **${h.title}** — ${h.summary}（相关: ${h.relatedNewsIds.join(', ')}）`,
    );
  });

  lines.push('', '## 重要事件深度总结', '');
  hotspots.forEach((h) => {
    lines.push(`### ${h.title}`, '', h.summary, '');
    if (h.impactLevel) {
      lines.push(`影响程度：${h.impactLevel}`, '');
    }
  });

  lines.push('## 趋势判断', '');
  for (const trend of analysis.trends) {
    const dim = DIMENSION_LABEL[trend.dimension] ?? trend.dimension;
    const evidence = trend.evidenceNewsIds?.length
      ? `（依据: ${trend.evidenceNewsIds.join(', ')}）`
      : '';
    lines.push(`- **${dim}**：${trend.insight}${evidence}`);
  }

  lines.push('', '## 风险与机会提示', '');
  if (analysis.risksOrOpportunities.length === 0) {
    lines.push('本期暂无显著风险/机会信号');
  } else {
    for (const ro of analysis.risksOrOpportunities) {
      const tag = ro.type === 'risk' ? '风险' : '机会';
      const evidence = ro.evidenceNewsIds?.length
        ? `（${ro.evidenceNewsIds.join(', ')}）`
        : '';
      lines.push(`- **${tag}**：${ro.description}${evidence}`);
    }
  }

  lines.push('');
  return lines.join('\n');
}
