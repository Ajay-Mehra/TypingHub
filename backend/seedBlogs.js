const mongoose = require('mongoose');
require('dotenv').config();
const Blog = require('./models/Blog');

const sampleBlogs = [
  {
    title: 'How to Clear SSC CGL Tier-II Typing Test in First Attempt (2026 Strategy)',
    slug: 'how-to-clear-ssc-cgl-typing-test-2026',
    content: `
      <h2>Introduction</h2>
      <p>The SSC CGL Tier-II Data Entry Speed Test (DEST) is mandatory for qualifying key posts. Many aspirants score high in tier exams but fail to qualify due to minor typing errors.</p>
      
      <h2>Key Requirements for SSC CGL DEST</h2>
      <ul>
        <li><strong>Speed Required:</strong> 27 WPM (2000 Key Depressions in 15 minutes)</li>
        <li><strong>Accuracy Cut-off:</strong> UR (7% max errors), OBC/EWS (10% max errors), SC/ST (12% max errors)</li>
        <li><strong>Font & Layout:</strong> Standard English QWERTY keyboard layout</li>
      </ul>

      <h2>Step-by-Step Preparation Plan</h2>
      <p>Practice daily on TypingHub.in with real SSC exam interface simulation. Focus on maintaining 98%+ accuracy before attempting speed boosts.</p>
    `,
    category: 'test-exam-guide',
    tags: ['SSC CGL', 'DEST', 'Govt Exam', 'Typing Test'],
    readTime: 5,
    views: 450,
    likes: 38,
    author: 'TypingHub Team',
    status: 'published',
    featured: true,
    trashed: false,
    metaTitle: 'SSC CGL Typing Test Preparation Guide 2026 | TypingHub',
    metaDescription: 'Complete guide for clearing SSC CGL DEST typing test. Learn key depression rules, accuracy cut-offs, and practice tips.',
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80'
  },
  {
    title: 'Top 5 Mechanical Keyboards for Fast & Accurate Touch Typing in India',
    slug: 'top-5-mechanical-keyboards-touch-typing-india',
    content: `
      <h2>Why Mechanical Keyboards Matter for Speed</h2>
      <p>Mechanical keyboards provide tactile feedback and precise actuation distance, reducing finger fatigue during long typing sessions.</p>

      <h2>Recommended Keyboards for Aspirants</h2>
      <ol>
        <li><strong>Redragon K552 Kumara:</strong> Outemu Blue switches with loud tactile feedback.</li>
        <li><strong>TVS Gold Bharat:</strong> Legendary Cherry MX Blue switches, built for heavy office use.</li>
        <li><strong>Cosmic Byte CB-GK-16:</strong> Budget mechanical keyboard with RGB lighting.</li>
        <li><strong>Logitech K845:</strong> Sleek aluminum design with Cherry MX switches.</li>
      </ol>
    `,
    category: 'typing-tips',
    tags: ['Keyboards', 'Mechanical Keyboards', 'Hardware', 'Touch Typing'],
    readTime: 4,
    views: 310,
    likes: 24,
    author: 'Ajay Mehra',
    status: 'published',
    featured: true,
    trashed: false,
    metaTitle: 'Top 5 Mechanical Keyboards for Typing Speed in 2026',
    metaDescription: 'Compare the best mechanical keyboards for touch typing, government exam practice, and coding.',
    image: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=800&q=80'
  },
  {
    title: 'CPCT Exam Guide: Hindi Mangal Remington GAIL Typing Techniques',
    slug: 'cpct-hindi-mangal-remington-gail-typing-guide',
    content: `
      <h2>Mastering CPCT Hindi Typing</h2>
      <p>CPCT (Computer Proficiency Certification Test) requires proficiency in Hindi Remington GAIL keyboard layout on Mangal font.</p>

      <h2>Essential Character Combinations</h2>
      <p>Learn alt code combinations for compound characters, half letters, and special symbols in Hindi.</p>
    `,
    category: 'learn-typing',
    tags: ['CPCT', 'Hindi Typing', 'Remington GAIL', 'Mangal Font'],
    readTime: 6,
    views: 620,
    likes: 52,
    author: 'TypingHub Team',
    status: 'published',
    featured: false,
    trashed: false,
    metaTitle: 'CPCT Hindi Remington GAIL Typing Guide | TypingHub',
    metaDescription: 'Master CPCT Hindi typing test with Remington GAIL layout and Mangal font code cheatsheets.',
    image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80'
  },
  {
    title: '10 Daily Exercises to Increase Typing Speed from 30 WPM to 60+ WPM',
    slug: '10-daily-exercises-to-increase-typing-speed',
    content: `
      <h2>The Secret to 60+ WPM Speed</h2>
      <p>Consistent 20-minute daily practice sessions with structured finger placement drills yield massive speed improvements in just 30 days.</p>
      
      <h2>Daily Practice Checklist</h2>
      <ul>
        <li>5 Mins: Home row finger warm-up drills</li>
        <li>5 Mins: Top & bottom row numeric accuracy practice</li>
        <li>10 Mins: Real exam passage timed test on TypingHub.in</li>
      </ul>
    `,
    category: 'practice-drills',
    tags: ['Speed Practice', 'Touch Typing', 'Tutorial', 'WPM Boost'],
    readTime: 3,
    views: 890,
    likes: 76,
    author: 'TypingHub Experts',
    status: 'published',
    featured: true,
    trashed: false,
    metaTitle: '10 Daily Typing Exercises for 60+ WPM Speed | TypingHub',
    metaDescription: 'Boost your typing speed from 30 WPM to 60+ WPM with these 10 proven daily practice exercises.',
    image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80'
  },
  {
    title: 'Understanding Backspace and Error Calculation in Govt Exams',
    slug: 'backspace-and-error-calculation-govt-exams',
    content: `
      <h2>How Errors Are Counted in SSC, Railway & High Court Exams</h2>
      <p>Different exam boards follow full-error and half-error calculation rules. Understand how extra words, missing words, and spelling mistakes affect your net speed.</p>
    `,
    category: 'speed-accuracy',
    tags: ['Exam Rules', 'Backspace', 'Error Calculation', 'SSC', 'RRB'],
    readTime: 4,
    views: 280,
    likes: 19,
    author: 'TypingHub Team',
    status: 'draft',
    featured: false,
    trashed: false,
    metaTitle: 'Govt Typing Exam Backspace & Error Calculation Rules',
    metaDescription: 'Learn how backspace, full errors, and half errors are calculated in SSC, RRB NTPC, and High Court exams.',
    image: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=800&q=80'
  }
];

const BlogCategory = require('./models/BlogCategory');

async function seed() {
  try {
    const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;
    if (!mongoUri) throw new Error('MONGO_URI is missing in .env');
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB Atlas');

    const defaultCategories = [
      { id: 'typing-tips', name: 'Typing Tips & Tricks', isDefault: true },
      { id: 'speed-accuracy', name: 'Speed & Accuracy', isDefault: true },
      { id: 'learn-typing', name: 'Learn Typing', isDefault: true },
      { id: 'practice-drills', name: 'Practice & Drills', isDefault: true },
      { id: 'test-exam-guide', name: 'Test & Exam Guide', isDefault: true },
      { id: 'motivation-challenges', name: 'Motivation & Challenges', isDefault: true }
    ];

    await BlogCategory.deleteMany({ isDefault: true });
    await BlogCategory.insertMany(defaultCategories);

    for (const b of sampleBlogs) {
      await Blog.findOneAndUpdate({ slug: b.slug }, b, { upsert: true, new: true });
    }

    console.log('Successfully seeded 5 blog posts & 6 categories into database!');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

seed();
