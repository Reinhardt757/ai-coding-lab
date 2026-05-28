/**
 * logs/<runId>/ 目录解析与「完整 run」判定。
 *
 * 完整 run 至少含 meta.json + structured.json，供 GET /api/meta 解析最新 run。
 */
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { PATHS } from '../config.js';

export function isCompleteRunDir(runDir: string): boolean {
  return (
    existsSync(join(runDir, 'meta.json')) &&
    existsSync(join(runDir, 'structured.json'))
  );
}

export function getRunDir(runId: string): string {
  return join(PATHS.logs, runId);
}

export function getLlmLogDir(runId: string): string {
  return join(PATHS.logs, runId, 'llm');
}

/**
 * 无 runId 时取最新完整 run；runId 格式 YYYYMMDD-HHMMSS，字典序即时间序。
 */
export function resolveLatestRunDir(): string | null {
  if (!existsSync(PATHS.logs)) return null;

  const runIds = readdirSync(PATHS.logs, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .filter((name) => isCompleteRunDir(getRunDir(name)))
    .sort((a, b) => b.localeCompare(a));

  if (runIds.length === 0) return null;
  return getRunDir(runIds[0]!);
}
