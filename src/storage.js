// Слой данных. Сейчас — localStorage; позже его можно заменить на API
// (и ключ «на пользователя» `${STORAGE_KEY}:<userId>`) без переписывания компонентов.
import { dateKey, lastNDays } from './dates.js';

const STORAGE_KEY = 'kpi-bezdelnika:v1';

export const DEFAULT_METRICS = [
  { id: 'fridge', name: 'Открыла холодильник', limit: 10 },
  { id: 'sigh', name: 'Вздохнула', limit: 20 },
  { id: 'wall', name: 'Посмотрела в стену', limit: 5 },
  { id: 'five-more', name: 'Ещё 5 минут', limit: 3 },
  { id: 'phone', name: 'Проверила телефон без причины', limit: 30 },
];

// Стартовые метрики + демо-история за 6 прошлых дней. Сегодняшний день пустой.
export function createDemoState(today = new Date()) {
  const counts = {};
  const pastDays = lastNDays(7, today).slice(0, -1);
  for (const day of pastDays) {
    const values = {};
    for (const metric of DEFAULT_METRICS) {
      values[metric.id] = Math.round(metric.limit * (0.3 + Math.random() * 0.9));
    }
    counts[dateKey(day)] = values;
  }
  return {
    version: 1,
    metrics: DEFAULT_METRICS.map((metric) => ({ ...metric })),
    counts,
  };
}

export function createMetricId() {
  return `m-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function isValidState(state) {
  return (
    state !== null &&
    typeof state === 'object' &&
    state.version === 1 &&
    Array.isArray(state.metrics) &&
    state.metrics.every(
      (m) =>
        m &&
        typeof m.id === 'string' &&
        typeof m.name === 'string' &&
        Number.isInteger(m.limit) &&
        m.limit >= 1,
    ) &&
    state.counts !== null &&
    typeof state.counts === 'object' &&
    !Array.isArray(state.counts)
  );
}

// Нет данных или они повреждены — стартовые метрики + демо-история.
export function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (isValidState(parsed)) return parsed;
    }
  } catch {
    // localStorage недоступен или JSON битый — работаем с демо-данными в памяти.
  }
  return createDemoState();
}

export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Не удалось сохранить (приватный режим, переполнение) — приложение продолжает работать в памяти.
  }
}
