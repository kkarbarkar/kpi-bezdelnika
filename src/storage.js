// Слой данных. Весь доступ к localStorage — только здесь (см. ARCHITECTURE.md).
// Ключи:
//   kpi-bezdelnika:users          — список пользователей (mock-вход)
//   kpi-bezdelnika:session        — id вошедшего пользователя
//   kpi-bezdelnika:v1:<userId>    — метрики и счётчики пользователя
//   kpi-bezdelnika:v1             — старый формат (до входа), переносится первому вошедшему и удаляется
import { dateKey, lastNDays } from './dates.js';

const LEGACY_STATE_KEY = 'kpi-bezdelnika:v1';
const USERS_KEY = 'kpi-bezdelnika:users';
export const SESSION_KEY = 'kpi-bezdelnika:session';
const WEATHER_PREFS_KEY = 'kpi-bezdelnika:weather';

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
  const parsed = readJson(stateKey(userId));
  if (isValidState(parsed)) return parsed;
  const fresh = createDemoState();
  writeJson(stateKey(userId), fresh);
  return fresh;
}

export function saveState(userId, state) {
  writeJson(stateKey(userId), state);
}

// Данные под старым ключом без userId переходят первому вошедшему пользователю: копируются
// в его ключ (если у него ещё нет своих данных), старый ключ удаляется.
export function migrateLegacyState(userId) {
  const legacy = readJson(LEGACY_STATE_KEY);
  if (legacy === null) return;
  if (isValidState(legacy) && !isValidState(readJson(stateKey(userId)))) {
    writeJson(stateKey(userId), legacy);
  }
  removeKey(LEGACY_STATE_KEY);
}

// ---------- Пользователи и сессия (используются из src/auth.js) ----------

function isValidUser(user) {
  return (
    user !== null &&
    typeof user === 'object' &&
    typeof user.id === 'string' &&
    typeof user.name === 'string' &&
    typeof user.email === 'string' &&
    typeof user.passwordHash === 'string'
  );
}

export function loadUsers() {
  const users = readJson(USERS_KEY);
  return Array.isArray(users) ? users.filter(isValidUser) : [];
}

export function saveUsers(users) {
  writeJson(USERS_KEY, users);
}

export function loadSession() {
  const session = readJson(SESSION_KEY);
  return session && typeof session.userId === 'string' ? session : null;
}

export function saveSession(userId) {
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
    cityId: typeof prefs.cityId === 'string' ? prefs.cityId : 'moscow',
    amnestyEnabled: Boolean(prefs.amnestyEnabled),
  };
}

export function saveWeatherPrefs(prefs) {
  writeJson(WEATHER_PREFS_KEY, {
    cityId: typeof prefs.cityId === 'string' ? prefs.cityId : 'moscow',
    amnestyEnabled: Boolean(prefs.amnestyEnabled),
  });
}
