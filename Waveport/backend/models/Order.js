const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  buyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  buyerName: { type: String },
  buyerPhone: { type: String },
  buyerEmail: { type: String },
  fishermanId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  fishermanName: { type: String },

  items: [{
    fishId: { type: mongoose.Schema.Types.ObjectId, ref: 'Fish' },
    fishName: { type: String },
    quantity: { type: Number },
    unit: { type: String },
    pricePerUnit: { type: Number },
    totalPrice: { type: Number },
    image: { type: String }
  }],

  subtotal: { type: Number, required: true },
  discount: { type: Number, default: 0 },
  couponCode: { type: String },
  deliveryCharge: { type: Number, default: 40 },
  totalAmount: { type: Number, required: true },

  paymentMethod: {
    type: String,
    enum: ['upi', 'cash', 'card', 'netbanking', 'cod'],
    required: true
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  transactionId: { type: String },

  deliveryAddress: {
    street: String,
    city: String,
    state: String,
    pincode: String
  },

  orderStatus: {
    type: String,
    enum: ['placed', 'confirmed', 'processing', 'dispatched', 'delivered', 'cancelled'],
    default: 'placed'
  },

  statusHistory: [{
    status: String,
    timestamp: { type: Date, default: Date.now },
    note: String
  }],

  estimatedDelivery: { type: Date },
  deliveredAt: { type: Date },
  trackingId: { type: String },
  notes: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
