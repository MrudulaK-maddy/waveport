const mongoose = require('mongoose');

const auctionSchema = new mongoose.Schema({
  fishId: { type: mongoose.Schema.Types.ObjectId, ref: 'Fish' },
  fishermanId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  fishermanName: { type: String },
  fishName: { type: String, required: true },
  fishImage: { type: String },
  description: { type: String },
  quantity: { type: Number, required: true },
  unit: { type: String, default: 'kg' },

  startingPrice: { type: Number, required: true },
  currentPrice: { type: Number },
  minBidIncrement: { type: Number, default: 10 },
  reservePrice: { type: Number },
  buyNowPrice: { type: Number },

  startTime: { type: Date, required: true },
  endTime: { type: Date, required: true },
  status: {
    type: String,
    enum: ['upcoming', 'active', 'ended', 'cancelled'],
    default: 'upcoming'
  },

  bids: [{
    bidderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    bidderName: { type: String },
    amount: { type: Number },
    timestamp: { type: Date, default: Date.now }
  }],

  winnerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  winnerName: { type: String },
  winningBid: { type: Number },
  totalBidders: { type: Number, default: 0 },
  views: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Auction', auctionSchema);
