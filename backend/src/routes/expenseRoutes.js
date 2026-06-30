import express from 'express';
import {
  getExpenses,
  createExpense,
  deleteExpense
} from '../controllers/expenseController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .post(protect, createExpense);

router.route('/:tripId')
  .get(protect, getExpenses);

router.route('/:id')
  .delete(protect, deleteExpense);

export default router;
