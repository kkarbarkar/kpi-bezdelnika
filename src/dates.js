// Работа с датами. Ключ дня — локальная дата YYYY-MM-DD (не toISOString, чтобы не сбивался часовой пояс).

export function dateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Последние n дней, от самого старого к сегодняшнему.
export function lastNDays(n = 7, today = new Date()) {
  const days = [];
  for (let i = n - 1; i >= 0; i -= 1) {
    days.push(new Date(today.getFullYear(), today.getMonth(), today.getDate() - i));
  }
  return days;
}

export function formatLongDate(date = new Date()) {
  return date.toLocaleDateString('ru-RU', { weekday: 'short', day: 'numeric', month: 'short' });
}

export function formatWeekday(date) {
  return date.toLocaleDateString('ru-RU', { weekday: 'short' });
}
