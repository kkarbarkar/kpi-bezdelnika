// Слой данных. Весь доступ к localStorage — только здесь (см. ARCHITECTURE.md).
// Ключи:
//   kpi-bezdelnika:users          — список пользователей
//   kpi-bezdelnika:session        — id вошедшего пользователя
//   kpi-bezdelnika:v1:<userId>    — метрики и счётчики пользователя
//   kpi-bezdelnika:weather        — выбранный город и флаг погодной амнистии
//   kpi-bezdelnika:v1             — старый формат (до входа), переносится первому вошедшему и удаляется
import { dateKey, lastNDays } from './dates.js';

const LEGACY_STATE_KEY = 'kpi-bezdelnika:v1';
const USERS_KEY = 'kpi-bezdelnika:users';
export const SESSION_KEY = 'kpi-bezdelnika:session';
const WEATHER_PREFS_KEY = 'kpi-bezdelnika:weather';

const MAX_METRICS = 100;
const MAX_LIMIT = 999;
const MAX_NAME_LENGTH = 60;
const MAX_COUNT = 999_999;
const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;
const FORBIDDEN_KEYS = new Set(['__proto__', 'prototype', 'constructor']);
const ALLOWED_CITY_IDS = new Set(['moscow', 'spb', 'kazan', 'ekb', 'sochi']);

export const getStateKey = (userId) => `${LEGACY_STATE_KEY}:${userId}`;
const stateKey = getStateKey;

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
  const cryptoObj = globalThis.crypto;
  if (cryptoObj?.randomUUID) {
    return `m-${cryptoObj.randomUUID()}`;
  }
  return `m-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function isSafeKey(key) {
  return typeof key === 'string' && key.length > 0 && !FORBIDDEN_KEYS.has(key);
}

// Санитизация состояния из localStorage: защита от битых значений, переполнения и prototype pollution.
export function sanitizeState(raw) {
  if (
    raw === null ||
    typeof raw !== 'object' ||
    Array.isArray(raw) ||
    raw.version !== 1 ||
    !Array.isArray(raw.metrics) ||
    raw.counts === null ||
    typeof raw.counts !== 'object' ||
    Array.isArray(raw.counts)
  ) {
    return null;
  }

  const metrics = [];
  const seenIds = new Set();
  for (const m of raw.metrics) {
    if (metrics.length >= MAX_METRICS) break;
    if (
      !m ||
      typeof m !== 'object' ||
      !isSafeKey(m.id) ||
      seenIds.has(m.id) ||
      typeof m.name !== 'string' ||
      !Number.isInteger(m.limit) ||
      m.limit < 1 ||
      m.limit > MAX_LIMIT
    ) {
      return null;
    }
    const cleanName = m.name.trim().replace(/\s+/g, ' ').slice(0, MAX_NAME_LENGTH);
    if (!cleanName) return null;
    seenIds.add(m.id);
    metrics.push({ id: m.id, name: cleanName, limit: m.limit });
  }

  const counts = {};
  for (const [day, rawDayCounts] of Object.entries(raw.counts)) {
    if (!DATE_KEY_RE.test(day) || !isSafeKey(day)) continue;
    if (!rawDayCounts || typeof rawDayCounts !== 'object' || Array.isArray(rawDayCounts)) continue;
    const cleanDayCounts = {};
    for (const [metricId, value] of Object.entries(rawDayCounts)) {
      if (!isSafeKey(metricId)) continue;
      if (Number.isInteger(value) && value >= 0 && value <= MAX_COUNT) {
        cleanDayCounts[metricId] = value;
      }
    }
    counts[day] = cleanDayCounts;
  }

  return { version: 1, metrics, counts };
}

// Обёртки: localStorage может быть недоступен (приватный режим, переполнение) — тогда работаем в памяти.
function readJson(key) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Не удалось сохранить — приложение продолжает работать в памяти.
  }
}

function removeKey(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Нечего делать: ключ останется.
  }
}

// ---------- Метрики и счётчики пользователя ----------

// Нет данных или они повреждены — стартовые метрики + демо-история (и сразу сохраняем их).
export function loadState(userId) {
  const sanitized = sanitizeState(readJson(stateKey(userId)));
  if (sanitized) return sanitized;
  const fresh = createDemoState();
  writeJson(stateKey(userId), fresh);
  return fresh;
}

export function saveState(userId, state) {
  const sanitized = sanitizeState(state);
  if (sanitized) writeJson(stateKey(userId), sanitized);
}

// Данные под старым ключом без userId переходят первому вошедшему пользователю: копируются
// в его ключ (если у него ещё нет своих данных), старый ключ удаляется.
export function migrateLegacyState(userId) {
  const legacy = readJson(LEGACY_STATE_KEY);
  if (legacy === null) return;
  const cleanLegacy = sanitizeState(legacy);
  const existing = sanitizeState(readJson(stateKey(userId)));
  if (cleanLegacy && !existing) {
    writeJson(stateKey(userId), cleanLegacy);
  }
  removeKey(LEGACY_STATE_KEY);
}

// ---------- Пользователи и сессия (используются из src/auth.js) ----------

function sanitizeUser(user) {
  if (
    user === null ||
    typeof user !== 'object' ||
    !isSafeKey(user.id) ||
    typeof user.name !== 'string' ||
    typeof user.email !== 'string' ||
    typeof user.passwordHash !== 'string'
  ) {
    return null;
  }
  const cleanName = user.name.trim().slice(0, 40);
  const cleanEmail = user.email.trim().toLowerCase().slice(0, 100);
  if (!cleanName || !cleanEmail) return null;
  return {
    id: user.id,
    name: cleanName,
    email: cleanEmail,
    passwordHash: user.passwordHash,
    createdAt: typeof user.createdAt === 'string' ? user.createdAt : '',
  };
}

export function loadUsers() {
  const users = readJson(USERS_KEY);
  if (!Array.isArray(users)) return [];
  return users.map(sanitizeUser).filter(Boolean);
}

export function saveUsers(users) {
  const clean = Array.isArray(users) ? users.map(sanitizeUser).filter(Boolean) : [];
  writeJson(USERS_KEY, clean);
}

export function loadSession() {
  const session = readJson(SESSION_KEY);
  return session && isSafeKey(session.userId) ? { userId: session.userId, createdAt: session.createdAt } : null;
}

export function saveSession(userId) {
  if (!isSafeKey(userId)) return;
  writeJson(SESSION_KEY, { userId, createdAt: new Date().toISOString() });
}

export function clearSession() {
  removeKey(SESSION_KEY);
}

// ---------- Настройки погодной амнистии ----------

export function loadWeatherPrefs() {
  const prefs = readJson(WEATHER_PREFS_KEY);
  if (!prefs || typeof prefs !== 'object') {
    return { cityId: 'moscow', amnestyEnabled: false };
  }
  return {
    cityId: ALLOWED_CITY_IDS.has(prefs.cityId) ? prefs.cityId : 'moscow',
    amnestyEnabled: Boolean(prefs.amnestyEnabled),
  };
}

export function saveWeatherPrefs(prefs) {
  writeJson(WEATHER_PREFS_KEY, {
    cityId: ALLOWED_CITY_IDS.has(prefs?.cityId) ? prefs.cityId : 'moscow',
    amnestyEnabled: Boolean(prefs?.amnestyEnabled),
  });
}
