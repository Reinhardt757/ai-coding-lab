import type { RunStatusResponse } from './types';

/** 与后端 progress.phase 对齐（extract → analyze），供占位与测试 */
export const PIPELINE_STEP_COUNT = 2;

export type PipelineStepInfo = {
  stepIndex: number;
  stepCount: number;
  stepLabel: string;
};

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

/** extract 阶段：结构化区块标题下的进度行 */
export function formatStructuredExtractProgress(
  status: RunStatusResponse,
): string | null {
  if (status.status !== 'running') return null;
  const p = status.progress;
  if (p?.phase !== 'extract') return null;
  if (p.total > 0) {
    return `结构化抽取 · 已处理 ${p.current}/${p.total} 条`;
  }
  return '结构化抽取 · 准备中…';
}

export type SectionPlaceholderCopy = {
  message: string;
  progressHint?: string;
  tone: 'pending' | 'loading';
};

export type StructuredPlaceholderContext = {
  isInitialLoading?: boolean;
  extractProgressHint?: string | null;
};

/** 结构化 Tab 内列表未就绪时的占位文案 */
export function getStructuredPlaceholderCopy(
  ctx: StructuredPlaceholderContext,
): SectionPlaceholderCopy {
  if (ctx.extractProgressHint) {
    return {
      progressHint: ctx.extractProgressHint,
      message: '完成后将自动显示列表…',
      tone: 'loading',
    };
  }
  if (ctx.isInitialLoading) {
    return { message: '正在加载结果…', tone: 'loading' };
  }
  return { message: '结构化抽取 · 准备中…', tone: 'loading' };
}

export type ReportTabHintContext = {
  hasReport: boolean;
  progressPhase?: 'extract' | 'analyze';
};

/** 分析日报 Tab：未就绪时 disabled + title 提示文案 */
export function getReportTabDisabledHint(ctx: ReportTabHintContext): string | undefined {
  if (ctx.hasReport) return undefined;
  if (ctx.progressPhase === 'analyze') {
    return '正在聚合分析并生成日报…';
  }
  return '等待聚合分析开始后生成分析日报';
}

/** 失败等需全局提示时 */
export function formatRunStatusDisplay(status: RunStatusResponse): string {
  if (status.status === 'failed') {
    return status.error ? `生成失败：${status.error}` : '生成失败';
  }
  return '';
}
