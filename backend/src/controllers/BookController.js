import LibraryCatalogue from '../patterns/LibraryCatalogue.js';

export const getAllBooks = async (req, res, next) => {
  try {
    const { q, category } = req.query;
    const catalogue = LibraryCatalogue.getInstance();
    const books = await catalogue.searchBooks(q, { category });
    res.json(books);
  } catch (error) {
    next(error);
  }
};

export const getBookById = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const catalogue = LibraryCatalogue.getInstance();
    const book = await catalogue.getBookById(id);
    
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }
    
    res.json(book);
  } catch (error) {
    next(error);
  }
};

export const createBook = async (req, res, next) => {
  try {
    const { numberOfCopies = 1, ...bookData } = req.body;
    const catalogue = LibraryCatalogue.getInstance();
    const book = await catalogue.addBook(bookData, numberOfCopies);
    res.status(201).json(book);
  } catch (error) {
    next(error);
  }
};

export const updateBook = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { numberOfCopiesToAdd = 0, ...bookData } = req.body;
    const catalogue = LibraryCatalogue.getInstance();
    const book = await catalogue.updateBook(id, bookData, numberOfCopiesToAdd);
    res.json(book);
  } catch (error) {
    next(error);
  }
};

export const deleteBook = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const catalogue = LibraryCatalogue.getInstance();
    await catalogue.removeBook(id);
    res.json({ message: "Book removed successfully" });
  } catch (error) {
    next(error);
  }
};

