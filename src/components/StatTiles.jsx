// Ряд пастельных плиток-статистики (DESIGN.md → stat-tile), как Certificates / Courses / Hours в ref-02
// и Completed / Lessons / Hours в ref-07. Только отображение: числа считаются из уже имеющихся данных.
const TILES = [
  { key: 'today', label: 'Действий сегодня', bg: 'bg-tile-blue' },
  { key: 'over', label: 'KPI в Over budget', bg: 'bg-tile-pink' },
  { key: 'week', label: 'Всего за неделю', bg: 'bg-tile-green' },
];

export default function StatTiles({ today, over, week }) {
  const values = { today, over, week };
  return (
    <ul aria-label="Сводка" className="grid grid-cols-3 gap-3 sm:gap-5">
      {TILES.map((tile) => (
        <li
          key={tile.key}
          className={`flex min-w-0 flex-col justify-between gap-2 rounded-tile p-3 transition-[translate,box-shadow] duration-200 hover:shadow-hover motion-safe:hover:-translate-y-0.5 sm:rounded-card sm:p-5 ${tile.bg}`}
        >
          <span className="text-xs leading-tight text-muted-foreground sm:text-sm">{tile.label}</span>
          <strong className="text-[28px] leading-none font-bold tabular-nums sm:text-[40px]">
            {values[tile.key]}
          </strong>
        </li>
      ))}
    </ul>
  );
}
