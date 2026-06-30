import Expense from '../models/Expense.js';
import { getDBState } from '../config/db.js';
import { mockDb } from '../services/mockDb.js';

// @desc    Get all expenses for a trip
// @route   GET /api/expenses/:tripId
// @access  Private
export const getExpenses = async (req, res) => {
  const { tripId } = req.params;
  
  try {
    let expenses;
    if (getDBState()) {
      expenses = await Expense.find({ tripId }).sort({ date: -1 });
    } else {
      expenses = await mockDb.expenses.find({ tripId }).exec();
    }
    
    return res.status(200).json({
      success: true,
      count: expenses.length,
      expenses
    });
  } catch (error) {
    console.error('Get Expenses Error:', error);
    return res.status(500).json({ success: false, message: 'Server error fetching expenses' });
  }
};

// @desc    Create a new expense entry
// @route   POST /api/expenses
// @access  Private
export const createExpense = async (req, res) => {
  const { tripId, title, amount, category, date } = req.body;
  
  if (!tripId || !title || !amount || !category) {
    return res.status(400).json({ success: false, message: 'Please provide all required fields' });
  }
  
  try {
    let expense;
    if (getDBState()) {
      expense = await Expense.create({
        tripId,
        title,
        amount: Number(amount),
        category,
        date: date || new Date(),
        paidBy: req.user.id
      });
    } else {
      expense = await mockDb.expenses.create({
        tripId,
        title,
        amount: Number(amount),
        category,
        date: date || new Date(),
        paidBy: req.user.id
      });
    }
    
    return res.status(201).json({
      success: true,
      expense
    });
  } catch (error) {
    console.error('Create Expense Error:', error);
    return res.status(500).json({ success: false, message: 'Server error creating expense' });
  }
};

// @desc    Delete an expense
// @route   DELETE /api/expenses/:id
// @access  Private
export const deleteExpense = async (req, res) => {
  const expenseId = req.params.id;
  
  try {
    let expense;
    if (getDBState()) {
      expense = await Expense.findByIdAndDelete(expenseId);
    } else {
      expense = await mockDb.expenses.findByIdAndDelete(expenseId);
    }
    
    if (!expense) {
      return res.status(404).json({ success: false, message: 'Expense record not found' });
    }
    
    return res.status(200).json({
      success: true,
      message: 'Expense deleted successfully'
    });
  } catch (error) {
    console.error('Delete Expense Error:', error);
    return res.status(500).json({ success: false, message: 'Server error deleting expense' });
  }
};
