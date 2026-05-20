import express from 'express';
import {
  getMyRecommendations,
  refreshRecommendations,
  getTrending,
  getSimilarGenres,
  getLatePrediction,
  getRecommendationPage,
} from '../controllers/recommendationController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, getMyRecommendations);
router.get('/page', protect, getRecommendationPage);
router.post('/refresh', protect, refreshRecommendations);
router.get('/trending', getTrending);
router.get('/similar-genres', protect, getSimilarGenres);
router.get('/late-prediction', protect, getLatePrediction);

export default router;
