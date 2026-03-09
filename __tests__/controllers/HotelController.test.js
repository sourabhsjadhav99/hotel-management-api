import { describe, it, expect, beforeAll, afterAll, beforeEach, jest } from '@jest/globals';
import HotelController from '../../controllers/HotelController.js';
import Hotel from '../../models/Hotel.js';
import { setupTestDB, cleanupTestDB, getTestDB } from '../setup.js';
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

describe('HotelController', () => {
  let req, res;

  beforeEach(() => {
    testDb.exec('DELETE FROM hotels');
    
    req = {
      body: {},
      params: {}
    };
    
    res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis()
    };
  });

  describe('getAll', () => {
    it('should return empty array when no hotels exist', () => {
      HotelController.getAll(req, res);
      
      expect(res.json).toHaveBeenCalledWith([]);
    });

    it('should return all hotels', () => {
      Hotel.create('Hotel 1', 'Address 1');
      Hotel.create('Hotel 2', 'Address 2');
      
      HotelController.getAll(req, res);
      
      expect(res.json).toHaveBeenCalled();
      const hotels = res.json.mock.calls[0][0];
      expect(hotels).toHaveLength(2);
    });
  });

  describe('getById', () => {
    it('should return 400 for invalid ID', () => {
      req.params.id = 'invalid';
      
      HotelController.getById(req, res);
      
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ error: 'Invalid hotel ID' });
    });

    it('should return 404 for non-existent hotel', () => {
      req.params.id = '999';
      
      HotelController.getById(req, res);
      
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ error: 'Hotel not found' });
    });

    it('should return hotel by id', () => {
      const hotel = Hotel.create('Test Hotel', 'Test Address');
      req.params.id = hotel.id.toString();
      
      HotelController.getById(req, res);
      
      expect(res.json).toHaveBeenCalled();
      const returnedHotel = res.json.mock.calls[0][0];
      expect(returnedHotel.name).toBe('Test Hotel');
    });
  });

  describe('create', () => {
    it('should return 400 when name is missing', () => {
      req.body = { address: 'Address' };
      
      HotelController.create(req, res);
      
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ error: 'Name and address are required' });
    });

    it('should return 400 when address is missing', () => {
      req.body = { name: 'Hotel' };
      
      HotelController.create(req, res);
      
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ error: 'Name and address are required' });
    });

    it('should create a new hotel', () => {
      req.body = { name: 'New Hotel', address: 'New Address' };
      
      HotelController.create(req, res);
      
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalled();
      const hotel = res.json.mock.calls[0][0];
      expect(hotel.name).toBe('New Hotel');
      expect(hotel.address).toBe('New Address');
    });
  });

  describe('update', () => {
    it('should return 400 for invalid ID', () => {
      req.params.id = 'invalid';
      req.body = { name: 'Hotel', address: 'Address' };
      
      HotelController.update(req, res);
      
      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('should return 404 for non-existent hotel', () => {
      req.params.id = '999';
      req.body = { name: 'Hotel', address: 'Address' };
      
      HotelController.update(req, res);
      
      expect(res.status).toHaveBeenCalledWith(404);
    });

    it('should update existing hotel', () => {
      const hotel = Hotel.create('Original', 'Original Address');
      req.params.id = hotel.id.toString();
      req.body = { name: 'Updated', address: 'Updated Address' };
      
      HotelController.update(req, res);
      
      expect(res.json).toHaveBeenCalled();
      const updated = res.json.mock.calls[0][0];
      expect(updated.name).toBe('Updated');
      expect(updated.address).toBe('Updated Address');
    });
  });

  describe('delete', () => {
    it('should return 400 for invalid ID', () => {
      req.params.id = 'invalid';
      
      HotelController.delete(req, res);
      
      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('should return 404 for non-existent hotel', () => {
      req.params.id = '999';
      
      HotelController.delete(req, res);
      
      expect(res.status).toHaveBeenCalledWith(404);
    });

    it('should delete existing hotel', () => {
      const hotel = Hotel.create('To Delete', 'Address');
      req.params.id = hotel.id.toString();
      
      HotelController.delete(req, res);
      
      expect(res.json).toHaveBeenCalledWith({ success: true, message: 'Hotel deleted' });
    });
  });
});

