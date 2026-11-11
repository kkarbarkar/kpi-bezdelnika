import { Badge } from '@/components/ui/badge';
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

// Шапка — на фоне страницы, без карточки (DESIGN.md → Layout).
export default function Header({ metrics, todayCounts }) {
  const total = metrics.reduce((sum, m) => sum + (todayCounts[m.id] ?? 0), 0);
  // Без метрик статуса дня нет — показываем только количество действий.
  const status = metrics.length > 0 ? getDayStatus(metrics, todayCounts) : null;

  return (
    <header className="mb-8 flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-[26px] leading-[1.15] font-bold tracking-[-0.02em] sm:text-[32px]">
              KPI бездельника
            </h1>
            <img
              src="/emoji/yawning_face_3d.png"
              alt=""
              aria-hidden="true"
              width={40}
              height={40}
              className="size-10"
            />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Отчётность по ключевым показателям безделья
          </p>
        </div>
        <div className="flex items-center gap-3 pt-2">
          <span className="text-sm text-muted-foreground">{formatLongDate()}</span>
          {/* Место под блок пользователя: появится вместе с авторизацией (не в v1). */}
          <div className="header__user" />
        </div>
      </div>
      <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-base">
        Сегодня:{' '}
        <strong className="tabular-nums">
          {total} {pluralize(total, ['действие', 'действия', 'действий'])}
        </strong>
        {status && (
          <>
            {' '}
            <span aria-hidden="true">·</span> Status:{' '}
            <Badge variant={status.level} className="px-3 py-1.5">
              {status.label}
            </Badge>
          </>
        )}
      </p>
    </header>
  );
}
