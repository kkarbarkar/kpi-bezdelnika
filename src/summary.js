// Сводки для hero-карточки, плиток и рейтинга. Только чтение уже имеющихся данных (metrics, counts).
import { dateKey, lastNDays } from './dates.js';
import { LEVEL_ORDER, getUsage } from './usage.js';
import { getEffectiveLimit } from './weather.js';

const STATUS_LABELS = {
  ok: 'On track',
  warning: 'At risk',
  danger: 'Over budget',
};

// Статус дня — по худшей метрике: хотя бы одна сверх лимита → Over budget,
// хотя бы одна на 80–100% → At risk, иначе On track. Без метрик — null.
export function getDayStatus(metrics, todayCounts, limitMultiplier = 1) {
  if (metrics.length === 0) return null;
  let worst = 'ok';
  for (const metric of metrics) {
    const limit = getEffectiveLimit(metric.limit, limitMultiplier);
    const { level } = getUsage(todayCounts[metric.id] ?? 0, limit);
    if (LEVEL_ORDER.indexOf(level) > LEVEL_ORDER.indexOf(worst)) worst = level;
  }
  return { label: STATUS_LABELS[worst], level: worst };
}

export function getTodayTotal(metrics, todayCounts) {
  return metrics.reduce((sum, m) => sum + (todayCounts[m.id] ?? 0), 0);
}

export function countOverBudget(metrics, todayCounts, limitMultiplier = 1) {
  return metrics.filter(
    (m) => (todayCounts[m.id] ?? 0) > getEffectiveLimit(m.limit, limitMultiplier),
  ).length;
}

// Сумма отметок за последние 7 дней (включая сегодня) по каждой метрике.
export function getWeeklyByMetric(metrics, counts, today = new Date()) {
  const keys = lastNDays(7, today).map((d) => dateKey(d));
  return metrics.map((metric) => ({
    metric,
    total: keys.reduce((sum, key) => sum + (counts[key]?.[metric.id] ?? 0), 0),
  }));
}
