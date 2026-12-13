import { useEffect, useRef, useState } from 'react';
import { Pencil, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import UsageBadge, { usageText } from './UsageBadge.jsx';
import UsageGauge from './UsageGauge.jsx';
import { getUsage } from '../usage.js';
import { metricIconSrc } from '../metricIcons.js';

// DESIGN.md → «Правило цвета карточек метрик»: пастель по кругу по позиции метрики;
// пастель ничего не означает. Over budget перекрашивает карточку целиком (фон + рамка 2 px).
const TILE_CLASS = ['bg-tile-blue', 'bg-tile-cream', 'bg-tile-green', 'bg-tile-pink'];

export default function MetricCard({
  metric,
  effectiveLimit = metric.limit,
  index,
  count,
  appear,
  onIncrement,
  onDecrement,
  onEdit,
  onDelete,
}) {
  const usage = getUsage(count, effectiveLimit);
  const isOver = usage.level === 'danger';
  const hasWeatherBonus = effectiveLimit > metric.limit;

  // Только отображение (DESIGN.md → Do's, движение): после ±1 число подпрыгивает,
  // в момент перехода в Over budget карточка один раз покачивается. Первая отрисовка — без анимации.
  const prev = useRef({ count, isOver });
  const [bumpKey, setBumpKey] = useState(0);
  const [shaking, setShaking] = useState(false);
  useEffect(() => {
    if (prev.current.count !== count) setBumpKey((k) => k + 1);
    if (isOver && !prev.current.isOver) setShaking(true);
    prev.current = { count, isOver };
  }, [count, isOver]);

  return (
    <Card
      className={cn(
        'gap-3 border-2 p-4 transition-[translate,box-shadow] duration-200 hover:shadow-hover motion-safe:hover:-translate-y-0.5',
        appear && 'animate-appear',
        shaking && 'animate-shake',
        isOver ? 'border-level-danger bg-tile-danger' : cn('border-transparent', TILE_CLASS[index % 4]),
      )}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) setShaking(false);
      }}
    >
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          {/* metric-icon: белый круг 40 px, эмодзи 24 px — только декор. */}
          <span
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-card"
            aria-hidden="true"
          >
            <img src={metricIconSrc(metric.id)} alt="" width={24} height={24} className="size-6" />
          </span>
          <div className="-mr-1.5 flex shrink-0 items-center gap-0.5">
            {onEdit && (
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={onEdit}
                aria-label={`Редактировать KPI „${metric.name}“`}
                title="Редактировать KPI"
              >
                <Pencil className="size-4" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={onDelete}
              aria-label={`Удалить KPI „${metric.name}“`}
              title="Ликвидировать KPI"
            >
              <X className="size-4" />
            </Button>
          </div>
        </div>
        <h3 className="min-h-[2.75rem] text-base leading-snug font-semibold break-words">
          {metric.name}
        </h3>
      </div>

      <div className="flex flex-col items-center gap-1.5">
        <UsageGauge
          value={usage.fill}
          level={usage.level}
          label={`Расход лимита „${metric.name}“`}
          valueText={usageText(usage)}
        />
        <UsageBadge usage={usage} />
      </div>

      <p className="text-base text-muted-foreground tabular-nums">
        <strong
          key={bumpKey}
          className={cn(
            'inline-block text-[28px] leading-none font-bold text-foreground',
            bumpKey > 0 && 'animate-bump',
          )}
        >
          {count}
        </strong>{' '}
        /{' '}
        {effectiveLimit}
        {hasWeatherBonus && (
          <span
            className="ml-1.5 text-xs font-medium text-primary"
            title={`Базовый лимит: ${metric.limit}. Действует погодная амнистия +50%.`}
          >
            (база {metric.limit})
          </span>
        )}
      </p>

      <div className="mt-auto grid grid-cols-2 gap-2">
        <Button
          variant="white"
          onClick={onDecrement}
          disabled={count === 0}
          aria-label={`Минус один: ${metric.name}`}
        >
          −1
        </Button>
        <Button onClick={onIncrement} aria-label={`Плюс один: ${metric.name}`}>
          +1
        </Button>
      </div>
    </Card>
  );
}
