import { describe, expect, it, vi } from 'vitest';
import {
  evaluateWeatherAmnesty,
  fetchCityWeather,
  getEffectiveLimit,
} from '../weather.js';

describe('weather amnesty logic', () => {
  it('grants +50% amnesty on rain, snow, fog, frost, storm, or overcast', () => {
    expect(evaluateWeatherAmnesty({ temperature: 12, weatherCode: 61 })).toMatchObject({
      eligible: true,
      multiplier: 1.5,
      kind: 'rain',
    });
    expect(evaluateWeatherAmnesty({ temperature: -2, weatherCode: 73 })).toMatchObject({
      eligible: true,
      multiplier: 1.5,
      kind: 'snow',
    });
    expect(evaluateWeatherAmnesty({ temperature: -5, weatherCode: 0 })).toMatchObject({
      eligible: true,
      multiplier: 1.5,
      kind: 'cold',
    });
    expect(evaluateWeatherAmnesty({ temperature: 10, weatherCode: 3 })).toMatchObject({
      eligible: true,
      multiplier: 1.5,
      kind: 'cloudy',
    });
  });

  it('does not grant amnesty on clear warm weather', () => {
    expect(evaluateWeatherAmnesty({ temperature: 22, weatherCode: 0 })).toMatchObject({
      eligible: false,
      multiplier: 1,
      kind: 'clear',
    });
  });

  it('calculates effective limit without exceeding 999', () => {
    expect(getEffectiveLimit(5, 1)).toBe(5);
    expect(getEffectiveLimit(5, 1.5)).toBe(8);
    expect(getEffectiveLimit(3, 1.5)).toBe(5);
    expect(getEffectiveLimit(900, 1.5)).toBe(999);
  });

  it('fetches and parses Open-Meteo response and handles HTTP/malformed errors', async () => {
    const okFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ current: { temperature_2m: -4.2, weather_code: 71 } }),
    });

    const result = await fetchCityWeather('moscow', { fetchImpl: okFetch });
    expect(result.city.id).toBe('moscow');
    expect(result.temperature).toBe(-4);
    expect(result.amnesty.eligible).toBe(true);
    expect(result.amnesty.kind).toBe('snow');

    const failFetch = vi.fn().mockResolvedValue({ ok: false, status: 503 });
    await expect(fetchCityWeather('moscow', { fetchImpl: failFetch })).rejects.toThrow('HTTP 503');

    const badPayloadFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ current: { temperature_2m: 'cold' } }),
    });
    await expect(fetchCityWeather('moscow', { fetchImpl: badPayloadFetch })).rejects.toThrow(
      'Некорректный ответ',
    );
  });
});
