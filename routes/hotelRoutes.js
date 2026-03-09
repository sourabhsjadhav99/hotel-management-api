import express from 'express';
import HotelController from '../controllers/HotelController.js';
import { requireAuth, requireAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

// List & view: any authenticated user
router.get('/', requireAuth, HotelController.getAll);
router.get('/:id', requireAuth, HotelController.getById);

// Create / update / delete: admin only
router.post('/', requireAuth, requireAdmin, HotelController.create);
router.put('/:id', requireAuth, requireAdmin, HotelController.update);
router.delete('/:id', requireAuth, requireAdmin, HotelController.delete);

export default router;

