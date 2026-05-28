import { describe, expect, it } from 'vitest';
import {
  formatStructuredExtractProgress,
  getPipelineStepInfo,
  getSectionPlaceholderCopy,
  PIPELINE_STEP_COUNT,
} from '../../../../src/features/scenarios/daily-ai-insight/runStatusDisplay';
import type { RunStatusResponse } from '../../../../src/features/scenarios/daily-ai-insight/types';

describe('runStatusDisplay', () => {
  it('exposes two pipeline phases aligned with backend', () => {
    expect(PIPELINE_STEP_COUNT).toBe(2);
    expect(getPipelineStepInfo('extract').stepLabel).toBe('结构化抽取');
    expect(getPipelineStepInfo('analyze').stepLabel).toBe('聚合分析');
  });

  it('formatStructuredExtractProgress shows extract counts', () => {
    const status: RunStatusResponse = {
      status: 'running',
      progress: { phase: 'extract', current: 52, total: 68 },
    };
    expect(formatStructuredExtractProgress(status)).toBe(
      '结构化抽取 · 已处理 52/68 条',
    );
  });

  it('formatStructuredExtractProgress returns null on analyze', () => {
    const status: RunStatusResponse = {
      status: 'running',
      progress: { phase: 'analyze', current: 1, total: 1 },
    };
    expect(formatStructuredExtractProgress(status)).toBeNull();
  });

  it('getSectionPlaceholderCopy uses pending before analyze for charts', () => {
    const ctx = { progressPhase: 'extract' as const };
    expect(getSectionPlaceholderCopy('charts', ctx).tone).toBe('pending');
    expect(getSectionPlaceholderCopy('charts', ctx).message).toContain('等待');
  });

  it('getSectionPlaceholderCopy puts extract hint in structured section', () => {
    const copy = getSectionPlaceholderCopy('structured', {
      extractProgressHint: '结构化抽取 · 已处理 1/10 条',
    });
    expect(copy.progressHint).toBe('结构化抽取 · 已处理 1/10 条');
    expect(copy.tone).toBe('loading');
  });
});
