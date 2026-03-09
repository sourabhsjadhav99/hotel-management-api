import { describe, it, expect, beforeAll, afterAll, beforeEach } from '@jest/globals';
import { setupTestDB, cleanupTestDB, getTestDB } from '../setup.js';
import { setDbForTests } from '../../config/database.js';
import Hotel from '../../models/Hotel.js';

let testDb;

beforeAll(async () => {
  await setupTestDB();
  testDb = getTestDB();
  setDbForTests(testDb);
});

afterAll(() => {
  if (testDb) {
    testDb.close();
  }
  cleanupTestDB();
});

describe('Hotel Model', () => {
  beforeEach(() => {
    // Clear hotels table before each test
    testDb.exec('DELETE FROM hotels');
  });

  describe('findAll', () => {
    it('should return empty array when no hotels exist', () => {
      const hotels = Hotel.findAll();
      expect(hotels).toEqual([]);
    });

    it('should return all hotels', () => {
      // Insert test hotels
      testDb.prepare('INSERT INTO hotels (name, address) VALUES (?, ?)')
        .run('Test Hotel 1', 'Test Address 1');
      testDb.prepare('INSERT INTO hotels (name, address) VALUES (?, ?)')
        .run('Test Hotel 2', 'Test Address 2');

      const hotels = Hotel.findAll();
      expect(hotels).toHaveLength(2);
      expect(hotels[0].name).toBe('Test Hotel 1');
      expect(hotels[1].name).toBe('Test Hotel 2');
    });
  });

  describe('findById', () => {
    it('should return null for non-existent hotel', () => {
      const hotel = Hotel.findById(999);
      expect(hotel).toBeNull();
    });

    it('should return hotel by id', () => {
      const result = testDb.prepare('INSERT INTO hotels (name, address) VALUES (?, ?)')
        .run('Test Hotel', 'Test Address');
      const id = result.lastInsertRowid;

      const hotel = Hotel.findById(id);
      expect(hotel).not.toBeNull();
      expect(hotel.name).toBe('Test Hotel');
      expect(hotel.address).toBe('Test Address');
    });
  });

  describe('create', () => {
    it('should create a new hotel', () => {
      const hotel = Hotel.create('New Hotel', 'New Address');
      
      expect(hotel).not.toBeNull();
      expect(hotel.name).toBe('New Hotel');
      expect(hotel.address).toBe('New Address');
      expect(hotel.id).toBeDefined();
    });

    it('should trim whitespace from name and address', () => {
      const hotel = Hotel.create('  Trimmed Hotel  ', '  Trimmed Address  ');
      
      expect(hotel.name).toBe('Trimmed Hotel');
      expect(hotel.address).toBe('Trimmed Address');
    });
  });

  describe('update', () => {
    it('should return null for non-existent hotel', () => {
      const hotel = Hotel.update(999, 'Updated Name', 'Updated Address');
      expect(hotel).toBeNull();
    });

    it('should update existing hotel', () => {
      const result = testDb.prepare('INSERT INTO hotels (name, address) VALUES (?, ?)')
        .run('Original Hotel', 'Original Address');
      const id = result.lastInsertRowid;

      const updated = Hotel.update(id, 'Updated Hotel', 'Updated Address');
      
      expect(updated).not.toBeNull();
      expect(updated.name).toBe('Updated Hotel');
      expect(updated.address).toBe('Updated Address');
      expect(updated.id).toBe(id);
    });
  });

  describe('delete', () => {
    it('should return false for non-existent hotel', () => {
      const deleted = Hotel.delete(999);
      expect(deleted).toBe(false);
    });

    it('should delete existing hotel', () => {
      const result = testDb.prepare('INSERT INTO hotels (name, address) VALUES (?, ?)')
        .run('To Delete', 'Address');
      const id = result.lastInsertRowid;

      const deleted = Hotel.delete(id);
      expect(deleted).toBe(true);

      const hotel = Hotel.findById(id);
      expect(hotel).toBeNull();
    });
  });
});
