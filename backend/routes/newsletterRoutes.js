import express from 'express';
import Newsletter from '../models/Newsletter.js';
import { auth, adminAuth } from '../middleware/auth.js';

const router = express.Router();

// Subscribe to newsletter
router.post('/subscribe', async (req, res) => {
  try {
    const { email } = req.body;
    
    const existingSubscriber = await Newsletter.findOne({ email });
    if (existingSubscriber) {
      if (!existingSubscriber.isActive) {
        existingSubscriber.isActive = true;
        await existingSubscriber.save();
        return res.json({ message: 'Successfully resubscribed to newsletter' });
      }
      return res.status(400).json({ message: 'Email already subscribed' });
    }
    
    const subscriber = new Newsletter({ email });
    await subscriber.save();
    
    res.status(201).json({ message: 'Successfully subscribed to newsletter' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get all subscribers (admin only)
router.get('/subscribers', auth, adminAuth, async (req, res) => {
  try {
    const subscribers = await Newsletter.find({ isActive: true }).sort({ createdAt: -1 });
    res.json({ subscribers });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

export default router;