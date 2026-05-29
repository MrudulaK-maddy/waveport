const express = require('express');
const router = express.Router();
const Feedback = require('../models/Feedback');
const { protect } = require('../middleware/auth');

router.post('/', async (req, res) => {
  try {
    const feedback = await Feedback.create(req.body);
    res.status(201).json({ success: true, message: 'Thank you for your feedback! 🙏', feedback });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

router.get('/', async (req, res) => {
  try {
    const feedback = await Feedback.find({ status: 'resolved' }).select('-adminReply').limit(20);
    res.json({ success: true, feedback });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
