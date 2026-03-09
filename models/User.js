import { getDb } from '../config/database.js';
import { hashPassword, comparePassword } from '../utils/password.js';

class User {
  // Get user by username
  static findByUsername(username) {
    try {
      const stmt = getDb().prepare('SELECT * FROM users WHERE username = ?');
      return stmt.get(username) || null;
    } catch (error) {
      throw new Error(`Failed to fetch user: ${error.message}`);
    }
  }

  // Create admin user (for initial setup)
  static async createAdmin(username, password) {
    try {
      const hashedPassword = await hashPassword(password);
      const stmt = getDb().prepare('INSERT INTO users (username, password, role) VALUES (?, ?, ?)');
      const result = stmt.run(username, hashedPassword, 'admin');
      return this.findById(result.lastInsertRowid);
    } catch (error) {
      throw new Error(`Failed to create admin user: ${error.message}`);
    }
  }

  // Create user with role (admin or user)
  static async createUser(username, password, role = 'user') {
    try {
      const normalizedRole = role === 'admin' ? 'admin' : 'user';
      const hashedPassword = await hashPassword(password);
      const stmt = getDb().prepare('INSERT INTO users (username, password, role) VALUES (?, ?, ?)');
      const result = stmt.run(username, hashedPassword, normalizedRole);
      return this.findById(result.lastInsertRowid);
    } catch (error) {
      if (error.message.includes('UNIQUE constraint failed')) {
        throw new Error('Username already exists');
      }
      throw new Error(`Failed to create user: ${error.message}`);
    }
  }

  // Get user by ID
  static findById(id) {
    try {
      const stmt = getDb().prepare('SELECT * FROM users WHERE id = ?');
      return stmt.get(id) || null;
    } catch (error) {
      throw new Error(`Failed to fetch user: ${error.message}`);
    }
  }

  // Verify password
  static async verifyPassword(username, password) {
    try {
      const user = this.findByUsername(username);
      if (!user) {
        return false;
      }
      return await comparePassword(password, user.password);
    } catch (error) {
      throw new Error(`Failed to verify password: ${error.message}`);
    }
  }
}

export default User;

