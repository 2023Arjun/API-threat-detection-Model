import BaseBorrowService from "../patterns/BorrowService.js";
import LateFeeDecorator from "../patterns/decorators/LateFeeDecorator.js";
import ReservationFeeDecorator from "../patterns/decorators/ReservationFeeDecorator.js";
import NotificationCenter from "../patterns/NotificationCenter.js";
import LibraryCatalogue from "../patterns/LibraryCatalogue.js";
import { BorrowTransaction, BookCopy, Book } from "../models/index.js";

// Create decorated service with fee decorators
const baseService = new BaseBorrowService();
const lateFeeService = new LateFeeDecorator(baseService);
const borrowService = new ReservationFeeDecorator(lateFeeService);

class BorrowService {
  async borrowBook(userId, bookId) {
    const transaction = await borrowService.borrowBook(userId, bookId);
    
    // Update book availability count
    const catalogue = LibraryCatalogue.getInstance();
    await catalogue.updateBookAvailability(bookId);
    
    return transaction;
  }

  async returnBook(transactionId) {
    const result = await borrowService.returnBook(transactionId);
    
    // Update book availability count
    const catalogue = LibraryCatalogue.getInstance();
    await catalogue.updateBookAvailability(result.bookId);
    
    // Notify observers about book return
    const notificationCenter = NotificationCenter.getInstance();
    await notificationCenter.notify("BOOK_RETURNED", {
      bookId: result.bookId,
      transactionId,
      userId: result.transaction.userId
    });

    return result;
  }

  async getMyBorrows(userId) {
    return await BorrowTransaction.findAll({
      where: { userId },
      include: [
        {
          model: BookCopy,
          as: 'bookCopy',
          include: [
            {
              model: Book,
              as: 'book'
            }
          ]
        }
      ],
      order: [["borrowDate", "DESC"]],
    });
  }
}

export default new BorrowService();

