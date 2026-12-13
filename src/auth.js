// Mock-вход: без сервера и внешних систем. Пользователи и сессия лежат в localStorage
// (через src/storage.js). Это прототип: настоящей проверки личности нет (см. ARCHITECTURE.md).
import {
  clearSession,
  loadSession,
  loadUsers,
  migrateLegacyState,
  saveSession,
  saveUsers,
} from './storage.js';

export const PASSWORD_MIN = 6;
export const CHECK_DELAY_MS = 700;

// Ошибка с полем формы, под которым её показать.
export class AuthError extends Error {
  constructor(field, message) {
    super(message);
    this.field = field;
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

// SHA-256 через Web Crypto. Это не защита: хеш без соли лежит в том же браузере
// и подбирается по словарю, но пароль хотя бы не виден открытым текстом.
async function hashPassword(password) {
  const bytes = new TextEncoder().encode(password);
  const digest = await window.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

function createUserId() {
  return `u-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

// Публичные данные пользователя — без хеша пароля.
function toPublicUser({ id, name, email }) {
  return { id, name, email };
}

function validateEmail(email) {
  if (!EMAIL_RE.test(email)) {
    throw new AuthError('email', 'Неверный формат email. Пример: lentyai@office.ru');
  }
}

function validatePassword(password) {
  if (password.length < PASSWORD_MIN) {
    throw new AuthError('password', `Пароль — не короче ${PASSWORD_MIN} символов.`);
  }
}

function signIn(user) {
  migrateLegacyState(user.id);
  saveSession(user.id);
  return toPublicUser(user);
}

export async function register({ name, email, password }) {
  await wait(CHECK_DELAY_MS);
  const cleanName = name.trim().replace(/\s+/g, ' ');
  const cleanEmail = normalizeEmail(email);
  if (!cleanName) throw new AuthError('name', 'Укажите имя — отделу нужно знать, кого хвалить.');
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
  return signIn(user);
}

export async function login({ email, password }) {
  await wait(CHECK_DELAY_MS);
  const cleanEmail = normalizeEmail(email);
  validateEmail(cleanEmail);
  validatePassword(password);

  const user = loadUsers().find((u) => u.email === cleanEmail);
  if (!user) {
    throw new AuthError('email', 'Сотрудник с таким email не найден. Зарегистрируйтесь.');
  }
  if (user.passwordHash !== (await hashPassword(password))) {
    throw new AuthError('password', 'Неверный пароль.');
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
