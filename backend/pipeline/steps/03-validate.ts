/**
 * extract 产出校验：Zod schema + newsId 一致性。
 *
 * id 必须与 ingest 的 newsId 一致，防止模型将 A 条新闻的结构化结果写到 B 的 id 上。
 */
import {
  StructuredNewsItemSchema,
  type StructuredNewsItem,
} from '../../schema/news-item.js';

export function validateStructured(
  raw: unknown,
  expectedId: string,
): { ok: true; data: StructuredNewsItem } | { ok: false; errors: string } {
  const parsed = StructuredNewsItemSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, errors: parsed.error.message };
  }
  if (parsed.data.id !== expectedId) {
    return {
      ok: false,
      errors: `id mismatch: expected ${expectedId}, got ${parsed.data.id}`,
    };
  }
  return { ok: true, data: parsed.data };
}
