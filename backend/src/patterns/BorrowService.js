import {
  BorrowTransaction,
  BookCopy,
  User,
  Reservation,
} from "../models/index.js";
import { Component } from "./decorator.js";
import { Op } from "sequelize";

class BaseBorrowService extends Component {
  async borrowBook(userId, bookId) {
    // Check user's active borrow count
    const user = await User.findByPk(userId);
    if (!user) {
      throw new Error("User not found");
    }

    const activeBorrows = await BorrowTransaction.count({
      where: {
        userId,
        status: "active",
      },
    });

    if (activeBorrows >= user.borrowLimit) {
      throw new Error(
        `Borrow limit reached. Maximum ${user.borrowLimit} books allowed.`
      );
    }

    // Check for overdue books
    const overdueBooks = await BorrowTransaction.count({
      where: {
        userId,
        status: "overdue",
      },
    });

    if (overdueBooks > 0) {
      throw new Error("Cannot borrow books. You have overdue books to return.");
    }

    // Find available copy
    const availableCopy = await BookCopy.findOne({
      where: {
        bookId,
        status: "available",
      },
    });

    if (!availableCopy) {
      throw new Error("No available copies of this book");
    }

    // Calculate due date based on user role
    let borrowDays = 14;
    if (user.role === "faculty" || user.role === "librarian") {
      borrowDays = 30;
    }
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + borrowDays);

    // Create borrow transaction
    const transaction = await BorrowTransaction.create({
      userId,
      bookCopyId: availableCopy.id,
      borrowDate: new Date(),
      dueDate,
      status: "active",
    });

    // Update copy status to borrowed
    await availableCopy.update({ status: "borrowed" });

    // Mark any active reservations for this book as borrowed (fulfilled)
    await Reservation.update(
      { status: "borrowed" },
      {
        where: {
          bookId,
          status: { [Op.in]: ["waiting", "notified"] },
        },
      }
    );

    return transaction;
  }

  async returnBook(transactionId) {
    const transaction = await BorrowTransaction.findByPk(transactionId, {
      include: [
        { model: BookCopy, as: "bookCopy" },
        { model: User, as: "user" },
      ],
    });

    if (!transaction) {
      throw new Error("Transaction not found");
    }

    if (transaction.status === "returned") {
      throw new Error("Book already returned");
    }

    const returnDate = new Date();

    // Update transaction status
    await transaction.update({
      returnDate,
      status: "returned",
    });

    // Update copy status to available
    await transaction.bookCopy.update({ status: "available" });

    return {
      transaction,
      bookId: transaction.bookCopy.bookId,
    };
  }
}

export default BaseBorrowService;
