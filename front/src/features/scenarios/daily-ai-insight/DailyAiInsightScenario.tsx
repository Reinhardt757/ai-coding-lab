import { useCallback, useEffect, useRef, useState } from 'react';
import {
  runProgressiveDashboard,
  type ProgressiveDashboardCallbacks,
} from './api/dailyInsightClient';
import type {
  ChartsData,
  DashboardData,
  ReportView,
  RunStatusResponse,
} from './types';
import {
  formatStructuredExtractProgress,
  getSectionPlaceholderCopy,
} from './runStatusDisplay';
import { StructuredList } from './StructuredList/StructuredList';
import { ChartsSection } from './ChartsSection/ChartsSection';
import { ReportSection } from './ReportSection/ReportSection';
import { SectionPlaceholder } from './SectionPlaceholder/SectionPlaceholder';
import './DailyAiInsightScenario.css';
import './StructuredList/StructuredList.css';

/** 页面态：与后端 runState + 各区块独立加载对应 */
type ViewState = 'loading' | 'running' | 'ready' | 'error';

/** Daily AI Insight 场景根组件：渐进拉取三件套、独立轮询 */
export function DailyAiInsightScenario() {
  const [viewState, setViewState] = useState<ViewState>('loading');
  const [structured, setStructured] = useState<
    DashboardData['structured'] | null
  >(null);
  const [charts, setCharts] = useState<ChartsData | null>(null);
  const [report, setReport] = useState<ReportView | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [progressPhase, setProgressPhase] = useState<
    'extract' | 'analyze' | undefined
  >(undefined);
  const [extractProgressHint, setExtractProgressHint] = useState<string | null>(
    null,
  );
  const abortRef = useRef<AbortController | null>(null);

  const handleRunStatus = useCallback((status: RunStatusResponse) => {
    if (status.status === 'running') {
      setViewState('running');
      setProgressPhase(status.progress?.phase);
      setExtractProgressHint(formatStructuredExtractProgress(status));
      return;
    }
    if (status.status === 'done') {
      setProgressPhase(undefined);
      setExtractProgressHint(null);
      setViewState('ready');
      return;
    }
    if (status.status === 'failed') {
      setProgressPhase(undefined);
      setExtractProgressHint(null);
    }
  }, []);

  const buildCallbacks = useCallback(
    (): ProgressiveDashboardCallbacks => ({
      onRunStatus: handleRunStatus,
      onStructured: (data) => {
        setStructured(data);
        setViewState((prev) =>
          prev === 'error' ? prev : prev === 'loading' ? 'running' : prev,
        );
      },
      onCharts: (data) => {
        setCharts(data);
      },
      onReport: (data) => {
        setReport(data);
      },
    }),
    [handleRunStatus],
  );

  const load = useCallback(
    async (forceRegenerate = false) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setErrorMessage(null);
      setStructured(null);
      setCharts(null);
      setReport(null);
      setProgressPhase(undefined);
      setExtractProgressHint(null);

      if (forceRegenerate) {
        setViewState('running');
        setExtractProgressHint('结构化抽取 · 准备中…');
      } else {
        setViewState('loading');
      }

      try {
        await runProgressiveDashboard({
          forceRegenerate,
          signal: controller.signal,
          ...buildCallbacks(),
        });
        setViewState((prev) => (prev === 'error' ? prev : 'ready'));
        setExtractProgressHint(null);
        setProgressPhase(undefined);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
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
        setExtractProgressHint(null);
        setProgressPhase(undefined);
      }
    },
    [buildCallbacks],
  );

  useEffect(() => {
    queueMicrotask(() => {
      void load();
    });
    return () => {
      abortRef.current?.abort();
    };
  }, [load]);

  const handleRegenerate = () => {
    void load(true);
  };

  const showDashboard =
    viewState === 'loading' ||
    viewState === 'running' ||
    viewState === 'ready' ||
    structured !== null;

  const placeholderCtx = {
    progressPhase,
    hasStructured: structured !== null,
    isInitialLoading: viewState === 'loading',
    extractProgressHint,
  };
  const structuredPlaceholder = getSectionPlaceholderCopy(
    'structured',
    placeholderCtx,
  );
  const chartsPlaceholder = getSectionPlaceholderCopy('charts', placeholderCtx);
  const reportPlaceholder = getSectionPlaceholderCopy('report', placeholderCtx);

  return (
    <div
      className="daily-insight"
      aria-busy={viewState === 'running' ? true : undefined}
    >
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

      {viewState === 'error' && errorMessage && (
        <p
          className="daily-insight__status daily-insight__status--error"
          role="alert"
        >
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

      {showDashboard && (
        <div className="daily-insight__layout">
          {structured ? (
            <StructuredList
              items={structured.items}
              itemCount={structured.meta.itemCount}
            />
          ) : (
            <SectionPlaceholder
              title="结构化结果"
              message={structuredPlaceholder.message}
              progressHint={structuredPlaceholder.progressHint}
              tone={structuredPlaceholder.tone}
            />
          )}
          {charts ? (
            <ChartsSection charts={charts} />
          ) : (
            <SectionPlaceholder
              title="话题与事件类型"
              message={chartsPlaceholder.message}
              tone={chartsPlaceholder.tone}
            />
          )}
          {report ? (
            <ReportSection report={report} />
          ) : (
            <SectionPlaceholder
              title="分析日报"
              message={reportPlaceholder.message}
              tone={reportPlaceholder.tone}
            />
          )}
        </div>
      )}
    </div>
  );
}
