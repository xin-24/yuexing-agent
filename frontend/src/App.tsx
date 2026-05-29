import { useState } from "react";
import { AgentTrace } from "./components/AgentTrace";
import { ExecuteSummary } from "./components/ExecuteSummary";
import { PlanCard } from "./components/PlanCard";
import { ScenarioSwitch, type Scenario } from "./components/ScenarioSwitch";

function App() {
  const [scenario, setScenario] = useState<Scenario>("family");

  return (
    <main className="app-shell">
      <section className="input-panel">
        <div>
          <p className="eyebrow">约行 Agent</p>
          <h1>本地生活规划执行 Demo</h1>
        </div>
        <ScenarioSwitch value={scenario} onChange={setScenario} />
        <textarea
          className="request-input"
          placeholder="今天下午想带 5 岁孩子出去玩，老婆在减肥，别太远，帮我安排一下"
          rows={8}
        />
        <button className="primary-button" type="button" disabled>
          生成方案
        </button>
      </section>

      <section className="trace-panel">
        <AgentTrace items={[]} />
      </section>

      <section className="plan-panel">
        <PlanCard />
      </section>

      <section className="summary-panel">
        <ExecuteSummary />
      </section>
    </main>
  );
}

export default App;
