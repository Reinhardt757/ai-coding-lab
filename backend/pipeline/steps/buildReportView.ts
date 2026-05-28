/**
 * 将 AnalysisResult 转为前端日报四节的结构化 JSON（ReportView）。
 *
 * 与 renderReport（report.md）内容同源，但输出 JSON 供 GET /api/report；
 * 证据链字段（relatedTitles、evidenceTitles）为新闻标题而非 id。
 */
import type { AnalysisResult } from '../../schema/analysis-result.js';
import {
  type ReportView,
  ReportViewSchema,
} from '../../schema/report-view.js';
import {
  DIMENSION_LABEL,
  labelsForNewsIds,
  RISK_TYPE_LABEL,
} from '../util/reportLabels.js';

export function buildReportView(
  analysis: AnalysisResult,
  titleById: Map<string, string>,
  runId: string,
  generatedAt: string,
): ReportView {
  const hotspots = analysis.hotspots.slice(0, 5);

  const view: ReportView = {
    runId,
    generatedAt,
    hotspots: hotspots.map((h) => ({
      title: h.title,
      summary: h.summary,
      relatedTitles: labelsForNewsIds(h.relatedNewsIds, titleById),
      impactLevel: h.impactLevel,
    })),
    deepDives: hotspots.map((h) => ({
      title: h.title,
      summary: h.summary,
      impactLevel: h.impactLevel,
    })),
    trends: analysis.trends.map((t) => ({
      dimension: t.dimension,
      dimensionLabel: DIMENSION_LABEL[t.dimension] ?? t.dimension,
      insight: t.insight,
      evidenceTitles: labelsForNewsIds(
        t.evidenceNewsIds ?? [],
        titleById,
      ),
    })),
    risksOrOpportunities: analysis.risksOrOpportunities.map((ro) => ({
      type: ro.type,
      typeLabel: RISK_TYPE_LABEL[ro.type],
      description: ro.description,
      evidenceTitles: labelsForNewsIds(
        ro.evidenceNewsIds ?? [],
        titleById,
      ),
    })),
    risksEmpty: analysis.risksOrOpportunities.length === 0,
  };

  return ReportViewSchema.parse(view);
}
