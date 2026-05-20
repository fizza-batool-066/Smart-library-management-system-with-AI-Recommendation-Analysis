import {
  getDashboardAnalytics,
  getUserAnalytics,
} from '../services/analyticsService.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getAnalytics = asyncHandler(async (req, res) => {
  const data = await getDashboardAnalytics();
  res.json({ success: true, data });
});

export const getMyAnalytics = asyncHandler(async (req, res) => {
  const data = await getUserAnalytics(req.user._id);
  res.json({ success: true, data });
});
