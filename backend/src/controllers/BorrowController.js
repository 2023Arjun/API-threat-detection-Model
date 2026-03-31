import borrowService from '../services/BorrowService.js';

export const borrowBook = async (req, res, next) => {
  try {
    const bookId = parseInt(req.params.id, 10);
    const userId = req.user.id;
    
    const transaction = await borrowService.borrowBook(userId, bookId);
    res.status(201).json(transaction);
  } catch (error) {
    next(error);
  }
};

export const returnBook = async (req, res, next) => {
  try {
    const transactionId = parseInt(req.params.id, 10);
    
    const result = await borrowService.returnBook(transactionId);
    res.json(result.transaction);
  } catch (error) {
    next(error);
  }
};

export const getMyBorrows = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const borrows = await borrowService.getMyBorrows(userId);
    res.json(borrows);
  } catch (error) {
    next(error);
  }
};

