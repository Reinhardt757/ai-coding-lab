import { useCallback, useEffect, useState } from 'react';
import { startOrResumeDailyRun } from './api/dailyInsightClient';
import type { DashboardData, RunStatusResponse } from './types';
import {
  formatRunStatusDisplay,
  getPipelineStepInfo,
  PIPELINE_STEP_COUNT,
  RUN_STATUS_LOADING_RESULT,
} from './runStatusDisplay';
import { StructuredList } from './StructuredList/StructuredList';
import { ChartsSection } from './ChartsSection/ChartsSection';
import { ReportSection } from './ReportSection/ReportSection';
import './DailyAiInsightScenario.css';
import './StructuredList/StructuredList.css';

/** 页面态：与后端 runState + 本地拉取三件套进度对应 */
type ViewState = 'loading' | 'running' | 'ready' | 'error';

/** Daily AI Insight 场景根组件：自动编排 API、展示三列 Dashboard */
export function DailyAiInsightScenario() {
  const [viewState, setViewState] = useState<ViewState>('loading');
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [progressText, setProgressText] = useState('正在加载…');
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  const handleRunProgress = useCallback((status: RunStatusResponse) => {
    if (status.status === 'running') {
      setViewState('running');
      setProgressText(formatRunStatusDisplay(status));
      setActiveStepIndex(getPipelineStepInfo(status.progress?.phase).stepIndex);
      return;
    }
    if (status.status === 'done') {
      setProgressText(RUN_STATUS_LOADING_RESULT);
      setActiveStepIndex(PIPELINE_STEP_COUNT);
      return;
    }
    if (status.status === 'failed') {
      setProgressText(formatRunStatusDisplay(status));
    }
  }, []);

  /** forceRegenerate=true 时走 POST /api/run，否则有 output 则只读 GET 三件套 */
  const load = useCallback(
    async (forceRegenerate = false) => {
      setErrorMessage(null);
      if (forceRegenerate) {
        setViewState('running');
        setProgressText('状态：进行中 · 第 1 步 / 共 2 步：准备中…');
        setActiveStepIndex(1);
      } else {
        setViewState('loading');
        setProgressText('正在加载结果…');
        setActiveStepIndex(0);
      }

      try {
        const data = await startOrResumeDailyRun({
          forceRegenerate,
          onProgress: handleRunProgress,
        });
        setDashboard(data);
        setViewState('ready');
        setActiveStepIndex(0);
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
        setActiveStepIndex(0);
      }
    },
    [handleRunProgress],
  );

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) void load();
    });
    return () => {
      cancelled = true;
    };
  }, [load]);

  const handleRegenerate = () => {
    void load(true);
  };

  const showProgress = viewState === 'loading' || viewState === 'running';
  const showStepBar = viewState === 'running';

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

      {showProgress && (
        <div className="daily-insight__status-panel" role="status">
          {showStepBar && (
            <ol
              className="daily-insight__step-bar"
              aria-label={`流水线共 ${PIPELINE_STEP_COUNT} 步`}
            >
              {Array.from({ length: PIPELINE_STEP_COUNT }, (_, i) => {
                const stepNum = i + 1;
                const isActive = stepNum === activeStepIndex;
                const isDone = stepNum < activeStepIndex;
                return (
                  <li
                    key={stepNum}
                    className={[
                      'daily-insight__step-bar-item',
                      isActive ? 'daily-insight__step-bar-item--active' : '',
                      isDone ? 'daily-insight__step-bar-item--done' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    第 {stepNum} 步
                  </li>
                );
              })}
            </ol>
          )}
          <p className="daily-insight__status">{progressText}</p>
        </div>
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
