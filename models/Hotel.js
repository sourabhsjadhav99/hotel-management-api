import { getDb } from '../config/database.js';

class Hotel {
  // Get all hotels
  static findAll() {
    try {
      const stmt = getDb().prepare('SELECT * FROM hotels ORDER BY id ASC');
      return stmt.all();
    } catch (error) {
      throw new Error(`Failed to fetch hotels: ${error.message}`);
    }
  }

  // Get hotel by ID
  static findById(id) {
    try {
      const stmt = getDb().prepare('SELECT * FROM hotels WHERE id = ?');
      return stmt.get(id) || null;
    } catch (error) {
      throw new Error(`Failed to fetch hotel: ${error.message}`);
    }
  }

  // Create new hotel
  static create(name, address) {
    try {
      const stmt = getDb().prepare('INSERT INTO hotels (name, address) VALUES (?, ?)');
      const result = stmt.run(name.trim(), address.trim());
      return this.findById(result.lastInsertRowid);
    } catch (error) {
      throw new Error(`Failed to create hotel: ${error.message}`);
    }
  }

  // Update hotel
  static update(id, name, address) {
    try {
      const stmt = getDb().prepare('UPDATE hotels SET name = ?, address = ? WHERE id = ?');
      const result = stmt.run(name.trim(), address.trim(), id);
      
      if (result.changes === 0) {
        return null;
      }
      
      return this.findById(id);
    } catch (error) {
      throw new Error(`Failed to update hotel: ${error.message}`);
    }
  }

  // Delete hotel
  static delete(id) {
    try {
      const stmt = getDb().prepare('DELETE FROM hotels WHERE id = ?');
      const result = stmt.run(id);
      return result.changes > 0;
    } catch (error) {
      throw new Error(`Failed to delete hotel: ${error.message}`);
    }
  }
}

export default Hotel;

