import { describe, expect, it } from 'vitest';
import {
  AuthError,
  getCurrentUser,
  hashPassword,
  login,
  logout,
  register,
  verifyPassword,
} from '../auth.js';
import { loadUsers, saveUsers } from '../storage.js';

describe('auth & security controls', () => {
  it('registers a user with salted PBKDF2 hash and unique salt per password', async () => {
    const user = await register(
      { name: 'Анна', email: 'Anna@Office.ru', password: 'password123' },
      { delayMs: 0 },
    );
    expect(user).toMatchObject({ name: 'Анна', email: 'anna@office.ru' });
    expect(user.passwordHash).toBeUndefined();
    expect(getCurrentUser()).toEqual(user);

    const stored = loadUsers()[0];
    expect(stored.passwordHash).toMatch(/^pbkdf2\$100000\$[0-9a-f]{32}\$[0-9a-f]{64}$/);

    const hashA = await hashPassword('same-secret');
    const hashB = await hashPassword('same-secret');
    expect(hashA).not.toBe(hashB);
    expect((await verifyPassword('same-secret', hashA)).valid).toBe(true);
    expect((await verifyPassword('wrong-secret', hashA)).valid).toBe(false);
  });

  it('prevents account enumeration by returning the same error for unknown email and wrong password', async () => {
    await register({ name: 'Анна', email: 'anna@office.ru', password: 'password123' }, { delayMs: 0 });
    logout();

    let unknownErr;
    try {
      await login({ email: 'nobody@office.ru', password: 'password123' }, { delayMs: 0 });
    } catch (e) {
      unknownErr = e;
    }

    let wrongPassErr;
    try {
      await login({ email: 'anna@office.ru', password: 'wrongpassword' }, { delayMs: 0 });
    } catch (e) {
      wrongPassErr = e;
    }

    expect(unknownErr).toBeInstanceOf(AuthError);
    expect(wrongPassErr).toBeInstanceOf(AuthError);
    expect(unknownErr.message).toBe(wrongPassErr.message);
    expect(unknownErr.field).toBe(wrongPassErr.field);
  });

  it('locks login after 5 consecutive failed attempts for the same email', async () => {
    await register({ name: 'Анна', email: 'lock@office.ru', password: 'password123' }, { delayMs: 0 });
    logout();

    for (let i = 0; i < 5; i += 1) {
      await expect(
        login({ email: 'lock@office.ru', password: 'wrongpassword' }, { delayMs: 0 }),
      ).rejects.toThrow('Неверный email или пароль.');
    }

    await expect(
      login({ email: 'lock@office.ru', password: 'password123' }, { delayMs: 0 }),
    ).rejects.toThrow(/Слишком много неудачных попыток/);
  });

  it('validates duplicate email, empty name, bad email format, and short password', async () => {
    await expect(
      register({ name: '   ', email: 'a@b.ru', password: 'password123' }, { delayMs: 0 }),
    ).rejects.toMatchObject({ field: 'name' });

    await expect(
      register({ name: 'Анна', email: 'not-an-email', password: 'password123' }, { delayMs: 0 }),
    ).rejects.toMatchObject({ field: 'email' });

    await expect(
      register({ name: 'Анна', email: 'a@b.ru', password: '123' }, { delayMs: 0 }),
    ).rejects.toMatchObject({ field: 'password' });

    await register({ name: 'Анна', email: 'dup@office.ru', password: 'password123' }, { delayMs: 0 });
    await expect(
      register({ name: 'Другая', email: 'DUP@office.ru', password: 'password123' }, { delayMs: 0 }),
    ).rejects.toMatchObject({ field: 'email' });
  });

  it('transparently upgrades legacy SHA-256 user hashes to PBKDF2 on login', async () => {
    const bytes = new TextEncoder().encode('legacyPass1');
    const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
    const legacyHex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');

    saveUsers([
      {
        id: 'u-legacy',
        name: 'Олдскул',
        email: 'legacy@office.ru',
        passwordHash: legacyHex,
        createdAt: '2026-11-22T12:00:00.000Z',
      },
    ]);

    const user = await login({ email: 'legacy@office.ru', password: 'legacyPass1' }, { delayMs: 0 });
    expect(user.id).toBe('u-legacy');

    const upgraded = loadUsers().find((u) => u.id === 'u-legacy');
    expect(upgraded.passwordHash).toMatch(/^pbkdf2\$100000\$/);
  });
});
