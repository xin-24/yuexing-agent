import { type FormEvent, useState } from "react";
import { createPlan } from "./api/client";
import { AgentTrace } from "./components/AgentTrace";
import { ExecuteSummary } from "./components/ExecuteSummary";
import { PlanCard } from "./components/PlanCard";
import { ScenarioSwitch, type Scenario } from "./components/ScenarioSwitch";

const demoMessages: Record<Scenario, string> = {
  family: "今天下午想带 5 岁孩子出去玩，老婆在减肥，别太远，帮我安排一下",
  friends: "今晚想和朋友吃饭聊天，别太贵，最好交通方便，帮我快速安排一下",
};

function App() {
  const [scenario, setScenario] = useState<Scenario>("family");
  const [message, setMessage] = useState(demoMessages.family);
  const [traceItems, setTraceItems] = useState<string[]>([]);
  const [isPlanning, setIsPlanning] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  function handleScenarioChange(nextScenario: Scenario) {
    if (nextScenario === scenario) {
      return;
    }

    setScenario(nextScenario);
    setMessage(demoMessages[nextScenario]);
    setTraceItems([]);
    setErrorMessage("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedMessage = message.trim();

    if (!trimmedMessage) {
      setErrorMessage("请先输入你的出行需求。");
      return;
    }

    setIsPlanning(true);
    setErrorMessage("");

    try {
      const response = await createPlan({ scenario, message: trimmedMessage });
      setTraceItems(response.trace);
    } catch {
      setTraceItems([]);
      setErrorMessage("方案生成失败，请确认后端服务已启动后重试。");
    } finally {
      setIsPlanning(false);
    }
  }

  return (
    <main className="app-shell">
      <section className="input-panel">
        <div>
          <p className="eyebrow">约行 Agent</p>
          <h1>本地生活规划执行 Demo</h1>
        </div>
        <ScenarioSwitch
          disabled={isPlanning}
          value={scenario}
          onChange={handleScenarioChange}
        />
        <form className="request-form" onSubmit={handleSubmit}>
          <label className="request-label" htmlFor="trip-request">
            告诉我你的出行需求
          </label>
          <textarea
            className="request-input"
            id="trip-request"
            onChange={(event) => setMessage(event.target.value)}
            placeholder="请输入时间、同行人和偏好，例如：今天下午带孩子出去玩，别太远。"
            rows={8}
            value={message}
          />
          {errorMessage ? (
            <p className="request-error" role="alert">
              {errorMessage}
            </p>
          ) : null}
          <button
            className="primary-button"
            disabled={isPlanning || !message.trim()}
            type="submit"
          >
            {isPlanning ? "正在生成方案..." : "生成方案"}
          </button>
        </form>
      </section>

      <section className="trace-panel">
        <AgentTrace items={traceItems} />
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
