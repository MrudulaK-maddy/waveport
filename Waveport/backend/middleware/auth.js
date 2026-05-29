const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.protect = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (!token) {
      return res.status(401).json({ success: false, message: 'Not authorized. Please login.' });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role === 'admin') {
      req.user = { id: 'admin', role: 'admin', name: 'Administrator' };
      return next();
    }

    const user = await User.findById(decoded.id).select('-password');
    if (!user) return res.status(401).json({ success: false, message: 'User not found.' });
    if (!user.isActive) return res.status(401).json({ success: false, message: 'Account deactivated.' });

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid token.' });
  }
};

exports.adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') return next();
  return res.status(403).json({ success: false, message: 'Admin access required.' });
};

exports.fishermanOnly = (req, res, next) => {
  if (req.user && req.user.role === 'fisherman') return next();
  return res.status(403).json({ success: false, message: 'Fisherman access required.' });
};

exports.buyerOnly = (req, res, next) => {
  if (req.user && req.user.role === 'buyer') return next();
  return res.status(403).json({ success: false, message: 'Buyer access required.' });
};

exports.approvedOnly = (req, res, next) => {
  if (req.user.role === 'admin') return next();
  if (!req.user.isApproved) {
    return res.status(403).json({ success: false, message: 'Account pending admin approval.' });
  }
  next();
};
