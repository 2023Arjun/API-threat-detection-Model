import express from 'express';
import { borrowBook, returnBook, getMyBorrows } from '../controllers/BorrowController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(authMiddleware);

router.post('/:id', borrowBook);
router.post('/return/:id', returnBook);
router.get('/me', getMyBorrows);

export default router;

