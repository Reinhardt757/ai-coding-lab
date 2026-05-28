/** 后端 POST /api/run 返回 409 时抛出；body 可带正在跑的 runId */
export class PipelineBusyError extends Error {
  readonly activeRunId?: string;

  constructor(activeRunId?: string) {
    super('PIPELINE_BUSY');
    this.name = 'PipelineBusyError';
    this.activeRunId = activeRunId;
  }
}
