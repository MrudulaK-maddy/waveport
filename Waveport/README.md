# 🌊 WavePort — Smart Fisheries Platform

> Karnataka's premier MERN stack fisheries marketplace connecting fishermen directly with buyers.

---

## 📁 COMPLETE DIRECTORY STRUCTURE

```
waveport/
├── backend/
│   ├── middleware/
│   │   └── auth.js                  # JWT auth + role guards
│   ├── models/
│   │   ├── User.js                  # Fisherman & Buyer schema
│   │   ├── Fish.js                  # Fish listing schema
│   │   ├── Order.js                 # Order schema
│   │   ├── Auction.js               # Live auction schema
│   │   ├── Feedback.js              # Feedback/QnA schema
│   │   └── Coupon.js                # Coupon codes schema
│   ├── routes/
│   │   ├── auth.js                  # Register, Login, OTP, Profile
│   │   ├── admin.js                 # Admin-only endpoints
│   │   ├── fish.js                  # Fish CRUD
│   │   ├── orders.js                # Order placement & tracking
│   │   ├── auctions.js              # Live auction + bidding
│   │   ├── weather.js               # Weather + alerts
│   │   ├── feedback.js              # Feedback submission
│   │   └── coupons.js               # Coupon validation
│   ├── uploads/                     # Profile photos & fish images
│   ├── .env                         # Environment config
│   ├── package.json
│   └── server.js                    # Express + Socket.IO entry

├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   └── common/
│   │   │       └── Navbar.js        # Responsive glassmorphism navbar
│   │   ├── context/
│   │   │   ├── AuthContext.js       # Global auth state
│   │   │   └── CartContext.js       # Shopping cart state
│   │   ├── pages/
│   │   │   ├── HomePage.js          # Landing page with waves, features
│   │   │   ├── LoginPage.js         # Dual-mode login (Buyer/Fisherman)
│   │   │   ├── RegisterPage.js      # Full registration + OTP flow
│   │   │   ├── AdminLoginPage.js    # Dark terminal-style admin login
│   │   │   ├── MarketplacePage.js   # Fish market with filters + search
│   │   │   ├── FishDetailPage.js    # Fish info, nutrition, recipe, buy
│   │   │   ├── AuctionsPage.js      # Real-time live bidding
│   │   │   ├── CartPage.js          # Shopping cart
│   │   │   ├── CheckoutPage.js      # UPI/Card/COD checkout + coupons
│   │   │   ├── WeatherPage.js       # Sea weather + forecast
│   │   │   ├── AboutPage.js         # About WavePort
│   │   │   ├── QnAPage.js           # FAQ accordion
│   │   │   ├── FeedbackPage.js      # Feedback/complaint form
│   │   │   ├── InfoPages.js         # All info pages combined
│   │   │   ├── FishermanDashboard.js # Fisherman control panel
│   │   │   ├── BuyerDashboard.js    # Buyer panel + Fish Game
│   │   │   └── AdminDashboard.js    # Full admin console
│   │   ├── styles/
│   │   │   └── global.css           # Sea theme, glassmorphism, animations
│   │   ├── App.js                   # Router + protected routes
│   │   └── index.js                 # React entry point
│   └── package.json

└── README.md
```

---

## 🚀 QUICK SETUP

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- npm or yarn

### 1. Backend Setup

```bash
cd backend
npm install
```

Edit `.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/waveport
JWT_SECRET=your_super_secret_key_here
ADMIN_USERNAME=waveport_admin
ADMIN_PASSWORD=Admin@WavePort2024
FRONTEND_URL=http://localhost:3000
```

Start backend:
```bash
npm run dev    # development (nodemon)
npm start      # production
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm start
```

---

## 🌐 APP ROUTES

| Route | Description |
|-------|-------------|
| `/` | Landing page |
| `/login` | Buyer / Fisherman login |
| `/register` | Registration with OTP |
| `/admin-login` | Admin console login |
| `/marketplace` | Fish market with filters |
| `/fish/:id` | Fish detail + nutrition + recipe |
| `/auctions` | Live auction bidding |
| `/cart` | Shopping cart |
| `/checkout` | Payment + coupon |
| `/weather` | Sea weather & forecast |
| `/about` | About page |
| `/qna` | FAQ |
| `/feedback` | Feedback form |
| `/fisherman/*` | Fisherman dashboard |
| `/buyer/*` | Buyer dashboard |
| `/admin/*` | Admin console |

