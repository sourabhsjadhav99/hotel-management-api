import { describe, it, expect, jest } from '@jest/globals';
import { requireAuth, requireAdmin } from '../../middleware/authMiddleware.js';
import { generateToken } from '../../utils/jwt.js';

describe('Auth Middleware', () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      headers: {},
      cookies: {},
      user: null
    };
    
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    
    next = jest.fn();
  });

  describe('requireAuth', () => {
    it('should return 401 when no token is provided', () => {
      req.headers.authorization = undefined;
      
      requireAuth(req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ error: 'Unauthorized - No token provided' });
      expect(next).not.toHaveBeenCalled();
    });

    it('should return 401 when token does not start with Bearer', () => {
      req.headers.authorization = 'Invalid token';
      
      requireAuth(req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ error: 'Unauthorized - No token provided' });
    });

    it('should return 401 for invalid token', () => {
      req.headers.authorization = 'Bearer invalid.token.here';
      
      requireAuth(req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ error: 'Unauthorized - Invalid token' });
      expect(next).not.toHaveBeenCalled();
    });

    it('should call next for valid token from Authorization header', () => {
      const payload = { userId: 1, username: 'test', role: 'admin' };
      const token = generateToken(payload);
      req.headers.authorization = `Bearer ${token}`;
      
      requireAuth(req, res, next);
      
      expect(next).toHaveBeenCalled();
      expect(req.user).toBeDefined();
      expect(req.user.userId).toBe(1);
      expect(req.user.username).toBe('test');
    });

    it('should call next for valid token from HttpOnly cookie', () => {
      const payload = { userId: 2, username: 'cookie-user', role: 'user' };
      const token = generateToken(payload);
      req.cookies.token = token;

      requireAuth(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(req.user).toBeDefined();
      expect(req.user.userId).toBe(2);
      expect(req.user.username).toBe('cookie-user');
    });
  });

  describe('requireAdmin', () => {
    it('should return 401 when user is missing', () => {
      req.user = null;

      requireAdmin(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ error: 'Unauthorized' });
      expect(next).not.toHaveBeenCalled();
    });

    it('should return 403 when user is not admin', () => {
      req.user = { userId: 1, username: 'test', role: 'user' };

      requireAdmin(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({ error: 'Forbidden - Admins only' });
      expect(next).not.toHaveBeenCalled();
    });

    it('should call next when user is admin', () => {
      req.user = { userId: 1, username: 'admin', role: 'admin' };

      requireAdmin(req, res, next);

      expect(next).toHaveBeenCalled();
    });
  });
});

