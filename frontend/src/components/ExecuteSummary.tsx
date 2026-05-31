import type { ExecuteAction, ExecuteResponse } from "../api/client";

interface ExecuteSummaryProps {
  isExecuting: boolean;
  result: ExecuteResponse | null;
}

const actionLabels: Record<ExecuteAction["action_type"], string> = {
  message_notification: "消息通知",
  restaurant_booking: "餐厅预约",
  ticket_purchase: "活动购票",
};

export function ExecuteSummary({ isExecuting, result }: ExecuteSummaryProps) {
  return (
    <div>
      <h2>执行摘要</h2>
      {result ? (
        <div className="summary-content">
          <header className="summary-overview">
            <div>
              <p className="summary-status">执行成功</p>
              <h3>{result.summary.title}</h3>
              <p>{result.summary.message}</p>
            </div>
            <strong>{result.summary.completed_action_count} 项已完成</strong>
          </header>
          <dl className="summary-meta">
            <div>
              <dt>活动地点</dt>
              <dd>{result.summary.activity}</dd>
            </div>
            <div>
              <dt>用餐安排</dt>
              <dd>{result.summary.restaurant}</dd>
            </div>
            <div>
              <dt>通知对象</dt>
              <dd>{result.summary.notification_target}</dd>
            </div>
          </dl>
          <div className="summary-actions">
            {result.actions.map((action) => (
              <article className="summary-action" key={action.confirmation_no}>
                <div className="summary-action-heading">
                  <span>{actionLabels[action.action_type]}</span>
                  <small>成功</small>
                </div>
                <h4>{action.target}</h4>
                <p>{action.detail}</p>
                <code>{action.confirmation_no}</code>
              </article>
            ))}
          </div>
        </div>
      ) : (
        <p className="empty-state">
          {isExecuting
            ? "正在模拟完成预约、购票和消息通知，请稍候。"
            : "确认执行后展示预约、购票和消息通知结果。"}
        </p>
      )}
    </div>
  );
}
