interface AgentTraceProps {
  items: string[];
}

export function AgentTrace({ items }: AgentTraceProps) {
  return (
    <div>
      <h2>Agent 工具调用过程</h2>
      {items.length > 0 ? (
        <ol className="trace-list">
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      ) : (
        <p className="empty-state">等待生成方案后展示工具调用过程。</p>
      )}
    </div>
  );
}
