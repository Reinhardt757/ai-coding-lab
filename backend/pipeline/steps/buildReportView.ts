/**
 * 将 AnalysisResult + structured 转为前端日报 ReportView。
 */
import type { AnalysisResult } from '../../schema/analysis-result.js';
import type { StructuredNewsItem } from '../../schema/news-item.js';
import {
  type ReportView,
  ReportViewSchema,
} from '../../schema/report-view.js';
import {
  DIMENSION_LABEL,
  newsRefsForNewsIds,
  RISK_TYPE_LABEL,
} from '../util/reportLabels.js';
import { resolveImpactLevel } from '../util/impactLevel.js';

const DEEP_DIVE_FALLBACK_IMPACT =
  '（本期未生成独立影响分析，请重新运行流水线以获取完整深度报告。）';

type HotspotSlice = AnalysisResult['hotspots'][number];

/** 旧 analysis 无 deepDives 时，从热点 summary 回退 */
export function resolveReportDeepDives(
  analysis: AnalysisResult,
  hotspots: HotspotSlice[],
  structured: StructuredNewsItem[],
  titleById: Map<string, string>,
  urlById: Map<string, string>,
): ReportView['deepDives'] {
  if (analysis.deepDives?.length) {
    return analysis.deepDives.slice(0, 5).map((d) => ({
      title: d.title,
      background: d.background,
      impactAnalysis: d.impactAnalysis,
      relatedNews: newsRefsForNewsIds(
        d.relatedNewsIds,
        titleById,
        urlById,
      ),
      impactLevel: resolveImpactLevel(
        d.impactLevel,
        d.relatedNewsIds,
        structured,
      ),
    }));
  }

  return hotspots.map((h) => ({
    title: h.title,
    background: h.summary,
    impactAnalysis: DEEP_DIVE_FALLBACK_IMPACT,
    relatedNews: newsRefsForNewsIds(h.relatedNewsIds, titleById, urlById),
    impactLevel: resolveImpactLevel(
      h.impactLevel,
      h.relatedNewsIds,
      structured,
    ),
  }));
}

export function buildReportView(
  analysis: AnalysisResult,
  structured: StructuredNewsItem[],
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
      impactLevel: resolveImpactLevel(
        h.impactLevel,
        h.relatedNewsIds,
        structured,
      ),
    })),
    deepDives: resolveReportDeepDives(
      analysis,
      hotspots,
      structured,
      titleById,
      urlById,
    ),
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
