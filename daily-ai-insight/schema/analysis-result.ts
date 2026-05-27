import { z } from 'zod';

const HotspotSchema = z.object({
  title: z.string(),
  summary: z.string(),
  relatedNewsIds: z.array(z.string()).min(1),
  impactLevel: z.enum(['high', 'medium', 'low']).optional(),
});

const TrendSchema = z.object({
  dimension: z.enum(['technology', 'application', 'policy', 'capital']),
  insight: z.string(),
  evidenceNewsIds: z.array(z.string()).optional(),
});

const RiskOrOpportunitySchema = z.object({
  type: z.enum(['risk', 'opportunity']),
  description: z.string(),
  evidenceNewsIds: z.array(z.string()).optional(),
});

export const AnalysisResultSchema = z.object({
  hotspots: z.array(HotspotSchema).min(1).max(8),
  trends: z.array(TrendSchema).min(1).max(8),
  risksOrOpportunities: z.array(RiskOrOpportunitySchema).max(8),
});

export type AnalysisResult = z.infer<typeof AnalysisResultSchema>;
