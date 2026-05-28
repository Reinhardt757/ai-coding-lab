import './InsightTabs.css';

export type InsightTabId = 'structured' | 'report';

export type InsightTabConfig = {
  id: InsightTabId;
  label: string;
  disabled?: boolean;
  /** hover 提示（disabled 时展示原因） */
  title?: string;
};

type InsightTabsProps = {
  activeTab: InsightTabId;
  tabs: InsightTabConfig[];
  onTabChange: (id: InsightTabId) => void;
};

export function InsightTabs({ activeTab, tabs, onTabChange }: InsightTabsProps) {
  return (
    <div className="daily-insight__tabs" role="tablist" aria-label="日报视图">
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        const isDisabled = tab.disabled === true;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`daily-insight-tab-${tab.id}`}
            aria-selected={isActive}
            aria-controls={`daily-insight-panel-${tab.id}`}
            aria-disabled={isDisabled || undefined}
            className={[
              'daily-insight__tab',
              isActive ? 'daily-insight__tab--active' : '',
              isDisabled ? 'daily-insight__tab--disabled' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            title={tab.title}
            disabled={isDisabled}
            onClick={() => {
              if (!isDisabled) onTabChange(tab.id);
            }}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
