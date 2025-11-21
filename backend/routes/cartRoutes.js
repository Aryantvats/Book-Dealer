import express from 'express';
import {
  addToCart,
  getCart,
  updateCartItem,
  removeFromCart
} from '../controllers/cartController.js';
import { authenticateToken } from '../middleware/auth.js';
import { validateCartAdd, validateCartUpdate } from '../middleware/validation.js';

const router = express.Router();

// All cart routes require authentication
router.post('/add', authenticateToken, validateCartAdd, addToCart);
router.get('/', authenticateToken, getCart);
router.put('/update/:cartId', authenticateToken, validateCartUpdate, updateCartItem);
router.delete('/remove/:cartId', authenticateToken, removeFromCart);

export default router;

