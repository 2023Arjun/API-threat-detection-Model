import express from 'express';
import { getAllBorrows, getOverdue, getDashboardMetrics } from '../controllers/AdminController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { librarianMiddleware } from '../middlewares/librarianMiddleware.js';

const router = express.Router();

router.use(authMiddleware);
router.use(librarianMiddleware);

router.get('/borrowed', getAllBorrows);
router.get('/overdue', getOverdue);
router.get('/dashboard-metrics', getDashboardMetrics);

export default router;

