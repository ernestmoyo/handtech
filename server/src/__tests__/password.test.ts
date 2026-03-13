import { describe, it, expect } from 'vitest';
import { hashPassword, comparePassword } from '../utils/password.js';

describe('Password Utils', () => {
  it('hashes a password and verifies it', async () => {
    const password = 'Handtech2026!';
    const hash = await hashPassword(password);

    expect(hash).not.toBe(password);
    expect(hash.length).toBeGreaterThan(50);

    const isValid = await comparePassword(password, hash);
    expect(isValid).toBe(true);
  });

  it('rejects wrong password', async () => {
    const hash = await hashPassword('CorrectPassword');
    const isValid = await comparePassword('WrongPassword', hash);
    expect(isValid).toBe(false);
  });

  it('produces different hashes for same password', async () => {
    const hash1 = await hashPassword('SamePassword');
    const hash2 = await hashPassword('SamePassword');
    expect(hash1).not.toBe(hash2); // bcrypt salts should differ
  });
});
