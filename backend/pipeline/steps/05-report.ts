/**
 * 日报 Markdown 渲染（人工阅读 / 样例落盘）。
 *
 * 四节结构：热点、深度总结、趋势、风险与机会。
 * API 不读 report.md，前端使用 buildReportView → report.json 或动态 buildReportView。
 */
import type { AnalysisResult } from '../../schema/analysis-result.js';
import {
  DIMENSION_LABEL,
  labelsForNewsIds,
  RISK_TYPE_LABEL,
} from '../util/reportLabels.js';

/** 在段落末尾附加「（相关/依据: 标题1、标题2）」证据链 */
function formatEvidenceClause(
  ids: string[],
  titleById: Map<string, string>,
  prefix: string,
): string {
  if (!ids.length) return '';
  const labels = labelsForNewsIds(ids, titleById);
  return `（${prefix}: ${labels.join('、')}）`;
}

export function renderReport(
  analysis: AnalysisResult,
  titleById: Map<string, string>,
): string {
  const hotspots = analysis.hotspots.slice(0, 5);
  const lines: string[] = [
    '# AI 舆情分析日报',
    '',
    '## 今日 AI 领域主要热点',
    '',
  ];

  hotspots.forEach((h, i) => {
    const related = formatEvidenceClause(
      h.relatedNewsIds,
      titleById,
      '相关',
    );
    lines.push(`${i + 1}. **${h.title}** — ${h.summary}${related}`);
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
    const evidence = formatEvidenceClause(
      trend.evidenceNewsIds ?? [],
      titleById,
      '依据',
    );
    lines.push(`- **${dim}**：${trend.insight}${evidence}`);
  }

  lines.push('', '## 风险与机会提示', '');
  if (analysis.risksOrOpportunities.length === 0) {
    lines.push('本期暂无显著风险/机会信号');
  } else {
    for (const ro of analysis.risksOrOpportunities) {
      const tag = RISK_TYPE_LABEL[ro.type];
      const evidence = formatEvidenceClause(
        ro.evidenceNewsIds ?? [],
        titleById,
        '依据',
      );
      lines.push(`- **${tag}**：${ro.description}${evidence}`);
    }
  }

  lines.push('');
  return lines.join('\n');
}
