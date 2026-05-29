const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Fish = require('../models/Fish');
const Coupon = require('../models/Coupon');
const { protect } = require('../middleware/auth');
const { v4: uuidv4 } = require('uuid');
const { sendOrderConfirmationEmail } = require('../utils/emailService');

// @POST /api/orders - Place order
router.post('/', protect, async (req, res) => {
  try {
    if (req.user.role !== 'buyer') {
      return res.status(403).json({ success: false, message: 'Only buyers can place orders.' });
    }

    const { items, paymentMethod, deliveryAddress, couponCode, notes } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'No items in order.' });
    }

    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      // FIX: Mock fish IDs (m1, m2 etc) are not valid ObjectIds — catch CastError
      // and create order with item data directly without DB lookup
      let fish = null;
      const isMockId = !item.fishId || item.fishId.toString().startsWith('m') || item.fishId.toString().length < 20;

      if (!isMockId) {
        try {
          fish = await Fish.findById(item.fishId);
        } catch (castErr) {
          // CastError — invalid ObjectId, treat as mock/demo item
          fish = null;
        }
      }

      const price = fish ? fish.price : (item.price || item.pricePerUnit || 0);
      const qty = Number(item.quantity) || 1;
      const itemTotal = price * qty;
      subtotal += itemTotal;

      orderItems.push({
        fishId: fish ? fish._id : undefined,
        fishName: fish ? fish.name : (item.fishName || 'Fish'),
        quantity: qty,
        unit: fish ? (fish.unit || 'kg') : (item.unit || 'kg'),
        pricePerUnit: price,
        totalPrice: itemTotal,
        image: fish ? (fish.images?.[0] || '') : (item.image || '')
      });

      // Only update real fish documents
      if (fish) {
        fish.quantity = Math.max(0, (fish.quantity || 0) - qty);
        fish.sold = (fish.sold || 0) + qty;
        if (fish.quantity <= 0) fish.isAvailable = false;
        await fish.save();
      }
    }

    // Coupon
    let discount = 0;
    let appliedCoupon = null;
    if (couponCode) {
      try {
        const coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), isActive: true });
        if (coupon && new Date() <= coupon.validUntil && coupon.usedCount < coupon.usageLimit && subtotal >= (coupon.minOrderValue || 0)) {
          discount = coupon.discountType === 'percentage'
            ? Math.min((subtotal * coupon.discountValue) / 100, coupon.maxDiscount || Infinity)
            : coupon.discountValue;
          coupon.usedCount += 1;
          if (req.user._id) coupon.usedBy.push(req.user._id);
          await coupon.save();
          appliedCoupon = couponCode;
        }
      } catch (couponErr) {
        console.error('Coupon error (non-fatal):', couponErr.message);
      }
    }

    const deliveryCharge = subtotal > 500 ? 0 : 40;
    const totalAmount = Math.max(0, subtotal - discount + deliveryCharge);
    const trackingId = `WP${uuidv4().split('-')[0].toUpperCase()}`;

    // Normalize paymentMethod — frontend sends 'netbanking', model accepts 'netbanking'
    const validPaymentMethods = ['upi', 'cash', 'card', 'netbanking', 'cod'];
    const normalizedPayment = validPaymentMethods.includes(paymentMethod) ? paymentMethod : 'cod';

    const order = await Order.create({
      buyerId: req.user._id,
      buyerName: req.user.name || '',
      buyerPhone: req.user.phone || '',
      buyerEmail: req.user.email || '',
      items: orderItems,
      subtotal,
      discount,
      couponCode: appliedCoupon,
      deliveryCharge,
      totalAmount,
      paymentMethod: normalizedPayment,
      paymentStatus: (normalizedPayment === 'cod' || normalizedPayment === 'cash') ? 'pending' : 'completed',
      transactionId: uuidv4(),
      deliveryAddress: deliveryAddress || {},
      trackingId,
      notes: notes || '',
      estimatedDelivery: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      statusHistory: [{ status: 'placed', note: 'Order placed successfully', timestamp: new Date() }]
    });

    const io = req.app.get('io');
    if (io) io.emit('newOrder', { orderId: order._id, buyerName: req.user.name, totalAmount });

    // Send order confirmation email (non-blocking)
    sendOrderConfirmationEmail(req.user, order).catch(e => console.error('Order email error:', e.message));

    res.status(201).json({
      success: true,
      message: '🎉 Order placed successfully!',
      order,
      trackingId
    });
  } catch (err) {
    console.error('Place order error:', err);
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(e => e.message).join(', ');
      return res.status(400).json({ success: false, message: 'Validation error: ' + messages });
    }
    if (err.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid item ID format.' });
    }
    res.status(500).json({ success: false, message: 'Server error: ' + err.message });
  }
});

// @GET /api/orders/my-orders
router.get('/my-orders', protect, async (req, res) => {
  try {
    const orders = await Order.find({ buyerId: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (err) {
    console.error('My orders error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// @GET /api/orders/fisherman-orders
router.get('/fisherman-orders', protect, async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).limit(100);
    res.json({ success: true, orders });
  } catch (err) {
    console.error('Fisherman orders error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// @GET /api/orders/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
    res.json({ success: true, order });
  } catch (err) {
    console.error('Get order error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
