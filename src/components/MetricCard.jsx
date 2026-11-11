import { X } from 'lucide-react';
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

export default function MetricCard({ metric, index, count, onIncrement, onDecrement, onDelete }) {
  const usage = getUsage(count, metric.limit);
  const isOver = usage.level === 'danger';

  return (
    <Card
      className={cn(
        'gap-3 border-2 p-4',
        isOver ? 'border-level-danger bg-tile-danger' : cn('border-transparent', TILE_CLASS[index % 4]),
      )}
    >
      <div className="flex items-center gap-3">
        {/* metric-icon: белый круг 40 px, эмодзи 24 px — только декор. */}
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-card" aria-hidden="true">
          <img src={metricIconSrc(metric.id)} alt="" width={24} height={24} className="size-6" />
        </span>
        <h3 className="min-w-0 flex-1 text-base leading-snug font-semibold [overflow-wrap:anywhere]">
          {metric.name}
        </h3>
        {/* Зона нажатия 40×40, отрицательный отступ выравнивает «×» по краю карточки. */}
        <Button
          variant="ghost"
          size="icon"
          className="-mr-2 self-start"
          onClick={onDelete}
          aria-label={`Удалить KPI „${metric.name}“`}
          title="Ликвидировать KPI"
        >
          <X />
        </Button>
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
        <strong className="text-[28px] leading-none font-bold text-foreground">{count}</strong> /{' '}
        {metric.limit}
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
