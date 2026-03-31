import { Reservation, Book, BookCopy } from "../models/index.js";
import { Op } from "sequelize";
import NotificationCenter from "../patterns/NotificationCenter.js";

class ReservationService {
  async createReservation(userId, bookId) {
    // Check if book exists
    const book = await Book.findByPk(bookId);
    if (!book) {
      throw new Error("Book not found");
    }

    // Check if book has available copies
    const availableCopy = await BookCopy.findOne({
      where: {
        bookId,
        status: "available",
      },
    });

    if (availableCopy) {
      throw new Error("Book is available. Please borrow instead of reserving.");
    }

    // Check if user already has active reservation for this book
    const existingUserReservation = await Reservation.findOne({
      where: {
        userId,
        bookId,
        status: { [Op.in]: ["waiting", "notified"] },
      },
    });

    if (existingUserReservation) {
      throw new Error("You already have an active reservation for this book");
    }

    // Check if book already has an active reservation by another user
    const existingBookReservation = await Reservation.findOne({
      where: {
        bookId,
        status: { [Op.in]: ["waiting", "notified"] },
      },
    });

    if (existingBookReservation) {
      throw new Error("This book is already reserved by another user");
    }

    // Create reservation
    const reservation = await Reservation.create({
      userId,
      bookId,
      status: "waiting",
    });

    // Notify observers about new reservation
    const notificationCenter = NotificationCenter.getInstance();
    await notificationCenter.notify("BOOK_RESERVED", {
      bookId,
      userId,
      reservationId: reservation.id
    });

    return reservation;
  }

  async cancelReservation(reservationId, userId) {
    // Find reservation and verify ownership
    const reservation = await Reservation.findByPk(reservationId);
    if (!reservation) {
      throw new Error("Reservation not found");
    }

    if (reservation.userId !== userId) {
      throw new Error("Unauthorized to cancel this reservation");
    }

    if (reservation.status === "cancelled") {
      throw new Error("Reservation already cancelled");
    }

    // Cancel reservation
    await reservation.update({ status: "cancelled" });
    return reservation;
  }

  async getMyReservations(userId) {
    return await Reservation.findAll({
      where: { userId },
      include: [
        {
          model: Book,
          as: 'book'
        }
      ],
      order: [["reservationDate", "DESC"]],
    });
  }
}

export default new ReservationService();

