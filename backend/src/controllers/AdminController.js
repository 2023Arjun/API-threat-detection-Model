import { BorrowTransaction, Book, User, BookCopy } from '../models/index.js';
import { Op } from 'sequelize';

export const getAllBorrows = async (req, res, next) => {
  try {
    const borrows = await BorrowTransaction.findAll({
      where: { status: 'active' },
      include: [
        { model: User, as: 'user' },
        {
          model: BookCopy,
          as: 'bookCopy',
          include: [{ model: Book, as: 'book' }]
        }
      ],
      order: [['borrowDate', 'DESC']]
    });
    res.json(borrows);
  } catch (error) {
    next(error);
  }
};

export const getOverdue = async (req, res, next) => {
  try {
    const now = new Date();
    const overdue = await BorrowTransaction.findAll({
      where: {
        status: 'active',
        dueDate: { [Op.lt]: now }
      },
      include: [
        { model: User, as: 'user' },
        {
          model: BookCopy,
          as: 'bookCopy',
          include: [{ model: Book, as: 'book' }]
        }
      ],
      order: [['dueDate', 'ASC']]
    });
    res.json(overdue);
  } catch (error) {
    next(error);
  }
};

export const getDashboardMetrics = async (req, res, next) => {
  try {
    const totalBooks = await Book.count();
    const totalUsers = await User.count();
    const activeBorrows = await BorrowTransaction.count({
      where: { status: 'active' }
    });
    
    const now = new Date();
    const overdueCount = await BorrowTransaction.count({
      where: {
        status: 'active',
        dueDate: { [Op.lt]: now }
      }
    });

    res.json({
      totalBooks,
      totalUsers,
      activeBorrows,
      overdueCount
    });
  } catch (error) {
    next(error);
  }
};

