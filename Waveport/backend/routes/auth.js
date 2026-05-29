const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { sendBuyerWelcomeEmail, sendFishermanRegistrationEmail } = require('../utils/emailService');

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

const sendOTP = async (phone, otp, name) => {
  console.log(`\n📱 OTP for ${name} (${phone}): ${otp}\n`);
};

// @POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password, role, boatName, licenseNumber, fishingArea, address, city, pincode, language } = req.body;

    if (!name || !email || !phone || !password || !role) {
      return res.status(400).json({ success: false, message: 'All required fields must be filled.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters.' });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check existing — also check for broken partial registrations
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      // If the existing user is unverified AND same role — clean it up and let them re-register
      if (!existingUser.otpVerified && existingUser.role === role) {
        await User.deleteOne({ _id: existingUser._id });
        console.log(`🧹 Cleaned up unverified account for ${normalizedEmail}`);
      } else {
        return res.status(400).json({ success: false, message: 'Email already registered. Please login instead.' });
      }
    }

    const isBuyer = role === 'buyer';
    const otp = generateOTP();

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone,
      password,
      role,
      boatName: boatName || undefined,
      licenseNumber: licenseNumber || undefined,
      fishingArea: fishingArea || undefined,
      address: address || undefined,
      city: city || undefined,
      pincode: pincode || undefined,
      language: language || 'en',
      otp: isBuyer ? undefined : otp,
      otpExpiry: isBuyer ? undefined : new Date(Date.now() + 10 * 60 * 1000),
      isApproved: isBuyer ? true : false,
      otpVerified: isBuyer ? true : false,
    });

    if (!isBuyer) {
      await sendOTP(phone, otp, name);
      // Also send OTP to email (non-blocking)
      sendFishermanRegistrationEmail(user, otp).catch(e => console.error('OTP email error:', e.message));
    }

    if (isBuyer) {
      const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });
      // Send welcome email (non-blocking)
      sendBuyerWelcomeEmail(user).catch(e => console.error('Welcome email error:', e.message));
      return res.status(201).json({
        success: true,
        message: `Welcome to WavePort, ${user.name}! 🌊`,
        autoLogin: true, token,
        user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role, language: user.language, isApproved: true }
      });
    }

    res.status(201).json({
      success: true,
      message: `Registered! OTP sent to ${phone}. Check backend console for OTP code.`,
      userId: user._id,
      requiresOTP: true
    });
  } catch (err) {
    console.error('Register error:', err);
    if (err.code === 11000) {
      return res.status(400).json({ success: false, message: 'Email already registered. Please login instead.' });
    }
    if (err.name === 'ValidationError') {
      const msg = Object.values(err.errors).map(e => e.message).join(', ');
      return res.status(400).json({ success: false, message: msg });
    }
    res.status(500).json({ success: false, message: 'Server error during registration.' });
  }
});

// @POST /api/auth/verify-otp
router.post('/verify-otp', async (req, res) => {
  try {
    const { userId, otp } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    if (user.otpVerified) return res.status(400).json({ success: false, message: 'Already verified.' });
    if (user.otp !== otp) return res.status(400).json({ success: false, message: 'Invalid OTP. Check backend terminal.' });
    if (new Date() > user.otpExpiry) return res.status(400).json({ success: false, message: 'OTP expired. Request a new one.' });

    user.otpVerified = true;
    user.otp = undefined;
    user.otpExpiry = undefined;
    await user.save();

    res.json({ success: true, message: 'Phone verified! Pending admin approval. You will be notified once approved.' });
  } catch (err) {
    console.error('OTP verify error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// @POST /api/auth/resend-otp
router.post('/resend-otp', async (req, res) => {
  try {
    const { userId } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    const otp = generateOTP();
    user.otp = otp;
    user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();
    await sendOTP(user.phone, otp, user.name);
    res.json({ success: true, message: 'New OTP sent! Check backend terminal.' });
  } catch (err) {
    console.error('Resend OTP error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// @POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password, role } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: 'Email and password are required.' });

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) return res.status(401).json({ success: false, message: 'No account found with this email.' });

    if (role && user.role !== role) {
      return res.status(401).json({ success: false, message: `This account is a "${user.role}" account. Please select "${user.role}" on the login page.` });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(401).json({ success: false, message: 'Incorrect password.' });

    if (!user.otpVerified) {
      return res.status(403).json({ success: false, message: 'Please verify your phone number first.', userId: user._id, requiresOTP: true });
    }

    // Only fishermen need admin approval — buyers are always approved
    if (user.role === 'fisherman' && !user.isApproved) {
      return res.status(403).json({ success: false, message: 'Your fisherman account is pending admin approval.' });
    }

    // Auto-fix buyers that somehow got isApproved=false
    if (user.role === 'buyer' && !user.isApproved) {
      await User.findByIdAndUpdate(user._id, { isApproved: true });
    }

    await User.findByIdAndUpdate(user._id, { lastLogin: new Date() });

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });

    res.json({
      success: true,
      message: `Welcome back, ${user.name}! 🌊`,
      token,
      user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role, profilePhoto: user.profilePhoto, language: user.language, isApproved: true }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: 'Server error during login.' });
  }
});

// @POST /api/auth/admin-login
router.post('/admin-login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ success: false, message: 'Username and password required.' });
    if (username !== process.env.ADMIN_USERNAME || password !== process.env.ADMIN_PASSWORD) {
      return res.status(401).json({ success: false, message: 'Invalid admin credentials.' });
    }
    const token = jwt.sign({ id: 'admin', role: 'admin', name: 'Administrator' }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.json({ success: true, message: 'Admin login successful.', token, user: { id: 'admin', name: 'Administrator', role: 'admin' } });
  } catch (err) {
    console.error('Admin login error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// @GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  try {
    if (req.user.role === 'admin') return res.json({ success: true, user: req.user });
    const user = await User.findById(req.user._id).select('-password -otp -otpExpiry');
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    res.json({ success: true, user });
  } catch (err) {
    console.error('Get me error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// @PUT /api/auth/profile
router.put('/profile', protect, async (req, res) => {
  try {
    const updates = { ...req.body };
    delete updates.password; delete updates.role; delete updates.isApproved;
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select('-password');
    res.json({ success: true, message: 'Profile updated.', user });
  } catch (err) {
    console.error('Profile update error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// @PUT /api/auth/change-password
router.put('/change-password', protect, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) return res.status(400).json({ success: false, message: 'Current password incorrect.' });
    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: 'Password changed.' });
  } catch (err) {
    console.error('Change password error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
