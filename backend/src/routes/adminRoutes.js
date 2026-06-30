import express from 'express';
import {
  getAllUsers,
  deleteUser,
  getAnalytics,
  getAllTrips,
  updateTripByAdmin,
  deleteTripByAdmin
} from '../controllers/adminController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

// Mount endpoints under /api/admin
router.get('/users', protect, admin, getAllUsers);
router.delete('/users/:id', protect, admin, deleteUser);
router.get('/analytics', protect, admin, getAnalytics);

// Admin trip management routes
router.get('/trips', protect, admin, getAllTrips);
router.put('/trips/:id', protect, admin, updateTripByAdmin);
router.delete('/trips/:id', protect, admin, deleteTripByAdmin);

export default router;
