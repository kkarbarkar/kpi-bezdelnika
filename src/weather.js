// Внешний API погоды (Open-Meteo, без API-ключа) для «Погодной амнистии»:
// плохая погода или мороз дают временный модификатор +50% к дневным лимитам,
// не меняя сохранённые базовые лимиты метрик (см. PRD.md, п. 5 и 7).

export const WEATHER_CITIES = [
  { id: 'moscow', name: 'Москва', lat: 55.7558, lon: 37.6173 },
  { id: 'spb', name: 'Санкт-Петербург', lat: 59.9343, lon: 30.3351 },
  { id: 'kazan', name: 'Казань', lat: 55.7961, lon: 49.1064 },
  { id: 'ekb', name: 'Екатеринбург', lat: 56.8389, lon: 60.6057 },
  { id: 'sochi', name: 'Сочи', lat: 43.5855, lon: 39.7231 },
];

export const DEFAULT_CITY_ID = 'moscow';
export const AMNESTY_MULTIPLIER = 1.5;

const DEFAULT_API_URL = 'https://api.open-meteo.com/v1/forecast';

const STORM_CODES = new Set([95, 96, 99]);
const SNOW_CODES = new Set([71, 73, 75, 77, 85, 86]);
const RAIN_CODES = new Set([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82]);
const FOG_CODES = new Set([45, 48]);

export function getCityById(cityId) {
  return WEATHER_CITIES.find((city) => city.id === cityId) ?? WEATHER_CITIES[0];
}

export function describeWeatherCode(code) {
  if (STORM_CODES.has(code)) return 'Гроза';
  if (SNOW_CODES.has(code)) return 'Снег';
  if (RAIN_CODES.has(code)) return 'Дождь';
  if (FOG_CODES.has(code)) return 'Туман';
  if (code === 3) return 'Пасмурно';
  if (code === 1 || code === 2) return 'Переменная облачность';
  if (code === 0) return 'Ясно';
  return 'Облачно';
}

export function evaluateWeatherAmnesty({ temperature, weatherCode }) {
  if (STORM_CODES.has(weatherCode)) {
    return {
      eligible: true,
      multiplier: AMNESTY_MULTIPLIER,
      kind: 'storm',
      label: describeWeatherCode(weatherCode),
      reason: 'Гроза за окном — режим аварийного безделья (+50% к лимитам).',
    };
  }
  if (SNOW_CODES.has(weatherCode)) {
    return {
      eligible: true,
      multiplier: AMNESTY_MULTIPLIER,
      kind: 'snow',
      label: describeWeatherCode(weatherCode),
      reason: 'Снегопад — официальная уважительная причина (+50% к лимитам).',
    };
  }
  if (RAIN_CODES.has(weatherCode)) {
    return {
      eligible: true,
      multiplier: AMNESTY_MULTIPLIER,
      kind: 'rain',
      label: describeWeatherCode(weatherCode),
      reason: 'Дождь — производительность снижена по регламенту (+50% к лимитам).',
    };
  }
  if (FOG_CODES.has(weatherCode)) {
    return {
      eligible: true,
      multiplier: AMNESTY_MULTIPLIER,
      kind: 'fog',
      label: describeWeatherCode(weatherCode),
      reason: 'Туман — рабочих задач всё равно не видно (+50% к лимитам).',
    };
  }
  if (temperature <= 0) {
    return {
      eligible: true,
      multiplier: AMNESTY_MULTIPLIER,
      kind: 'cold',
      label: describeWeatherCode(weatherCode),
      reason: 'Мороз за окном — энергосберегающий режим (+50% к лимитам).',
    };
  }
  if (weatherCode === 3) {
    return {
      eligible: true,
      multiplier: AMNESTY_MULTIPLIER,
      kind: 'cloudy',
      label: describeWeatherCode(weatherCode),
      reason: 'Пасмурно — дефицит солнечного KPI (+50% к лимитам).',
    };
  }
  return {
    eligible: false,
    multiplier: 1,
    kind: 'clear',
    label: describeWeatherCode(weatherCode),
    reason: 'Погода ясная — отмазок нет, действуют стандартные лимиты.',
  };
}

// Модификатор лимита применяется поверх базового limit, не меняя сохранённые данные.
export function getEffectiveLimit(baseLimit, multiplier = 1) {
  if (!Number.isFinite(multiplier) || multiplier <= 1) return baseLimit;
  return Math.min(999, Math.ceil(baseLimit * multiplier));
}

export async function fetchCityWeather(cityId, { fetchImpl = globalThis.fetch, signal } = {}) {
  const city = getCityById(cityId);
  const apiBase =
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_WEATHER_API_URL) ||
    DEFAULT_API_URL;
  const url = new URL(apiBase);
  url.searchParams.set('latitude', String(city.lat));
  url.searchParams.set('longitude', String(city.lon));
  url.searchParams.set('current', 'temperature_2m,weather_code');
  url.searchParams.set('timezone', 'auto');

  const response = await fetchImpl(url.toString(), { signal });
  if (!response.ok) {
    throw new Error(`Open-Meteo HTTP ${response.status}`);
  }
  const data = await response.json();
  const temperature = data?.current?.temperature_2m;
  const weatherCode = data?.current?.weather_code;
  if (typeof temperature !== 'number' || !Number.isFinite(temperature) || !Number.isInteger(weatherCode)) {
    throw new Error('Некорректный ответ сервиса погоды');
  }

  return {
    city,
    temperature: Math.round(temperature),
    weatherCode,
    amnesty: evaluateWeatherAmnesty({ temperature, weatherCode }),
    fetchedAt: new Date().toISOString(),
  };
}
