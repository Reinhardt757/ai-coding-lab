export const DIMENSION_LABEL: Record<string, string> = {
  technology: '技术',
  application: '应用',
  policy: '政策',
  capital: '资本',
};

export const RISK_TYPE_LABEL: Record<'risk' | 'opportunity', string> = {
  risk: '风险',
  opportunity: '机会',
};

const MAX_EVIDENCE_TITLES = 3;

/** 将新闻 id 映射为标题；缺失时截断 id 作为回退 */
export function labelsForNewsIds(
  ids: string[],
  titleById: Map<string, string>,
): string[] {
  return ids.slice(0, MAX_EVIDENCE_TITLES).map((id) => {
    const title = titleById.get(id);
    if (title) return title;
    return id.length > 48 ? `${id.slice(0, 45)}…` : id;
  });
}
