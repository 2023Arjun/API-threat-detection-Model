import { Reservation } from "../../models/index.js";
import { Op } from "sequelize";
import { Decorator } from "../decorator.js";

class ReservationFeeDecorator extends Decorator {
  constructor(service) {
    super(service);
    this.service = service;
    this.reservationFee = 1.0;
  }

  async borrowBook(userId, bookId) {
    // Check if user had a reservation for this book BEFORE borrowing
    // (reservation will be marked as borrowed in BaseBorrowService)
    const reservation = await Reservation.findOne({
      where: {
        userId,
        bookId,
        status: { [Op.in]: ["waiting", "notified"] },
      },
    });

    const transaction = await this.service.borrowBook(userId, bookId);

    // If reservation existed, add reservation fee to transaction
    if (reservation) {
      const currentExtraFees = parseFloat(transaction.extraFees) || 0;
      const newExtraFees = currentExtraFees + this.reservationFee;

      await transaction.update({
        extraFees: newExtraFees,
        totalFee: parseFloat(transaction.baseFee) + newExtraFees,
      });
    }

    return transaction;
  }

  async returnBook(transactionId) {
    return await this.service.returnBook(transactionId);
  }
}

export default ReservationFeeDecorator;
