const mongoose = require('mongoose');
const Course = require('../models/Course');
const config = require('../config');

const seedNewCourses = async () => {
  try {
    console.log('Connecting to MongoDB via:', config.DB_URL);
    await mongoose.connect(config.DB_URL, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('Connected successfully to MongoDB');

    const newCourses = [
      {
        courseId: 'delhi-police-hcm',
        title: 'Delhi Police HCM Typing Course',
        description: 'Official Delhi Police HCM 25-mark typing skill test simulation (30 WPM Eng / 25 WPM Hindi).',
        originalPrice: 249,
        discountedPrice: 79,
        validityMonths: 6,
        category: 'Police',
        color: '#1a237e',
        featured: false,
        icon: 'faShieldAlt',
        features: [
          'Delhi Police HCM replica user interface',
          'Full 25-marks grading rules evaluation',
          'English (30 WPM) & Hindi (25 WPM) mock timed passages',
          'Official error penalty deductions grading',
          'Instant performance diagnostics scorecards',
          'Keystroke tracking logs'
        ],
        isActive: true
      },
      {
        courseId: 'epfo-ssa',
        title: 'EPFO SSA Typing Course',
        description: 'Official NTA skill test practice for EPFO Social Security Assistant (35 WPM Eng / 30 WPM Hindi).',
        originalPrice: 249,
        discountedPrice: 79,
        validityMonths: 6,
        category: 'Govt',
        color: '#00695c',
        featured: false,
        icon: 'faBriefcase',
        features: [
          'NTA EPFO SSA pattern timed mock tests',
          'Exact 35 WPM (English) and 30 WPM (Hindi) layouts',
          'TCS-style on-screen passage scroll box simulator',
          'Detailed error rate percentage calculations',
          'Practice history progress log tracking',
          'Unlimited practice runs on 50+ mock passages'
        ],
        isActive: true
      },
      {
        courseId: 'kvs-nvs',
        title: 'KVS / NVS Typing Course',
        description: 'Typing test practice for Kendriya & Navodaya Vidyalaya JSA / LDC posts.',
        originalPrice: 249,
        discountedPrice: 79,
        validityMonths: 6,
        category: 'Govt',
        color: '#4a148c',
        featured: false,
        icon: 'faGraduationCap',
        features: [
          'KVS & NVS JSA official exam replica tests',
          '35 WPM English and 30 WPM Hindi standard mocks',
          'Backspace key and navigation cursor settings support',
          'Instant results reporting qualifying status',
          'Detailed gross/net speed and error statistics',
          'Offline keyboard connection OTG compatibility'
        ],
        isActive: true
      },
      {
        courseId: 'mp-cpct',
        title: 'MP CPCT Typing Course',
        description: 'Mandatory MP government scorecard test simulation (Hindi Remington GAIL & English).',
        originalPrice: 249,
        discountedPrice: 79,
        validityMonths: 6,
        category: 'Govt',
        color: '#d84315',
        featured: false,
        icon: 'faDesktop',
        features: [
          'MP CPCT exam layout mock paragraphs',
          'English speed & Hindi Remington Gail/Inscript layouts',
          'Exact qualifying scorecards grading criteria',
          'Live analytics with net WPM and error logs',
          'Progress tracker for both English & Hindi sections',
          'Dynamic practice tests certified by experts'
        ],
        isActive: true
      }
    ];

    for (const c of newCourses) {
      const existing = await Course.findOne({ courseId: c.courseId });
      if (existing) {
        console.log(`Course ${c.courseId} already exists in database.`);
      } else {
        const courseObj = new Course(c);
        await courseObj.save();
        console.log(`Successfully seeded course: ${c.courseId}`);
      }
    }

    console.log('Seeding finished successfully.');
    mongoose.connection.close();
  } catch (err) {
    console.error('Error seeding new courses:', err);
    mongoose.connection.close();
  }
};

seedNewCourses();
