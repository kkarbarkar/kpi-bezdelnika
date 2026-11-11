import { cn } from '@/lib/utils';

// Полукруглая шкала расхода лимита (DESIGN.md → Components → gauge), как Weight / Calories в образце.
// Дуга 180°, 160 × 88, толщина 14, скруглённые концы. Заполнение 0–100%; при превышении дуга полная.
const STROKE = 14;
const RADIUS = 80 - STROKE / 2;
const ARC = `M ${STROKE / 2} 80 A ${RADIUS} ${RADIUS} 0 0 1 ${160 - STROKE / 2} 80`;

const FILL_CLASS = {
  ok: 'stroke-level-ok',
  warning: 'stroke-level-warning',
  danger: 'stroke-level-danger',
};

export default function UsageGauge({ value, level, label, valueText, className }) {
  const fill = Math.max(0, Math.min(100, value));

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(fill)}
      aria-valuetext={valueText}
      className={cn('w-40', className)}
    >
      <svg viewBox="0 0 160 88" className="block h-auto w-full" aria-hidden="true">
        <path d={ARC} fill="none" stroke="var(--gauge-track)" strokeWidth={STROKE} strokeLinecap="round" />
        {fill > 0 && (
          <path
            d={ARC}
            fill="none"
            className={cn('transition-[stroke-dashoffset] duration-200 ease-out', FILL_CLASS[level])}
            strokeWidth={STROKE}
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray={100}
            strokeDashoffset={100 - fill}
          />
        )}
      </svg>
    </div>
  );
}
