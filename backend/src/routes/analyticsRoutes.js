import express from 'express';
import { getAnalytics, getMyAnalytics } from '../controllers/analyticsController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, admin, getAnalytics);
router.get('/me', protect, getMyAnalytics);

export default router;
