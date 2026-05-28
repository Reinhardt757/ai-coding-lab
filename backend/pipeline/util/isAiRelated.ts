/**
 * 与 fetch_news.py 中 AI_KEYWORDS / is_ai_related 对齐，供 ingest 二次过滤。
 * 优先匹配标题，标题未命中再匹配正文（截断后）。
 */

/** 英文词边界；与 fetch_news.py 词表一致 */
export const AI_KEYWORDS_LATIN =
  /\b(ai|artificial intelligence|machine learning|llm|gpt|claude|gemini|openai|anthropic|deepseek|neural|transformer|diffusion|agent)\b/i;

/** 中文无 \\b（JS 词界不适用于 CJK） */
export const AI_KEYWORDS_ZH =
  /大模型|人工智能|机器学习|深度学习|智谱|通义|文心/;

function matchesAiKeywords(text: string): boolean {
  return AI_KEYWORDS_LATIN.test(text) || AI_KEYWORDS_ZH.test(text);
}

/** 抓取阶段已保证 AI 向、ingest 不再做关键词过滤的来源 */
const INGEST_AI_FILTER_SKIP_SOURCES = new Set<string>(['量子位']);

/** 来源名含 arXiv 视为 cs.AI 专源 */
export function shouldSkipIngestAiFilter(source: string): boolean {
  if (INGEST_AI_FILTER_SKIP_SOURCES.has(source)) return true;
  return /arxiv/i.test(source);
}

/** 标题是否含 AI 相关关键词 */
export function isAiRelatedByTitle(title: string): boolean {
  return matchesAiKeywords(title.trim());
}

/** 标题优先；标题未命中时再查正文 */
export function isAiRelated(title: string, content = ''): boolean {
  const t = title.trim();
  if (!t) return false;
  if (isAiRelatedByTitle(t)) return true;
  const body = content.trim();
  return body.length > 0 && matchesAiKeywords(body);
}
