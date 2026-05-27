import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { PATHS } from '../config.js';

/** 是否具备 Dashboard 只读所需的最小产出 */
export function isCompleteRunDir(runDir: string): boolean {
  return (
    existsSync(join(runDir, 'meta.json')) &&
    existsSync(join(runDir, 'structured.json'))
  );
}

/** 单次流水线落盘根目录：logs/<runId>/ */
export function getRunDir(runId: string): string {
  return join(PATHS.logs, runId);
}

/** LLM 审计日志目录：logs/<runId>/llm/ */
export function getLlmLogDir(runId: string): string {
  return join(PATHS.logs, runId, 'llm');
}

/**
 * 无 runId 时用于冷启动：取最新完整 run（runId 字符串降序）。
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
