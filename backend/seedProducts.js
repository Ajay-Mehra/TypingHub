const mongoose = require('mongoose');
const Product = require('./models/Card');
require('dotenv').config();

const MONGODB_URI = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://localhost:27017/typinghub';

const seedProducts = [
  // 1. Keyboards
  {
    slug: 'redragon-k552-mechanical-keyboard',
    title: 'Redragon K552 Kumara Mechanical Gaming Keyboard (Tactile Blue Switches)',
    affiliateUrl: 'https://www.amazon.in/dp/B016MAK38U',
    buyUrl: 'https://www.amazon.in/dp/B016MAK38U',
    vendor: 'amazon',
    productType: 'affiliate',
    images: ['https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80'],
    originalPrice: 3499,
    discountedPrice: 2299,
    currency: 'INR',
    description: 'Compact 87-key Tenkeyless mechanical keyboard with dust-proof blue switches. Perfect for building tactile feedback for SSC CGL and typing speed practice.',
    features: ['87 Key TKL Layout', 'Custom Mechanical Switches', 'RGB Rainbow Backlit', 'Double-shot Injection Keycaps'],
    category: 'keyboard',
    isActive: true,
    tags: ['keyboard', 'mechanical', 'tkl', 'redragon'],
    rating: 4.6,
    reviewCount: 3420,
    stockStatus: 'in-stock',
    stock: 25,
    sellerName: 'Redragon India',
    brand: 'Redragon',
    status: 'approved',
    priority: 1,
    isFeatured: true
  },
  {
    slug: 'hp-k1500-wired-keyboard',
    title: 'HP K1500 Full-Size Wired Membrane Keyboard (Official Exam Standard)',
    affiliateUrl: 'https://www.amazon.in/dp/B00N8NZU2C',
    buyUrl: 'https://www.amazon.in/dp/B00N8NZU2C',
    vendor: 'amazon',
    productType: 'affiliate',
    images: ['https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=800&q=80'],
    originalPrice: 899,
    discountedPrice: 599,
    currency: 'INR',
    description: 'Official membrane keyboard design matching TCS iON and Government Exam Centers (SSC DEST, RRB NTPC). Essential for simulating exact exam hall keystroke feel.',
    features: ['Standard 104 Keys', 'Spill-resistant Design', 'Adjustable Legs', 'TCS iON Exam Layout Compatible'],
    category: 'keyboard',
    isActive: true,
    tags: ['keyboard', 'hp', 'exam-standard', 'membrane'],
    rating: 4.4,
    reviewCount: 1850,
    stockStatus: 'in-stock',
    stock: 50,
    sellerName: 'Amazon Retail',
    brand: 'HP',
    status: 'approved',
    priority: 2,
    isFeatured: true
  },
  {
    slug: 'keychron-k2-wireless-mechanical-keyboard',
    title: 'Keychron K2 Wireless Mechanical Keyboard (Gateron Brown Switches)',
    affiliateUrl: 'https://keychron.in/product/keychron-k2',
    buyUrl: 'https://keychron.in/product/keychron-k2',
    vendor: 'other',
    productType: 'vendor',
    images: ['https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=800&q=80'],
    originalPrice: 9999,
    discountedPrice: 7499,
    currency: 'INR',
    description: '75% Layout Bluetooth mechanical keyboard with Mac & Windows support. Ultra-smooth Gateron switches for comfortable long typing sessions.',
    features: ['Bluetooth 5.1 & Type-C', '4000mAh Long Battery', 'Gateron Brown Switches', '75% Compact Design'],
    category: 'keyboard',
    isActive: true,
    tags: ['keychron', 'wireless', 'gateron', 'premium'],
    rating: 4.8,
    reviewCount: 940,
    stockStatus: 'in-stock',
    stock: 12,
    sellerName: 'Keychron Official Store',
    sellerEmail: 'contact@keychron.in',
    brand: 'Keychron',
    status: 'approved',
    priority: 3,
    isFeatured: true
  },

  // 2. Wrist Rests & Ergonomics
  {
    slug: 'typegear-memory-foam-wrist-rest',
    title: 'TypeGear Pro Ergonomic Memory Foam Wrist Rest Pad for Keyboards',
    affiliateUrl: '#',
    buyUrl: 'https://typinghub.in/store/checkout',
    vendor: 'other',
    productType: 'self',
    images: ['https://images.unsplash.com/photo-1541140532154-b024d705b909?auto=format&fit=crop&w=800&q=80'],
    originalPrice: 999,
    discountedPrice: 499,
    currency: 'INR',
    description: 'High-density memory foam wrist support cushion designed by TypingHub ergonomics lab to prevent carpal tunnel strain during intensive 15-minute typing speed tests.',
    features: ['Premium Memory Foam', 'Non-Slip Rubber Base', 'Sweat-resistant Breathable Cloth', 'Fits Full-size & TKL Keyboards'],
    category: 'wrist-rest',
    isActive: true,
    tags: ['wrist-rest', 'memory-foam', 'typegear', 'ergonomic'],
    rating: 4.9,
    reviewCount: 412,
    stockStatus: 'in-stock',
    stock: 100,
    sellerName: 'TypeGear Official',
    brand: 'TypeGear',
    status: 'approved',
    priority: 4,
    isFeatured: true
  },

  // 3. Mouse & Mousepads
  {
    slug: 'typegear-extended-desk-mat',
    title: 'TypeGear Speed Edition XL Extended Gaming Mouse Pad & Desk Mat (800x300mm)',
    affiliateUrl: '#',
    buyUrl: 'https://typinghub.in/store/checkout',
    vendor: 'other',
    productType: 'self',
    images: ['https://images.unsplash.com/photo-1616588589676-62b3bd4ff6d2?auto=format&fit=crop&w=800&q=80'],
    originalPrice: 1299,
    discountedPrice: 599,
    currency: 'INR',
    description: 'Extra-large anti-fray stitched desk pad. Provides maximum keyboard stability and smooth mouse glide for clean study desk organization.',
    features: ['800x300x3mm XL Surface', 'Stitched Anti-Fray Edges', 'Waterproof Coating', 'Heavy Rubber Base'],
    category: 'mouse',
    isActive: true,
    tags: ['mousepad', 'desk-mat', 'xl', 'typegear'],
    rating: 4.7,
    reviewCount: 230,
    stockStatus: 'in-stock',
    stock: 75,
    sellerName: 'TypeGear Official',
    brand: 'TypeGear',
    status: 'approved',
    priority: 5,
    isFeatured: false
  },

  // 4. Books & Study Guides
  {
    slug: 'ssc-cgl-typing-guide-book-2026',
    title: 'SSC CGL / CHSL Typing Test Passages & Accuracy Speed Mastery Guide Book',
    affiliateUrl: 'https://www.amazon.in/dp/B0987XYZ12',
    buyUrl: 'https://www.amazon.in/dp/B0987XYZ12',
    vendor: 'amazon',
    productType: 'affiliate',
    images: ['https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80'],
    originalPrice: 499,
    discountedPrice: 299,
    currency: 'INR',
    description: 'Comprehensive practice manual containing 100+ actual SSC CGL DEST exam passages, keystroke error analysis techniques, and Krutidev/Mangal Hindi typing key charts.',
    features: ['100+ Exam-Pattern Passages', 'English & Hindi Krutidev Guides', 'Calculation Formulas for Net WPM', 'Error Penalty Rules Explained'],
    category: 'books',
    isActive: true,
    tags: ['books', 'ssc-cgl', 'typing-guide', 'exam-passages'],
    rating: 4.9,
    reviewCount: 890,
    stockStatus: 'in-stock',
    stock: 40,
    sellerName: 'ExamPrep Publications',
    brand: 'TypeGear',
    status: 'approved',
    priority: 6,
    isFeatured: true
  },

  // 5. Lighting & Desk Lamps
  {
    slug: 'typegear-eye-care-led-desk-lamp',
    title: 'TypeGear Eye-Care Dimmable LED Desk Lamp with USB Charging Port',
    affiliateUrl: 'https://www.flipkart.com/item/lamp123',
    buyUrl: 'https://www.flipkart.com/item/lamp123',
    vendor: 'flipkart',
    productType: 'affiliate',
    images: ['https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80'],
    originalPrice: 1999,
    discountedPrice: 999,
    currency: 'INR',
    description: 'Flicker-free warm/white LED study light to prevent eye fatigue during late-night typing practice sessions.',
    features: ['5 Brightness Levels', '3 Color Temperature Modes', 'USB Output Port', 'Flexible Gooseneck Arm'],
    category: 'lighting',
    isActive: true,
    tags: ['lighting', 'desk-lamp', 'led', 'eye-care'],
    rating: 4.5,
    reviewCount: 310,
    stockStatus: 'in-stock',
    stock: 20,
    sellerName: 'Flipkart Verified Seller',
    brand: 'TypeGear',
    status: 'approved',
    priority: 7,
    isFeatured: false
  }
];

async function runSeed() {
  try {
    console.log('🌱 Connecting to MongoDB:', MONGODB_URI);
    await mongoose.connect(MONGODB_URI);
    console.log('✅ MongoDB connected!');

    console.log('🧹 Clearing existing products...');
    await Product.deleteMany({});
    console.log('✅ Cleared old products.');

    console.log('📦 Inserting seed products...');
    const inserted = await Product.insertMany(seedProducts);
    console.log(`🎉 Successfully seeded ${inserted.length} TypeGear products!`);

    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding error:', err);
    process.exit(1);
  }
}

runSeed();
