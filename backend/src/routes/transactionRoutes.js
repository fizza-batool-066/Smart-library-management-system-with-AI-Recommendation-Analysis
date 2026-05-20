import express from 'express';
import {
  borrowBook,
  returnBook,
  getMyTransactions,
  getActiveBorrows,
  getAllTransactions,
  getOverdue,
} from '../controllers/transactionController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

router.post('/borrow', protect, borrowBook);
router.post('/return', protect, returnBook);
router.get('/my', protect, getMyTransactions);
router.get('/active', protect, getActiveBorrows);
router.get('/all', protect, admin, getAllTransactions);
router.get('/overdue', protect, admin, getOverdue);

export default router;
