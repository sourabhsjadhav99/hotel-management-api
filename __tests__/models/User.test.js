import { describe, it, expect, beforeAll, afterAll, beforeEach } from '@jest/globals';
import User from '../../models/User.js';
import { setupTestDB, cleanupTestDB, getTestDB } from '../setup.js';
import { comparePassword } from '../../utils/password.js';
import { setDbForTests } from '../../config/database.js';

let testDb;

beforeAll(async () => {
  await setupTestDB();
  testDb = getTestDB();
  setDbForTests(testDb);
});

afterAll(() => {
  if (testDb) testDb.close();
  cleanupTestDB();
});

describe('User Model', () => {
  beforeEach(() => {
    // Clear users table except admin
    testDb.exec("DELETE FROM users WHERE username != 'admin'");
  });

  describe('findByUsername', () => {
    it('should return null for non-existent user', () => {
      const user = User.findByUsername('nonexistent');
      expect(user).toBeNull();
    });

    it('should return user by username', () => {
      const user = User.findByUsername('admin');
      expect(user).not.toBeNull();
      expect(user.username).toBe('admin');
      expect(user.role).toBe('admin');
    });
  });

  describe('findById', () => {
    it('should return null for non-existent user', () => {
      const user = User.findById(999);
      expect(user).toBeNull();
    });

    it('should return user by id', () => {
      const admin = User.findByUsername('admin');
      const user = User.findById(admin.id);
      
      expect(user).not.toBeNull();
      expect(user.username).toBe('admin');
    });
  });

  describe('verifyPassword', () => {
    it('should return false for non-existent user', async () => {
      const isValid = await User.verifyPassword('nonexistent', 'password');
      expect(isValid).toBe(false);
    });

    it('should return false for incorrect password', async () => {
      const isValid = await User.verifyPassword('admin', 'wrongpassword');
      expect(isValid).toBe(false);
    });

    it('should return true for correct password', async () => {
      const isValid = await User.verifyPassword('admin', 'admin');
      expect(isValid).toBe(true);
    });
  });

  describe('createAdmin', () => {
    it('should create a new admin user', async () => {
      const user = await User.createAdmin('testadmin', 'testpass');
      
      expect(user).not.toBeNull();
      expect(user.username).toBe('testadmin');
      expect(user.role).toBe('admin');
      
      // Verify password works
      const isValid = await comparePassword('testpass', user.password);
      expect(isValid).toBe(true);
    });
  });
});

