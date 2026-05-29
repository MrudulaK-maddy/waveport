const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Fish = require('../models/Fish');
const Order = require('../models/Order');
const Auction = require('../models/Auction');
const Feedback = require('../models/Feedback');
const { protect, adminOnly } = require('../middleware/auth');
const { sendFishermanApprovedEmail } = require('../utils/emailService');

router.use(protect, adminOnly);

// @GET /api/admin/stats
router.get('/stats', async (req, res) => {
  try {
    const [totalUsers, fishermen, buyers, pendingApprovals, totalFish, totalOrders, totalRevenueArr, activeAuctions] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'fisherman' }),
      User.countDocuments({ role: 'buyer' }),
      User.countDocuments({ role: 'fisherman', isApproved: false, otpVerified: true }),
      Fish.countDocuments({ isAvailable: true }),
      Order.countDocuments(),
      Order.aggregate([{ $group: { _id: null, total: { $sum: '$totalAmount' } } }]),
      Auction.countDocuments({ status: 'active' })
    ]);
    res.json({
      success: true,
      stats: { totalUsers, fishermen, buyers, pendingApprovals, totalFish, totalOrders, totalRevenue: totalRevenueArr[0]?.total || 0, activeAuctions }
    });
  } catch (err) {
    console.error('Stats error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// @GET /api/admin/users
router.get('/users', async (req, res) => {
  try {
    const { role, approved, page = 1, limit = 50 } = req.query;
    const filter = {};
    if (role) filter.role = role;
    // Only fishermen need approval — don't show buyer approval status in filter
    if (approved !== undefined && role === 'fisherman') filter.isApproved = approved === 'true';
    const users = await User.find(filter).select('-password -otp -otpExpiry').sort({ createdAt: -1 }).skip((page-1)*limit).limit(Number(limit));
    const total = await User.countDocuments(filter);
    res.json({ success: true, users, total });
  } catch (err) {
    console.error('Get users error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// @PUT /api/admin/users/:id/approve — only for fishermen
router.put('/users/:id/approve', async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { isApproved: true }, { new: true }).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    console.log(`✅ Fisherman approved: ${user.name} (${user.email})`);
    // Send approval email (non-blocking)
    sendFishermanApprovedEmail(user).catch(e => console.error('Approval email error:', e.message));
    res.json({ success: true, message: `${user.name} approved successfully.`, user });
  } catch (err) {
    console.error('Approve error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// @PUT /api/admin/users/:id/reject
router.put('/users/:id/reject', async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { isApproved: false, isActive: false }, { new: true });
    res.json({ success: true, message: 'User rejected.', user });
  } catch (err) {
    console.error('Reject error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// @DELETE /api/admin/users/:id
router.delete('/users/:id', async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'User deleted.' });
  } catch (err) {
    console.error('Delete user error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// @GET /api/admin/fish
router.get('/fish', async (req, res) => {
  try {
    const fish = await Fish.find().populate('fishermanId', 'name phone').sort({ createdAt: -1 });
    res.json({ success: true, fish });
  } catch (err) {
    console.error('Get fish error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// @POST /api/admin/fish — admin adds fish directly
router.post('/fish', async (req, res) => {
  try {
    const fishData = {
      ...req.body,
      fishermanId: req.body.fishermanId || 'admin',
      fishermanName: req.body.fishermanName || 'Admin',
      price: Number(req.body.price),
      quantity: Number(req.body.quantity),
      isAvailable: true,
    };
    const fish = await Fish.create(fishData);
    res.status(201).json({ success: true, message: 'Fish added to marketplace.', fish });
  } catch (err) {
    console.error('Admin add fish error:', err);
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(e => e.message).join(', ');
      return res.status(400).json({ success: false, message: messages });
    }
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// @PUT /api/admin/fish/:id
router.put('/fish/:id', async (req, res) => {
  try {
    const fish = await Fish.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, message: 'Fish updated.', fish });
  } catch (err) {
    console.error('Update fish error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// @DELETE /api/admin/fish/:id
router.delete('/fish/:id', async (req, res) => {
  try {
    await Fish.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Fish listing deleted.' });
  } catch (err) {
    console.error('Delete fish error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// @GET /api/admin/orders
router.get('/orders', async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).populate('buyerId', 'name email phone');
    res.json({ success: true, orders });
  } catch (err) {
    console.error('Get orders error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// @PUT /api/admin/orders/:id/status
router.put('/orders/:id/status', async (req, res) => {
  try {
    const { status, note } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus: status, $push: { statusHistory: { status, note, timestamp: new Date() } } },
      { new: true }
    );
    const io = req.app.get('io');
    if (io) io.emit('orderStatusUpdate', { orderId: order._id, status, buyerId: order.buyerId });
    res.json({ success: true, message: 'Order status updated.', order });
  } catch (err) {
    console.error('Update order error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// @GET /api/admin/feedback
router.get('/feedback', async (req, res) => {
  try {
    const feedback = await Feedback.find().sort({ createdAt: -1 });
    res.json({ success: true, feedback });
  } catch (err) {
    console.error('Get feedback error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// @PUT /api/admin/feedback/:id/reply
router.put('/feedback/:id/reply', async (req, res) => {
  try {
    const { reply } = req.body;
    const feedback = await Feedback.findByIdAndUpdate(req.params.id, { adminReply: reply, status: 'resolved', repliedAt: new Date() }, { new: true });
    res.json({ success: true, message: 'Reply sent.', feedback });
  } catch (err) {
    console.error('Reply feedback error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// @GET /api/admin/recent-activity
router.get('/recent-activity', async (req, res) => {
  try {
    const [recentOrders, recentUsers, recentFeedback] = await Promise.all([
      Order.find().sort({ createdAt: -1 }).limit(5).select('buyerName totalAmount orderStatus createdAt'),
      User.find().sort({ createdAt: -1 }).limit(5).select('name role isApproved createdAt'),
      Feedback.find().sort({ createdAt: -1 }).limit(5).select('name type message createdAt')
    ]);
    res.json({ success: true, recentOrders, recentUsers, recentFeedback });
  } catch (err) {
    console.error('Recent activity error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
// This line is already written above — file is complete
