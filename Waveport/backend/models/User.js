const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, required: true },
  // FIX: Remove minlength validator — Mongoose validates BEFORE pre('save') hashing.
  // minlength:8 on the plain password is fine, but if it fails it throws a
  // Mongoose ValidationError that shows as "Server error" to the user.
  // Validation is handled in the route instead.
  password: { type: String, required: true },
  role: { type: String, enum: ['fisherman', 'buyer'], required: true },
  profilePhoto: { type: String, default: '' },
  isApproved: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  otp: { type: String },
  otpExpiry: { type: Date },
  otpVerified: { type: Boolean, default: false },

  // Fisherman-specific
  boatName: { type: String },
  licenseNumber: { type: String },
  fishingArea: { type: String },
  weatherAlerts: { type: Boolean, default: true },
  language: { type: String, enum: ['en', 'kn', 'hi'], default: 'en' },

  // Buyer-specific
  address: { type: String },
  city: { type: String },
  pincode: { type: String },

  // Common
  subscribedAlerts: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  lastLogin: { type: Date }
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
