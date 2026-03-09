import Hotel from '../models/Hotel.js';

class HotelController {
  // Get all hotels
  static async getAll(req, res) {
    try {
      const hotels = Hotel.findAll();
      return res.json(hotels);
    } catch (error) {
      return res.status(500).json({ error: error.message || 'Failed to fetch hotels' });
    }
  }

  // Get single hotel by ID
  static async getById(req, res) {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        return res.status(400).json({ error: 'Invalid hotel ID' });
      }

      const hotel = Hotel.findById(id);

      if (!hotel) {
        return res.status(404).json({ error: 'Hotel not found' });
      }

      return res.json(hotel);
    } catch (error) {
      return res.status(500).json({ error: error.message || 'Failed to fetch hotel' });
    }
  }

  // Create new hotel
  static async create(req, res) {
    try {
      const { name, address } = req.body;

      // Validation
      if (!name || !address) {
        return res.status(400).json({ error: 'Name and address are required' });
      }

      if (typeof name !== 'string' || typeof address !== 'string') {
        return res.status(400).json({ error: 'Name and address must be strings' });
      }

      const hotel = Hotel.create(name, address);
      return res.status(201).json(hotel);
    } catch (error) {
      return res.status(500).json({ error: error.message || 'Failed to create hotel' });
    }
  }

  // Update hotel
  static async update(req, res) {
    try {
      const id = parseInt(req.params.id);
      const { name, address } = req.body;

      if (isNaN(id)) {
        return res.status(400).json({ error: 'Invalid hotel ID' });
      }

      // Validation
      if (!name || !address) {
        return res.status(400).json({ error: 'Name and address are required' });
      }

      if (typeof name !== 'string' || typeof address !== 'string') {
        return res.status(400).json({ error: 'Name and address must be strings' });
      }

      const hotel = Hotel.update(id, name, address);

      if (!hotel) {
        return res.status(404).json({ error: 'Hotel not found' });
      }

      return res.json(hotel);
    } catch (error) {
      return res.status(500).json({ error: error.message || 'Failed to update hotel' });
    }
  }

  // Delete hotel
  static async delete(req, res) {
    try {
      const id = parseInt(req.params.id);

      if (isNaN(id)) {
        return res.status(400).json({ error: 'Invalid hotel ID' });
      }

      const deleted = Hotel.delete(id);

      if (!deleted) {
        return res.status(404).json({ error: 'Hotel not found' });
      }

      return res.json({ success: true, message: 'Hotel deleted' });
    } catch (error) {
      return res.status(500).json({ error: error.message || 'Failed to delete hotel' });
    }
  }
}

export default HotelController;
