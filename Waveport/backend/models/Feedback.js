const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  name: { type: String, required: true },
  email: { type: String, required: true },
  type: { type: String, enum: ['feedback', 'complaint', 'suggestion', 'qna'], default: 'feedback' },
  subject: { type: String },
  message: { type: String, required: true },
  rating: { type: Number, min: 1, max: 5 },
  status: { type: String, enum: ['pending', 'reviewed', 'resolved'], default: 'pending' },
  adminReply: { type: String },
  repliedAt: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('Feedback', feedbackSchema);
