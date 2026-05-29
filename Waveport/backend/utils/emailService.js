const nodemailer = require('nodemailer');

const createTransporter = () => {
  if (!process.env.EMAIL_USER || process.env.EMAIL_USER === 'your_email@gmail.com') {
    console.log('⚠️  Email not configured — add EMAIL_USER and EMAIL_PASS to .env');
    return null;
  }
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: Number(process.env.EMAIL_PORT) || 587,
    secure: false,
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });
};

const sendEmail = async ({ to, subject, html }) => {
  console.log(`📧 Email → ${to} | Subject: ${subject}`);
  const transporter = createTransporter();
  if (!transporter) return;
  try {
    await transporter.sendMail({ from: `"WavePort 🌊" <${process.env.EMAIL_USER}>`, to, subject, html });
    console.log(`✅ Email sent to ${to}`);
  } catch (err) {
    console.error(`❌ Email failed: ${err.message}`);
  }
};

const BASE = process.env.FRONTEND_URL || 'http://localhost:3000';

const wrap = (content) => `<!DOCTYPE html><html><body style="margin:0;padding:0;background:#040d1a;font-family:'Segoe UI',Arial,sans-serif;"><div style="max-width:600px;margin:0 auto;padding:40px 20px;">${content}<div style="text-align:center;margin-top:28px;color:rgba(255,255,255,0.3);font-size:12px;"><p>WavePort — Fresh Fish, Fair Prices 🌊 | Karnataka, India</p></div></div></body></html>`;

const card = (content) => `<div style="background:rgba(10,46,92,0.7);border:1px solid rgba(0,180,216,0.25);border-radius:16px;padding:32px;margin-bottom:20px;">${content}</div>`;

const hero = (emoji, title, subtitle, color = '#00b4d8') => `<div style="text-align:center;margin-bottom:28px;"><div style="background:linear-gradient(135deg,#0a2e5c,#1a5f9e);border-radius:20px;padding:36px 30px;"><div style="font-size:52px;margin-bottom:10px;">${emoji}</div><h1 style="color:#fff;margin:0;font-size:26px;font-weight:800;">${title}</h1><p style="color:${color};margin:8px 0 0;font-size:15px;">${subtitle}</p></div></div>`;

const btn = (label, url) => `<div style="text-align:center;margin:28px 0 10px;"><a href="${url}" style="display:inline-block;background:linear-gradient(135deg,#00b4d8,#1a5f9e);color:#fff;text-decoration:none;padding:14px 36px;border-radius:50px;font-size:15px;font-weight:700;">${label}</a></div>`;

exports.sendBuyerWelcomeEmail = async (user) => {
  await sendEmail({
    to: user.email,
    subject: '🌊 Welcome to WavePort — Your Account is Ready!',
    html: wrap(`
      ${hero('🐟', 'Welcome to WavePort!', "Karnataka's Smart Fisheries Platform")}
      ${card(`
        <h2 style="color:#00b4d8;margin:0 0 14px;">Hello, ${user.name}! 👋</h2>
        <p style="color:rgba(255,255,255,0.8);line-height:1.8;font-size:15px;margin:0 0 20px;">Your buyer account is active. Browse fresh fish, join live auctions, and track orders directly from Karnataka's fishermen.</p>
        <div style="background:rgba(0,180,216,0.1);border:1px solid rgba(0,180,216,0.2);border-radius:12px;padding:18px;margin:16px 0;">
          <table style="width:100%;"><tr><td style="color:rgba(255,255,255,0.5);font-size:14px;padding:5px 0;">Name</td><td style="color:#fff;font-size:14px;font-weight:600;">${user.name}</td></tr><tr><td style="color:rgba(255,255,255,0.5);font-size:14px;padding:5px 0;">Email</td><td style="color:#00b4d8;font-size:14px;">${user.email}</td></tr><tr><td style="color:rgba(255,255,255,0.5);font-size:14px;padding:5px 0;">Status</td><td style="color:#00c864;font-size:14px;font-weight:700;">✅ Active — Instant Access</td></tr></table>
        </div>
        <div style="background:rgba(0,200,100,0.08);border:1px dashed rgba(0,200,100,0.35);border-radius:12px;padding:16px;text-align:center;">
          <p style="color:#00c864;font-weight:700;margin:0 0 8px;">🎟️ Welcome Coupons</p>
          <p style="color:rgba(255,255,255,0.7);margin:0;font-size:13px;line-height:1.8;"><span style="font-family:monospace;color:#fff;font-weight:700;">WELCOME10</span> — 10% off first order<br><span style="font-family:monospace;color:#fff;font-weight:700;">FISH20</span> — ₹20 off orders above ₹300</p>
        </div>
        ${btn('🐟 Browse Marketplace', `${BASE}/marketplace`)}
      `)}
    `)
  });
};

