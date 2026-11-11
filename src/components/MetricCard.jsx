import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import UsageBadge from './UsageBadge.jsx';
import { getUsage } from '../usage.js';

const FILL_CLASS = {
  ok: 'bg-ok',
  warning: 'bg-warning',
  danger: 'bg-danger',
};

export default function MetricCard({ metric, count, onIncrement, onDecrement, onDelete }) {
  const usage = getUsage(count, metric.limit);
  const { level } = usage;

  return (
    <Card className={cn('gap-3 py-4 shadow-none', level === 'danger' && 'border-danger')}>
      <CardHeader className="px-4">
        <CardTitle className="min-w-0 text-base leading-snug [overflow-wrap:anywhere]">
          {metric.name}
        </CardTitle>
        <CardAction>
          {/* Зона нажатия 40×40, отрицательные отступы сохраняют визуальное положение «×». */}
          <Button
            variant="ghost"
            size="icon"
            className="-mt-2.5 -mr-2.5 size-10 text-muted-foreground hover:bg-danger-soft hover:text-danger"
            onClick={onDelete}
            aria-label={`Удалить KPI „${metric.name}“`}
            title="Ликвидировать KPI"
          >
            <X className="size-5" />
          </Button>
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-col gap-3 px-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[15px] text-muted-foreground">
            <strong className="text-[22px] text-foreground">{count}</strong> / {metric.limit}
          </span>
          <UsageBadge usage={usage} />
        </div>
        <Progress
          value={Math.round(usage.fill)}
          aria-label={`Расход лимита „${metric.name}“`}
          className="bg-muted"
          indicatorClassName={FILL_CLASS[level]}
        />
      </CardContent>

      <CardFooter className="gap-2 px-4">
        <Button
          variant="outline"
          className="flex-1 shadow-none"
          onClick={onDecrement}
          disabled={count === 0}
          aria-label={`Минус один: ${metric.name}`}
        >
          −1
        </Button>
        <Button className="flex-1" onClick={onIncrement} aria-label={`Плюс один: ${metric.name}`}>
          +1
        </Button>
      </CardFooter>
    </Card>
  );
}
