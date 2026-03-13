import { describe, it, expect } from 'vitest';
import { loginSchema, registerSchema, changePasswordSchema } from '../validators/auth.schema.js';

describe('Auth Schemas', () => {
  describe('loginSchema', () => {
    it('accepts valid login data', () => {
      const result = loginSchema.safeParse({
        email: 'admin@handtech.co.za',
        password: 'Handtech2026!',
      });
      expect(result.success).toBe(true);
    });

    it('rejects invalid email', () => {
      const result = loginSchema.safeParse({
        email: 'not-an-email',
        password: 'Handtech2026!',
      });
      expect(result.success).toBe(false);
    });

    it('rejects short password', () => {
      const result = loginSchema.safeParse({
        email: 'admin@handtech.co.za',
        password: '12345',
      });
      expect(result.success).toBe(false);
    });

    it('rejects missing fields', () => {
      expect(loginSchema.safeParse({}).success).toBe(false);
      expect(loginSchema.safeParse({ email: 'a@b.com' }).success).toBe(false);
      expect(loginSchema.safeParse({ password: '123456' }).success).toBe(false);
    });
  });

  describe('registerSchema', () => {
    it('accepts valid registration data', () => {
      const result = registerSchema.safeParse({
        email: 'new@handtech.co.za',
        password: 'StrongPass1!',
        firstName: 'John',
        lastName: 'Doe',
        role: 'TECHNICIAN',
      });
      expect(result.success).toBe(true);
    });

    it('defaults role to TECHNICIAN', () => {
      const result = registerSchema.safeParse({
        email: 'new@handtech.co.za',
        password: 'StrongPass1!',
        firstName: 'John',
        lastName: 'Doe',
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.role).toBe('TECHNICIAN');
      }
    });

    it('rejects invalid role', () => {
      const result = registerSchema.safeParse({
        email: 'new@handtech.co.za',
        password: 'StrongPass1!',
        firstName: 'John',
        lastName: 'Doe',
        role: 'SUPERADMIN',
      });
      expect(result.success).toBe(false);
    });

    it('rejects missing required fields', () => {
      expect(
        registerSchema.safeParse({
          email: 'a@b.com',
          password: '123456',
        }).success
      ).toBe(false);
    });
  });

  describe('changePasswordSchema', () => {
    it('accepts valid password change', () => {
      const result = changePasswordSchema.safeParse({
        oldPassword: 'OldPass1!',
        newPassword: 'NewPass1!',
      });
      expect(result.success).toBe(true);
    });

    it('rejects short new password', () => {
      const result = changePasswordSchema.safeParse({
        oldPassword: 'OldPass1!',
        newPassword: '12345',
      });
      expect(result.success).toBe(false);
    });
  });
});
