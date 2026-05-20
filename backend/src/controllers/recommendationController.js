import Recommendation from '../models/Recommendation.js';
import {
  generateRecommendationsForUser,
  getTrendingBooks,
  getPopularByGenre,
  predictLateReturn,
} from '../services/recommendationService.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getMyRecommendations = asyncHandler(async (req, res) => {
  let recommendations = await Recommendation.find({ user: req.user._id })
    .populate('book')
    .sort({ score: -1 })
    .limit(12);

  if (recommendations.length === 0) {
    recommendations = await generateRecommendationsForUser(req.user._id);
  }

  res.json({ success: true, data: recommendations });
});

export const refreshRecommendations = asyncHandler(async (req, res) => {
  const recommendations = await generateRecommendationsForUser(req.user._id);
  res.json({ success: true, data: recommendations });
});

export const getTrending = asyncHandler(async (req, res) => {
  const books = await getTrendingBooks(10);
  res.json({ success: true, data: books });
});

export const getSimilarGenres = asyncHandler(async (req, res) => {
  const genre = req.query.genre || req.user.favoriteGenres?.[0] || 'Fiction';
  const books = await getPopularByGenre(genre, 8);
  res.json({ success: true, data: books, genre });
});

export const getLatePrediction = asyncHandler(async (req, res) => {
  const prediction = await predictLateReturn(req.user._id);
  res.json({ success: true, data: prediction });
});

export const getRecommendationPage = asyncHandler(async (req, res) => {
  const [personalized, trending, becauseYouRead] = await Promise.all([
    Recommendation.find({ user: req.user._id })
      .populate('book')
      .sort({ score: -1 })
      .limit(8),
    getTrendingBooks(6),
    generateRecommendationsForUser(req.user._id).then((recs) =>
      recs.filter((r) => r.category === 'history').slice(0, 6)
    ),
  ]);

  const popular = await getTrendingBooks(6);
  const genre = req.user.favoriteGenres?.[0] || 'Science Fiction';
  const similarGenres = await getPopularByGenre(genre, 6);

  res.json({
    success: true,
    data: {
      personalized,
      trending,
      becauseYouRead,
      popular,
      similarGenres,
      genre,
    },
  });
});
