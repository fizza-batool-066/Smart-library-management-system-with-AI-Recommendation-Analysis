import Transaction from '../models/Transaction.js';
import Book from '../models/Book.js';
import User from '../models/User.js';
import { generateRecommendationsForUser } from '../services/recommendationService.js';
import { updateDailyAnalytics } from '../services/analyticsService.js';
import asyncHandler from '../utils/asyncHandler.js';
import { emitLibraryUpdate, emitUserUpdate, emitActivity } from '../utils/emitRealtime.js';

const BORROW_DAYS = 14;

export const borrowBook = asyncHandler(async (req, res) => {
  // prevent admins from borrowing books
  if (req.user?.role === 'admin') {
    return res.status(403).json({ success: false, message: 'Admins are not allowed to borrow books' });
  }
  const { bookId } = req.body;
  const book = await Book.findById(bookId);
  if (!book || !book.isActive) {
    return res.status(404).json({ success: false, message: 'Book not found' });
  }
  if (book.availableCopies < 1) {
    return res.status(400).json({ success: false, message: 'No copies available' });
  }

  const existing = await Transaction.findOne({
    user: req.user._id,
    book: bookId,
    status: 'active',
  });
  if (existing) {
    return res.status(400).json({ success: false, message: 'You already borrowed this book' });
  }

  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + BORROW_DAYS);

  const transaction = await Transaction.create({
    user: req.user._id,
    book: bookId,
    type: 'borrow',
    dueDate,
    status: 'active',
  });

  book.availableCopies -= 1;
  book.borrowCount += 1;
  await book.save();

  await User.findByIdAndUpdate(req.user._id, {
    $addToSet: { borrowedBooks: bookId, readingHistory: bookId },
  });

  await generateRecommendationsForUser(req.user._id);
  await updateDailyAnalytics();

  const populated = await Transaction.findById(transaction._id).populate(
    'book',
    'title author genre coverImage'
  );

  const io = req.app.get('io');
  emitUserUpdate(io, req.user._id, 'borrow', { transaction: populated });
  emitLibraryUpdate(io, 'borrow', { bookId, bookTitle: book.title, availableCopies: book.availableCopies });
  emitActivity(io, { type: 'borrow', userName: req.user.name, message: `${req.user.name} borrowed "${book.title}"` });
  io?.to(`user:${req.user._id}`).emit('notification', { type: 'borrow', message: `You borrowed "${book.title}"`, data: populated });
  io?.emit('dashboard:update', { type: 'borrow', bookId });

  res.status(201).json({ success: true, data: populated });
});

export const returnBook = asyncHandler(async (req, res) => {
  const { transactionId } = req.body;
  const transaction = await Transaction.findOne({
    _id: transactionId,
    user: req.user._id,
    status: 'active',
  }).populate('book');

  if (!transaction) {
    return res.status(404).json({ success: false, message: 'Active borrow not found' });
  }

  const returnDate = new Date();
  let lateDays = 0;
  let fineAmount = 0;
  if (returnDate > transaction.dueDate) {
    lateDays = Math.ceil((returnDate - transaction.dueDate) / (1000 * 60 * 60 * 24));
    fineAmount = lateDays * 0.5;
  }

  transaction.returnDate = returnDate;
  transaction.status = lateDays > 0 ? 'overdue' : 'returned';
  transaction.lateDays = lateDays;
  transaction.fineAmount = fineAmount;
  transaction.type = 'return';
  await transaction.save();

  const book = await Book.findById(transaction.book._id);
  book.availableCopies += 1;
  await book.save();

  await User.findByIdAndUpdate(req.user._id, {
    $pull: { borrowedBooks: transaction.book._id },
  });

  await updateDailyAnalytics();

  const io = req.app.get('io');
  emitUserUpdate(io, req.user._id, 'return', { transaction });
  emitLibraryUpdate(io, 'return', { bookId: transaction.book._id, bookTitle: transaction.book.title });
  emitActivity(io, { type: 'return', userName: req.user.name, message: `${req.user.name} returned "${transaction.book.title}"` });
  io?.to(`user:${req.user._id}`).emit('notification', {
    type: 'return',
    message: `You returned "${transaction.book.title}"${lateDays ? ` (${lateDays} days late)` : ''}`,
  });
  io?.emit('dashboard:update', { type: 'return' });

  res.json({ success: true, data: transaction });
});

export const getMyTransactions = asyncHandler(async (req, res) => {
  const transactions = await Transaction.find({ user: req.user._id })
    .populate('book', 'title author genre coverImage')
    .sort({ createdAt: -1 });
  res.json({ success: true, data: transactions });
});

export const getActiveBorrows = asyncHandler(async (req, res) => {
  const now = new Date();
  await Transaction.updateMany(
    { status: 'active', dueDate: { $lt: now } },
    { status: 'overdue' }
  );

  const borrows = await Transaction.find({
    user: req.user._id,
    status: { $in: ['active', 'overdue'] },
  })
    .populate('book', 'title author genre coverImage')
    .sort({ dueDate: 1 });

  res.json({ success: true, data: borrows });
});

export const getAllTransactions = asyncHandler(async (req, res) => {
  const transactions = await Transaction.find()
    .populate('user', 'name email')
    .populate('book', 'title author')
    .sort({ createdAt: -1 })
    .limit(100);
  res.json({ success: true, data: transactions });
});

export const getOverdue = asyncHandler(async (req, res) => {
  const overdue = await Transaction.find({ status: 'overdue' })
    .populate('user', 'name email')
    .populate('book', 'title author coverImage')
    .sort({ dueDate: 1 });
  res.json({ success: true, data: overdue });
});
