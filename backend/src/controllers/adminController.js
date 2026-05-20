import User from '../models/User.js';
import Book from '../models/Book.js';
import Transaction from '../models/Transaction.js';
import { getDashboardAnalytics } from '../services/analyticsService.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getAdminDashboard = asyncHandler(async (req, res) => {
  const analytics = await getDashboardAnalytics();
  const recentUsers = await User.find().select('-password').sort({ createdAt: -1 }).limit(5);
  const overdue = await Transaction.find({ status: 'overdue' })
    .populate('user', 'name email')
    .populate('book', 'title')
    .limit(10);

  res.json({
    success: true,
    data: {
      analytics,
      recentUsers,
      overdue,
    },
  });
});

export const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select('-password').sort({ createdAt: -1 });
  res.json({ success: true, data: users });
});

export const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).select('-password');
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }
  res.json({ success: true, data: user });
});

export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { isActive: false },
    { new: true }
  );
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }
  res.json({ success: true, message: 'User deactivated' });
});

export const getAdminStats = asyncHandler(async (req, res) => {
  const [totalBooks, totalUsers, activeBorrows, totalTransactions] = await Promise.all([
    Book.countDocuments({ isActive: true }),
    User.countDocuments({ isActive: true }),
    Transaction.countDocuments({ status: 'active' }),
    Transaction.countDocuments(),
  ]);
  res.json({
    success: true,
    data: { totalBooks, totalUsers, activeBorrows, totalTransactions },
  });
});
