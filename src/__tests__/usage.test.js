import { describe, expect, it } from 'vitest';
import { getUsage, pluralize } from '../usage.js';

describe('getUsage', () => {
  it('returns ok level for 0 and values below 80%', () => {
    expect(getUsage(0, 10)).toEqual({
      level: 'ok',
      percent: 0,
      percentLabel: '0%',
      fill: 0,
    });
    expect(getUsage(29, 100)).toEqual({
      level: 'ok',
      percent: 29,
      percentLabel: '29%',
      fill: 29,
    });
    expect(getUsage(79, 100).level).toBe('ok');
  });

  it('returns warning level between 80% and 100% inclusive', () => {
    expect(getUsage(8, 10)).toEqual({
      level: 'warning',
      percent: 80,
      percentLabel: '80%',
      fill: 80,
    });
    expect(getUsage(10, 10)).toEqual({
      level: 'warning',
      percent: 100,
      percentLabel: '100%',
      fill: 100,
    });
    expect(getUsage(299, 300)).toMatchObject({
      level: 'warning',
      percent: 99,
      percentLabel: '99%',
    });
  });

  it('returns danger (Over budget) and rounds percentage up when exceeding limit', () => {
    expect(getUsage(4, 3)).toEqual({
      level: 'danger',
      percent: 134,
      percentLabel: '134%',
      fill: 100,
    });
    expect(getUsage(301, 300)).toEqual({
      level: 'danger',
      percent: 101,
      percentLabel: '101%',
      fill: 100,
    });
  });

  it('shows <1% for positive counts below 1%', () => {
    expect(getUsage(1, 999)).toMatchObject({
      level: 'ok',
      percent: 0,
      percentLabel: '<1%',
    });
  });
});

describe('pluralize', () => {
  const forms = ['действие', 'действия', 'действий'];

  it('handles Russian singular, few, many and teen edge cases', () => {
    expect(pluralize(0, forms)).toBe('действий');
    expect(pluralize(1, forms)).toBe('действие');
    expect(pluralize(2, forms)).toBe('действия');
    expect(pluralize(4, forms)).toBe('действия');
    expect(pluralize(5, forms)).toBe('действий');
    expect(pluralize(11, forms)).toBe('действий');
    expect(pluralize(12, forms)).toBe('действий');
    expect(pluralize(14, forms)).toBe('действий');
    expect(pluralize(21, forms)).toBe('действие');
    expect(pluralize(22, forms)).toBe('действия');
    expect(pluralize(100, forms)).toBe('действий');
  });
});
