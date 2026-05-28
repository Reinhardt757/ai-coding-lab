/**
 * 将 AnalysisResult 转为前端日报四节的结构化 JSON（ReportView）。
 *
 * 与 renderReport（report.md）内容同源，但输出 JSON 供 GET /api/report；
 * 证据链字段（relatedNews、evidenceNews）为标题 + 可选 sourceUrl。
 */
import type { AnalysisResult } from '../../schema/analysis-result.js';
import {
  type ReportView,
  ReportViewSchema,
} from '../../schema/report-view.js';
import {
  DIMENSION_LABEL,
  newsRefsForNewsIds,
  RISK_TYPE_LABEL,
} from '../util/reportLabels.js';

export function buildReportView(
  analysis: AnalysisResult,
  titleById: Map<string, string>,
  urlById: Map<string, string>,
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
      relatedNews: newsRefsForNewsIds(h.relatedNewsIds, titleById, urlById),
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
      evidenceNews: newsRefsForNewsIds(
        t.evidenceNewsIds ?? [],
        titleById,
        urlById,
      ),
    })),
    risksOrOpportunities: analysis.risksOrOpportunities.map((ro) => ({
      type: ro.type,
      typeLabel: RISK_TYPE_LABEL[ro.type],
      description: ro.description,
      evidenceNews: newsRefsForNewsIds(
        ro.evidenceNewsIds ?? [],
        titleById,
        urlById,
      ),
    })),
    risksEmpty: analysis.risksOrOpportunities.length === 0,
  };

  return ReportViewSchema.parse(view);
}
