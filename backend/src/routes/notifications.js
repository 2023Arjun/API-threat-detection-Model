import express from 'express';
import { getMyNotifications, markAsRead } from '../controllers/NotificationController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/me', getMyNotifications);
router.post('/:id/read', markAsRead);

export default router;

