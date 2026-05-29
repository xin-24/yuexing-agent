export function PlanCard() {
  return (
    <div>
      <h2>行程方案</h2>
      <div className="plan-placeholder">
        <p>方案卡片将在调用 /api/plan 后展示。</p>
        <button className="primary-button" type="button" disabled>
          确认执行
        </button>
      </div>
    </div>
  );
}
