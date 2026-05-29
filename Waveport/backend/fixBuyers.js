/**
 * Run this ONCE to fix all existing buyer accounts stuck on "pending approval"
 * Command: node fixBuyers.js
 */
const mongoose = require('mongoose');
require('dotenv').config();

async function fixBuyers() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/waveport');
    console.log('✅ Connected to MongoDB');

    // Auto-approve all buyers and mark OTP as verified
    const result = await mongoose.connection.collection('users').updateMany(
      { role: 'buyer' },
      { $set: { isApproved: true, otpVerified: true } }
    );
    console.log(`✅ Fixed ${result.modifiedCount} buyer accounts — they can now login!`);

    // Show all users
    const users = await mongoose.connection.collection('users').find({}, { projection: { name:1, email:1, role:1, isApproved:1, otpVerified:1 } }).toArray();
    console.log('\n📋 All users in DB:');
    users.forEach(u => console.log(`  ${u.role.padEnd(10)} | ${u.isApproved ? '✅ approved' : '❌ pending '} | ${u.otpVerified ? '📱 otp ok' : '📵 no otp'} | ${u.email}`));

    mongoose.disconnect();
    console.log('\n✅ Done! Buyers can now login immediately.');
  } catch (err) {
    console.error('Error:', err.message);
    mongoose.disconnect();
  }
}

fixBuyers();
