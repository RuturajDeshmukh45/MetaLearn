import { Router } from 'express';
import * as UserController from '../controllers/UserController';
import { authenticate } from '../middleware/auth';

const router = Router();

// Public
router.get('/instructors', UserController.getAllInstructors);

// Auth required
router.get('/profile', authenticate, UserController.getProfile);
router.put('/profile', authenticate, UserController.updateProfile);
router.put('/change-password', authenticate, UserController.changePassword);

export default router;
