/**
 * Run ONCE to clean up broken/partial user registrations stuck in MongoDB.
 * Command: node cleanupDB.js
 */
const mongoose = require('mongoose');
require('dotenv').config();

async function cleanup() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/waveport');
  console.log('✅ Connected to MongoDB\n');

  const col = mongoose.connection.collection('users');

  // 1. Delete unverified fishermen (stuck partial registrations)
  const r1 = await col.deleteMany({ role: 'fisherman', otpVerified: false });
  console.log(`🗑️  Removed ${r1.deletedCount} unverified fisherman registrations`);

  // 2. Auto-approve all buyers
  const r2 = await col.updateMany({ role: 'buyer' }, { $set: { isApproved: true, otpVerified: true } });
  console.log(`✅ Auto-approved ${r2.modifiedCount} buyer accounts`);

  // 3. Show all users
  const users = await col.find({}, { projection: { name:1, email:1, role:1, isApproved:1, otpVerified:1 } }).toArray();
  console.log('\n📋 Current users in DB:');
  users.forEach(u => console.log(`  ${u.role.padEnd(10)} | ${u.isApproved ? '✅ approved' : '❌ pending '} | ${u.otpVerified ? '📱 otp ok' : '📵 no otp'} | ${u.email}`));

  mongoose.disconnect();
  console.log('\n✅ Cleanup done! Try registering again now.\n');
}

cleanup().catch(err => { console.error(err); mongoose.disconnect(); });
