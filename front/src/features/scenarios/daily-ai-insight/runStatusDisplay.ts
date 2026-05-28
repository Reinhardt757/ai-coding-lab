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

/** extract 阶段：结构化区块标题下的进度行（无「状态」「第 n 步」前缀） */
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

export type PlaceholderSection = 'structured' | 'charts' | 'report';

export type SectionPlaceholderCopy = {
  message: string;
  /** 结构化区标题下进度行（与 message 二选一或并存） */
  progressHint?: string;
  tone: 'pending' | 'loading';
};

export type SectionPlaceholderContext = {
  progressPhase?: 'extract' | 'analyze';
  hasStructured?: boolean;
  /** 冷启动只读拉取 */
  isInitialLoading?: boolean;
  /** 来自 formatStructuredExtractProgress */
  extractProgressHint?: string | null;
};

/** 各区块占位文案：与 progress.phase 对齐 */
export function getSectionPlaceholderCopy(
  section: PlaceholderSection,
  ctx: SectionPlaceholderContext,
): SectionPlaceholderCopy {
  const onAnalyzeStep = ctx.progressPhase === 'analyze';
  const extractComplete = onAnalyzeStep || ctx.hasStructured === true;

  if (section === 'structured') {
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
  if (section === 'charts') {
    if (!extractComplete) {
      return {
        message: '等待结构化抽取完成后生成…',
        tone: 'pending',
      };
    }
    return {
      message: '正在统计话题与事件类型…',
      tone: 'loading',
    };
  }
  if (!onAnalyzeStep) {
    return {
      message: '等待聚合分析开始后生成…',
      tone: 'pending',
    };
  }
  return {
    message: '正在聚合分析并生成日报…',
    tone: 'loading',
  };
}

/** 失败等需全局提示时（无顶栏步骤条） */
export function formatRunStatusDisplay(status: RunStatusResponse): string {
  if (status.status === 'failed') {
    return status.error ? `生成失败：${status.error}` : '生成失败';
  }
  return '';
}
