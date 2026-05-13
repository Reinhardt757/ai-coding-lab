import { InterviewShell } from './features/scenarios/InterviewShell';
import './App.css';

function App() {
  return (
    <InterviewShell
      paradigm="spec"
      title="面试演示 · Spec Coding（SDD）"
      subtitle="先固化 WHAT/HOW/DO，再实现；单场景一套 requirements → design → tasks，禁止跳步。"
    />
  );
}

export default App;
