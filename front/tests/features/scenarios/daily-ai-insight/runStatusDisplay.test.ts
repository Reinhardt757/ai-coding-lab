import { describe, expect, it } from 'vitest';
import {
  formatRunStatusDisplay,
  getPipelineStepInfo,
  PIPELINE_STEP_COUNT,
} from '../../../../src/features/scenarios/daily-ai-insight/runStatusDisplay';
import type { RunStatusResponse } from '../../../../src/features/scenarios/daily-ai-insight/types';

describe('runStatusDisplay', () => {
  it('exposes two pipeline steps aligned with backend phases', () => {
    expect(PIPELINE_STEP_COUNT).toBe(2);
    expect(getPipelineStepInfo('extract').stepIndex).toBe(1);
    expect(getPipelineStepInfo('analyze').stepIndex).toBe(2);
  });

  it('formatRunStatusDisplay shows step index for extract', () => {
    const status: RunStatusResponse = {
      status: 'running',
      progress: { phase: 'extract', current: 3, total: 20 },
    };
    const text = formatRunStatusDisplay(status);
    expect(text).toContain('进行中');
    expect(text).toContain('第 1 步');
    expect(text).toContain('共 2 步');
    expect(text).toContain('结构化抽取');
    expect(text).toContain('3/20');
  });

  it('formatRunStatusDisplay shows step 2 for analyze', () => {
    const status: RunStatusResponse = {
      status: 'running',
      progress: { phase: 'analyze', current: 1, total: 1 },
    };
    const text = formatRunStatusDisplay(status);
    expect(text).toContain('第 2 步');
    expect(text).toContain('共 2 步');
    expect(text).toContain('聚合分析');
  });

  it('formatRunStatusDisplay uses step 1 preparing when no progress', () => {
    const status: RunStatusResponse = { status: 'running' };
    const text = formatRunStatusDisplay(status);
    expect(text).toContain('第 1 步');
    expect(text).toContain('准备中');
  });
});
