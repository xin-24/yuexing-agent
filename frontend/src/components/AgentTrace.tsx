export type AgentTraceStatus = "completed" | "error" | "running";

export interface AgentTraceItem {
  id: string;
  status: AgentTraceStatus;
  text: string;
}

interface AgentTraceProps {
  isRunning: boolean;
  items: AgentTraceItem[];
}

const statusLabels: Record<AgentTraceStatus, string> = {
  completed: "已完成",
  error: "失败",
  running: "执行中",
};

export function AgentTrace({ isRunning, items }: AgentTraceProps) {
  const hasError = items.some((item) => item.status === "error");
  const summaryStatus = isRunning
    ? "running"
    : hasError
      ? "error"
      : items.length > 0
        ? "completed"
        : "idle";
  const summaryLabels = {
    completed: "执行完成",
    error: "执行失败",
    idle: "等待任务",
    running: "规划中",
  };

  return (
    <div>
      <div className="trace-heading">
        <h2>Agent 工具调用过程</h2>
        <span className={`trace-summary ${summaryStatus}`}>
          {summaryLabels[summaryStatus]}
        </span>
      </div>
      {items.length > 0 ? (
        <ol className="trace-list" aria-live="polite">
          {items.map((item) => (
            <li className={`trace-item ${item.status}`} key={item.id}>
              <p>{item.text}</p>
              <span className="trace-status">{statusLabels[item.status]}</span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="empty-state">等待生成方案后展示工具调用过程。</p>
      )}
    </div>
  );
}
