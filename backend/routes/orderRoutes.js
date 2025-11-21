import express from 'express';
import {
  createOrder,
  getMyOrders
} from '../controllers/orderController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// All order routes require authentication
router.post('/create', authenticateToken, createOrder);
router.get('/myorders', authenticateToken, getMyOrders);

export default router;

