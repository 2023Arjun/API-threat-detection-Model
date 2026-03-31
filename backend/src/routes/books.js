import express from "express";
import {
  getAllBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
} from "../controllers/BookController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { librarianMiddleware } from "../middlewares/librarianMiddleware.js";

const router = express.Router();

router.get("/", getAllBooks);
router.get("/:id", getBookById);
router.post("/", authMiddleware, librarianMiddleware, createBook);
router.put("/:id", authMiddleware, librarianMiddleware, updateBook);
router.delete("/:id", authMiddleware, librarianMiddleware, deleteBook);

export default router;

