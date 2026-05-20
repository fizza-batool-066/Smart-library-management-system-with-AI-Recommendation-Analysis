import Book from '../models/Book.js';
import User from '../models/User.js';
import Transaction from '../models/Transaction.js';
import Recommendation from '../models/Recommendation.js';

const scoreBook = (book, reasons) => {
  let score = 50;
  const reasonList = [];
  reasons.forEach(({ weight, reason }) => {
    score += weight;
    reasonList.push(reason);
  });
  return {
    book,
    score: Math.min(100, Math.max(10, score)),
    reason: reasonList.join('; '),
  };
};

export const generateRecommendationsForUser = async (userId) => {
  const user = await User.findById(userId).populate('readingHistory');
  if (!user) return [];

  const borrowedBookIds = user.readingHistory.map((b) => b._id?.toString() || b.toString());
  const allBooks = await Book.find({ isActive: true, _id: { $nin: borrowedBookIds } });

  const userGenres = user.favoriteGenres.length
    ? user.favoriteGenres
    : [...new Set(user.readingHistory.map((b) => b.genre).filter(Boolean))];

  const genreCounts = {};
  user.readingHistory.forEach((b) => {
    if (b.genre) genreCounts[b.genre] = (genreCounts[b.genre] || 0) + 1;
  });
  const topGenre = Object.entries(genreCounts).sort((a, b) => b[1] - a[1])[0]?.[0];

  const similarUserTx = await Transaction.find({
    book: { $in: user.readingHistory.map((b) => b._id) },
    user: { $ne: userId },
  }).distinct('user');

  const similarUserBooks = await Transaction.find({
    user: { $in: similarUserTx },
    book: { $nin: borrowedBookIds },
  })
    .populate('book')
    .limit(20);

  const similarBookIds = new Set(
    similarUserBooks.map((t) => t.book?._id?.toString()).filter(Boolean)
  );

  const recommendations = [];

  for (const book of allBooks) {
    const reasons = [];
    if (userGenres.includes(book.genre)) {
      reasons.push({ weight: 25, reason: `Matches your favorite genre: ${book.genre}` });
    }
    if (topGenre && book.genre === topGenre) {
      reasons.push({ weight: 15, reason: `Because you read ${topGenre}` });
    }
    if (similarBookIds.has(book._id.toString())) {
      reasons.push({ weight: 20, reason: 'Readers with similar taste enjoyed this' });
    }
    if (book.borrowCount > 10) {
      reasons.push({ weight: 10, reason: 'Popular in the library' });
    }
    if (book.rating >= 4) {
      reasons.push({ weight: 8, reason: 'Highly rated' });
    }
    if (reasons.length > 0) {
      const scored = scoreBook(book, reasons);
      let category = 'genre';
      if (reasons.some((r) => r.reason.includes('similar'))) category = 'similar_users';
      else if (reasons.some((r) => r.reason.includes('Because you read'))) category = 'history';
      else if (reasons.some((r) => r.reason.includes('Popular'))) category = 'popular';
      recommendations.push({ ...scored, category });
    }
  }

  recommendations.sort((a, b) => b.score - a.score);
  const topRecs = recommendations.slice(0, 12);

  await Recommendation.deleteMany({ user: userId });
  const saved = await Recommendation.insertMany(
    topRecs.map((r) => ({
      user: userId,
      book: r.book._id,
      score: r.score,
      reason: r.reason,
      category: r.category,
    }))
  );

  return Recommendation.find({ _id: { $in: saved.map((s) => s._id) } })
    .populate('book')
    .sort({ score: -1 });
};

export const getTrendingBooks = async (limit = 8) => {
  return Book.find({ isActive: true })
    .sort({ borrowCount: -1, rating: -1 })
    .limit(limit);
};

export const getPopularByGenre = async (genre, limit = 6) => {
  return Book.find({ isActive: true, genre })
    .sort({ borrowCount: -1 })
    .limit(limit);
};

export const predictLateReturn = async (userId) => {
  const overdueHistory = await Transaction.countDocuments({
    user: userId,
    status: 'overdue',
  });
  const totalBorrows = await Transaction.countDocuments({ user: userId, type: 'borrow' });
  const activeBorrows = await Transaction.find({ user: userId, status: 'active' }).populate('book');

  const riskScore = totalBorrows
    ? Math.round((overdueHistory / totalBorrows) * 100)
    : 0;

  const predictions = activeBorrows.map((tx) => {
    const daysLeft = Math.ceil((tx.dueDate - Date.now()) / (1000 * 60 * 60 * 24));
    const lateRisk = riskScore > 30 || daysLeft <= 2 ? 'high' : daysLeft <= 5 ? 'medium' : 'low';
    return {
      transaction: tx,
      daysLeft,
      lateRisk,
      predictedLate: lateRisk === 'high',
    };
  });

  return { riskScore, predictions };
};
