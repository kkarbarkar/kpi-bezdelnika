import { Button } from '@/components/ui/button';

// Фильтры-пилюли над сеткой карточек (DESIGN.md → level-filter), как «All / Lessons / Score» в ref-02
// и «1D / 1W / 1M» в ref-04. Фильтруют по уже существующему уровню расхода (usage.js), выбор не сохраняется.
export const LEVEL_FILTERS = [
  { value: 'all', label: 'Все' },
  { value: 'ok', label: 'В норме' },
  { value: 'warning', label: 'At risk' },
  { value: 'danger', label: 'Over budget' },
];

export default function LevelFilter({ value, counts, onChange }) {
  return (
    <div role="group" aria-label="Фильтр KPI по расходу лимита" className="mb-4 flex flex-wrap gap-2">
      {LEVEL_FILTERS.map((filter) => {
        const active = filter.value === value;
        return (
          <Button
            key={filter.value}
            type="button"
            size="sm"
            variant={active ? 'default' : 'outline'}
            aria-pressed={active}
            onClick={() => onChange(filter.value)}
          >
            {filter.label}
            <span className={active ? 'tabular-nums text-on-ink/70' : 'tabular-nums text-muted-foreground'}>
              {counts[filter.value]}
            </span>
          </Button>
        );
      })}
    </div>
  );
}
