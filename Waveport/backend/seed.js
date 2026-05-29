/**
 * WavePort Database Seed Script
 * Run: node seed.js
 * Seeds initial fish data and a demo fisherman account
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Fish = require('./models/Fish');
const Coupon = require('./models/Coupon');

const FISH_DATA = [
  {
    name: 'Rohu', nameKannada: 'ರೋಹು', nameHindi: 'रोहू',
    scientificName: 'Labeo rohita', category: 'freshwater',
    price: 180, quantity: 80, unit: 'kg',
    description: 'Rohu is one of the most popular freshwater fish in India. Rich in protein and omega-3, it is a staple in Karnataka households. Sourced from clean, local ponds.',
    images: ['https://upload.wikimedia.org/wikipedia/commons/thumb/3/31/Labeo_rohita.jpg/640px-Labeo_rohita.jpg'],
    catchLocation: 'Udupi Ponds', fishermanName: 'Demo Fisherman',
    isFresh: true, isAvailable: true,
    nutrition: { calories: 97, protein: 16, fat: 2.7, omega3: 1.2, vitamins: ['B12','D','A'], minerals: ['Iron','Calcium','Phosphorus'] },
    healthBenefits: ['Rich in protein for muscle growth', 'High omega-3 for heart health', 'Good source of Vitamin B12', 'Boosts immunity', 'Aids brain development'],
    cookingMethods: ['Curry', 'Fry', 'Steam', 'Grilled', 'Tandoor'],
    youtubeRecipeUrl: 'https://youtube.com/watch?v=dQw4w9WgXcQ',
    bestBuyTime: 'Morning (6-9 AM)', seasonAvailability: ['January','February','March','October','November','December'],
    marketTrend: 'stable', rating: 4.5, sold: 320
  },
  {
    name: 'Pomfret (Silver)', nameKannada: 'ಬಂಗುಡೆ', nameHindi: 'ಪಾಪ್ಲೆಟ್',
    scientificName: 'Pampus argenteus', category: 'saltwater',
    price: 450, quantity: 25, unit: 'kg',
    description: 'Premium silver pomfret caught fresh from the Arabian Sea. Known for its delicate flavour and buttery texture. A festive favourite in coastal Karnataka.',
    images: ['https://upload.wikimedia.org/wikipedia/commons/thumb/e/e3/Stromateus_argenteus_2.jpg/640px-Stromateus_argenteus_2.jpg'],
    catchLocation: 'Arabian Sea, Udupi Coast', fishermanName: 'Demo Fisherman',
    isFresh: true, isAvailable: true,
    nutrition: { calories: 96, protein: 18, fat: 1.8, omega3: 2.1, vitamins: ['D','B12'], minerals: ['Calcium','Iron','Zinc'] },
    healthBenefits: ['Excellent source of lean protein', 'Rich in Vitamin D', 'Low in calories', 'Good for bone health', 'Easy to digest'],
    cookingMethods: ['Fry', 'Grilled', 'Steam', 'Tandoor'],
    youtubeRecipeUrl: 'https://youtube.com/watch?v=dQw4w9WgXcQ',
    bestBuyTime: 'Early Morning (5-8 AM)', seasonAvailability: ['November','December','January','February'],
    marketTrend: 'rising', rating: 4.8, sold: 180
  },
  {
    name: 'Tiger Prawns', nameKannada: 'ಜಂಬೋ ಚಿಂಗುಡಿ', nameHindi: 'झींगा',
    scientificName: 'Penaeus monodon', category: 'prawn',
    price: 520, quantity: 20, unit: 'kg',
    description: 'Jumbo tiger prawns freshly harvested from Karwar waters. Sweet, firm flesh ideal for prawn masala, fried rice, and coastal specialties.',
    images: ['https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Penaeus_monodon.jpg/640px-Penaeus_monodon.jpg'],
    catchLocation: 'Karwar, North Karnataka', fishermanName: 'Demo Fisherman',
    isFresh: true, isAvailable: true,
    nutrition: { calories: 85, protein: 20, fat: 0.9, omega3: 0.5, vitamins: ['B12','E'], minerals: ['Zinc','Selenium','Phosphorus'] },
    healthBenefits: ['Very high in protein', 'Low in fat and calories', 'Rich in antioxidants', 'Good for thyroid health', 'Contains astaxanthin'],
    cookingMethods: ['Curry', 'Fry', 'Grilled', 'Butter Garlic', 'Biryani'],
    youtubeRecipeUrl: 'https://youtube.com/watch?v=dQw4w9WgXcQ',
    bestBuyTime: 'Morning (6-10 AM)', seasonAvailability: ['October','November','December','January','February','March'],
    marketTrend: 'stable', rating: 4.7, sold: 240
  },
  {
    name: 'Kingfish (Surmai)', nameKannada: 'ಇಸ್ವಾನ್', nameHindi: 'सुरमई',
    scientificName: 'Scomberomorus commerson', category: 'saltwater',
    price: 380, quantity: 18, unit: 'kg',
    description: 'The king of coastal Karnataka fish. Known for its firm, flavourful flesh and distinctive taste. Popular in Mangalorean fish curry and Goan recipes.',
    images: ['https://upload.wikimedia.org/wikipedia/commons/thumb/3/3d/Spanish_mackerel.jpg/640px-Spanish_mackerel.jpg'],
    catchLocation: 'Arabian Sea', fishermanName: 'Demo Fisherman',
    isFresh: true, isAvailable: true,
    nutrition: { calories: 115, protein: 19, fat: 4.2, omega3: 1.8, vitamins: ['B12','D','B6'], minerals: ['Selenium','Phosphorus','Magnesium'] },
    healthBenefits: ['Excellent source of protein', 'High in omega-3 fatty acids', 'Supports heart health', 'Rich in selenium', 'Good for skin and hair'],
    cookingMethods: ['Curry', 'Fry', 'Grilled', 'Steam', 'Tawa Fry'],
    youtubeRecipeUrl: 'https://youtube.com/watch?v=dQw4w9WgXcQ',
    bestBuyTime: 'Early Morning', seasonAvailability: ['October','November','December','January'],
    marketTrend: 'stable', rating: 4.6, sold: 150
  },
  {
    name: 'Mackerel (Bangda)', nameKannada: 'ಬಾಂಗ್ಡಾ', nameHindi: 'बांगड़ा',
    scientificName: 'Rastrelliger kanagurta', category: 'saltwater',
    price: 160, quantity: 100, unit: 'kg',
    description: 'The most popular fish in coastal Karnataka. Affordable, nutritious, and packed with omega-3. Perfect for everyday fish curry and masala fry.',
    images: ['https://upload.wikimedia.org/wikipedia/commons/thumb/7/72/Indian_mackerel.jpg/640px-Indian_mackerel.jpg'],
    catchLocation: 'Mangalore, Arabian Sea', fishermanName: 'Demo Fisherman',
    isFresh: true, isAvailable: true,
    nutrition: { calories: 205, protein: 19, fat: 14, omega3: 2.6, vitamins: ['D','B12','B3'], minerals: ['Selenium','Phosphorus','Iron'] },
    healthBenefits: ['Highest omega-3 among common fish', 'Excellent for brain health', 'Anti-inflammatory properties', 'Supports cardiovascular health', 'Rich in Vitamin D'],
    cookingMethods: ['Curry', 'Fry', 'Masala', 'Grilled', 'Tandoor'],
    youtubeRecipeUrl: 'https://youtube.com/watch?v=dQw4w9WgXcQ',
    bestBuyTime: 'Morning', seasonAvailability: ['July','August','September','October','November','December'],
    marketTrend: 'falling', rating: 4.4, sold: 380
  },
  {
    name: 'Red Snapper', nameKannada: 'ಕೆಂಪು ಮೀನು', nameHindi: 'लाल मछली',
    scientificName: 'Lutjanus campechanus', category: 'saltwater',
    price: 340, quantity: 22, unit: 'kg',
    description: 'Vibrant red snapper with delicate white flesh. Mild flavour makes it perfect for beginners and fine dining alike.',
    images: ['https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/Red_snapper_2.jpg/640px-Red_snapper_2.jpg'],
    catchLocation: 'Arabian Sea', fishermanName: 'Demo Fisherman',
    isFresh: true, isAvailable: true,
    nutrition: { calories: 100, protein: 20, fat: 1.3, omega3: 0.4, vitamins: ['B12','D'], minerals: ['Selenium','Phosphorus'] },
    healthBenefits: ['Low calorie, high protein', 'Rich in selenium', 'Good for weight management', 'Excellent source of potassium', 'Supports muscle function'],
    cookingMethods: ['Grilled', 'Steam', 'Curry', 'Bake', 'Pan Fry'],
    youtubeRecipeUrl: 'https://youtube.com/watch?v=dQw4w9WgXcQ',
    bestBuyTime: 'Morning', seasonAvailability: ['October','November','December','January','February'],
    marketTrend: 'stable', rating: 4.5, sold: 200
  },
  {
    name: 'Mud Crab', nameKannada: 'ಏಡಿ', nameHindi: 'केकड़ा',
    scientificName: 'Scylla serrata', category: 'crab',
    price: 680, quantity: 12, unit: 'kg',
    description: 'Live mud crabs from Udupi backwaters. Succulent, sweet crab meat with rich flavour. A coastal Karnataka delicacy.',
    images: ['https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Mud_crab_Scylla_serrata.jpg/640px-Mud_crab_Scylla_serrata.jpg'],
    catchLocation: 'Udupi Backwaters', fishermanName: 'Demo Fisherman',
    isFresh: true, isAvailable: true,
    nutrition: { calories: 87, protein: 18, fat: 0.9, omega3: 0.4, vitamins: ['B12','C'], minerals: ['Zinc','Copper','Selenium'] },
    healthBenefits: ['Very high in protein', 'Rich in zinc for immunity', 'Contains powerful antioxidants', 'Good for bone health', 'Low in saturated fat'],
    cookingMethods: ['Curry', 'Butter Garlic', 'Steam', 'Masala', 'Soup'],
    youtubeRecipeUrl: 'https://youtube.com/watch?v=dQw4w9WgXcQ',
    bestBuyTime: 'Early Morning', seasonAvailability: ['August','September','October','November'],
    marketTrend: 'rising', rating: 4.8, sold: 60
  },
  {
    name: 'Hilsa (Ilish)', nameKannada: 'ಹಿಲ್ಸಾ', nameHindi: 'इलिश',
    scientificName: 'Tenualosa ilisha', category: 'saltwater',
    price: 600, quantity: 8, unit: 'kg',
    description: 'The queen of fish. Hilsa has an exquisite taste and aroma that is unmatched. High in omega-3 and considered a delicacy across South Asia.',
    images: ['https://upload.wikimedia.org/wikipedia/commons/thumb/5/56/Tenualosa_ilisha.jpg/640px-Tenualosa_ilisha.jpg'],
    catchLocation: 'Bay of Bengal', fishermanName: 'Demo Fisherman',
    isFresh: true, isAvailable: true,
    nutrition: { calories: 310, protein: 21, fat: 24, omega3: 3.4, vitamins: ['D','B12','E'], minerals: ['Calcium','Phosphorus','Iron'] },
    healthBenefits: ['Highest omega-3 content', 'Anti-inflammatory benefits', 'Excellent for brain function', 'Promotes healthy skin', 'Rich in Vitamin D'],
    cookingMethods: ['Steamed', 'Mustard Curry', 'Grilled', 'Smoked'],
    youtubeRecipeUrl: 'https://youtube.com/watch?v=dQw4w9WgXcQ',
    bestBuyTime: 'Early Morning (5-7 AM)', seasonAvailability: ['July','August','September'],
    marketTrend: 'rising', rating: 4.9, sold: 90
  },
  {
    name: 'Squid', nameKannada: 'ಕಾಳ್ ಮೀನು', nameHindi: 'स्क्विड',
    scientificName: 'Loligo vulgaris', category: 'squid',
    price: 290, quantity: 30, unit: 'kg',
    description: 'Tender fresh squid perfect for coastal Karnataka style fry or curry. Rich in protein and minerals.',
    images: ['https://upload.wikimedia.org/wikipedia/commons/thumb/4/44/Loligo_vulgaris.jpg/640px-Loligo_vulgaris.jpg'],
    catchLocation: 'Karwar, Arabian Sea', fishermanName: 'Demo Fisherman',
    isFresh: true, isAvailable: true,
    nutrition: { calories: 92, protein: 15, fat: 1.4, omega3: 0.5, vitamins: ['B12','B2'], minerals: ['Copper','Selenium','Zinc'] },
    healthBenefits: ['Low in fat', 'High in protein', 'Rich in copper for energy', 'Contains taurine for heart health', 'Good source of iodine'],
    cookingMethods: ['Fry', 'Curry', 'Grilled', 'Stir Fry', 'Soup'],
    youtubeRecipeUrl: 'https://youtube.com/watch?v=dQw4w9WgXcQ',
    bestBuyTime: 'Morning', seasonAvailability: ['October','November','December','January','February'],
    marketTrend: 'stable', rating: 4.2, sold: 120
  },
  {
    name: 'Barramundi', nameKannada: 'ಭೆಟ್ಕಿ', nameHindi: 'भेटकी',
    scientificName: 'Lates calcarifer', category: 'exotic',
    price: 480, quantity: 15, unit: 'kg',
    description: "Premium barramundi — the chef's choice for fine dining. Mild, buttery flavour with moist, flaky white flesh.",
    images: ['https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/Barramundi.jpg/640px-Barramundi.jpg'],
    catchLocation: 'Goa Border Waters', fishermanName: 'Demo Fisherman',
    isFresh: true, isAvailable: true,
    nutrition: { calories: 97, protein: 20, fat: 1.7, omega3: 0.5, vitamins: ['D','B12'], minerals: ['Phosphorus','Potassium'] },
    healthBenefits: ['High protein, low fat', 'Good source of Vitamin D', 'Supports muscle health', 'Easy to digest', 'Heart-healthy'],
    cookingMethods: ['Grilled', 'Pan Fry', 'Bake', 'Steam', 'Thai Style'],
    youtubeRecipeUrl: 'https://youtube.com/watch?v=dQw4w9WgXcQ',
    bestBuyTime: 'Morning', seasonAvailability: ['Year Round'],
    marketTrend: 'stable', rating: 4.7, sold: 110
  },
];

const COUPON_DATA = [
  { code: 'WELCOME10', discountType: 'percentage', discountValue: 10, minOrderValue: 200, maxDiscount: 100, usageLimit: 500, validUntil: new Date(Date.now() + 90*24*60*60*1000), description: '10% off for new users' },
  { code: 'FISH20', discountType: 'fixed', discountValue: 20, minOrderValue: 300, usageLimit: 200, validUntil: new Date(Date.now() + 30*24*60*60*1000), description: '₹20 off on orders above ₹300' },
  { code: 'NEWUSER', discountType: 'fixed', discountValue: 40, minOrderValue: 500, usageLimit: 100, validUntil: new Date(Date.now() + 60*24*60*60*1000), description: 'Free delivery for new users' },
  { code: 'FRESH50', discountType: 'fixed', discountValue: 50, minOrderValue: 800, usageLimit: 50, validUntil: new Date(Date.now() + 14*24*60*60*1000), description: '₹50 off on orders above ₹800' },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/waveport');
    console.log('✅ Connected to MongoDB');

    // Create demo fisherman
    let fisherman = await User.findOne({ email: 'demo@fisherman.com' });
    if (!fisherman) {
      fisherman = await User.create({
        name: 'Demo Fisherman',
        email: 'demo@fisherman.com',
        phone: '9876543210',
        password: 'Demo@1234',
        role: 'fisherman',
        boatName: 'Sea Rider',
        licenseNumber: 'KA-2024-001',
        fishingArea: 'Arabian Sea - Udupi Coast',
        isApproved: true,
        otpVerified: true,
      });
      console.log('✅ Demo fisherman created: demo@fisherman.com / Demo@1234');
    }

    // Create demo buyer
    let buyer = await User.findOne({ email: 'demo@buyer.com' });
    if (!buyer) {
      buyer = await User.create({
        name: 'Demo Buyer',
        email: 'demo@buyer.com',
        phone: '9876543211',
        password: 'Demo@1234',
        role: 'buyer',
        address: '12 Beach Road',
        city: 'Udupi',
        pincode: '576101',
        isApproved: true,
        otpVerified: true,
      });
      console.log('✅ Demo buyer created: demo@buyer.com / Demo@1234');
    }

    // Seed fish
    const existingFish = await Fish.countDocuments();
    if (existingFish < 5) {
      await Fish.deleteMany({});
      const fishWithFisherman = FISH_DATA.map(f => ({ ...f, fishermanId: fisherman._id }));
      await Fish.insertMany(fishWithFisherman);
      console.log(`✅ Seeded ${FISH_DATA.length} fish listings`);
    } else {
      console.log(`ℹ️  Fish already seeded (${existingFish} listings)`);
    }

    // Seed coupons
    for (const coupon of COUPON_DATA) {
      const exists = await Coupon.findOne({ code: coupon.code });
      if (!exists) await Coupon.create(coupon);
    }
    console.log('✅ Coupons seeded');

    console.log('\n🌊 WavePort database seeded successfully!');
    console.log('\n📋 TEST ACCOUNTS:');
    console.log('   Admin:    /admin-login → waveport_admin / Admin@WavePort2024');
    console.log('   Fisherman: /login     → demo@fisherman.com / Demo@1234');
    console.log('   Buyer:     /login     → demo@buyer.com / Demo@1234');
    console.log('\n🎟️  TEST COUPONS: WELCOME10, FISH20, NEWUSER, FRESH50\n');

    mongoose.disconnect();
  } catch (err) {
    console.error('❌ Seed error:', err);
    mongoose.disconnect();
  }
}

seed();

// Run this to fix existing buyers who are stuck unapproved
async function fixExistingBuyers() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/waveport');
    const result = await User.updateMany(
      { role: 'buyer', isApproved: false },
      { $set: { isApproved: true, otpVerified: true } }
    );
    console.log(`✅ Fixed ${result.modifiedCount} buyer accounts (auto-approved)`);
    mongoose.disconnect();
  } catch (err) {
    console.error('Fix error:', err);
    mongoose.disconnect();
  }
}

// Uncomment below to run fix for existing stuck buyers:
// fixExistingBuyers();