---

## 🔐 AUTHENTICATION FLOW

```
Register → OTP Verification → Admin Approval → Login → JWT Token
```

1. User registers with email, phone, role
2. OTP sent to phone (Twilio in production, console.log in dev)
3. Admin approves from dashboard
4. User logs in and gets JWT token
5. Protected routes check JWT + role

**Admin login** is completely separate:
- URL: `/admin-login`
- Uses username/password from `.env`
- No OTP, no approval needed

---

## 💳 PAYMENT MODES

| Method | Status |
|--------|--------|
| UPI (GPay/PhonePe/Paytm) | ✅ Integrated |
| Credit/Debit Card | ✅ UI Ready |
| Net Banking | ✅ UI Ready |
| Cash on Delivery | ✅ Integrated |

---

## 🎮 FEATURES CHECKLIST

- [x] Fisherman registration + OTP + admin approval
- [x] Buyer registration + OTP + admin approval
- [x] Admin login (separate, hidden)
- [x] JWT auth with role-based access
- [x] Fish marketplace with 12+ fish varieties
- [x] Fish detail: nutrition, health benefits, recipe videos
- [x] Live auctions with Socket.IO real-time bidding
- [x] Shopping cart with localStorage persistence
- [x] Checkout with UPI/Card/COD + coupon codes
- [x] Order tracking with status history
- [x] Weather page with 5-day forecast
- [x] Fisherman dashboard: listings, earnings, profile
- [x] Buyer dashboard: orders, game, profile
- [x] Admin dashboard: users, fish, orders, feedback
- [x] Fish catching mini-game (canvas)
- [x] Feedback/complaint system
- [x] FAQ accordion
- [x] About page
- [x] Responsive mobile design
- [x] Sea-theme with glassmorphism UI
- [x] Toast notifications
- [x] Animated wave backgrounds
- [x] Multilingual support structure (EN/KN/HI)
- [x] Coupon code system
- [x] Admin can approve/reject users
- [x] Admin can manage fish, orders, feedback

---

## 🎨 DESIGN SYSTEM

```css
--deep-navy:   #0a2e5c  /* Main background */
--ocean-blue:  #1a5f9e  /* Secondary */
--wave-cyan:   #00b4d8  /* Primary accent */
--coral-red:   #ff6b6b  /* Danger/CTA */
--sand-gold:   #f4a261  /* Price/highlight */
--sea-foam:    #90e0ef  /* Light accent */
```

**UI Components:**
- Glassmorphism cards with backdrop-filter
- Floating fish logo animation
- Wave SVG background animations
- Smooth hover 3D transforms on fish cards
- Responsive sidebar dashboards

---

## 🔧 ENVIRONMENT VARIABLES

```env
# Server
PORT=5000
MONGODB_URI=mongodb://localhost:27017/waveport
JWT_SECRET=change_this_in_production
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:3000

# Admin (KEEP SECRET)
ADMIN_USERNAME=waveport_admin
ADMIN_PASSWORD=Admin@WavePort2024

# Email (optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your@gmail.com
EMAIL_PASS=your_app_password

# Twilio SMS (optional)
TWILIO_ACCOUNT_SID=ACxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_token
TWILIO_PHONE=+1234567890
```

---

## 🏗 PRODUCTION DEPLOYMENT

### Backend (Render/Railway/VPS)
```bash
npm start
```

### Frontend (Vercel/Netlify)
```bash
npm run build
# Deploy /build folder
```

### MongoDB Atlas
Replace `MONGODB_URI` with your Atlas connection string.

---

## 📱 OTP TESTING (Development)

OTPs are printed to the **backend console** in development:
```
📱 OTP for John Kumar (+919876543210): 482910
```

To enable real SMS, configure Twilio credentials in `.env` and uncomment the Twilio code in `routes/auth.js`.

---

## 👑 DEFAULT ADMIN CREDENTIALS

```
URL:      http://localhost:3000/admin-login
Username: waveport_admin
Password: Admin@WavePort2024
```

⚠️ Change these in `.env` before going to production!

---

*Built with ❤️ for Karnataka's coastal fishing communities*
