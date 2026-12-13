// Клиентский слой аутентификации (без бэкенда).
// После аудита безопасности (SECURITY_AUDIT.md):
// - хеширование паролей через PBKDF2-HMAC-SHA256 (100 000 итераций + уникальная 16-байтная соль);
// - единое сообщение об ошибке при входе (защита от перебора существующих email);
// - ограничение серии неудачных попыток входа (throttling);
// - генерация идентификаторов через Web Crypto API (crypto.randomUUID).
import {
  clearSession,
  loadSession,
  loadUsers,
  migrateLegacyState,
  saveSession,
  saveUsers,
} from './storage.js';

export const PASSWORD_MIN = 6;
export const PASSWORD_MAX = 128;
export const NAME_MAX = 40;
export const EMAIL_MAX = 100;
export const CHECK_DELAY_MS = 350;

const PBKDF2_ITERATIONS = 100_000;
const SALT_BYTES = 16;
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MS = 30_000;
const DUMMY_SALT_HEX = '00112233445566778899aabbccddeeff';

// Ошибка с полем формы, под которым её показать.
export class AuthError extends Error {
  constructor(field, message) {
    super(message);
    this.field = field;
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const failedAttempts = new Map();

export function resetLoginAttempts() {
  failedAttempts.clear();
}

export function normalizeEmail(email) {
  return String(email ?? '').trim().toLowerCase();
}

function bytesToHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex) {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i += 1) {
    bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

// Сравнение за постоянное время (constant-time) для hex-строк одинаковой длины.
function timingSafeEqualHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function getCrypto() {
  const cryptoObj = globalThis.crypto;
  if (!cryptoObj?.subtle) {
    throw new Error('Web Crypto API unavailable');
  }
  return cryptoObj;
}

async function legacySha256(password) {
  const cryptoObj = getCrypto();
  const bytes = new TextEncoder().encode(password);
  const digest = await cryptoObj.subtle.digest('SHA-256', bytes);
  return bytesToHex(new Uint8Array(digest));
}

async function derivePbkdf2(password, saltBytes, iterations = PBKDF2_ITERATIONS) {
  const cryptoObj = getCrypto();
  const keyMaterial = await cryptoObj.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const bits = await cryptoObj.subtle.deriveBits(
    { name: 'PBKDF2', salt: saltBytes, iterations, hash: 'SHA-256' },
    keyMaterial,
    256,
  );
  return bytesToHex(new Uint8Array(bits));
}

export async function hashPassword(password) {
  const cryptoObj = getCrypto();
  const salt = new Uint8Array(SALT_BYTES);
  cryptoObj.getRandomValues(salt);
  const derived = await derivePbkdf2(password, salt, PBKDF2_ITERATIONS);
  return `pbkdf2$${PBKDF2_ITERATIONS}$${bytesToHex(salt)}$${derived}`;
}

export async function verifyPassword(password, storedHash) {
  if (typeof storedHash !== 'string') return { valid: false, needsUpgrade: false };

  if (storedHash.startsWith('pbkdf2$')) {
    const parts = storedHash.split('$');
    if (parts.length !== 4) return { valid: false, needsUpgrade: false };
    const iterations = Number(parts[1]);
    const saltHex = parts[2];
    const expectedHex = parts[3];
    if (
      !Number.isInteger(iterations) ||
      iterations < 10_000 ||
      !/^[0-9a-f]{32}$/i.test(saltHex) ||
      !/^[0-9a-f]{64}$/i.test(expectedHex)
    ) {
      return { valid: false, needsUpgrade: false };
    }
    const derived = await derivePbkdf2(password, hexToBytes(saltHex), iterations);
    return { valid: timingSafeEqualHex(derived, expectedHex), needsUpgrade: false };
  }

  // Поддержка старых записей ИДЗ1 (SHA-256) с прозрачным обновлением на PBKDF2 при входе.
  if (/^[0-9a-f]{64}$/i.test(storedHash)) {
    const legacy = await legacySha256(password);
    const valid = timingSafeEqualHex(legacy, storedHash.toLowerCase());
    return { valid, needsUpgrade: valid };
  }

  return { valid: false, needsUpgrade: false };
}

const wait = (ms) => new Promise((resolve) => globalThis.setTimeout(resolve, ms));

function createUserId() {
  const cryptoObj = globalThis.crypto;
  if (cryptoObj?.randomUUID) {
    return `u-${cryptoObj.randomUUID()}`;
  }
  const bytes = new Uint8Array(12);
  cryptoObj.getRandomValues(bytes);
  return `u-${bytesToHex(bytes)}`;
}

// Публичные данные пользователя — без хеша пароля.
function toPublicUser({ id, name, email }) {
  return { id, name, email };
}

function validateEmail(email) {
  if (!email || email.length > EMAIL_MAX || !EMAIL_RE.test(email)) {
    throw new AuthError('email', 'Неверный формат email. Пример: lentyai@office.ru');
  }
}

function validatePassword(password) {
  if (typeof password !== 'string' || password.length < PASSWORD_MIN) {
    throw new AuthError('password', `Пароль — не короче ${PASSWORD_MIN} символов.`);
  }
  if (password.length > PASSWORD_MAX) {
    throw new AuthError('password', `Пароль — не длиннее ${PASSWORD_MAX} символов.`);
  }
}

function checkLockout(email) {
  const record = failedAttempts.get(email);
  if (!record) return;
  if (record.lockedUntil && Date.now() < record.lockedUntil) {
    throw new AuthError(
      'form',
      'Слишком много неудачных попыток входа. Повторите через 30 секунд.',
    );
  }
  if (record.lockedUntil && Date.now() >= record.lockedUntil) {
    failedAttempts.delete(email);
  }
}

function registerFailure(email) {
  const prev = failedAttempts.get(email) ?? { count: 0, lockedUntil: 0 };
  const nextCount = prev.count + 1;
  failedAttempts.set(email, {
    count: nextCount,
    lockedUntil: nextCount >= MAX_FAILED_ATTEMPTS ? Date.now() + LOCKOUT_MS : 0,
  });
}

function signIn(user) {
  migrateLegacyState(user.id);
  saveSession(user.id);
  return toPublicUser(user);
}

export async function register({ name, email, password }, { delayMs = CHECK_DELAY_MS } = {}) {
  if (delayMs > 0) await wait(delayMs);
  const cleanName = String(name ?? '').trim().replace(/\s+/g, ' ');
  const cleanEmail = normalizeEmail(email);
  if (!cleanName) throw new AuthError('name', 'Укажите имя — отделу нужно знать, кого хвалить.');
  if (cleanName.length > NAME_MAX) {
    throw new AuthError('name', `Имя — не длиннее ${NAME_MAX} символов.`);
  }
  validateEmail(cleanEmail);
  validatePassword(password);

  const users = loadUsers();
  if (users.some((u) => u.email === cleanEmail)) {
    throw new AuthError('email', 'Этот email уже зарегистрирован. Войдите во вкладке «Вход».');
  }
  const user = {
    id: createUserId(),
    name: cleanName,
    email: cleanEmail,
    passwordHash: await hashPassword(password),
    createdAt: new Date().toISOString(),
  };
  saveUsers([...users, user]);
  failedAttempts.delete(cleanEmail);
  return signIn(user);
}

export async function login({ email, password }, { delayMs = CHECK_DELAY_MS } = {}) {
  if (delayMs > 0) await wait(delayMs);
  const cleanEmail = normalizeEmail(email);
  validateEmail(cleanEmail);
  validatePassword(password);
  checkLockout(cleanEmail);

  const users = loadUsers();
  const userIndex = users.findIndex((u) => u.email === cleanEmail);
  if (userIndex === -1) {
    // Фиктивное вычисление PBKDF2 выравнивает время ответа и не раскрывает наличие аккаунта.
    await derivePbkdf2(password, hexToBytes(DUMMY_SALT_HEX), PBKDF2_ITERATIONS);
    registerFailure(cleanEmail);
    throw new AuthError('password', 'Неверный email или пароль.');
  }

  const user = users[userIndex];
  const { valid, needsUpgrade } = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    registerFailure(cleanEmail);
    throw new AuthError('password', 'Неверный email или пароль.');
  }

  failedAttempts.delete(cleanEmail);

  // Прозрачное обновление устаревшего SHA-256 на PBKDF2 с солью.
  if (needsUpgrade) {
    const upgraded = [...users];
    upgraded[userIndex] = { ...user, passwordHash: await hashPassword(password) };
    saveUsers(upgraded);
  }

  return signIn(user);
}

export function logout() {
  clearSession();
}

// Вошедший пользователь по сессии или null (сессии нет / пользователь удалён).
export function getCurrentUser() {
  const session = loadSession();
  if (!session) return null;
  const user = loadUsers().find((u) => u.id === session.userId);
  if (!user) {
    clearSession();
    return null;
  }
  return toPublicUser(user);
}
