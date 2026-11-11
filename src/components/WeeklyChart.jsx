import { dateKey, formatWeekday, lastNDays } from '../dates.js';

const BAR_AREA_HEIGHT = 140;

// Сумма всех отметок по дням за последние 7 дней, сегодня — справа.
export default function WeeklyChart({ metrics, counts, today }) {
  const days = lastNDays(7).map((date) => {
    const key = dateKey(date);
    const dayCounts = counts[key] ?? {};
    const total = metrics.reduce((sum, m) => sum + (dayCounts[m.id] ?? 0), 0);
    return { key, date, total };
  });
  const max = Math.max(1, ...days.map((d) => d.total));
  const isEmpty = days.every((d) => d.total === 0);

  return (
    <div className="chart">
      <h2 className="section__title">Weekly report</h2>
      {isEmpty ? (
        <p className="chart__empty">Отчётность за неделю отсутствует.</p>
      ) : (
        <div className="chart__bars">
          {days.map((day) => {
            const isToday = day.key === today;
            const height =
              day.total > 0 ? Math.max(2, Math.round((day.total / max) * BAR_AREA_HEIGHT)) : 0;
            return (
              <div key={day.key} className={`chart__col${isToday ? ' chart__col--today' : ''}`}>
                <span className="chart__value">{day.total}</span>
                <div className="chart__bar" style={{ height: `${height}px` }} />
                <span className="chart__label">{isToday ? 'сегодня' : formatWeekday(day.date)}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
