import { LabShell } from '@ai-coding-lab/ui-components';
import { DailyAiInsightScenario } from './features/scenarios/daily-ai-insight/DailyAiInsightScenario';

function App() {
  return (
    <LabShell
      paradigm="spec"
      title="Daily AI Insight Engine"
      subtitle="AI 舆情分析日报 · 进入场景自动编排流水线"
    >
      <DailyAiInsightScenario />
    </LabShell>
  );
}

export default App;
