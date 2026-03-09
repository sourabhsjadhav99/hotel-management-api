import express from 'express';
import AuthController from '../controllers/AuthController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/login', AuthController.login);
router.post('/signup', AuthController.signup);
router.post('/logout', AuthController.logout);
router.get('/status', requireAuth, AuthController.getAuthStatus);

export default router;
