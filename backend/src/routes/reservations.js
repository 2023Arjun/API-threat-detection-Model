import express from 'express';
import { createReservation, getMyReservations, cancelReservation } from '../controllers/ReservationController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(authMiddleware);

router.post('/:id', createReservation);
router.get('/me', getMyReservations);
router.delete('/:id', cancelReservation);

export default router;

