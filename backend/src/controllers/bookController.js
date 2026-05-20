import { validationResult } from 'express-validator';
import Book from '../models/Book.js';
import asyncHandler from '../utils/asyncHandler.js';
import { validateBase64Image } from '../utils/imageValidator.js';
import { emitLibraryUpdate, emitActivity } from '../utils/emitRealtime.js';

export const getBooks = asyncHandler(async (req, res) => {
  const { search, genre, sort = 'title', order = 'asc', page = 1, limit = 12 } = req.query;
  const query = { isActive: true };
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { author: { $regex: search, $options: 'i' } },
    ];
  }
  if (genre && genre !== 'all') query.genre = genre;

  const sortObj = { [sort]: order === 'desc' ? -1 : 1 };
  const skip = (Number(page) - 1) * Number(limit);
  const [books, total] = await Promise.all([
    Book.find(query).sort(sortObj).skip(skip).limit(Number(limit)),
    Book.countDocuments(query),
  ]);
  const genres = await Book.distinct('genre', { isActive: true });

  res.json({
    success: true,
    data: books,
    genres,
    pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) },
  });
});

export const getBook = asyncHandler(async (req, res) => {
  const book = await Book.findById(req.params.id);
  if (!book) return res.status(404).json({ success: false, message: 'Book not found' });
  res.json({ success: true, data: book });
});

export const createBook = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }
  const imgErr = validateBase64Image(req.body.coverImage, { required: true, fieldName: 'Book cover' });
  if (imgErr) return res.status(400).json({ success: false, message: imgErr });

  const payload = {
    ...req.body,
    availableCopies: req.body.availableCopies ?? req.body.totalCopies,
  };
  const book = await Book.create(payload);
  const io = req.app.get('io');
  io?.emit('book:created', book);
  emitLibraryUpdate(io, 'book_created', { book });
  emitActivity(io, {
    type: 'book_created',
    message: `New book added: "${book.title}"`,
    bookTitle: book.title,
  });
  res.status(201).json({ success: true, data: book });
});

export const updateBook = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }
  if (req.body.coverImage) {
    const imgErr = validateBase64Image(req.body.coverImage, { fieldName: 'Book cover' });
    if (imgErr) return res.status(400).json({ success: false, message: imgErr });
  }
  const book = await Book.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!book) return res.status(404).json({ success: false, message: 'Book not found' });
  const io = req.app.get('io');
  io?.emit('book:updated', book);
  emitLibraryUpdate(io, 'book_updated', { book });
  res.json({ success: true, data: book });
});

export const deleteBook = asyncHandler(async (req, res) => {
  const book = await Book.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
  if (!book) return res.status(404).json({ success: false, message: 'Book not found' });
  const io = req.app.get('io');
  io?.emit('book:deleted', { id: req.params.id });
  emitLibraryUpdate(io, 'book_deleted', { id: req.params.id });
  res.json({ success: true, message: 'Book removed' });
});

export const getGenres = asyncHandler(async (req, res) => {
  const genres = await Book.distinct('genre', { isActive: true });
  res.json({ success: true, data: genres });
});
