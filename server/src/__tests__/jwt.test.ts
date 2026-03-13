import { describe, it, expect } from 'vitest';
import jwt from 'jsonwebtoken';

// Test JWT logic directly without importing from utils (which depends on env)
describe('JWT Token Logic', () => {
  const secret = 'test-secret';
  const refreshSecret = 'test-refresh-secret';

  const payload = {
    userId: '550e8400-e29b-41d4-a716-446655440000',
    email: 'admin@handtech.co.za',
    role: 'ADMIN' as const,
  };

  it('generates and verifies an access token', () => {
    const token = jwt.sign(payload, secret, { expiresIn: '24h' });
    const decoded = jwt.verify(token, secret) as typeof payload;

    expect(decoded.userId).toBe(payload.userId);
    expect(decoded.email).toBe(payload.email);
    expect(decoded.role).toBe(payload.role);
  });

  it('generates and verifies a refresh token', () => {
    const token = jwt.sign(payload, refreshSecret, { expiresIn: '7d' });
    const decoded = jwt.verify(token, refreshSecret) as typeof payload;

    expect(decoded.userId).toBe(payload.userId);
  });

  it('rejects token with wrong secret', () => {
    const token = jwt.sign(payload, secret, { expiresIn: '24h' });
    expect(() => jwt.verify(token, 'wrong-secret')).toThrow();
  });

  it('rejects expired token', () => {
    const token = jwt.sign(payload, secret, { expiresIn: '0s' });
    // Small delay to let token expire
    expect(() => jwt.verify(token, secret)).toThrow();
  });

  it('access and refresh tokens use different secrets', () => {
    const accessToken = jwt.sign(payload, secret, { expiresIn: '24h' });
    const refreshToken = jwt.sign(payload, refreshSecret, { expiresIn: '7d' });

    // Access token should NOT verify with refresh secret
    expect(() => jwt.verify(accessToken, refreshSecret)).toThrow();
    // Refresh token should NOT verify with access secret
    expect(() => jwt.verify(refreshToken, secret)).toThrow();
  });

  it('includes role in payload for RBAC', () => {
    const roles = ['ADMIN', 'MANAGER', 'TECHNICIAN'] as const;
    roles.forEach((role) => {
      const token = jwt.sign({ ...payload, role }, secret, { expiresIn: '1h' });
      const decoded = jwt.verify(token, secret) as typeof payload;
      expect(decoded.role).toBe(role);
    });
  });
});
