import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { dateKey, formatWeekday, lastNDays } from '../dates.js';

const BAR_AREA_HEIGHT = 160;
const MIN_BAR_HEIGHT = 8; // чтобы маленькое значение оставалось пилюлей, а не чертой

// Сумма всех отметок по дням за последние 7 дней, сегодня — справа (DESIGN.md → Weekly report).
// Столбцы — свои: компонент Chart в shadcn требует Recharts.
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
    <Card className="gap-4 bg-background p-6">
      <h2 className="text-xl font-semibold">Отчёт за неделю</h2>
      {isEmpty ? (
        <p className="py-8 text-center text-muted-foreground">Отчётность за неделю отсутствует.</p>
      ) : (
        <div className="grid grid-cols-7 gap-1">
          {days.map((day) => {
            const isToday = day.key === today;
            const height =
              day.total > 0
                ? Math.max(MIN_BAR_HEIGHT, Math.round((day.total / max) * BAR_AREA_HEIGHT))
                : 0;
            return (
              <div key={day.key} className="flex flex-col items-center gap-2" data-today={isToday || undefined}>
                <div className="flex h-[184px] w-full flex-col items-center justify-end gap-1.5">
                  <span
                    className={cn(
                      'text-xs tabular-nums',
                      isToday ? 'font-bold text-primary' : 'text-muted-foreground',
                    )}
                  >
                    {day.total}
                  </span>
                  <div
                    className={cn(
                      'w-full max-w-7 rounded-full',
                      isToday ? 'bg-chart-active' : 'bg-chart-idle',
                    )}
                    style={{ height: `${height}px` }}
                  />
                </div>
                <span
                  className={cn(
                    'text-xs',
                    isToday ? 'font-semibold text-foreground' : 'text-muted-foreground',
                  )}
                >
                  {isToday ? 'сегодня' : formatWeekday(day.date)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
