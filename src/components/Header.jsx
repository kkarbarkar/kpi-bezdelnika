import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { formatLongDate } from '../dates.js';
import { LEVEL_ORDER, getUsage, pluralize } from '../usage.js';

const STATUS_LABELS = {
  ok: 'On track',
  warning: 'At risk',
  danger: 'Over budget',
};

// Статус дня — по худшей метрике: хотя бы одна сверх лимита → Over budget,
// хотя бы одна на 80–100% → At risk, иначе On track.
function getDayStatus(metrics, todayCounts) {
  let worst = 'ok';
  for (const metric of metrics) {
    const { level } = getUsage(todayCounts[metric.id] ?? 0, metric.limit);
    if (LEVEL_ORDER.indexOf(level) > LEVEL_ORDER.indexOf(worst)) worst = level;
  }
  return { label: STATUS_LABELS[worst], level: worst };
}

export default function Header({ metrics, todayCounts }) {
  const total = metrics.reduce((sum, m) => sum + (todayCounts[m.id] ?? 0), 0);
  // Без метрик статуса дня нет — показываем только количество действий.
  const status = metrics.length > 0 ? getDayStatus(metrics, todayCounts) : null;

  return (
    <header className="mb-6">
      <Card className="gap-4 px-6 py-5 shadow-none">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">KPI бездельника</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Отчётность по ключевым показателям безделья
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">{formatLongDate()}</span>
            {/* Место под блок пользователя: появится вместе с авторизацией (не в v1). */}
            <div className="header__user" />
          </div>
        </div>
        <p>
          Сегодня:{' '}
          <strong>
            {total} {pluralize(total, ['действие', 'действия', 'действий'])}
          </strong>
          {status && (
            <>
              {' '}
              · Status:{' '}
              <Badge variant={status.level} className="text-sm font-semibold">
                {status.label}
              </Badge>
            </>
          )}
        </p>
      </Card>
    </header>
  );
}
