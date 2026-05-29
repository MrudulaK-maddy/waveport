const express = require('express');
const router = express.Router();
const Auction = require('../models/Auction');
const { protect } = require('../middleware/auth');

// @GET /api/auctions
router.get('/', async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};
    const auctions = await Auction.find(filter).sort({ startTime: 1 });
    res.json({ success: true, auctions });
  } catch (err) {
    console.error('Get auctions error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// @GET /api/auctions/:id
router.get('/:id', async (req, res) => {
  try {
    const auction = await Auction.findById(req.params.id).populate('bids.bidderId', 'name');
    if (!auction) return res.status(404).json({ success: false, message: 'Auction not found.' });
    await Auction.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });
    res.json({ success: true, auction });
  } catch (err) {
    console.error('Get auction error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// @POST /api/auctions - Create (fisherman only)
router.post('/', protect, async (req, res) => {
  try {
    if (req.user.role !== 'fisherman' && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only fishermen can create auctions.' });
    }
    if (req.user.role === 'fisherman' && !req.user.isApproved) {
      return res.status(403).json({ success: false, message: 'Your account must be approved first.' });
    }

    const auction = await Auction.create({
      ...req.body,
      fishermanId: req.user._id || 'admin',
      fishermanName: req.user.name,
      currentPrice: req.body.startingPrice
    });

    // FIX: null-check io
    const io = req.app.get('io');
    if (io) io.emit('newAuction', auction);

    res.status(201).json({ success: true, message: 'Auction created!', auction });
  } catch (err) {
    console.error('Create auction error:', err);
    res.status(500).json({ success: false, message: 'Server error creating auction.' });
  }
});

// @POST /api/auctions/:id/bid - Place bid
// FIX: Removed approvedOnly middleware — was blocking buyers
// Buyers are auto-approved so isApproved=true, but approvedOnly was reading stale req.user
// Now: check manually inside — any logged-in buyer or fisherman can bid
router.post('/:id/bid', protect, async (req, res) => {
  try {
    // Admin cannot bid
    if (req.user.role === 'admin') {
      return res.status(403).json({ success: false, message: 'Admin cannot place bids.' });
    }

    const { amount } = req.body;
    if (!amount || isNaN(amount) || amount <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid bid amount.' });
    }

    const auction = await Auction.findById(req.params.id);
    if (!auction) return res.status(404).json({ success: false, message: 'Auction not found.' });
    if (auction.status !== 'active') return res.status(400).json({ success: false, message: 'Auction is not active.' });
    if (new Date() > new Date(auction.endTime)) return res.status(400).json({ success: false, message: 'Auction has ended.' });
    if (Number(amount) <= auction.currentPrice) {
      return res.status(400).json({ success: false, message: `Bid must be above ₹${auction.currentPrice}.` });
    }
    const minIncrement = auction.minBidIncrement || 10;
    if (Number(amount) < auction.currentPrice + minIncrement) {
      return res.status(400).json({ success: false, message: `Minimum bid increment is ₹${minIncrement}.` });
    }

    auction.bids.push({
      bidderId: req.user._id,
      bidderName: req.user.name,
      amount: Number(amount),
      timestamp: new Date()
    });
    auction.currentPrice = Number(amount);
    auction.totalBidders = new Set(auction.bids.map(b => b.bidderId?.toString())).size;
    await auction.save();

    // FIX: null-check io before emitting
    const io = req.app.get('io');
    if (io) {
      io.to(`auction_${auction._id}`).emit('newBid', {
        auctionId: auction._id,
        bidderName: req.user.name,
        amount: Number(amount),
        totalBidders: auction.totalBidders,
        timestamp: new Date()
      });
    }

    res.json({ success: true, message: '🎉 Bid placed!', currentPrice: Number(amount), totalBidders: auction.totalBidders });
  } catch (err) {
    console.error('Place bid error:', err);
    res.status(500).json({ success: false, message: 'Server error placing bid: ' + err.message });
  }
});

// @PUT /api/auctions/:id/status
router.put('/:id/status', protect, async (req, res) => {
  try {
    const { status } = req.body;
    const auction = await Auction.findByIdAndUpdate(req.params.id, { status }, { new: true });
    res.json({ success: true, auction });
  } catch (err) {
    console.error('Update auction status error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
