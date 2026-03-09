import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { mkdir } from 'fs/promises';
import { hashPassword } from '../utils/password.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Database file path
const dbPath = process.env.DB_PATH || join(__dirname, '..', 'data', 'hotel_booking.db');

async function migrate() {
  let db;
  
  try {
    // Ensure data directory exists
    const dataDir = join(__dirname, '..', 'data');
    await mkdir(dataDir, { recursive: true });

    // Create or open database
    db = new Database(dbPath);
    console.log('✅ Connected to SQLite database');

    // Enable foreign keys and WAL mode
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');

    // Create users table
    const createUsersTableQuery = `
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        role TEXT DEFAULT 'admin',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `;

    db.exec(createUsersTableQuery);
    console.log('✅ Users table created/verified');

    // Create trigger to update updated_at on users table
    const updateUsersTrigger = `
      CREATE TRIGGER IF NOT EXISTS update_users_timestamp 
      AFTER UPDATE ON users
      BEGIN
        UPDATE users SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
      END
    `;
    db.exec(updateUsersTrigger);

    // Create hotels table
    const createHotelsTableQuery = `
      CREATE TABLE IF NOT EXISTS hotels (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        address TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `;

    db.exec(createHotelsTableQuery);
    console.log('✅ Hotels table created/verified');

    // Create trigger to update updated_at on hotels table
    const updateHotelsTrigger = `
      CREATE TRIGGER IF NOT EXISTS update_hotels_timestamp 
      AFTER UPDATE ON hotels
      BEGIN
        UPDATE hotels SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
      END
    `;
    db.exec(updateHotelsTrigger);

    // Create / update default users
    const upsertStmt = db.prepare(`
      INSERT INTO users (username, password, role)
      VALUES (?, ?, ?)
      ON CONFLICT(username) DO UPDATE SET
        password = excluded.password,
        role = excluded.role
    `);

    const adminHashed = await hashPassword('admin@123');
    upsertStmt.run('admin', adminHashed, 'admin');
    console.log('✅ Default admin user ensured (username: admin, password: admin@123)');

    const userHashed = await hashPassword('user@123');
    upsertStmt.run('user', userHashed, 'user');
    console.log('✅ Default regular user ensured (username: user, password: user@123)');

    console.log('\n🎉 Database migration completed successfully!');
    console.log(`📁 Database file: ${dbPath}`);
    
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  } finally {
    if (db) {
      db.close();
    }
  }
}

migrate();
