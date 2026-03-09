import User from '../models/User.js';
import { generateToken } from '../utils/jwt.js';

class AuthController {
  // Login
  static async login(req, res) {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json({ success: false, error: 'Username and password are required' });
      }

      console.log(`Login attempt for username: ${username}`);

      // Verify credentials using User model
      const isValid = await User.verifyPassword(username, password);

      console.log(`Password verification result: ${isValid}`);

      if (isValid) {
        const user = User.findByUsername(username);
        
        // Generate JWT token
        const token = generateToken({
          userId: user.id,
          username: user.username,
          role: user.role
        });

        // Set HttpOnly cookie
        res.cookie('token', token, {
          httpOnly: true,
          sameSite: 'lax',
          secure: false, // set to true when using HTTPS in production
          maxAge: 24 * 60 * 60 * 1000, // 1 day
        });

        return res.json({
          success: true,
          message: 'Login successful',
          user: {
            id: user.id,
            username: user.username,
            role: user.role
          }
        });
      }

      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    } catch (error) {
      console.error('Login error:', error);
      return res.status(500).json({ error: 'Login failed' });
    }
  }

  // Logout
  static async logout(req, res) {
    try {
      res.clearCookie('token', {
        httpOnly: true,
        sameSite: 'lax',
        secure: false
      });
      return res.json({ success: true, message: 'Logout successful' });
    } catch (error) {
      return res.status(500).json({ error: 'Logout failed' });
    }
  }

  // Check auth status (verify token)
  static async getAuthStatus(req, res) {
    try {
      return res.json({ 
        authenticated: true,
        user: req.user 
      });
    } catch (error) {
      return res.status(500).json({ error: 'Failed to check auth status' });
    }
  }

  // Signup
  static async signup(req, res) {
    try {
      const { username, password, role } = req.body;

      if (!username || !password) {
        return res.status(400).json({ success: false, error: 'Username and password are required' });
      }

      // Allow only 'admin' or 'user' roles, default to 'user'
      const normalizedRole = role === 'admin' ? 'admin' : 'user';

      // Check if username already exists
      const existing = User.findByUsername(username);
      if (existing) {
        return res.status(409).json({ success: false, error: 'Username already exists' });
      }

      // Create user
      const newUser = await User.createUser(username, password, normalizedRole);

      // Issue token immediately after signup
      const token = generateToken({
        userId: newUser.id,
        username: newUser.username,
        role: newUser.role,
      });

      // Set HttpOnly cookie
      res.cookie('token', token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: false,
        maxAge: 24 * 60 * 60 * 1000,
      });

      return res.status(201).json({
        success: true,
        message: 'Signup successful',
        user: {
          id: newUser.id,
          username: newUser.username,
          role: newUser.role,
        },
      });
    } catch (error) {
      console.error('Signup error:', error);
      const message = error.message === 'Username already exists' ? error.message : 'Signup failed';
      const status = error.message === 'Username already exists' ? 409 : 500;
      return res.status(status).json({ success: false, error: message });
    }
  }
}

export default AuthController;
