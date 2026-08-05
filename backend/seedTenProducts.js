const mongoose = require('mongoose');
const Card = require('./models/Card');
require('dotenv').config();

const MONGODB_URI = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://localhost:27017/typinghub';

const newProducts = [
  {
    slug: 'dell-kb216-wired-keyboard',
    title: 'Dell KB216 Wired Multimedia Keyboard (Official Exam Standard)',
    affiliateUrl: 'https://www.amazon.in/dp/B00ZRLQVKE',
    buyUrl: 'https://www.amazon.in/dp/B00ZRLQVKE',
    vendor: 'amazon',
    productType: 'affiliate',
    images: ['https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80'],
    originalPrice: 649,
    discountedPrice: 449,
    currency: 'INR',
    description: 'Quiet, chiclet-style keyboard layout with multimedia keys. Highly recommended and standard for government typing exams like SSC CGL DEST and CPCT.',
    features: [
      'Full-size 104 Keys Layout',
      'Quiet and comfortable chiclet keys',
      'Dedicated multimedia hotkeys',
      'Spill-resistant robust design'
    ],
    specs: {
      'Brand': 'Dell',
      'Model': 'KB216',
      'Type': 'Membrane Keyboard',
      'Layout': 'Full-size 104 Keys',
      'Interface': 'Wired USB'
    },
    category: 'keyboard',
    isActive: true,
    tags: ['keyboard', 'dell', 'membrane', 'exam-standard', 'budget'],
    rating: 4.3,
    reviewCount: 150000,
    stockStatus: 'in-stock',
    stock: 50,
    sellerName: 'Dell India',
    brand: 'Dell',
    status: 'approved',
    priority: 1,
    isFeatured: true,
    metaTitle: 'Dell KB216 Wired Multimedia Keyboard | TypeGear',
    metaDescription: 'Purchase Dell KB216 wired multimedia membrane keyboard, the official standard for government exam practice.'
  },
  {
    slug: 'logitech-k120-wired-keyboard',
    title: 'Logitech K120 Wired Standard Keyboard (Spill-Resistant)',
    affiliateUrl: 'https://www.amazon.in/dp/B003ELVLKU',
    buyUrl: 'https://www.amazon.in/dp/B003ELVLKU',
    vendor: 'amazon',
    productType: 'affiliate',
    images: ['https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=800&q=80'],
    originalPrice: 695,
    discountedPrice: 495,
    currency: 'INR',
    description: 'Full-size reliable office keyboard with whisper-quiet keys and spill-resistant design. Excellent for student typing practice.',
    features: [
      'Comfortable, quiet typing experience',
      'Spill-resistant design up to 60ml liquid',
      'Thin profile with durable keys built to last',
      'Sturdy, adjustable tilt legs'
    ],
    specs: {
      'Brand': 'Logitech',
      'Model': 'K120',
      'Type': 'Membrane Keyboard',
      'Layout': 'Full-size 104 Keys',
      'Warranty': '3 Years Warranty'
    },
    category: 'keyboard',
    isActive: true,
    tags: ['keyboard', 'logitech', 'membrane', 'exam-standard', 'budget'],
    rating: 4.4,
    reviewCount: 85000,
    stockStatus: 'in-stock',
    stock: 60,
    sellerName: 'Logitech Retail',
    brand: 'Logitech',
    status: 'approved',
    priority: 2,
    isFeatured: true,
    metaTitle: 'Logitech K120 Wired Keyboard | TypeGear',
    metaDescription: 'Shop Logitech K120 wired keyboard for comfortable, reliable, spill-resistant typing practice.'
  },
  {
    slug: 'tvs-gold-bharat-mechanical-keyboard',
    title: 'TVS Gold Bharat Wired Mechanical Keyboard (Tactile Clicky)',
    affiliateUrl: 'https://www.amazon.in/dp/B00HJGB10Q',
    buyUrl: 'https://www.amazon.in/dp/B00HJGB10Q',
    vendor: 'amazon',
    productType: 'affiliate',
    images: ['https://images.unsplash.com/photo-1601445638532-3c6f6c3aa1d6?auto=format&fit=crop&w=800&q=80'],
    originalPrice: 3199,
    discountedPrice: 2499,
    currency: 'INR',
    description: 'India\'s OG mechanical keyboard. Features long-lasting mechanical switches providing tactile clicky feedback. Heavily used in government departments and typing academies.',
    features: [
      'Genuine long-life mechanical switches',
      'Excellent tactile and clicky response',
      'Highly durable design for massive workloads',
      'Laser etched long-lasting key legends'
    ],
    specs: {
      'Brand': 'TVS Electronics',
      'Model': 'Gold Bharat',
      'Type': 'Mechanical Keyboard',
      'Switch': 'Tactile Clicky Switches',
      'Warranty': '1 Year TVS Warranty'
    },
    category: 'keyboard',
    isActive: true,
    tags: ['keyboard', 'tvs', 'mechanical', 'premium', 'typing-pro'],
    rating: 4.1,
    reviewCount: 8500,
    stockStatus: 'in-stock',
    stock: 30,
    sellerName: 'TVS India',
    brand: 'TVS',
    status: 'approved',
    priority: 3,
    isFeatured: true,
    metaTitle: 'TVS Gold Bharat Mechanical Keyboard | TypeGear',
    metaDescription: 'Get the TVS Gold Bharat mechanical keyboard in India for clicky tactile typing.'
  },
  {
    slug: 'redragon-k552-mechanical-keyboard',
    title: 'Redragon K552 Kumara TKL Mechanical Gaming Keyboard (Blue Switches)',
    affiliateUrl: 'https://www.amazon.in/dp/B016MAK38U',
    buyUrl: 'https://www.amazon.in/dp/B016MAK38U',
    vendor: 'amazon',
    productType: 'affiliate',
    images: ['https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=800&q=80'],
    originalPrice: 3499,
    discountedPrice: 2299,
    currency: 'INR',
    description: 'Compact 87-key Tenkeyless mechanical keyboard with dust-proof blue switches. Great for high speed typing drills and satisfying tactile feedback.',
    features: [
      '87 Key TKL Compact Space-saving Layout',
      'Dust-proof mechanical blue switches',
      'Premium metal and ABS construction',
      'Double-shot injection keycaps for crystal backlighting'
    ],
    specs: {
      'Brand': 'Redragon',
      'Model': 'K552 Kumara',
      'Type': 'Mechanical TKL Keyboard',
      'Switch': 'Tactile Blue Switches',
      'Warranty': '1 Year Warranty'
    },
    category: 'keyboard',
    isActive: true,
    tags: ['keyboard', 'redragon', 'mechanical', 'tkl', 'typing-speed'],
    rating: 4.5,
    reviewCount: 35000,
    stockStatus: 'in-stock',
    stock: 40,
    sellerName: 'Redragon Store',
    brand: 'Redragon',
    status: 'approved',
    priority: 4,
    isFeatured: true,
    metaTitle: 'Redragon K552 mechanical keyboard TKL | TypeGear',
    metaDescription: 'Durable metal built Redragon K552 mechanical keyboard at unbeatable price.'
  },
  {
    slug: 'cosmic-byte-pandora-tkl-keyboard',
    title: 'Cosmic Byte CB-GK-26 Pandora TKL Mechanical Keyboard (Hot-Swappable)',
    affiliateUrl: 'https://www.amazon.in/dp/B098DV64HY',
    buyUrl: 'https://www.amazon.in/dp/B098DV64HY',
    vendor: 'amazon',
    productType: 'affiliate',
    images: ['https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=800&q=80'],
    originalPrice: 2999,
    discountedPrice: 1899,
    currency: 'INR',
    description: 'Tenkeyless mechanical keyboard featuring hot-swappable sockets. Tailor your typing sound and feel without soldering.',
    features: [
      'Hot-Swappable PCB sockets',
      'Tenkeyless 87 keys layout',
      'Vibrant RGB backlighting effects',
      'Detachable USB Type-C cable connection'
    ],
    specs: {
      'Brand': 'Cosmic Byte',
      'Model': 'CB-GK-26 Pandora',
      'Type': 'Mechanical TKL Keyboard',
      'Features': 'Hot-Swappable Outemu switches',
      'Warranty': '1 Year Warranty'
    },
    category: 'keyboard',
    isActive: true,
    tags: ['keyboard', 'cosmic-byte', 'mechanical', 'tkl', 'hot-swap'],
    rating: 4.2,
    reviewCount: 12000,
    stockStatus: 'in-stock',
    stock: 35,
    sellerName: 'Cosmic Byte Store',
    brand: 'Cosmic Byte',
    status: 'approved',
    priority: 5,
    isFeatured: false,
    metaTitle: 'Cosmic Byte Pandora TKL Mechanical Keyboard | TypeGear',
    metaDescription: 'Buy Cosmic Byte Pandora hot-swappable mechanical TKL keyboard.'
  },
  {
    slug: 'logitech-mk270r-wireless-keyboard-combo',
    title: 'Logitech MK270r Wireless Keyboard and Mouse Combo',
    affiliateUrl: 'https://www.amazon.in/dp/B015H01DJM',
    buyUrl: 'https://www.amazon.in/dp/B015H01DJM',
    vendor: 'amazon',
    productType: 'affiliate',
    images: ['https://images.unsplash.com/photo-1547119957-637f8679db1e?auto=format&fit=crop&w=800&q=80'],
    originalPrice: 1895,
    discountedPrice: 1395,
    currency: 'INR',
    description: 'Clean up your desk. Full-size wireless keyboard and mouse combo with up to 36-month battery life.',
    features: [
      'Reliable 2.4 GHz wireless connection',
      'Huge 36-month keyboard battery life',
      'Full-size layout with 8 hotkeys',
      'Compact plug-and-forget receiver'
    ],
    specs: {
      'Brand': 'Logitech',
      'Model': 'MK270r',
      'Type': 'Wireless Combo',
      'Keyboard Battery': 'Up to 36 Months',
      'Warranty': '3 Years Warranty'
    },
    category: 'keyboard',
    isActive: true,
    tags: ['keyboard', 'logitech', 'wireless', 'combo', 'student-setup'],
    rating: 4.3,
    reviewCount: 65000,
    stockStatus: 'in-stock',
    stock: 25,
    sellerName: 'Logitech India',
    brand: 'Logitech',
    status: 'approved',
    priority: 6,
    isFeatured: false,
    metaTitle: 'Logitech MK270r Wireless Keyboard & Mouse Combo | TypeGear',
    metaDescription: 'Reliable Logitech MK270r wireless combo for students and clean desk setups.'
  },
  {
    slug: 'tizum-ergonomic-keyboard-wrist-rest',
    title: 'TIZUM Ergonomic Memory Foam Keyboard Wrist Rest Pad',
    affiliateUrl: 'https://www.amazon.in/dp/B07GDDCVGP',
    buyUrl: 'https://www.amazon.in/dp/B07GDDCVGP',
    vendor: 'amazon',
    productType: 'affiliate',
    images: ['https://images.unsplash.com/photo-1541140532154-b024d705b909?auto=format&fit=crop&w=800&q=80'],
    originalPrice: 699,
    discountedPrice: 399,
    currency: 'INR',
    description: 'Support your wrists. Ergonomic memory foam cushion with non-slip backing reduces strain during extended study sessions.',
    features: [
      'High density premium memory foam support',
      'Non-slip textured rubber base holds firm',
      'Ergonomic contour design for wrist comfort',
      'Breathable surface fabric'
    ],
    specs: {
      'Brand': 'TIZUM',
      'Material': 'Memory Foam',
      'Base': 'Anti-skid Rubber',
      'Compatibility': 'Fits standard & TKL keyboards'
    },
    category: 'accessories',
    isActive: true,
    tags: ['wrist-rest', 'ergonomic', 'memory-foam', 'typing-comfort'],
    rating: 4.1,
    reviewCount: 15000,
    stockStatus: 'in-stock',
    stock: 100,
    sellerName: 'Tizum Store',
    brand: 'Tizum',
    status: 'approved',
    priority: 7,
    isFeatured: false,
    metaTitle: 'Tizum Memory Foam Keyboard Wrist Rest Pad | TypeGear',
    metaDescription: 'Shop Tizum ergonomic memory foam keyboard wrist rest to type pain-free.'
  },
  {
    slug: 'claw-extended-desk-mat-mouse-pad',
    title: 'CLAW Speed Edition Extended Desk Mat & Mouse Pad (800x300mm)',
    affiliateUrl: 'https://www.amazon.in/dp/B0B3WTSNQM',
    buyUrl: 'https://www.amazon.in/dp/B0B3WTSNQM',
    vendor: 'amazon',
    productType: 'affiliate',
    images: ['https://images.unsplash.com/photo-1616588589676-62b3bd4ff6d2?auto=format&fit=crop&w=800&q=80'],
    originalPrice: 999,
    discountedPrice: 449,
    currency: 'INR',
    description: 'Stabilize your keyboard. XL sized desk mat with anti-fray stitched borders and waterproof surface.',
    features: [
      'Extra large 800x300mm desktop coverage',
      'Stitched anti-fray borders for durability',
      'Waterproof coating protects from spills',
      'Heavy rubber grip base prevents shifting'
    ],
    specs: {
      'Brand': 'CLAW',
      'Dimensions': '800mm x 300mm x 3mm',
      'Surface': 'Waterproof Micro-weave Fabric',
      'Base': 'Natural Rubber'
    },
    category: 'mouse',
    isActive: true,
    tags: ['desk-mat', 'mousepad', 'xl', 'typing-setup', 'ergonomic'],
    rating: 4.2,
    reviewCount: 18000,
    stockStatus: 'in-stock',
    stock: 80,
    sellerName: 'Claw Store',
    brand: 'CLAW',
    status: 'approved',
    priority: 8,
    isFeatured: false,
    metaTitle: 'CLAW Extended Desk Mat Mouse Pad (800x300) | TypeGear',
    metaDescription: 'Purchase Claw Speed Edition extended waterproof desk mat mouse pad.'
  },
  {
    slug: 'universal-transparent-keyboard-dust-cover',
    title: 'Universal Transparent Keyboard Dust & Spill Protector Cover',
    affiliateUrl: 'https://www.amazon.in/dp/B0CYV3BVLD',
    buyUrl: 'https://www.amazon.in/dp/B0CYV3BVLD',
    vendor: 'amazon',
    productType: 'affiliate',
    images: ['https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=800&q=80'],
    originalPrice: 399,
    discountedPrice: 199,
    currency: 'INR',
    description: 'Keep your keys clean. High quality thin TPU cover shields your keyboard from dust, key wear, and liquid spills.',
    features: [
      'Ultra thin clear TPU silicone cover',
      'Protects from dust, dirt, and key fading',
      'Easy to wash and reuse clean',
      'Universal fit for 104 key standard keyboards'
    ],
    specs: {
      'Material': 'TPU Silicone',
      'Thickness': 'Ultra thin',
      'Protection': 'Dust, Spill, Dirt',
      'Fit': '104 keys standard layout'
    },
    category: 'accessories',
    isActive: true,
    tags: ['keyboard-cover', 'dust-protection', 'accessories', 'budget'],
    rating: 4.0,
    reviewCount: 5000,
    stockStatus: 'in-stock',
    stock: 120,
    sellerName: 'Accessory Hub',
    brand: 'Generic',
    status: 'approved',
    priority: 9,
    isFeatured: false,
    metaTitle: 'Universal Transparent Keyboard Dust & Spill Cover | TypeGear',
    metaDescription: 'Shop TPU universal transparent keyboard cover protector for dust protection.'
  },
  {
    slug: 'ssc-cgl-typing-test-guide-book',
    title: 'SSC CGL & CHSL Typing Test Passages & Accuracy Speed Guide Book',
    affiliateUrl: 'https://www.amazon.in/dp/B0CSD9F8K4',
    buyUrl: 'https://www.amazon.in/dp/B0CSD9F8K4',
    vendor: 'amazon',
    productType: 'affiliate',
    images: ['https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80'],
    originalPrice: 499,
    discountedPrice: 349,
    currency: 'INR',
    description: 'Master your exams. Contains finger layout guides, keyboard shortcut summaries, and 100+ practice passages matching real SSC DEST configurations.',
    features: [
      '100+ full length timed practice paragraphs',
      'Finger placement and posture guidelines',
      'Covers Remington Gail & Mangal Hindi layouts',
      'SSC CGL / CHSL test benchmark rules'
    ],
    specs: {
      'Format': 'Paperback Book',
      'Languages': 'English & Hindi layouts',
      'Focus': 'SSC DEST & typing center prep'
    },
    category: 'books',
    isActive: true,
    tags: ['book', 'typing-guide', 'ssc-cgl', 'exam-prep', 'hindi-english'],
    rating: 4.0,
    reviewCount: 2000,
    stockStatus: 'in-stock',
    stock: 50,
    sellerName: 'Exam Publications',
    brand: 'Publications',
    status: 'approved',
    priority: 10,
    isFeatured: false,
    metaTitle: 'SSC CGL & CHSL Typing Speed & Passages Guide Book | TypeGear',
    metaDescription: 'Crack typing exams with our compiled SSC timed practice passages guide book.'
  }
];

async function runSeed() {
  try {
    console.log('🌱 Connecting to MongoDB:', MONGODB_URI);
    await mongoose.connect(MONGODB_URI);
    console.log('✅ MongoDB connected!');

    console.log('📦 Seeding 10 premium typing products...');
    let insertedCount = 0;
    let updatedCount = 0;

    for (const prod of newProducts) {
      const exists = await Card.findOne({ slug: prod.slug });
      if (exists) {
        // Update it
        await Card.updateOne({ slug: prod.slug }, prod);
        updatedCount++;
      } else {
        // Insert it
        await Card.create(prod);
        insertedCount++;
      }
    }

    console.log(`🎉 Seeding done! Inserted: ${insertedCount}, Updated: ${updatedCount} products.`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding error:', err);
    process.exit(1);
  }
}

runSeed();
