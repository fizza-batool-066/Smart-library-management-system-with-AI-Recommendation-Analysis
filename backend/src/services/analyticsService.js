import Transaction from '../models/Transaction.js';
import Book from '../models/Book.js';
import User from '../models/User.js';
import Analytics from '../models/Analytics.js';

export const getDashboardAnalytics = async () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const thirtyDaysAgo = new Date(today);
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const [
    totalBooks,
    totalUsers,
    activeBorrows,
    overdueCount,
    borrowTrend,
    popularGenres,
    mostBorrowed,
    userActivity,
    lateStats,
  ] = await Promise.all([
    Book.countDocuments({ isActive: true }),
    User.countDocuments({ isActive: true }),
    Transaction.countDocuments({ status: 'active', type: 'borrow' }),
    Transaction.countDocuments({ status: 'overdue' }),
    Transaction.aggregate([
      { $match: { type: 'borrow', createdAt: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $project: { date: '$_id', count: 1, _id: 0 } },
    ]),
    Transaction.aggregate([
      { $match: { type: 'borrow' } },
      { $lookup: { from: 'books', localField: 'book', foreignField: '_id', as: 'bookData' } },
      { $unwind: '$bookData' },
      { $group: { _id: '$bookData.genre', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
      { $project: { genre: '$_id', count: 1, _id: 0 } },
    ]),
    Book.find({ isActive: true }).sort({ borrowCount: -1 }).limit(10).select('title author genre borrowCount coverImage'),
    User.aggregate([
      { $match: { isActive: true } },
      {
        $lookup: {
          from: 'transactions',
          let: { userId: '$_id' },
          pipeline: [
            { $match: { $expr: { $eq: ['$user', '$$userId'] } } },
            { $match: { createdAt: { $gte: thirtyDaysAgo } } },
          ],
          as: 'recentActivity',
        },
      },
      { $addFields: { activityCount: { $size: '$recentActivity' } } },
      { $match: { activityCount: { $gt: 0 } } },
      { $count: 'activeUsers' },
    ]),
    Transaction.aggregate([
      { $match: { status: { $in: ['overdue', 'returned'] }, lateDays: { $gt: 0 } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          totalLate: { $sum: 1 },
          avgLateDays: { $avg: '$lateDays' },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 6 },
      { $project: { month: '$_id', totalLate: 1, avgLateDays: { $round: ['$avgLateDays', 1] }, _id: 0 } },
    ]),
  ]);

  const activeUsersCount = userActivity[0]?.activeUsers || 0;

  return {
    overview: {
      totalBooks,
      totalUsers,
      activeBorrows,
      overdueCount,
      activeUsers: activeUsersCount,
    },
    borrowTrend,
    popularGenres,
    mostBorrowed,
    lateStats,
  };
};

export const getUserAnalytics = async (userId) => {
  const [borrowHistory, genreBreakdown, monthlyActivity, totalBorrows, overdueCount] =
    await Promise.all([
      Transaction.find({ user: userId })
        .populate('book', 'title author genre coverImage')
        .sort({ createdAt: -1 })
        .limit(20),
      Transaction.aggregate([
        { $match: { user: userId, type: 'borrow' } },
        { $lookup: { from: 'books', localField: 'book', foreignField: '_id', as: 'bookData' } },
        { $unwind: '$bookData' },
        { $group: { _id: '$bookData.genre', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $project: { genre: '$_id', count: 1, _id: 0 } },
      ]),
      Transaction.aggregate([
        { $match: { user: userId } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
            borrows: {
              $sum: { $cond: [{ $eq: ['$type', 'borrow'] }, 1, 0] },
            },
            returns: {
              $sum: { $cond: [{ $eq: ['$type', 'return'] }, 1, 0] },
            },
          },
        },
        { $sort: { _id: 1 } },
        { $limit: 12 },
        { $project: { month: '$_id', borrows: 1, returns: 1, _id: 0 } },
      ]),
      Transaction.countDocuments({ user: userId, type: 'borrow' }),
      Transaction.countDocuments({ user: userId, status: 'overdue' }),
    ]);

  return {
    borrowHistory,
    genreBreakdown,
    monthlyActivity,
    stats: { totalBorrows, overdueCount },
  };
};

export const updateDailyAnalytics = async () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const totalBorrows = await Transaction.countDocuments({
    type: 'borrow',
    createdAt: { $gte: today },
  });
  const totalReturns = await Transaction.countDocuments({
    type: 'return',
    createdAt: { $gte: today },
  });
  const overdueCount = await Transaction.countDocuments({ status: 'overdue' });
  const activeUsers = await Transaction.distinct('user', {
    createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
  });

  const popularGenres = await Transaction.aggregate([
    { $match: { type: 'borrow', createdAt: { $gte: today } } },
    { $lookup: { from: 'books', localField: 'book', foreignField: '_id', as: 'bookData' } },
    { $unwind: '$bookData' },
    { $group: { _id: '$bookData.genre', count: { $sum: 1 } } },
    { $project: { genre: '$_id', count: 1, _id: 0 } },
  ]);

  await Analytics.findOneAndUpdate(
    { date: today },
    {
      totalBorrows,
      totalReturns,
      overdueCount,
      activeUsers: activeUsers.length,
      popularGenres,
    },
    { upsert: true, new: true }
  );
};
