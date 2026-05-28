import type { RunStatusResponse } from './types';

/** 与后端 progress.phase 对齐的可展示步数（extract → analyze） */
export const PIPELINE_STEP_COUNT = 2;

export type PipelineStepInfo = {
  stepIndex: number;
  stepCount: number;
  stepLabel: string;
};

/** 流水线完成后、拉取三件套前的展示文案 */
export const RUN_STATUS_LOADING_RESULT = '状态：已完成，正在加载结果…';

export function getPipelineStepInfo(
  phase?: 'extract' | 'analyze',
): PipelineStepInfo {
  if (phase === 'analyze') {
    return {
      stepIndex: 2,
      stepCount: PIPELINE_STEP_COUNT,
      stepLabel: '聚合分析',
    };
  }
  if (phase === 'extract') {
    return {
      stepIndex: 1,
      stepCount: PIPELINE_STEP_COUNT,
      stepLabel: '结构化抽取',
    };
  }
  return {
    stepIndex: 1,
    stepCount: PIPELINE_STEP_COUNT,
    stepLabel: '准备中…',
  };
}

function formatStepProgress(status: RunStatusResponse): string {
  const info = getPipelineStepInfo(status.progress?.phase);
  const stepPrefix = `第 ${info.stepIndex} 步 / 共 ${info.stepCount} 步：${info.stepLabel}`;
  const p = status.progress;

  if (p?.phase === 'extract' && p.total > 0) {
    return `${stepPrefix} · 已处理 ${p.current}/${p.total} 条`;
  }
  if (p?.phase === 'analyze' && p.total > 0) {
    return `${stepPrefix} · ${p.current}/${p.total}`;
  }
  return stepPrefix;
}

/** 将 GET /api/run/status 映射为运行态展示文案（含第 n 步 / 共几步） */
export function formatRunStatusDisplay(status: RunStatusResponse): string {
  if (status.status === 'failed') {
    return '状态：失败';
  }
  if (status.status === 'done') {
    return RUN_STATUS_LOADING_RESULT;
  }
  if (status.status === 'running') {
    return `状态：进行中 · ${formatStepProgress(status)}`;
  }
  return '正在加载…';
}
