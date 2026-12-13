import { describe, expect, it } from 'vitest';
import { dateKey, lastNDays } from '../dates.js';
import { countOverBudget, getDayStatus, getTodayTotal, getWeeklyByMetric } from '../summary.js';

const METRICS = [
  { id: 'fridge', name: 'Открыла холодильник', limit: 10 },
  { id: 'five-more', name: 'Ещё 5 минут', limit: 3 },
];

describe('dates', () => {
  it('formats local YYYY-MM-DD dateKey with zero padding', () => {
    expect(dateKey(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(dateKey(new Date(2026, 11, 13))).toBe('2026-12-13');
  });

  it('returns last N days ordered from oldest to today', () => {
    const days = lastNDays(7, new Date(2026, 11, 13));
    expect(days).toHaveLength(7);
    expect(dateKey(days[0])).toBe('2026-12-07');
    expect(dateKey(days[6])).toBe('2026-12-13');
  });
});

describe('summary calculations', () => {
  it('returns null day status when metrics list is empty', () => {
    expect(getDayStatus([], {})).toBeNull();
  });

  it('determines day status by worst metric', () => {
    expect(getDayStatus(METRICS, { fridge: 2, 'five-more': 1 })).toEqual({
      label: 'On track',
      level: 'ok',
    });
    expect(getDayStatus(METRICS, { fridge: 8, 'five-more': 0 })).toEqual({
      label: 'At risk',
      level: 'warning',
    });
    expect(getDayStatus(METRICS, { fridge: 8, 'five-more': 4 })).toEqual({
      label: 'Over budget',
      level: 'danger',
    });
  });

  it('respects weather amnesty multiplier in day status and over-budget count', () => {
    // 4 / 3 -> Over budget without amnesty; with +50% limit becomes ceil(3*1.5)=5 -> 4/5 = 80% At risk
    expect(countOverBudget(METRICS, { 'five-more': 4 }, 1)).toBe(1);
    expect(countOverBudget(METRICS, { 'five-more': 4 }, 1.5)).toBe(0);
    expect(getDayStatus(METRICS, { 'five-more': 4 }, 1.5)).toEqual({
      label: 'At risk',
      level: 'warning',
    });
  });

  it('sums today and 7-day totals accurately', () => {
    expect(getTodayTotal(METRICS, { fridge: 5, 'five-more': 2, removed: 99 })).toBe(7);

    const today = new Date(2026, 11, 13);
    const counts = {
      '2026-12-06': { fridge: 100 }, // 8 days ago — outside 7-day window
      '2026-12-07': { fridge: 2 },
      '2026-12-13': { fridge: 3, 'five-more': 4 },
    };
    const weekly = getWeeklyByMetric(METRICS, counts, today);
    expect(weekly).toEqual([
      { metric: METRICS[0], total: 5 },
      { metric: METRICS[1], total: 4 },
    ]);
  });
});
