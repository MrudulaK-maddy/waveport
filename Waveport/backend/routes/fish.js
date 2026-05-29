const express = require('express');
const router = express.Router();
const Fish = require('../models/Fish');
const { protect, adminOnly } = require('../middleware/auth');

// @GET /api/fish - Get all available fish (public)
router.get('/', async (req, res) => {
  try {
    const { category, search, sort, minPrice, maxPrice, page = 1, limit = 50 } = req.query;
    const filter = { isAvailable: true, isAuction: false };

    if (category && category !== 'all') filter.category = category;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { nameKannada: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'price_asc') sortOption = { price: 1 };
    if (sort === 'price_desc') sortOption = { price: -1 };
    if (sort === 'popular') sortOption = { sold: -1 };
    if (sort === 'rating') sortOption = { rating: -1 };

    const fish = await Fish.find(filter)
      .populate('fishermanId', 'name phone fishingArea')
      .sort(sortOption)
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Fish.countDocuments(filter);
    res.json({ success: true, fish, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    console.error('Get fish error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// @GET /api/fish/:id - Get single fish
router.get('/:id', async (req, res) => {
  try {
    const fish = await Fish.findById(req.params.id).populate('fishermanId', 'name phone fishingArea boatName');
    if (!fish) return res.status(404).json({ success: false, message: 'Fish not found.' });
    fish.views = (fish.views || 0) + 1;
    await fish.save();
    res.json({ success: true, fish });
  } catch (err) {
    console.error('Get fish by id error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// @POST /api/fish - Fisherman OR Admin adds fish
router.post('/', protect, async (req, res) => {
  try {
    // Allow both fisherman and admin to add fish
    if (req.user.role !== 'fisherman' && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only fishermen or admin can add fish listings.' });
    }

    // Fishermen must be approved
    if (req.user.role === 'fisherman' && !req.user.isApproved) {
      return res.status(403).json({ success: false, message: 'Your account must be approved by admin first.' });
    }

    const fishermanId = req.user.role === 'admin' ? (req.body.fishermanId || req.user.id) : req.user._id;
    const fishermanName = req.user.role === 'admin' ? (req.body.fishermanName || 'Admin') : req.user.name;

    const fishData = {
      ...req.body,
      fishermanId,
      fishermanName,
      price: Number(req.body.price),
      quantity: Number(req.body.quantity),
    };

    const fish = await Fish.create(fishData);
    const io = req.app.get('io');
    if (io) io.to('market').emit('newFishListing', fish);
    res.status(201).json({ success: true, message: 'Fish listing added!', fish });
  } catch (err) {
    console.error('Add fish error:', err);
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(e => e.message).join(', ');
      return res.status(400).json({ success: false, message: messages });
    }
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// @PUT /api/fish/:id - Update fish
router.put('/:id', protect, async (req, res) => {
  try {
    let fish;
    if (req.user.role === 'admin') {
      fish = await Fish.findById(req.params.id);
    } else {
      fish = await Fish.findOne({ _id: req.params.id, fishermanId: req.user._id });
    }
    if (!fish) return res.status(404).json({ success: false, message: 'Fish not found or unauthorized.' });
    Object.assign(fish, req.body);
    await fish.save();
    res.json({ success: true, message: 'Fish updated.', fish });
  } catch (err) {
    console.error('Update fish error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// @DELETE /api/fish/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    if (req.user.role === 'admin') {
      await Fish.findByIdAndDelete(req.params.id);
    } else {
      await Fish.findOneAndDelete({ _id: req.params.id, fishermanId: req.user._id });
    }
    res.json({ success: true, message: 'Fish listing removed.' });
  } catch (err) {
    console.error('Delete fish error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// @GET /api/fish/fisherman/my-catch
router.get('/fisherman/my-catch', protect, async (req, res) => {
  try {
    if (req.user.role !== 'fisherman' && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }
    const filter = req.user.role === 'admin' ? {} : { fishermanId: req.user._id };
    const fish = await Fish.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, fish });
  } catch (err) {
    console.error('My catch error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// @POST /api/fish/:id/review
router.post('/:id/review', protect, async (req, res) => {
  try {
    const { comment, rating } = req.body;
    const fish = await Fish.findById(req.params.id);
    if (!fish) return res.status(404).json({ success: false, message: 'Fish not found.' });
    fish.reviews.push({ userId: req.user._id, comment, rating });
    const avgRating = fish.reviews.reduce((sum, r) => sum + r.rating, 0) / fish.reviews.length;
    fish.rating = parseFloat(avgRating.toFixed(1));
    await fish.save();
    res.json({ success: true, message: 'Review added.', fish });
  } catch (err) {
    console.error('Review error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
