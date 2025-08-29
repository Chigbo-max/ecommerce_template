import express from 'express';
import orderService from '../services/orderService.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

// Create order
router.post('/', auth, async (req, res) => {
  try {
    const order = await orderService.createOrder(req.body, req.user.userId);
    res.status(201).json({ message: 'Order created successfully', order });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get user orders
router.get('/my-orders', auth, async (req, res) => {
  try {
    const orders = await orderService.getUserOrders(req.user.userId);
    res.json({ orders });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get order by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const order = await orderService.getOrderById(req.params.id, req.user.userId);
    res.json({ order });
  } catch (error) {
    if (error.message === 'Order not found') {
      res.status(404).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }
});

export default router;