import { useCallback, useEffect, useState } from 'react';
import {
  fetchRunStatus,
  readStoredRunId,
  startOrResumeDailyRun,
} from './api/dailyInsightClient';
import type { DashboardData, RunStatusResponse } from './types';
import { StructuredList } from './StructuredList/StructuredList';
import { ChartsSection } from './ChartsSection/ChartsSection';
import { ReportSection } from './ReportSection/ReportSection';
import './DailyAiInsightScenario.css';
import './StructuredList/StructuredList.css';

/** 页面态：与后端 runState + 本地拉取三件套进度对应 */
type ViewState = 'loading' | 'running' | 'ready' | 'error';

/** 将后端 progress 映射为产品文案（extract 条数 / analyze 阶段） */
function formatProgress(status: RunStatusResponse): string {
  const p = status.progress;
  if (!p) return '流水线运行中…';
  if (p.phase === 'extract') {
    return `结构化抽取 ${p.current}/${p.total} 条…`;
  }
  return '聚合分析中…';
}

/** Daily AI Insight 场景根组件：自动编排 API、展示三列 Dashboard */
export function DailyAiInsightScenario() {
  const [viewState, setViewState] = useState<ViewState>('loading');
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [progressText, setProgressText] = useState('正在加载…');

  /** forceRegenerate=true 时走 POST /api/run，否则有 output 则只读 GET 三件套 */
  const load = useCallback(async (forceRegenerate = false) => {
    setViewState(forceRegenerate ? 'running' : 'loading');
    setErrorMessage(null);
    setProgressText(forceRegenerate ? '重新生成日报…' : '正在加载…');

    try {
      const data = await startOrResumeDailyRun({ forceRegenerate });
      setDashboard(data);
      setViewState('ready');
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : '加载失败，请检查后端服务';
      if (msg.includes('fetch') || msg.includes('Failed')) {
        setErrorMessage(
          '无法连接后端，请在 backend 目录执行 npm run dev（端口 3920）',
        );
      } else {
        setErrorMessage(msg);
      }
      setViewState('error');
    }
  }, []);

  // 进入场景自动编排：有磁盘产出则秒开，否则触发后端流水线（用户无感一次 POST）
  useEffect(() => {
    let cancelled = false;
    // 避免在 effect 内同步 setState 触发 eslint react-hooks 规则
    queueMicrotask(() => {
      if (!cancelled) void load();
    });
    return () => {
      cancelled = true;
    };
  }, [load]);

  // running 期间每 2s 拉 status；结束后再次 load 拉取 structured/charts/report
  useEffect(() => {
    if (viewState !== 'running') return undefined;
    const timer = window.setInterval(async () => {
      const runId = readStoredRunId();
      if (!runId) return;
      try {
        const status = await fetchRunStatus(runId);
        setProgressText(formatProgress(status));
        if (status.status === 'done' || status.status === 'failed') {
          window.clearInterval(timer);
          await load(false);
        }
      } catch {
        /* 轮询失败时保持当前文案 */
      }
    }, 2000);
    return () => window.clearInterval(timer);
  }, [viewState, load]);

  /** 用户点击「重新生成」：强制 POST 流水线 */
  const handleRegenerate = () => {
    setViewState('running');
    void load(true);
  };

  return (
    <div className="daily-insight">
      <header className="daily-insight__header">
        <h1 className="daily-insight__title">Daily AI Insight · AI 舆情日报</h1>
        <div className="daily-insight__actions">
          <button
            type="button"
            className="daily-insight__btn daily-insight__btn--primary"
            disabled={viewState === 'running' || viewState === 'loading'}
            onClick={handleRegenerate}
          >
            重新生成
          </button>
        </div>
      </header>

      {(viewState === 'loading' || viewState === 'running') && (
        <p className="daily-insight__status" role="status">
          {progressText}
        </p>
      )}

      {viewState === 'error' && errorMessage && (
        <p className="daily-insight__status daily-insight__status--error" role="alert">
          {errorMessage}
          <button
            type="button"
            className="daily-insight__btn"
            style={{ marginLeft: '0.75rem' }}
            onClick={() => void load(true)}
          >
            重试
          </button>
        </p>
      )}

      {viewState === 'ready' && dashboard && (
        <div className="daily-insight__layout">
          <StructuredList
            items={dashboard.structured.items}
            itemCount={dashboard.structured.meta.itemCount}
          />
          <ChartsSection charts={dashboard.charts} />
          <ReportSection report={dashboard.report} />
        </div>
      )}
    </div>
  );
}
