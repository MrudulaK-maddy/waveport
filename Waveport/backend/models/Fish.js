const mongoose = require('mongoose');

const fishSchema = new mongoose.Schema({
  name: { type: String, required: true },
  nameKannada: { type: String },
  nameHindi: { type: String },
  scientificName: { type: String },
  category: {
    type: String,
    enum: ['saltwater', 'freshwater', 'shellfish', 'prawn', 'crab', 'squid', 'exotic'],
    required: true
  },
  description: { type: String },
  price: { type: Number, required: true },
  pricePerKg: { type: Number },
  quantity: { type: Number, required: true, default: 0 },
  unit: { type: String, default: 'kg' },
  images: [{ type: String }],
  // FIX: fishermanId is mixed type — can be ObjectId (fisherman) or string 'admin'
  fishermanId: { type: mongoose.Schema.Types.Mixed },
  fishermanName: { type: String, default: 'Unknown' },
  catchLocation: { type: String },
  catchDate: { type: Date, default: Date.now },
  expiryDate: { type: Date },
  isFresh: { type: Boolean, default: true },
  isAvailable: { type: Boolean, default: true },
  isAuction: { type: Boolean, default: false },

  nutrition: {
    calories: { type: Number },
    protein: { type: Number },
    fat: { type: Number },
    omega3: { type: Number },
    vitamins: [String],
    minerals: [String]
  },

  healthBenefits: [{ type: String }],
  cookingMethods: [{ type: String }],
  youtubeRecipeUrl: { type: String },
  youtubeRecipeUrl2: { type: String },

  bestBuyTime: { type: String },
  seasonAvailability: [{ type: String }],
  marketTrend: { type: String, enum: ['rising', 'falling', 'stable'], default: 'stable' },
  previousPrice: { type: Number },

  rating: { type: Number, default: 0 },
  reviews: [{
    userId: { type: mongoose.Schema.Types.Mixed },
    comment: String,
    rating: Number,
    date: { type: Date, default: Date.now }
  }],

  views: { type: Number, default: 0 },
  // FIX: default:0 so fish.sold += quantity never becomes NaN
  sold: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Fish', fishSchema);
