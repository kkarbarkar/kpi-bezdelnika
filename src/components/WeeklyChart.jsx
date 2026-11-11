import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { dateKey, formatWeekday, lastNDays } from '../dates.js';

const BAR_AREA_HEIGHT = 140;

// Сумма всех отметок по дням за последние 7 дней, сегодня — справа.
// Столбцы — свои (компонент Chart в shadcn требует Recharts), из библиотеки только оболочка Card.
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
    <Card className="gap-3 py-5 shadow-none">
      <CardHeader className="px-6">
        <CardTitle className="text-lg">
          <h2>Weekly report</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="px-6">
        {isEmpty ? (
          <p className="py-8 text-center text-muted-foreground">Отчётность за неделю отсутствует.</p>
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
                  <span className="chart__label">
                    {isToday ? 'сегодня' : formatWeekday(day.date)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
