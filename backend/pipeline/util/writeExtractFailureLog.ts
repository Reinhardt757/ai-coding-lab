import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { NormalizedNewsItem } from '../../schema/news-item.js';
import { getLlmLogDir } from './resolveRunDir.js';

/** extract 两次仍失败时写入 logs/<runId>/llm/extract-failed-<newsId>.json */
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
