/**
 * 单路 status 轮询（至 done / failed）。渐进场景请用 runProgressiveDashboard。
 */

import type { RunStatusResponse } from '../types';
import { POLL_MS } from './config';
import { fetchRunStatus } from './endpoints';
import { sleep } from './http';

export type PollUntilDoneOptions = {
  onProgress?: (status: RunStatusResponse) => void;
  signal?: AbortSignal;
};

export async function pollUntilDone(
  runId: string,
  options?: PollUntilDoneOptions,
): Promise<RunStatusResponse> {
  for (;;) {
    if (options?.signal?.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }
    const status = await fetchRunStatus(runId);
    options?.onProgress?.(status);
    if (status.status === 'done' || status.status === 'failed') {
      return status;
    }
    await sleep(POLL_MS, options?.signal);
  }
}
