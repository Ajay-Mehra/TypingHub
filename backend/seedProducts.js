const mongoose = require('mongoose');
const Product = require('./models/Card');
require('dotenv').config();

const MONGODB_URI = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://localhost:27017/typinghub';

const seedProducts = [
  // ── 1. AMAZON AFFILIATE PRODUCTS ──
  {
    slug: 'redragon-k552-mechanical-keyboard',
    title: 'Redragon K552 Kumara Mechanical Gaming Keyboard (Tactile Blue Switches)',
    affiliateUrl: 'https://www.amazon.in/dp/B016MAK38U',
    buyUrl: 'https://www.amazon.in/dp/B016MAK38U',
    vendor: 'amazon',
    productType: 'affiliate',
    images: [
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=800&q=80'
    ],
    originalPrice: 3499,
    discountedPrice: 2299,
    currency: 'INR',
    description: 'Compact 87-key Tenkeyless mechanical keyboard with dust-proof blue switches. Designed specifically for government exam aspirants (SSC CGL DEST, RRB NTPC, CPCT) and enthusiasts seeking ultimate tactile feedback, rapid keystroke precision, and durable key travel.',
    features: [
      '87 Key TKL Compact Layout — Maximizes desk space for ergonomic mouse travel.',
      'Custom Dust-Proof Mechanical Blue Switches — Medium resistance & crisp tactile feedback.',
      'RGB Rainbow Backlit LED Lighting — 19 lighting modes & user programmable presets.',
      'Double-shot Injection Molded Keycaps — Crystal clear backlighting & non-fading key legends.',
      'Heavy-Duty Aircraft-Grade Aluminum Construction — Non-flex rigid body build for exam speed.'
    ],
    specs: {
      'Brand': 'Redragon',
      'Model': 'K552 Kumara',
      'Connectivity': 'Wired USB 2.0 (Gold-Plated)',
      'Switch Type': 'Tactile Mechanical Blue Switches',
      'Key Layout': 'Tenkeyless 87 Keys',
      'Warranty': '1 Year Official Redragon Warranty'
    },
    category: 'keyboard',
    isActive: true,
    tags: ['keyboard', 'mechanical', 'tkl', 'redragon', 'amazon'],
    rating: 4.6,
    reviewCount: 3420,
    stockStatus: 'in-stock',
    stock: 45,
    sellerName: 'Redragon India',
    brand: 'Redragon',
    status: 'approved',
    priority: 1,
    isFeatured: true,
    metaTitle: 'Redragon K552 Mechanical Keyboard | TypeGear Store',
    metaDescription: 'Buy Redragon K552 Kumara mechanical keyboard with tactile blue switches at best discount.'
  },
  {
    slug: 'hp-k1500-wired-keyboard',
    title: 'HP K1500 Full-Size Wired Membrane Keyboard (Official Exam Standard)',
    affiliateUrl: 'https://www.amazon.in/dp/B00N8NZU2C',
    buyUrl: 'https://www.amazon.in/dp/B00N8NZU2C',
    vendor: 'amazon',
    productType: 'affiliate',
    images: [
      'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80'
    ],
    originalPrice: 899,
    discountedPrice: 599,
    currency: 'INR',
    description: 'Official membrane keyboard design matching TCS iON and Government Exam Centers (SSC DEST, RRB NTPC, CPCT). Essential for simulating exact exam hall keystroke feel and membrane key resistance.',
    features: [
      'Standard 104 Keys Full Layout — Exact Replica of Exam Center Keyboards.',
      'Spill-resistant Design — Built to withstand accidental liquid spills.',
      'Adjustable Ergonomic Legs — Comfortably tilt keyboard for ideal typing posture.',
      'Plug-and-Play USB 2.0 Connection — Instant setup on Windows, macOS, and Linux.'
    ],
    specs: {
      'Brand': 'HP',
      'Model': 'K1500',
      'Connectivity': 'Wired USB 2.0',
      'Switch Type': 'Membrane Rubber Dome',
      'Key Layout': 'Full Size 104 Keys',
      'Warranty': '3 Years HP Brand Warranty'
    },
    category: 'keyboard',
    isActive: true,
    tags: ['keyboard', 'hp', 'exam-standard', 'membrane', 'amazon'],
    rating: 4.4,
    reviewCount: 1850,
    stockStatus: 'in-stock',
    stock: 80,
    sellerName: 'Amazon Retail',
    brand: 'HP',
    status: 'approved',
    priority: 2,
    isFeatured: true,
    metaTitle: 'HP K1500 Full-Size Exam Keyboard | TypeGear Store',
    metaDescription: 'HP K1500 wired membrane keyboard official TCS iON exam standard benchmark.'
  },
  {
    slug: 'logitech-g213-prodigy-keyboard',
    title: 'Logitech G213 Prodigy Gaming Keyboard with RGB & Integrated Palm Rest',
    affiliateUrl: 'https://www.amazon.in/dp/B01L6L43EC',
    buyUrl: 'https://www.amazon.in/dp/B01L6L43EC',
    vendor: 'amazon',
    productType: 'affiliate',
    images: [
      'https://images.unsplash.com/photo-1541140532154-b024d705b909?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80'
    ],
    originalPrice: 4995,
    discountedPrice: 3990,
    currency: 'INR',
    description: 'Logitech Mech-Dome keys tuned specifically to deliver superior tactile response and performance profile similar to a mechanical keyboard with integrated wrist palm rest.',
    features: [
      'Logitech Mech-Dome Keys — Tactile feel with ultra-silent quiet operation.',
      'LIGHTSYNC RGB Lighting — 5 individual lighting zones with 16.8 million colors.',
      'Durable & Spill Resistant — Tested with up to 60ml liquid rating.',
      'Integrated Palm Rest — Reduces wrist fatigue during 8-hour typing practice.'
    ],
    specs: {
      'Brand': 'Logitech',
      'Model': 'G213 Prodigy',
      'Connectivity': 'Wired USB 2.0',
      'Switch Type': 'Logitech Mech-Dome',
      'Key Layout': 'Full Size 104 Keys',
      'Warranty': '2 Years Logitech Warranty'
    },
    category: 'keyboard',
    isActive: true,
    tags: ['keyboard', 'logitech', 'g213', 'rgb', 'amazon'],
    rating: 4.5,
    reviewCount: 2980,
    stockStatus: 'in-stock',
    stock: 30,
    sellerName: 'Logitech Official Amazon Store',
    brand: 'Logitech',
    status: 'approved',
    priority: 3,
    isFeatured: true
  },

  // ── 2. FLIPKART AFFILIATE PRODUCTS ──
  {
    slug: 'typegear-eye-care-led-desk-lamp',
    title: 'TypeGear Eye-Care Dimmable LED Study Desk Lamp with USB Charging Port',
    affiliateUrl: 'https://www.flipkart.com/item/desk-lamp-led',
    buyUrl: 'https://www.flipkart.com/item/desk-lamp-led',
    vendor: 'flipkart',
    productType: 'affiliate',
    images: [
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=800&q=80'
    ],
    originalPrice: 1999,
    discountedPrice: 999,
    currency: 'INR',
    description: 'Flicker-free warm/white LED study light engineered to prevent eye strain during 4-hour late night typing and DEST exam practice sessions.',
    features: [
      '5 Brightness Levels & 3 Color Modes — Customize for reading or night typing.',
      'Flicker-Free Anti-Glare Panel — Soft uniform light output without blue light hazard.',
      '5V/1A USB Charging Port — Charge mobile phone directly while studying at desk.',
      'Flexible 180° Gooseneck — Easily adjust angle and height for full desk coverage.'
    ],
    specs: {
      'Brand': 'TypeGear',
      'Model': 'DeskLamp LED-Pro',
      'Power Source': 'Adapter / USB Plug',
      'Light Source': '54 Eye-Care SMD LEDs',
      'Warranty': '1 Year Replacement Warranty'
    },
    category: 'lighting',
    isActive: true,
    tags: ['lighting', 'desk-lamp', 'led', 'flipkart', 'study'],
    rating: 4.6,
    reviewCount: 540,
    stockStatus: 'in-stock',
    stock: 35,
    sellerName: 'Flipkart SuperComNet',
    brand: 'TypeGear',
    status: 'approved',
    priority: 4,
    isFeatured: false
  },
  {
    slug: 'zebronics-transformer-gaming-mouse-pad',
    title: 'Zebronics Transformer Ergonomic Optical Wired Mouse & RGB Pad Combo',
    affiliateUrl: 'https://www.flipkart.com/item/zebronics-mouse',
    buyUrl: 'https://www.flipkart.com/item/zebronics-mouse',
    vendor: 'flipkart',
    productType: 'affiliate',
    images: [
      'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1616588589676-62b3bd4ff6d2?auto=format&fit=crop&w=800&q=80'
    ],
    originalPrice: 999,
    discountedPrice: 449,
    currency: 'INR',
    description: 'High-precision 3200 DPI ergonomic optical mouse with 6 buttons and breathing LED lights, bundled with non-slip mousepad.',
    features: [
      '4-Level DPI Switch (800/1600/2400/3200 DPI) for instant sensitivity toggle.',
      'Compact Ergonomic Contour for comfortable palm grip during long work hours.',
      'Gold-Plated Braided USB Cable for zero latency input.',
      'Bundled Anti-Slip Micro-Weave Fabric Mousepad.'
    ],
    specs: {
      'Brand': 'Zebronics',
      'Model': 'Transformer-M',
      'Connectivity': 'Wired USB',
      'Max DPI': '3200 DPI',
      'Buttons': '6 Programmable Buttons',
      'Warranty': '1 Year Zebronics Warranty'
    },
    category: 'mouse',
    isActive: true,
    tags: ['mouse', 'zebronics', 'flipkart', 'combo'],
    rating: 4.3,
    reviewCount: 1420,
    stockStatus: 'in-stock',
    stock: 60,
    sellerName: 'RetailNet Flipkart',
    brand: 'Zebronics',
    status: 'approved',
    priority: 5,
    isFeatured: false
  },

  // ── 3. MEESHO AFFILIATE PRODUCTS ──
  {
    slug: 'meesho-desk-cable-organizer-kit',
    title: 'Ergonomic Cable Management Clips & Desk Organizer Kit (Set of 10)',
    affiliateUrl: 'https://www.meesho.com/s/item-cable-organizer',
    buyUrl: 'https://www.meesho.com/s/item-cable-organizer',
    vendor: 'meesho',
    productType: 'affiliate',
    images: [
      'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80'
    ],
    originalPrice: 399,
    discountedPrice: 199,
    currency: 'INR',
    description: 'Self-adhesive silicone cable holders for arranging keyboard wires, mouse cables, charger cords, and keeping typing desk clean.',
    features: [
      'Eco-Friendly Durable Silicone Material — Holds cables securely without fraying.',
      '3M Strong Self-Adhesive Backing — Mounts easily on wood, glass, or plastic desks.',
      'Multi-Slot Cable Holders — Includes 1, 3, and 5 cable slot organizers in kit.',
      'Tangle-Free Desk Arrangement for Clean Typing Study Setup.'
    ],
    specs: {
      'Brand': 'Generic',
      'Material': 'Flex Silicone',
      'Adhesive': '3M Tape Backing',
      'Quantity': '10 Clips Pack',
      'Warranty': '6 Months Seller Guarantee'
    },
    category: 'accessories',
    isActive: true,
    tags: ['cable-organizer', 'meesho', 'desk', 'accessories'],
    rating: 4.4,
    reviewCount: 620,
    stockStatus: 'in-stock',
    stock: 100,
    sellerName: 'Meesho Direct Seller',
    brand: 'Generic',
    status: 'approved',
    priority: 6,
    isFeatured: false
  },
  {
    slug: 'meesho-keyboard-cleaning-brush-kit',
    title: '7-in-1 Multi-Function Keyboard Cleaning Brush & Keycap Puller Kit',
    affiliateUrl: 'https://www.meesho.com/s/item-cleaner-kit',
    buyUrl: 'https://www.meesho.com/s/item-cleaner-kit',
    vendor: 'meesho',
    productType: 'affiliate',
    images: [
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=800&q=80'
    ],
    originalPrice: 499,
    discountedPrice: 249,
    currency: 'INR',
    description: 'Comprehensive 7-in-1 cleaning kit containing soft bristle brush, mechanical keycap extractor clip, earphone tip pen, and spray bottle for keyboard maintenance.',
    features: [
      'High-Density Soft Nylon Bristle Brush — Removes dust trapped between key switches.',
      'Mechanical Keycap Puller Clip — Effortlessly pop keycaps off for deep cleaning.',
      'Flocking Sponge & Metal Tip Pen — Clean monitor edges, earphones, and mic holes.',
      'Compact All-in-One Portable Case.'
    ],
    specs: {
      'Brand': 'CleanPro',
      'Tools Included': '7 Maintenance Tools',
      'Compatiblity': 'Keyboards, Laptops, Earbuds',
      'Warranty': 'Replacement Warranty'
    },
    category: 'accessories',
    isActive: true,
    tags: ['cleaner', 'meesho', 'keycap-puller', 'accessories'],
    rating: 4.7,
    reviewCount: 810,
    stockStatus: 'in-stock',
    stock: 70,
    sellerName: 'Meesho Essentials',
    brand: 'CleanPro',
    status: 'approved',
    priority: 7,
    isFeatured: false
  },

  // ── 4. IN-HOUSE / SELF TYPINGHUB DIRECT PRODUCTS ──
  {
    slug: 'typegear-memory-foam-wrist-rest',
    title: 'TypeGear Pro Ergonomic Memory Foam Wrist Rest Pad for Keyboards',
    affiliateUrl: '',
    buyUrl: 'https://typinghub.in/store/checkout',
    vendor: 'other',
    productType: 'self',
    images: [
      'https://images.unsplash.com/photo-1541140532154-b024d705b909?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=800&q=80'
    ],
    originalPrice: 999,
    discountedPrice: 499,
    currency: 'INR',
    description: 'High-density premium memory foam wrist support cushion designed by TypingHub Ergonomics Lab to prevent carpal tunnel strain during intensive 15-minute DEST typing tests.',
    features: [
      'Premium High-Density Memory Foam — Slow bounce-back support cradles wrists naturally.',
      'Non-Slip Rubber Base — Grips desk firmly without sliding during rapid typing sprints.',
      'Sweat-Resistant Breathable Microfiber Cloth — Soft skin-friendly tactile feel.',
      'Universal Fit — Compatible with Full-Size 104 keys and 87 key TKL mechanical keyboards.'
    ],
    specs: {
      'Brand': 'TypeGear',
      'Model': 'WristRest Pro-1',
      'Material': 'Memory Foam + Rubber Base',
      'Dimensions': '440 x 85 x 20 mm',
      'Warranty': '1 Year TypingHub Official Warranty'
    },
    category: 'accessories',
    isActive: true,
    tags: ['wrist-rest', 'memory-foam', 'typegear', 'in-house', 'self'],
    rating: 4.9,
    reviewCount: 412,
    stockStatus: 'in-stock',
    stock: 120,
    sellerName: 'TypeGear Official',
    brand: 'TypeGear',
    status: 'approved',
    priority: 8,
    isFeatured: true,
    metaTitle: 'TypeGear Pro Memory Foam Wrist Rest | Direct Store',
    metaDescription: 'Buy TypeGear ergonomic memory foam wrist rest pad for long typing sessions.'
  },
  {
    slug: 'typegear-extended-desk-mat',
    title: 'TypeGear Speed Edition XL Extended Gaming Mouse Pad & Desk Mat (800x300mm)',
    affiliateUrl: '',
    buyUrl: 'https://typinghub.in/store/checkout',
    vendor: 'other',
    productType: 'self',
    images: [
      'https://images.unsplash.com/photo-1616588589676-62b3bd4ff6d2?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=800&q=80'
    ],
    originalPrice: 1299,
    discountedPrice: 599,
    currency: 'INR',
    description: 'Extra-large anti-fray stitched desk pad. Provides maximum keyboard stability, dampens typing keystroke noise, and offers ultra-smooth glide for mouse navigation.',
    features: [
      '800 x 300 x 3 mm Extended XL Surface Area — Accommodates keyboard and mouse seamlessly.',
      'Heavy-Duty Anti-Fray Stitched Edges — Prevents peeling and fraying after long usage.',
      'Spill-Proof Water Resistant Coating — Liquids bead up for easy cloth wipe cleaning.',
      'Non-Slip Textured Natural Rubber Base — Keeps mat locked firmly to desk surface.'
    ],
    specs: {
      'Brand': 'TypeGear',
      'Model': 'DeskMat XL Speed',
      'Dimensions': '800 x 300 x 3 mm',
      'Material': 'Micro-Weave Cloth + Rubber',
      'Warranty': '1 Year TypingHub Warranty'
    },
    category: 'mouse',
    isActive: true,
    tags: ['mousepad', 'desk-mat', 'xl', 'typegear', 'in-house', 'self'],
    rating: 4.8,
    reviewCount: 310,
    stockStatus: 'in-stock',
    stock: 90,
    sellerName: 'TypeGear Official',
    brand: 'TypeGear',
    status: 'approved',
    priority: 9,
    isFeatured: true
  },
  {
    slug: 'ssc-cgl-dest-typing-practice-kit',
    title: 'TypeGear Official SSC CGL / CHSL DEST Exam Typing Practice Kit (Keyboard + Book)',
    affiliateUrl: '',
    buyUrl: 'https://typinghub.in/store/checkout',
    vendor: 'other',
    productType: 'self',
    images: [
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80'
    ],
    originalPrice: 2499,
    discountedPrice: 1499,
    currency: 'INR',
    description: 'All-in-one government exam preparation bundle including TCS iON standard membrane keyboard, 100+ SSC DEST exam passage book, and premium memory foam wrist rest.',
    features: [
      'Complete Exam Readiness Bundle — Includes Keyboard, Practice Manual & Wrist Rest.',
      '100+ Exam-Pattern Passages with Keystroke Error Calculation Formula Charts.',
      'TCS iON & NTA Exam Center Key Resistance Match for 100% Exam Hall Realism.',
      'Free Express Delivery Across India with 7-Day Easy Replacement Guarantee.'
    ],
    specs: {
      'Brand': 'TypeGear',
      'Bundle Package': 'Keyboard + Book + Wrist Rest',
      'Exam Standard': 'TCS iON / SSC DEST Compatible',
      'Warranty': '1 Year Complete Kit Warranty'
    },
    category: 'books',
    isActive: true,
    tags: ['bundle', 'ssc-cgl', 'dest', 'typegear', 'in-house', 'self'],
    rating: 5.0,
    reviewCount: 680,
    stockStatus: 'in-stock',
    stock: 50,
    sellerName: 'TypeGear Official',
    brand: 'TypeGear',
    status: 'approved',
    priority: 10,
    isFeatured: true
  },

  // ── 5. THIRD-PARTY VENDOR MARKETPLACE PRODUCTS ──
  {
    slug: 'keychron-k2-wireless-mechanical-keyboard',
    title: 'Keychron K2 Wireless Mechanical Keyboard (Gateron Tactile Brown Switches)',
    affiliateUrl: 'https://keychron.in/product/keychron-k2',
    buyUrl: 'https://keychron.in/product/keychron-k2',
    vendor: 'other',
    productType: 'vendor',
    images: [
      'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80'
    ],
    originalPrice: 9999,
    discountedPrice: 7499,
    currency: 'INR',
    description: '75% Layout Bluetooth wireless mechanical keyboard with Mac & Windows dual OS keycap layout. Ultra-smooth Gateron brown switches for quiet tactile typing accuracy.',
    features: [
      'Dual Mode Connectivity — Bluetooth 5.1 Wireless + Type-C Wired Mode.',
      'Connects up to 3 Devices Simultaneously — Switch seamlessly between laptop, tablet, phone.',
      'Huge 4000mAh Battery — Up to 72 hours of continuous typing with RGB illumination.',
      'Mac & Windows Layout Swap Switch — Includes supplementary keycaps for both operating systems.'
    ],
    specs: {
      'Brand': 'Keychron',
      'Model': 'K2 Version 2',
      'Connectivity': 'Bluetooth 5.1 / Type-C',
      'Switch Type': 'Gateron Tactile Brown',
      'Key Layout': '75% Compact (84 Keys)',
      'Seller Shop': 'Keychron India Authorized Partner',
      'Warranty': '1 Year Keychron Warranty'
    },
    category: 'keyboard',
    isActive: true,
    tags: ['keychron', 'wireless', 'gateron', 'vendor', 'premium'],
    rating: 4.8,
    reviewCount: 940,
    stockStatus: 'in-stock',
    stock: 15,
    sellerName: 'Keychron Official Store',
    sellerEmail: 'partner@keychron.in',
    brand: 'Keychron',
    status: 'approved',
    priority: 11,
    isFeatured: true
  },
  {
    slug: 'glorious-model-o-gaming-mouse',
    title: 'Glorious Model O Lightweight Honeycomb RGB Gaming Mouse (Matte Black)',
    affiliateUrl: 'https://glorious.in/model-o',
    buyUrl: 'https://glorious.in/model-o',
    vendor: 'other',
    productType: 'vendor',
    images: [
      'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1616588589676-62b3bd4ff6d2?auto=format&fit=crop&w=800&q=80'
    ],
    originalPrice: 4999,
    discountedPrice: 3499,
    currency: 'INR',
    description: 'Ultra-lightweight 67g honeycomb shell optical gaming mouse with Pixart 3360 sensor and flexible Ascended cord cable.',
    features: [
      'Ultra-Lightweight 67g Honeycomb Shell — Maximum ventilation and fatigue-free movement.',
      'Pixart 3360 Optical Sensor — Pixel-perfect tracking with zero hardware acceleration.',
      'Ascended Ultra-Flexible Braided Cord — Feels weightless like a wireless mouse.',
      '100% Pure Virgin PTFE G-Skates Feet — Silky smooth glide across any desk mat.'
    ],
    specs: {
      'Brand': 'Glorious PC Gaming',
      'Model': 'Model O Matte Black',
      'Weight': '67 grams',
      'Sensor': 'Pixart 3360 Sensor',
      'Max DPI': '12000 DPI',
      'Seller Shop': 'Glorious India Official Retail',
      'Warranty': '2 Years Glorious Warranty'
    },
    category: 'mouse',
    isActive: true,
    tags: ['mouse', 'glorious', 'honeycomb', 'vendor'],
    rating: 4.7,
    reviewCount: 1120,
    stockStatus: 'in-stock',
    stock: 20,
    sellerName: 'Glorious Gaming India',
    sellerEmail: 'support@glorious.in',
    brand: 'Glorious',
    status: 'approved',
    priority: 12,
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

    console.log('📦 Inserting 12 rich seed products...');
    const inserted = await Product.insertMany(seedProducts);
    console.log(`🎉 Successfully seeded ${inserted.length} rich TypeGear products across Amazon, Flipkart, Meesho, Self & Vendor!`);

    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding error:', err);
    process.exit(1);
  }
}

runSeed();
