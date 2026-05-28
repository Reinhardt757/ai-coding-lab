/**
 * extract 业务失败审计：两次 LLM + Zod 仍不通过时落盘。
 * 含原始 NormalizedNewsItem 与 Zod 错误信息，便于人工排查 prompt 或数据源问题。
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { NormalizedNewsItem } from '../../schema/news-item.js';
import { getLlmLogDir } from './resolveRunDir.js';

export function writeExtractFailureLog(
  runId: string,
  item: NormalizedNewsItem,
  errors: string,
): void {
  const llmDir = getLlmLogDir(runId);
  mkdirSync(llmDir, { recursive: true });
  writeFileSync(
    join(llmDir, `extract-failed-${item.id}.json`),
    JSON.stringify(
      {
        newsId: item.id,
        at: new Date().toISOString(),
        errors,
        item,
      },
      null,
      2,
    ),
  );
}
