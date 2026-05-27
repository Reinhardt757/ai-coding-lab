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

/** 由 analysis + 标题映射生成前端日报四节结构化数据（API 与 report.json 同源） */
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
