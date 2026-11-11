import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import UsageBadge, { usageText } from './UsageBadge.jsx';
import UsageGauge from './UsageGauge.jsx';
import { getUsage } from '../usage.js';

// DESIGN.md → «Правило цвета карточек метрик»: пастель по кругу по позиции метрики;
// пастель ничего не означает. Over budget перекрашивает карточку целиком (фон + рамка 2 px).
const TILE_CLASS = ['bg-tile-blue', 'bg-tile-cream', 'bg-tile-green', 'bg-tile-pink'];

export default function MetricCard({ metric, index, count, onIncrement, onDecrement, onDelete }) {
  const usage = getUsage(count, metric.limit);
  const isOver = usage.level === 'danger';

  return (
    <Card
      className={cn(
        'gap-4 border-2 p-5',
        isOver ? 'border-level-danger bg-tile-danger' : cn('border-transparent', TILE_CLASS[index % 4]),
      )}
    >
      <div className="flex items-start justify-between gap-2">
        {/* Две строки под название: шкалы в одном ряду стоят на одной высоте. */}
        <h3 className="min-h-[2lh] min-w-0 pt-0.5 text-base leading-snug font-semibold [overflow-wrap:anywhere]">
          {metric.name}
        </h3>
        {/* Зона нажатия 40×40, отрицательные отступы сохраняют визуальное положение «×». */}
        <Button
          variant="ghost"
          size="icon"
          className="-mt-2.5 -mr-2.5"
          onClick={onDelete}
          aria-label={`Удалить KPI „${metric.name}“`}
          title="Ликвидировать KPI"
        >
          <X />
        </Button>
      </div>

      <div className="flex flex-col items-center gap-2">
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
