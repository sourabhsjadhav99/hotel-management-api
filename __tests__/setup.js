// Test setup - runs before all tests
import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { mkdirSync, unlinkSync, existsSync } from 'fs';
import { hashPassword } from '../utils/password.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Test database path
export const TEST_DB_PATH = join(__dirname, '..', 'test_data', 'test_hotel_booking.db');

// Setup test database
export async function setupTestDB() {
  // Ensure test data directory exists
  const testDataDir = join(__dirname, '..', 'test_data');
  mkdirSync(testDataDir, { recursive: true });

  // Remove existing test database if it exists
  if (existsSync(TEST_DB_PATH)) {
    try {
      unlinkSync(TEST_DB_PATH);
    } catch (e) {
      // Ignore if file is locked
    }
  }

  // Remove WAL and SHM files
  const walFile = TEST_DB_PATH + '-wal';
  const shmFile = TEST_DB_PATH + '-shm';
  if (existsSync(walFile)) {
    try {
      unlinkSync(walFile);
    } catch (e) {}
  }
  if (existsSync(shmFile)) {
    try {
      unlinkSync(shmFile);
    } catch (e) {}
  }

  // Create new test database (no WAL to avoid locking across jest workers)
  const db = new Database(TEST_DB_PATH);
  db.pragma('foreign_keys = ON');

  // Create users table
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      role TEXT DEFAULT 'admin',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create hotels table
  db.exec(`
    CREATE TABLE IF NOT EXISTS hotels (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      address TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create test admin user
  const hashedPassword = await hashPassword('admin');
  db.prepare('INSERT OR IGNORE INTO users (username, password, role) VALUES (?, ?, ?)')
    .run('admin', hashedPassword, 'admin');

  db.close();
  return TEST_DB_PATH;
}

// Get test database instance
export function getTestDB() {
  return new Database(TEST_DB_PATH);
}

// Cleanup test database
export function cleanupTestDB() {
  try {
    if (existsSync(TEST_DB_PATH)) {
      unlinkSync(TEST_DB_PATH);
    }
    
    // Also remove WAL and SHM files
    const walFile = TEST_DB_PATH + '-wal';
    const shmFile = TEST_DB_PATH + '-shm';
    if (existsSync(walFile)) unlinkSync(walFile);
    if (existsSync(shmFile)) unlinkSync(shmFile);
  } catch (e) {
    // Ignore cleanup errors
  }
}
