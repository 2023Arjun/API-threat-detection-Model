import { Decorator } from "../decorator.js";

class LateFeeDecorator extends Decorator {
  constructor(service) {
    super(service);
    this.service = service;
    this.lateFeePerDay = 1.0;
  }

  async borrowBook(userId, bookId) {
    return await this.service.borrowBook(userId, bookId);
  }

  async returnBook(transactionId) {
    const result = await this.service.returnBook(transactionId);
    const { transaction } = result;

    // Calculate late fee if book is overdue
    const returnDate = new Date(transaction.returnDate);
    const dueDate = new Date(transaction.dueDate);

    if (returnDate > dueDate) {
      const daysOverdue = Math.ceil(
        (returnDate - dueDate) / (1000 * 60 * 60 * 24)
      );
      const lateFee = daysOverdue * this.lateFeePerDay;
      
      // Get current extraFees (might have reservation fee from ReservationFeeDecorator)
      const currentExtraFees = parseFloat(transaction.extraFees) || 0;
      const newExtraFees = currentExtraFees + lateFee;

      await transaction.update({
        extraFees: newExtraFees,
        totalFee: parseFloat(transaction.baseFee) + newExtraFees,
      });
    }

    return result;
  }
}

export default LateFeeDecorator;
