import reservationService from '../services/ReservationService.js';

export const createReservation = async (req, res, next) => {
  try {
    const bookId = parseInt(req.params.id, 10);
    const userId = req.user.id;
    
    const reservation = await reservationService.createReservation(userId, bookId);
    res.status(201).json(reservation);
  } catch (error) {
    next(error);
  }
};

export const getMyReservations = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const reservations = await reservationService.getMyReservations(userId);
    res.json(reservations);
  } catch (error) {
    next(error);
  }
};

export const cancelReservation = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const userId = req.user.id;
    
    const reservation = await reservationService.cancelReservation(id, userId);
    res.json(reservation);
  } catch (error) {
    next(error);
  }
};

