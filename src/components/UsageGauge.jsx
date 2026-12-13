import { useId } from 'react';
import { cn } from '@/lib/utils';

// Полукруглая шкала расхода лимита (DESIGN.md → Components → gauge), как Weight в образце.
// Дуга 180°, 140 × 77, толщина 12, скруглённые концы. Заливка 0–100%; при превышении дуга полная.
// ok и warning — градиент вдоль дуги, danger — сплошной коралл. При 0 — цветная точка в начале дуги.
const W = 140;
const STROKE = 12;
const R = W / 2 - STROKE / 2;
const CY = W / 2;
const H = CY + STROKE / 2 + 1;
const ARC = `M ${STROKE / 2} ${CY} A ${R} ${R} 0 0 1 ${W - STROKE / 2} ${CY}`;

const GRADIENTS = {
  ok: ['var(--gauge-ok-from)', 'var(--gauge-ok-to)'],
  warning: ['var(--gauge-warning-from)', 'var(--gauge-warning-to)'],
};

export default function UsageGauge({ value, level, label, valueText, className }) {
  // useId даёт спецсимволы, которые ненадёжны в SVG url(#…), — оставляем только буквы и цифры.
  const gradientId = `gauge-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const fill = Math.max(0, Math.min(100, value));
  const gradient = GRADIENTS[level];
  const stroke = gradient ? `url(#${gradientId})` : 'var(--level-danger)';

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(fill)}
      aria-valuetext={valueText}
      className={cn('w-[140px]', className)}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" aria-hidden="true">
        {gradient && (
          <defs>
            <linearGradient
              id={gradientId}
              gradientUnits="userSpaceOnUse"
              x1={STROKE / 2}
              y1="0"
              x2={W - STROKE / 2}
              y2="0"
            >
              <stop offset="0" style={{ stopColor: gradient[0] }} />
              <stop offset="1" style={{ stopColor: gradient[1] }} />
            </linearGradient>
          </defs>
        )}
        <path d={ARC} fill="none" stroke="var(--gauge-track)" strokeWidth={STROKE} strokeLinecap="round" />
        {fill > 0 ? (
          <path
            d={ARC}
            fill="none"
            stroke={stroke}
            className="transition-[stroke-dashoffset] duration-300 ease-out"
            strokeWidth={STROKE}
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray={100}
            strokeDashoffset={100 - fill}
          />
        ) : (
          <circle cx={STROKE / 2} cy={CY} r={STROKE / 2} fill="var(--gauge-ok-from)" />
        )}
      </svg>
    </div>
  );
}
