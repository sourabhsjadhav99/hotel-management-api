import { describe, it, expect } from '@jest/globals';
import { generateToken, verifyToken } from '../../utils/jwt.js';

describe('JWT Utils', () => {
  describe('generateToken', () => {
    it('should generate a valid token', () => {
      const payload = { userId: 1, username: 'test', role: 'admin' };
      const token = generateToken(payload);
      
      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.split('.')).toHaveLength(3); // JWT has 3 parts
    });
  });

  describe('verifyToken', () => {
    it('should verify a valid token', () => {
      const payload = { userId: 1, username: 'test', role: 'admin' };
      const token = generateToken(payload);
      const decoded = verifyToken(token);
      
      expect(decoded).not.toBeNull();
      expect(decoded.userId).toBe(1);
      expect(decoded.username).toBe('test');
      expect(decoded.role).toBe('admin');
    });

    it('should return null for invalid token', () => {
      const decoded = verifyToken('invalid.token.here');
      expect(decoded).toBeNull();
    });

    it('should return null for empty token', () => {
      const decoded = verifyToken('');
      expect(decoded).toBeNull();
    });
  });
});

