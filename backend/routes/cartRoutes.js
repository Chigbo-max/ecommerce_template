import express from 'express';
import cartService from '../services/cartService.js';

const router = express.Router();

// Validate cart items
router.post('/validate', async (req, res) => {
  try {
    const items = await cartService.validateCartItems(req.body.items);
    res.json({ items });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

export default router;