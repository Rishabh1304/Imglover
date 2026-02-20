import express from 'express';
import { signup, login, getProfile, updateProfile, incrementPremiumUsage, activatePlan } from '../controllers/authController.js';
import authMiddleware from '../middleware/authMiddleware.js';
import { checkPremiumLimit } from '../middleware/premiumLimit.js';

const router = express.Router();

// Public routes
router.post('/signup', signup);
router.post('/login', login);

// Protected routes
router.get('/profile', authMiddleware, getProfile);
router.put('/profile', authMiddleware, updateProfile);
router.post('/increment-usage', authMiddleware, checkPremiumLimit, incrementPremiumUsage);
router.post('/activate-plan', authMiddleware, activatePlan);

export default router;
