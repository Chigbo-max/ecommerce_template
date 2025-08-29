import express from 'express';
import multer from 'multer';
import productService from '../services/productService.js';
import orderService from '../services/orderService.js';
import User from '../models/User.js';
import Newsletter from '../models/Newsletter.js';
import { auth, adminAuth } from '../middleware/auth.js';
import { storage } from '../config/cloudinary.js';

const router = express.Router();

// Configure multer with Cloudinary storage
const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

// Get dashboard stats
router.get('/dashboard', auth, adminAuth, async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments();
    const totalOrders = await Order.countDocuments();
    const totalUsers = await User.countDocuments({ role: 'customer' });
    const totalRevenue = await Order.aggregate([
      { $match: { paymentStatus: 'verified' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]);
    
    const pendingOrders = await Order.countDocuments({ paymentStatus: 'pending' });
    const subscribers = await Newsletter.countDocuments({ isActive: true });
    
    res.json({
      stats: {
        totalProducts,
        totalOrders,
        totalUsers,
        totalRevenue: totalRevenue[0]?.total || 0,
        pendingOrders,
        subscribers,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Products management
router.get('/products', auth, adminAuth, async (req, res) => {
  try {
    const result = await productService.getAllProducts(req.query);
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.post('/products', auth, adminAuth, upload.array('images', 5), async (req, res) => {
  try {
    const product = await productService.createProduct(req.body, req.files);
    res.status(201).json({ message: 'Product created successfully', product });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.put('/products/:id', auth, adminAuth, upload.array('images', 5), async (req, res) => {
  try {
    const product = await productService.updateProduct(req.params.id, req.body, req.files);
    res.json({ message: 'Product updated successfully', product });
  } catch (error) {
    if (error.message === 'Product not found') {
      res.status(404).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }
});

router.delete('/products/:id', auth, adminAuth, async (req, res) => {
  try {
    const result = await productService.deleteProduct(req.params.id);
    res.json(result);
  } catch (error) {
    if (error.message === 'Product not found') {
      res.status(404).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }
});

// Orders management
router.get('/orders', auth, adminAuth, async (req, res) => {
  try {
    const result = await orderService.getAllOrders(req.query);
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.patch('/orders/:id/verify-payment', auth, adminAuth, async (req, res) => {
  try {
    const order = await orderService.verifyPayment(req.params.id);
    res.json({ message: 'Payment verified successfully', order });
  } catch (error) {
    if (error.message === 'Order not found') {
      res.status(404).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }
});

// Users management
router.get('/users', auth, adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;
    
    const users = await User.find({ role: 'customer' })
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));
    
    const total = await User.countDocuments({ role: 'customer' });
    
    res.json({
      users,
      pagination: {
        page: Number(page),
        pages: Math.ceil(total / limit),
        total,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

export default router;