import type { PlanStop, TripPlan } from "../api/client";

interface PlanCardProps {
  isLoading: boolean;
  plan: TripPlan | null;
}

const stopKindLabels: Record<PlanStop["kind"], string> = {
  activity: "活动地点",
  restaurant: "用餐安排",
};

function StopCard({ stop }: { stop: PlanStop }) {
  return (
    <article className="plan-stop">
      <div className="plan-stop-heading">
        <span className={`plan-stop-kind ${stop.kind}`}>
          {stopKindLabels[stop.kind]}
        </span>
        <time>{stop.time}</time>
      </div>
      <h3>{stop.name}</h3>
      <p className="plan-stop-address">{stop.address}</p>
      <dl className="plan-stop-meta">
        <div>
          <dt>距离</dt>
          <dd>{stop.distance_km} km</dd>
        </div>
        {stop.duration_minutes ? (
          <div>
            <dt>建议时长</dt>
            <dd>{stop.duration_minutes} 分钟</dd>
          </div>
        ) : null}
        {stop.avg_price ? (
          <div>
            <dt>参考人均</dt>
            <dd>{stop.avg_price} 元</dd>
          </div>
        ) : null}
        {stop.queue_minutes !== undefined ? (
          <div>
            <dt>预计排队</dt>
            <dd>{stop.queue_minutes} 分钟</dd>
          </div>
        ) : null}
      </dl>
      <div className="plan-tags">
        {stop.tags.map((tag) => (
          <span key={tag}>{tag}</span>
        ))}
      </div>
      <p className="plan-reason">{stop.why_recommended}</p>
    </article>
  );
}

export function PlanCard({ isLoading, plan }: PlanCardProps) {
  return (
    <div>
      <h2>行程方案</h2>
      {plan ? (
        <div className="plan-card">
          <header className="plan-overview">
            <p className="plan-status">推荐方案</p>
            <h3>{plan.title}</h3>
            <p>
              {plan.time_window} · 从 {plan.home_area} 出发
            </p>
          </header>
          <div className="plan-stops">
            {plan.stops.map((stop) => (
              <StopCard key={`${stop.kind}-${stop.name}`} stop={stop} />
            ))}
          </div>
          <ul className="plan-notes">
            {plan.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
          <button className="primary-button" type="button" disabled>
            确认执行
          </button>
        </div>
      ) : (
        <div className="plan-placeholder">
          <p>
            {isLoading
              ? "Agent 正在组合活动地点和餐厅，请稍候。"
              : "生成方案后，这里会展示推荐行程。"}
          </p>
          <button className="primary-button" type="button" disabled>
            确认执行
          </button>
        </div>
      )}
    </div>
  );
}
