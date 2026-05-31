import { type FormEvent, useRef, useState } from "react";
import {
  createPlan,
  executePlan,
  type ExecuteResponse,
  type TripPlan,
} from "./api/client";
import {
  AgentTrace,
  type AgentTraceItem,
} from "./components/AgentTrace";
import { ExecuteSummary } from "./components/ExecuteSummary";
import { PlanCard } from "./components/PlanCard";
import { ScenarioSwitch, type Scenario } from "./components/ScenarioSwitch";

const demoMessages: Record<Scenario, string> = {
  family: "今天下午想带 5 岁孩子出去玩，老婆在减肥，别太远，帮我安排一下",
  friends: "今晚想和朋友吃饭聊天，别太贵，最好交通方便，帮我快速安排一下",
};

const TRACE_STEP_DELAY_MS = 360;

function wait(milliseconds: number) {
  return new Promise((resolve) => window.setTimeout(resolve, milliseconds));
}

function App() {
  const [scenario, setScenario] = useState<Scenario>("family");
  const [message, setMessage] = useState(demoMessages.family);
  const [traceItems, setTraceItems] = useState<AgentTraceItem[]>([]);
  const [plan, setPlan] = useState<TripPlan | null>(null);
  const [executeResult, setExecuteResult] = useState<ExecuteResponse | null>(null);
  const [isPlanning, setIsPlanning] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [executeErrorMessage, setExecuteErrorMessage] = useState("");
  const traceRunId = useRef(0);
  const isBusy = isPlanning || isExecuting;

  function handleScenarioChange(nextScenario: Scenario) {
    if (nextScenario === scenario) {
      return;
    }

    setScenario(nextScenario);
    setMessage(demoMessages[nextScenario]);
    setTraceItems([]);
    setPlan(null);
    setExecuteResult(null);
    setErrorMessage("");
    setExecuteErrorMessage("");
  }

  async function revealTrace(items: string[], runId: number) {
    for (const [index, text] of items.entries()) {
      if (runId !== traceRunId.current) {
        return;
      }

      setTraceItems([
        ...items.slice(0, index).map((completedText, completedIndex) => ({
          id: `${runId}-${completedIndex}`,
          status: "completed" as const,
          text: completedText,
        })),
        { id: `${runId}-${index}`, status: "running", text },
      ]);
      await wait(TRACE_STEP_DELAY_MS);
    }

    if (runId === traceRunId.current) {
      setTraceItems(
        items.map((text, index) => ({
          id: `${runId}-${index}`,
          status: "completed",
          text,
        })),
      );
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedMessage = message.trim();

    if (!trimmedMessage) {
      setErrorMessage("请先输入你的出行需求。");
      return;
    }

    const runId = traceRunId.current + 1;
    traceRunId.current = runId;
    setIsPlanning(true);
    setPlan(null);
    setExecuteResult(null);
    setErrorMessage("");
    setExecuteErrorMessage("");
    setTraceItems([
      {
        id: `${runId}-starting`,
        status: "running",
        text: "正在提交需求并启动规划流程",
      },
    ]);

    try {
      const response = await createPlan({ scenario, message: trimmedMessage });
      await revealTrace(response.trace, runId);
      if (runId === traceRunId.current) {
        setPlan(response.plan);
      }
    } catch {
      setPlan(null);
      setTraceItems([
        {
          id: `${runId}-error`,
          status: "error",
          text: "规划流程中断：未能获取行程方案",
        },
      ]);
      setErrorMessage("方案生成失败，请确认后端服务已启动后重试。");
    } finally {
      setIsPlanning(false);
    }
  }

  async function handleExecute() {
    if (!plan || isExecuting || executeResult) {
      return;
    }

    setIsExecuting(true);
    setExecuteErrorMessage("");

    try {
      const result = await executePlan({ plan_id: plan.plan_id, plan });
      setExecuteResult(result);
    } catch {
      setExecuteErrorMessage("执行失败，请确认后端服务已启动后重试。");
    } finally {
      setIsExecuting(false);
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
          disabled={isBusy}
          value={scenario}
          onChange={handleScenarioChange}
        />
        <form className="request-form" onSubmit={handleSubmit}>
          <label className="request-label" htmlFor="trip-request">
            告诉我你的出行需求
          </label>
          <textarea
            className="request-input"
            disabled={isBusy}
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
            disabled={isBusy || !message.trim()}
            type="submit"
          >
            {isPlanning ? "正在生成方案..." : "生成方案"}
          </button>
        </form>
      </section>

      <section className="trace-panel">
        <AgentTrace isRunning={isPlanning} items={traceItems} />
      </section>

      <section className="plan-panel">
        <PlanCard
          errorMessage={executeErrorMessage}
          isExecuted={executeResult?.status === "success"}
          isExecuting={isExecuting}
          isLoading={isPlanning}
          plan={plan}
          onExecute={handleExecute}
        />
      </section>

      <section className="summary-panel">
        <ExecuteSummary isExecuting={isExecuting} result={executeResult} />
      </section>
    </main>
  );
}

export default App;
