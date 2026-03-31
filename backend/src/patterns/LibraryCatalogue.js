import { Book, BookCopy, BorrowTransaction } from "../models/index.js";
import { Op } from "sequelize";
import Singleton from "./singleton.js";

class LibraryCatalogue extends Singleton {
  constructor() {
    super();
  }

  static getInstance() {
    if (!LibraryCatalogue.instance) {
      LibraryCatalogue.instance = new LibraryCatalogue();
    }
    return LibraryCatalogue.instance;
  }

  // Search books by title, author, or ISBN
  async searchBooks(query = "", filters = {}) {
    const whereClause = {};

    if (query) {
      whereClause[Op.or] = [
        { title: { [Op.like]: `%${query}%` } },
        { author: { [Op.like]: `%${query}%` } },
        { isbn: { [Op.like]: `%${query}%` } },
      ];
    }

    if (filters.category) {
      whereClause.category = filters.category;
    }

    return await Book.findAll({
      where: whereClause,
      include: [
        {
          model: BookCopy,
          as: "copies",
        },
      ],
    });
  }

  // Add new book with specified number of copies
  async addBook(bookData, numberOfCopies = 1) {
    const book = await Book.create(bookData);

    const copies = [];
    for (let i = 1; i <= numberOfCopies; i++) {
      copies.push({
        bookId: book.id,
        copyNumber: `${book.isbn}-${i}`,
        status: "available",
      });
    }

    await BookCopy.bulkCreate(copies);

    await this.updateBookAvailability(book.id);

    return book;
  }

  // Remove book by deleting it and all its copies
  async removeBook(bookId) {
    const book = await Book.findByPk(bookId);
    if (!book) {
      throw new Error("Book not found");
    }

    // Get all copies for this book
    const copies = await BookCopy.findAll({ where: { bookId } });
    const copyIds = copies.map((copy) => copy.id);

    // Check if there are active borrows for any of these copies
    if (copyIds.length > 0) {
      const activeBorrows = await BorrowTransaction.count({
        where: {
          bookCopyId: { [Op.in]: copyIds },
          status: { [Op.in]: ["active", "overdue"] },
        },
      });

      if (activeBorrows > 0) {
        throw new Error(
          "Cannot delete book. There are active borrows for this book."
        );
      }
    }

    // Delete all copies first
    await BookCopy.destroy({ where: { bookId } });

    // Delete the book
    await book.destroy();

    return { message: "Book deleted successfully" };
  }

  // Update available copies count
  async updateBookAvailability(bookId) {
    const availableCount = await BookCopy.count({
      where: {
        bookId,
        status: "available",
      },
    });

    const totalCount = await BookCopy.count({
      where: { bookId },
    });

    await Book.update(
      {
        availableCopies: availableCount,
        totalCopies: totalCount,
      },
      { where: { id: bookId } }
    );
  }

  // Update book details
  async updateBook(bookId, bookData, numberOfCopiesToAdd = 0) {
    const book = await Book.findByPk(bookId);
    if (!book) {
      throw new Error("Book not found");
    }

    // Update book fields
    await book.update(bookData);

    // Add new copies if specified
    if (numberOfCopiesToAdd > 0) {
      const existingCopies = await BookCopy.count({ where: { bookId } });
      const copies = [];
      for (let i = 1; i <= numberOfCopiesToAdd; i++) {
        copies.push({
          bookId: book.id,
          copyNumber: `${book.isbn}-${existingCopies + i}`,
          status: "available",
        });
      }
      await BookCopy.bulkCreate(copies);
    }

    // Update availability counts
    await this.updateBookAvailability(bookId);

    return await this.getBookById(bookId);
  }

  // Get book by ID with copies
  async getBookById(bookId) {
    return await Book.findByPk(bookId, {
      include: [
        {
          model: BookCopy,
          as: "copies",
        },
      ],
    });
  }
}

export default LibraryCatalogue;
