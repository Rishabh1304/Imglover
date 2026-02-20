import express from 'express';
import { checkGuestLimit, resetGuestUsage, trackGuestAction } from '../controllers/guestController.js';

const router = express.Router();

// Get current guest usage status
router.get('/check-limit', checkGuestLimit);

// Reset guest usage (optional admin endpoint)
router.post('/reset-usage', resetGuestUsage);

// Track guest action (for client-side tools)
router.post('/track-action', trackGuestAction);

export default router;