exports.sendFishermanRegistrationEmail = async (user, otp) => {
  await sendEmail({
    to: user.email,
    subject: '🎣 WavePort — Verify Your Phone Number',
    html: wrap(`
      ${hero('🎣', 'Fisherman Registration', 'Verify your phone to continue')}
      ${card(`
        <h2 style="color:#00b4d8;margin:0 0 14px;">Hello, ${user.name}! 🌊</h2>
        <p style="color:rgba(255,255,255,0.8);line-height:1.8;margin:0 0 20px;">Enter this OTP on the WavePort registration page to verify your phone number.</p>
        <div style="background:linear-gradient(135deg,rgba(0,180,216,0.15),rgba(26,95,158,0.15));border:2px solid rgba(0,180,216,0.4);border-radius:16px;padding:28px;text-align:center;margin:20px 0;">
          <p style="color:rgba(255,255,255,0.5);margin:0 0 8px;font-size:12px;text-transform:uppercase;letter-spacing:0.1em;">Your OTP Code</p>
          <div style="font-family:monospace;font-size:44px;font-weight:900;color:#00b4d8;letter-spacing:0.3em;">${otp}</div>
          <p style="color:rgba(255,255,255,0.4);margin:10px 0 0;font-size:12px;">⏱ Valid for 10 minutes</p>
        </div>
        <div style="background:rgba(255,107,107,0.08);border:1px solid rgba(255,107,107,0.25);border-radius:12px;padding:14px;">
          <p style="color:#ff6b6b;font-weight:700;margin:0 0 4px;font-size:13px;">🔒 Security Notice</p>
          <p style="color:rgba(255,255,255,0.6);margin:0;font-size:13px;line-height:1.6;">Never share this OTP with anyone. WavePort staff will never ask for your OTP.</p>
        </div>
        <p style="color:rgba(255,255,255,0.5);margin:20px 0 0;font-size:13px;line-height:1.7;">After OTP verification, your account will be reviewed by our admin team (1–2 business days). You will receive an approval email once done.</p>
      `)}
    `)
  });
};

exports.sendFishermanApprovedEmail = async (user) => {
  await sendEmail({
    to: user.email,
    subject: '✅ WavePort — Your Account is Approved! Start Selling',
    html: wrap(`
      ${hero('✅', 'Account Approved!', 'You can now sell on WavePort', '#00c864')}
      ${card(`
        <h2 style="color:#00c864;margin:0 0 14px;">Congratulations, ${user.name}! 🎉</h2>
        <p style="color:rgba(255,255,255,0.8);line-height:1.8;margin:0 0 20px;">Your fisherman account has been approved. You can now login and start listing your fresh catch for buyers across Karnataka.</p>
        <div style="background:rgba(0,180,216,0.08);border:1px solid rgba(0,180,216,0.2);border-radius:12px;padding:16px;margin:16px 0;">
          <p style="color:#00b4d8;font-weight:700;margin:0 0 10px;font-size:14px;">What you can do now:</p>
          <ul style="color:rgba(255,255,255,0.7);margin:0;padding-left:20px;font-size:14px;line-height:2.2;">
            <li>Add fish listings with photos and pricing</li>
            <li>Create live auctions for premium catches</li>
            <li>Track orders and earnings from your dashboard</li>
            <li>Receive sea weather alerts and safety warnings</li>
          </ul>
        </div>
        ${btn('🎣 Login & Start Selling', `${BASE}/login`)}
      `)}
    `)
  });
};

