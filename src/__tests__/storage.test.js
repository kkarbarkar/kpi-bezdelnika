import { describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_METRICS,
  getStateKey,
  loadState,
  loadWeatherPrefs,
  migrateLegacyState,
  sanitizeState,
  saveState,
  saveWeatherPrefs,
} from '../storage.js';

describe('storage & sanitization', () => {
  it('initializes demo state when storage is empty or corrupted', () => {
    window.localStorage.setItem(getStateKey('u-1'), '{bad json');
    const state = loadState('u-1');
    expect(state.version).toBe(1);
    expect(state.metrics).toHaveLength(DEFAULT_METRICS.length);
  });

  it('isolates data between separate users', () => {
    const stateA = {
      version: 1,
      metrics: [{ id: 'custom-a', name: 'Только для А', limit: 5 }],
      counts: { '2026-12-13': { 'custom-a': 3 } },
    };
    saveState('user-a', stateA);

    const loadedA = loadState('user-a');
    const loadedB = loadState('user-b');
    expect(loadedA.metrics[0].name).toBe('Только для А');
    expect(loadedB.metrics.some((m) => m.id === 'custom-a')).toBe(false);
  });

  it('rejects malformed metrics and strips prototype pollution / invalid counts', () => {
    expect(sanitizeState({ version: 2, metrics: [], counts: {} })).toBeNull();
    expect(
      sanitizeState({
        version: 1,
        metrics: [{ id: '__proto__', name: 'Bad', limit: 5 }],
        counts: {},
      }),
    ).toBeNull();
    expect(
      sanitizeState({
        version: 1,
        metrics: [{ id: 'm1', name: 'Too big', limit: 1000 }],
        counts: {},
      }),
    ).toBeNull();

    const parsed = JSON.parse(
      '{"version":1,"metrics":[{"id":"m1","name":"  Кофе  ","limit":5}],"counts":{"2026-12-13":{"m1":2,"__proto__":99,"neg":-5,"nan":null},"bad-date":{"m1":10}}}',
    );
    const clean = sanitizeState(parsed);
    expect(clean.metrics[0].name).toBe('Кофе');
    expect(clean.counts).toEqual({ '2026-12-13': { m1: 2 } });
    expect(Object.prototype.hasOwnProperty.call(clean.counts['2026-12-13'], '__proto__')).toBe(false);
  });

  it('migrates legacy v1 state to first signed-in user and removes legacy key', () => {
    const legacy = {
      version: 1,
      metrics: [{ id: 'legacy-1', name: 'Старая метрика', limit: 4 }],
      counts: {},
    };
    window.localStorage.setItem('kpi-bezdelnika:v1', JSON.stringify(legacy));
    migrateLegacyState('u-first');
    expect(window.localStorage.getItem('kpi-bezdelnika:v1')).toBeNull();
    expect(loadState('u-first').metrics[0].id).toBe('legacy-1');
  });

  it('validates weather city allowlist', () => {
    window.localStorage.setItem('kpi-bezdelnika:weather', JSON.stringify({ cityId: 'evil-city', amnestyEnabled: true }));
    expect(loadWeatherPrefs()).toEqual({ cityId: 'moscow', amnestyEnabled: true });

    saveWeatherPrefs({ cityId: 'spb', amnestyEnabled: false });
    expect(loadWeatherPrefs()).toEqual({ cityId: 'spb', amnestyEnabled: false });
  });

  it('falls back gracefully when localStorage throws', () => {
    const spy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('QuotaExceeded');
    });
    const state = loadState('u-fallback');
    expect(state.metrics).toHaveLength(DEFAULT_METRICS.length);
    spy.mockRestore();
  });
});
