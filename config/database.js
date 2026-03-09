import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { mkdirSync } from 'fs';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Database file path
const dbPath = process.env.DB_PATH || join(__dirname, '..', 'data', 'hotel_booking.db');

let dbInstance;

function createDbConnection(path) {
  // Ensure data directory exists
  const dataDir = dirname(path);
  try {
    mkdirSync(dataDir, { recursive: true });
  } catch {
    // ignore
  }

  const db = new Database(path);

  // Enable foreign keys and WAL mode for better performance
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  return db;
}

export function getDb() {
  if (!dbInstance) {
    dbInstance = createDbConnection(dbPath);
  }
  return dbInstance;
}

// Used by unit tests to inject an in-memory or test-file database
export function setDbForTests(db) {
  dbInstance = db;
}

export function closeDb() {
  if (dbInstance) {
    try {
      dbInstance.close();
    } catch {
      // ignore
    }
    dbInstance = undefined;
  }
}

// Test connection
export function testConnection() {
  try {
    getDb().prepare('SELECT 1').get();
    console.log('Database connected successfully');
    return true;
  } catch (error) {
    console.error('Database connection failed:', error.message);
    return false;
  }
}

export default getDb;
