import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { metricIconSrc } from '../metricIcons.js';
import { pluralize } from '../usage.js';

const MAX_ROWS = 5;
// Медали-кружки мест 1–3 (DESIGN.md → leaderboard), как в ref-03 / ref-07; остальные — серый кружок.
const MEDALS = ['bg-medal-gold', 'bg-medal-silver', 'bg-medal-bronze'];

// «Топ безделья недели»: метрики по сумме отметок за 7 дней. Метрики без отметок не показываются.
export default function Leaderboard({ weekly }) {
  const rows = weekly
    .filter((row) => row.total > 0)
    .sort((a, b) => b.total - a.total)
    .slice(0, MAX_ROWS);

  return (
    <Card className="gap-4 bg-background p-6">
      <h2 className="text-xl font-semibold">Топ безделья недели</h2>
      {rows.length === 0 ? (
        <p className="py-4 text-center text-muted-foreground">Рейтинг появится после первых отметок.</p>
      ) : (
        <ol className="flex flex-col gap-2">
          {rows.map(({ metric, total }, index) => (
            <li
              key={metric.id}
              className={cn(
                'flex items-center gap-3 rounded-tile px-3 py-2.5',
                index === 0 ? 'bg-tile-cream' : 'bg-card',
              )}
            >
              <span
                className={cn(
                  'flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold tabular-nums',
                  MEDALS[index] ?? 'bg-muted text-muted-foreground',
                )}
              >
                <span className="sr-only">Место </span>
                {index + 1}
              </span>
              <img
                src={metricIconSrc(metric.id)}
                alt=""
                aria-hidden="true"
                width={24}
                height={24}
                className="size-6 shrink-0"
              />
              <span className="min-w-0 flex-1 text-[15px] leading-snug font-semibold break-words">
                {metric.name}
              </span>
              <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
                {total} {pluralize(total, ['раз', 'раза', 'раз'])}
              </span>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
