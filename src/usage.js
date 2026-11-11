export const LEVEL_ORDER = ['ok', 'warning', 'danger'];

// Расход лимита. Уровни: <80% — нейтрально, 80–100% — предупреждение, больше лимита — Over budget.
// Считаем в целых числах (count * 100), чтобы не ловить ошибки float (0.29 * 100 = 28.999…).
export function getUsage(count, limit) {
  const scaled = count * 100;
  const isOver = count > limit;
  let level = 'ok';
  if (isOver) level = 'danger';
  else if (scaled >= 80 * limit) level = 'warning';

  // Превышение округляем вверх (301/300 → 101%), остальное — вниз (299/300 → 99%),
  // чтобы число на плашке не противоречило её цвету.
  const percent = isOver ? Math.ceil(scaled / limit) : Math.floor(scaled / limit);
  const percentLabel = count > 0 && percent === 0 ? '<1%' : `${percent}%`;
  const fill = isOver ? 100 : scaled / limit;

  return { level, percent, percentLabel, fill };
}

// Русские окончания: 1 действие, 2 действия, 5 действий.
export function pluralize(n, [one, few, many]) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}