exports.sendOrderConfirmationEmail = async (user, order) => {
  const rows = order.items.map(i => `<tr><td style="padding:10px;color:#fff;border-bottom:1px solid rgba(255,255,255,0.07);">${i.fishName}</td><td style="padding:10px;color:rgba(255,255,255,0.6);text-align:center;border-bottom:1px solid rgba(255,255,255,0.07);">${i.quantity} ${i.unit}</td><td style="padding:10px;color:#f4a261;text-align:right;font-weight:600;border-bottom:1px solid rgba(255,255,255,0.07);">₹${i.totalPrice}</td></tr>`).join('');

  await sendEmail({
    to: user.email,
    subject: `🎉 Order Confirmed — ${order.trackingId} | WavePort`,
    html: wrap(`
      ${hero('📦', 'Order Confirmed!', 'Fresh fish is on the way 🐟', '#00c864')}
      ${card(`
        <h2 style="color:#fff;margin:0 0 6px;">Hi ${user.name},</h2>
        <p style="color:rgba(255,255,255,0.6);margin:0 0 20px;font-size:14px;">Your order has been placed. Delivery in 1–2 days.</p>
        <div style="background:rgba(0,180,216,0.1);border:1px solid rgba(0,180,216,0.3);border-radius:12px;padding:16px 20px;margin-bottom:20px;">
          <div style="display:flex;justify-content:space-between;"><div><p style="color:rgba(255,255,255,0.5);margin:0;font-size:11px;text-transform:uppercase;">Tracking ID</p><p style="color:#00b4d8;margin:4px 0 0;font-family:monospace;font-size:22px;font-weight:700;">${order.trackingId}</p></div><div style="text-align:right;"><p style="color:rgba(255,255,255,0.5);margin:0;font-size:11px;text-transform:uppercase;">Payment</p><p style="color:#fff;margin:4px 0 0;font-size:14px;text-transform:uppercase;">${order.paymentMethod}</p></div></div>
        </div>
        <table style="width:100%;border-collapse:collapse;margin-bottom:20px;"><thead><tr style="background:rgba(0,180,216,0.1);"><th style="padding:10px;color:rgba(255,255,255,0.5);text-align:left;font-size:12px;">Fish</th><th style="padding:10px;color:rgba(255,255,255,0.5);text-align:center;font-size:12px;">Qty</th><th style="padding:10px;color:rgba(255,255,255,0.5);text-align:right;font-size:12px;">Price</th></tr></thead><tbody>${rows}</tbody></table>
        <div style="background:rgba(0,0,0,0.2);border-radius:10px;padding:16px 20px;">
          ${order.discount > 0 ? `<div style="display:flex;justify-content:space-between;margin-bottom:8px;"><span style="color:rgba(255,255,255,0.5);font-size:14px;">Discount</span><span style="color:#00c864;">−₹${order.discount}</span></div>` : ''}
          <div style="display:flex;justify-content:space-between;margin-bottom:10px;"><span style="color:rgba(255,255,255,0.5);font-size:14px;">Delivery</span><span style="color:#fff;">${order.deliveryCharge === 0 ? 'FREE 🎉' : '₹' + order.deliveryCharge}</span></div>
          <div style="border-top:1px solid rgba(255,255,255,0.1);padding-top:12px;display:flex;justify-content:space-between;"><span style="color:#fff;font-weight:700;font-size:16px;">Total</span><span style="color:#f4a261;font-weight:800;font-size:22px;">₹${order.totalAmount}</span></div>
        </div>
        ${btn('📦 Track My Order', `${BASE}/buyer/orders`)}
      `)}
    `)
  });
};
