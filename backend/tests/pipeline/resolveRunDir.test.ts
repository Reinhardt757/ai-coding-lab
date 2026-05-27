import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

process.env.PIPELINE_LOGS_DIR = 'tests/.tmp-resolve-logs';

import { PATHS } from '../../pipeline/config.js';
import {
  getRunDir,
  isCompleteRunDir,
  resolveLatestRunDir,
} from '../../pipeline/util/resolveRunDir.js';

function writeCompleteRun(runId: string): void {
  const dir = getRunDir(runId);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'meta.json'), JSON.stringify({ runId }), 'utf-8');
  writeFileSync(
    join(dir, 'structured.json'),
    JSON.stringify({ items: [], meta: { runId } }),
    'utf-8',
  );
}

describe('resolveRunDir', () => {
  beforeAll(() => {
    mkdirSync(PATHS.logs, { recursive: true });
    writeCompleteRun('20260101-120000');
    writeCompleteRun('20260102-120000');
  });

  afterAll(() => {
    rmSync(PATHS.logs, { recursive: true, force: true });
  });

  it('isCompleteRunDir requires meta and structured', () => {
    expect(isCompleteRunDir(getRunDir('20260102-120000'))).toBe(true);
    expect(isCompleteRunDir(getRunDir('nonexistent'))).toBe(false);
  });

  it('resolveLatestRunDir picks newest runId', () => {
    expect(resolveLatestRunDir()).toBe(getRunDir('20260102-120000'));
  });
});
