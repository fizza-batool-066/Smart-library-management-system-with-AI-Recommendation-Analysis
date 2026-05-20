import express from 'express';
import {
  getBooks,
  getBook,
  createBook,
  updateBook,
  deleteBook,
  getGenres,
} from '../controllers/bookController.js';
import { protect, admin } from '../middleware/auth.js';
import { createBookRules, updateBookRules, bookIdRule } from '../validators/bookValidators.js';

const router = express.Router();

router.get('/', getBooks);
router.get('/genres', getGenres);
router.get('/:id', bookIdRule, getBook);
router.post('/', protect, admin, createBookRules, createBook);
router.put('/:id', protect, admin, updateBookRules, updateBook);
router.delete('/:id', protect, admin, bookIdRule, deleteBook);

export default router;
