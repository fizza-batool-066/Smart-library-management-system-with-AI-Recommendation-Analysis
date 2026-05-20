import express from 'express';
import {
  getAdminDashboard,
  getUsers,
  updateUser,
  deleteUser,
  getAdminStats,
} from '../controllers/adminController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

router.use(protect, admin);

router.get('/dashboard', getAdminDashboard);
router.get('/stats', getAdminStats);
router.get('/users', getUsers);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);

export default router;
