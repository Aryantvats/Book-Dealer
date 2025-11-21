import express from 'express';
import {
  getAllBooks,
  getBookById,
  getBooksByCategory,
  searchBooks,
  createBook,
  bulkCreateBooks,
  updateBook,
  deleteBook
} from '../controllers/bookController.js';
import { authenticateToken, isAdmin } from '../middleware/auth.js';
import { validateBook, validateSearch } from '../middleware/validation.js';

const router = express.Router();

// Public routes
router.get('/', validateSearch, getAllBooks);
router.get('/search', validateSearch, searchBooks);
router.get('/category/:name', getBooksByCategory);
router.get('/:id', getBookById);

// Admin only routes
router.post('/', authenticateToken, isAdmin, validateBook, createBook);
router.post('/bulk', authenticateToken, isAdmin, bulkCreateBooks);
router.put('/:id', authenticateToken, isAdmin, validateBook, updateBook);
router.delete('/:id', authenticateToken, isAdmin, deleteBook);

export default router;

