import { body, param } from 'express-validator';

export const createBookRules = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 200 }),
  body('author').trim().notEmpty().withMessage('Author is required').isLength({ max: 120 }),
  body('genre').trim().notEmpty().withMessage('Genre is required'),
  body('description').optional().trim().isLength({ max: 2000 }),
  body('isbn').optional().trim().isLength({ max: 20 }),
  body('coverImage').notEmpty().withMessage('Book cover image is required'),
  body('publishedYear').optional().isInt({ min: 1000, max: 2100 }).toInt(),
  body('totalCopies').isInt({ min: 1, max: 500 }).withMessage('Total copies must be at least 1'),
  body('availableCopies').optional().isInt({ min: 0 }),
  body('rating').optional().isFloat({ min: 0, max: 5 }),
];

export const updateBookRules = [
  param('id').isMongoId().withMessage('Invalid book ID'),
  body('title').optional().trim().notEmpty().isLength({ max: 200 }),
  body('author').optional().trim().notEmpty().isLength({ max: 120 }),
  body('genre').optional().trim().notEmpty(),
  body('description').optional().trim().isLength({ max: 2000 }),
  body('coverImage').optional().notEmpty().withMessage('Cover image cannot be empty'),
  body('totalCopies').optional().isInt({ min: 1, max: 500 }),
  body('rating').optional().isFloat({ min: 0, max: 5 }),
];

export const bookIdRule = [param('id').isMongoId().withMessage('Invalid book ID')];
