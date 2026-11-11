import UsageBadge from './UsageBadge.jsx';
import { getUsage } from '../usage.js';

export default function MetricCard({ metric, count, onIncrement, onDecrement, onDelete }) {
  const usage = getUsage(count, metric.limit);
  const { level } = usage;
  const fill = Math.round(usage.fill);

  return (
    <article className={`card card--${level}`}>
      <div className="card__head">
        <h3 className="card__title">{metric.name}</h3>
        <button
          type="button"
          className="card__delete"
          onClick={onDelete}
          aria-label={`Удалить KPI „${metric.name}“`}
          title="Ликвидировать KPI"
        >
          ×
        </button>
      </div>

      <div className="card__stats">
        <span className="card__count">
          <strong>{count}</strong> / {metric.limit}
        </span>
        <UsageBadge usage={usage} />
      </div>

      <div
        className="progress"
        role="progressbar"
        aria-label={`Расход лимита „${metric.name}“`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={fill}
      >
        <div className={`progress__fill progress__fill--${level}`} style={{ width: `${fill}%` }} />
      </div>

      <div className="card__actions">
        <button
          type="button"
          className="btn"
          onClick={onDecrement}
          disabled={count === 0}
          aria-label={`Минус один: ${metric.name}`}
        >
          −1
        </button>
        <button
          type="button"
          className="btn btn--primary"
          onClick={onIncrement}
          aria-label={`Плюс один: ${metric.name}`}
        >
          +1
        </button>
      </div>
    </article>
  );
}
