/**
 * 解析模型返回的 JSON 文本。
 * 部分模型仍会包裹 ```json 围栏，需剥离后再 JSON.parse。
 */
export function parseJsonResponse<T>(text: string): T {
  const trimmed = text.trim();
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const jsonText = fenceMatch ? fenceMatch[1].trim() : trimmed;
  return JSON.parse(jsonText) as T;
}
