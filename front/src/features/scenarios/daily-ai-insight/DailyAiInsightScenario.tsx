import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  filterStructuredByChart,
  type ChartListFilter,
} from './filterStructuredByChart';
import {
  formatStructuredExtractProgress,
  getReportTabDisabledHint,
  getStructuredPlaceholderCopy,
} from './runStatusDisplay';
import { StructuredList } from './StructuredList/StructuredList';
import { ChartsSection } from './ChartsSection/ChartsSection';
import { ReportSection } from './ReportSection/ReportSection';
import { SectionPlaceholder } from './SectionPlaceholder/SectionPlaceholder';
import { InsightTabs, type InsightTabId } from './InsightTabs/InsightTabs';
import './DailyAiInsightScenario.css';
import './InsightTabs/InsightTabs.css';
import './StructuredList/StructuredList.css';
import './ChartsSection/ChartsSection.css';
import './ReportCard/ReportCard.css';

type ViewState = 'loading' | 'running' | 'ready' | 'error';

export function DailyAiInsightScenario() {
  const [viewState, setViewState] = useState<ViewState>('loading');
  const [activeTab, setActiveTab] = useState<InsightTabId>('structured');
  const [chartFilter, setChartFilter] = useState<ChartListFilter | null>(null);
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
      setChartFilter(null);
      setActiveTab('structured');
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

  const structuredPlaceholder = getStructuredPlaceholderCopy({
    isInitialLoading: viewState === 'loading',
    extractProgressHint,
  });

  const reportTabHint = getReportTabDisabledHint({
    hasReport: report !== null,
    progressPhase,
  });

  const filteredItems = useMemo(() => {
    if (!structured) return [];
    return filterStructuredByChart(structured.items, chartFilter);
  }, [structured, chartFilter]);

  return (
    <div
      className="daily-insight"
      aria-busy={viewState === 'running' ? true : undefined}
    >
      <header className="daily-insight__header">
        <div className="daily-insight__header-text">
          <span className="daily-insight__badge">Spec Coding</span>
          <h1 className="daily-insight__title">Daily AI Insight · AI 舆情日报</h1>
          <p className="daily-insight__subtitle">
            进入场景自动编排流水线，展示结构化结果与分析日报
          </p>
        </div>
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
          <InsightTabs
            activeTab={activeTab}
            onTabChange={setActiveTab}
            tabs={[
              { id: 'structured', label: '结构化结果' },
              {
                id: 'report',
                label: '分析日报',
                disabled: report === null,
                title: reportTabHint,
              },
            ]}
          />

          {activeTab === 'structured' && (
            <div
              id="daily-insight-panel-structured"
              role="tabpanel"
              aria-labelledby="daily-insight-tab-structured"
              className="daily-insight__tab-panel"
            >
              {charts ? (
                <ChartsSection
                  charts={charts}
                  activeFilter={chartFilter}
                  onFilterChange={setChartFilter}
                />
              ) : null}
              {structured ? (
                <StructuredList
                  items={filteredItems}
                  totalCount={structured.meta.itemCount}
                  filterLabel={chartFilter?.label}
                  onClearFilter={
                    chartFilter ? () => setChartFilter(null) : undefined
                  }
                />
              ) : (
                <SectionPlaceholder
                  title="结构化结果"
                  message={structuredPlaceholder.message}
                  progressHint={structuredPlaceholder.progressHint}
                  tone={structuredPlaceholder.tone}
                />
              )}
            </div>
          )}

          {activeTab === 'report' && report ? (
            <div
              id="daily-insight-panel-report"
              role="tabpanel"
              aria-labelledby="daily-insight-tab-report"
              className="daily-insight__tab-panel"
            >
              <ReportSection report={report} />
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
