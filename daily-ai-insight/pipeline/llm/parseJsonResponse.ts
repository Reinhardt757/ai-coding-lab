/** 剥离模型偶发的 ```json 围栏，再 JSON.parse 供 Zod 校验 */
export function parseJsonResponse<T>(text: string): T {
  const trimmed = text.trim();
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const jsonText = fenceMatch ? fenceMatch[1].trim() : trimmed;
  return JSON.parse(jsonText) as T;
}
