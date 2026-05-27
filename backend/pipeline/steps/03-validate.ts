import {
  StructuredNewsItemSchema,
  type StructuredNewsItem,
} from '../../schema/news-item.js';

/** Zod 校验 + id 必须与 ingest 的 newsId 一致，防止模型张冠李戴 */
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
