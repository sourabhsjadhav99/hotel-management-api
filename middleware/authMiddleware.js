import { verifyToken } from '../utils/jwt.js';

/**
 * Authentication middleware - verifies JWT token
 * Priority: HttpOnly cookie, then Authorization header (for compatibility)
 */
export function requireAuth(req, res, next) {
  try {
    let token = null;

    // 1) Try HttpOnly cookie
    if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    // 2) Fallback to Authorization header (Bearer token)
    if (!token) {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.substring(7);
      }
    }

    if (!token) {
      return res.status(401).json({ error: 'Unauthorized - No token provided' });
    }

    const decoded = verifyToken(token);

    if (!decoded) {
      return res.status(401).json({ error: 'Unauthorized - Invalid token' });
    }

    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Unauthorized - Token verification failed' });
  }
}

/**
 * Authorization middleware - allows only admin users
 */
export function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden - Admins only' });
  }

  next();
}
