/**
 * Default course catalog. server.js inserts these when the courses
 * collection is empty; scripts/upsertMissingCourses.js adds any of them that
 * are missing from a non-empty collection (by courseId, never touching
 * existing rows).
 */
const defaultCourses = [
  {
    courseId: 'complete-typing-course',
    title: 'Complete Typing Course',
    description: 'Zero to exam-ready touch typing in English and Hindi: 30 English levels from the home row to a full exam mock, plus Hindi Remington GAIL / Kruti Dev and Inscript tracks.',
    originalPrice: 599,
    discountedPrice: 199,
    validityMonths: 12,
    category: 'Complete',
    color: '#1976d2',
    featured: true,
    features: [
      '30 English levels, home row to a full exam mock',
      'Hindi tracks: Remington GAIL / Kruti Dev and Inscript (Unicode output)',
      'Accuracy-first stars and weak-key practice from your own key stats',
      'Practice under exam rules: Backspace-off, KDPH/DEST, SSC full/half mistakes',
      'TypingHub certificate with QR verification after the server-scored Level 30'
    ]
  },
  {
    courseId: 'all-courses-access',
    title: 'All Courses Access Pass',
    description: 'Complete premium access to all Mock exam courses and the 30-level program.',
    originalPrice: 899,
    discountedPrice: 299,
    validityMonths: 12,
    category: 'Complete',
    color: '#8e24aa',
    featured: true,
    features: [
      'Every exam course on TypingHub in one pass',
      'Complete 30-level typing course included',
      'Speed, accuracy and mistake report after every attempt',
      '12 months access'
    ]
  },
  {
    courseId: 'ssc-cgl',
    title: 'SSC CGL Typing Course',
    description: 'Real exam interface with 2000 key depressions in 15 minutes practice.',
    originalPrice: 249,
    discountedPrice: 79,
    validityMonths: 6,
    category: 'SSC',
    color: '#2e7d32',
    featured: true,
    features: [
      '200+ premium English passages for SSC CGL DEST',
      '15-minute exam-style timer',
      'Speed, accuracy and mistake report after every attempt',
      'Qualifying speed and accuracy target checked on every attempt',
      '6 months access'
    ]
  },
  {
    courseId: 'ssc-chsl',
    title: 'SSC CHSL Typing Course',
    description: 'LDC, JSA & DEO posts — 1750 key depressions in 10 minutes practice.',
    originalPrice: 249,
    discountedPrice: 79,
    validityMonths: 6,
    category: 'SSC',
    color: '#2e7d32',
    featured: false,
    features: [
      '300+ premium passages for SSC CHSL (200+ English, 100+ Hindi)',
      '10-minute exam-style timer',
      'Speed, accuracy and mistake report after every attempt',
      'Qualifying speed and accuracy target checked on every attempt',
      '6 months access'
    ]
  },
  {
    courseId: 'rrb-ntpc',
    title: 'RRB NTPC Typing Course',
    description: 'Railway NTPC skill test with 1500 key depressions in 10 min (Hindi & English).',
    originalPrice: 249,
    discountedPrice: 79,
    validityMonths: 6,
    category: 'Railway',
    color: '#e65100',
    featured: true,
    features: [
      '300+ premium passages for RRB NTPC (200+ English, 100+ Hindi)',
      '10-minute exam-style timer',
      'Speed, accuracy and mistake report after every attempt',
      'Qualifying speed and accuracy target checked on every attempt',
      '6 months access'
    ]
  },
  {
    courseId: 'supreme-court',
    title: 'Supreme Court JCA Typing Course',
    description: 'Official SCI legal judgment passages with 35 WPM & strict 3% error limit.',
    originalPrice: 249,
    discountedPrice: 79,
    validityMonths: 6,
    category: 'Court',
    color: '#8e24aa',
    featured: true,
    features: [
      '200+ premium English passages for Supreme Court JCA',
      '10-minute exam-style timer',
      'Speed, accuracy and mistake report after every attempt',
      'Qualifying speed and accuracy target checked on every attempt',
      '6 months access'
    ]
  },
  {
    courseId: 'up-police',
    title: 'UP Police Typing Course',
    description: 'Practice for UP Police ASI & Clerk with Hindi (Inscript/GAIL) & English tests.',
    originalPrice: 249,
    discountedPrice: 79,
    validityMonths: 6,
    category: 'Police',
    color: '#c62828',
    featured: true,
    features: [
      '300+ premium passages for UP Police (200+ English, 100+ Hindi)',
      '15-minute exam-style timer',
      'Speed, accuracy and mistake report after every attempt',
      'Qualifying speed and accuracy target checked on every attempt',
      '6 months access'
    ]
  },
  {
    courseId: 'banking-exam',
    title: 'Banking Exams Typing Course',
    description: 'IBPS, SBI, and RBI clerk/assistant typing tests with real exam patterns.',
    originalPrice: 249,
    discountedPrice: 79,
    validityMonths: 6,
    category: 'Banking',
    color: '#1565c0',
    featured: false,
    features: [
      '200+ premium English passages for Banking Exams',
      '10-minute exam-style timer',
      'Speed, accuracy and mistake report after every attempt',
      'Qualifying speed and accuracy target checked on every attempt',
      '6 months access'
    ]
  },
  {
    courseId: 'junior-assistant',
    title: 'Junior Assistant Typing Course',
    description: 'Practice for State Junior Assistant & Clerk typing with accurate exam conditions.',
    originalPrice: 249,
    discountedPrice: 79,
    validityMonths: 6,
    category: 'Govt',
    color: '#2e7d32',
    featured: false,
    features: [
      '300+ premium passages for Junior Assistant (200+ English, 100+ Hindi)',
      '10-minute exam-style timer',
      'Speed, accuracy and mistake report after every attempt',
      'Qualifying speed and accuracy target checked on every attempt',
      '6 months access'
    ]
  },
  {
    courseId: 'superintendent',
    title: 'Superintendent Typing Course',
    description: 'Excel in Court & Departmental Superintendent typing with exam-like sessions.',
    originalPrice: 249,
    discountedPrice: 79,
    validityMonths: 6,
    category: 'Govt',
    color: '#e65100',
    featured: false,
    features: [
      '300+ premium passages for Superintendent (200+ English, 100+ Hindi)',
      '10-minute exam-style timer',
      'Speed, accuracy and mistake report after every attempt',
      'Qualifying speed and accuracy target checked on every attempt',
      '6 months access'
    ]
  },
  {
    courseId: 'allahabad-high-court',
    title: 'Allahabad High Court Typing Course',
    description: 'Prepare with legal passages for ARO, Clerk & Group C typing examinations.',
    originalPrice: 249,
    discountedPrice: 79,
    validityMonths: 6,
    category: 'Court',
    color: '#8e24aa',
    featured: false,
    features: [
      '300+ premium passages for Allahabad High Court (200+ English, 100+ Hindi)',
      '15-minute exam-style timer',
      'Speed, accuracy and mistake report after every attempt',
      'Qualifying speed and accuracy target checked on every attempt',
      '6 months access'
    ]
  },
  {
    courseId: 'bihar-police',
    title: 'Bihar Police Typing Course',
    description: 'Bihar Police Constable & SI typing test preparation with exam-like passages.',
    originalPrice: 249,
    discountedPrice: 79,
    validityMonths: 6,
    category: 'Police',
    color: '#ad1457',
    featured: false,
    features: [
      '300+ premium passages for Bihar Police (200+ English, 100+ Hindi)',
      '10-minute exam-style timer',
      'Speed, accuracy and mistake report after every attempt',
      'Qualifying speed and accuracy target checked on every attempt',
      '6 months access'
    ]
  },
  {
    courseId: 'aiims-crc',
    title: 'AIIMS CRE Typing Course',
    description: 'Practice with authentic medical and clinical terminology for AIIMS CRE skill test.',
    originalPrice: 249,
    discountedPrice: 79,
    validityMonths: 6,
    category: 'Govt',
    color: '#1565c0',
    featured: false,
    features: [
      '300+ premium passages for AIIMS CRE (200+ English, 100+ Hindi)',
      '10-minute exam-style timer',
      'Speed, accuracy and mistake report after every attempt',
      'Qualifying speed and accuracy target checked on every attempt',
      '6 months access'
    ]
  },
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
      '300+ premium passages for Delhi Police HCM (200+ English, 100+ Hindi)',
      '10-minute exam-style timer',
      'Speed, accuracy and mistake report after every attempt',
      'Qualifying speed and accuracy target checked on every attempt',
      '6 months access'
    ]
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
      '300+ premium passages for EPFO SSA (200+ English, 100+ Hindi)',
      '10-minute exam-style timer',
      'Speed, accuracy and mistake report after every attempt',
      'Qualifying speed and accuracy target checked on every attempt',
      '6 months access'
    ]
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
      '300+ premium passages for KVS / NVS (200+ English, 100+ Hindi)',
      '10-minute exam-style timer',
      'Speed, accuracy and mistake report after every attempt',
      'Qualifying speed and accuracy target checked on every attempt',
      '6 months access'
    ]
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
      '300+ premium passages for MP CPCT (200+ English, 100+ Hindi)',
      '15-minute exam-style timer',
      'Speed, accuracy and mistake report after every attempt',
      'Qualifying speed and accuracy target checked on every attempt',
      '6 months access'
    ]
  },
  // Courses added 9 Oct 2026 (docs/exam-research-2026-10-09/courses-to-create.json)
  {
    courseId: 'capf-hcm',
    title: 'CAPF HCM Typing Course',
    description: 'Typing practice for CAPF Head Constable (Ministerial) and Assam Rifles Havildar (Clerk): 35 WPM English in 10 minutes under the 2024 notice’s 5% mistake rule.',
    originalPrice: 299,
    discountedPrice: 149,
    validityMonths: 6,
    category: 'Police',
    color: '#33691e',
    featured: false,
    icon: 'faShieldAlt',
    features: [
      '300+ premium passages for CAPF HCM (200+ English, 100+ Hindi)',
      '10-minute exam-style timer',
      'Speed, accuracy and mistake report after every attempt',
      'Qualifying speed and accuracy target checked on every attempt',
      '6 months access'
    ]
  },
  {
    courseId: 'dsssb-jja',
    title: 'DSSSB JJA Typing Course',
    description: 'Typing practice on English legal passages for Delhi District Courts Junior Judicial Assistant (DSSSB Advt 04/2026), which asks for 40 WPM on computer.',
    originalPrice: 249,
    discountedPrice: 129,
    validityMonths: 6,
    category: 'Court',
    color: '#6a1b9a',
    featured: false,
    icon: 'faGavel',
    features: [
      '200+ premium English passages for DSSSB JJA',
      '10-minute exam-style timer',
      'Speed, accuracy and mistake report after every attempt',
      'Qualifying speed and accuracy target checked on every attempt',
      '6 months access'
    ]
  },
  {
    courseId: 'dsssb-ldc',
    title: 'DSSSB LDC Typing Course',
    description: 'Typing practice for DSSSB LDC, Junior Assistant and Grade-IV posts: 35 WPM English in 10 minutes, as in Advt 05/2023.',
    originalPrice: 249,
    discountedPrice: 129,
    validityMonths: 6,
    category: 'SSC',
    color: '#00838f',
    featured: false,
    icon: 'faKeyboard',
    features: [
      '300+ premium passages for DSSSB LDC (200+ English, 100+ Hindi)',
      '10-minute exam-style timer',
      'Speed, accuracy and mistake report after every attempt',
      'Qualifying speed and accuracy target checked on every attempt',
      '6 months access'
    ]
  },
  {
    courseId: 'hprca-clerk',
    title: 'HPRCA JOA (IT) & Clerk Typing Course',
    description: 'Typing practice for HPRCA Himachal JOA (IT) and Clerk posts, which ask for 30 WPM English (or 25 WPM Hindi) on computer.',
    originalPrice: 199,
    discountedPrice: 99,
    validityMonths: 6,
    category: 'State',
    color: '#2e7d32',
    featured: false,
    icon: 'faKeyboard',
    features: [
      '300+ premium passages for HPRCA Clerk (200+ English, 100+ Hindi)',
      '10-minute exam-style timer',
      'Speed, accuracy and mistake report after every attempt',
      'Qualifying speed and accuracy target checked on every attempt',
      '6 months access'
    ]
  },
  {
    courseId: 'hp-court-clerk',
    title: 'HP Court Clerk Typing Course',
    description: 'English typing practice on legal passages for HP District Court Clerk: 30 WPM in 10 minutes with only 10% mistakes allowed. The Hindi test is separate.',
    originalPrice: 199,
    discountedPrice: 99,
    validityMonths: 6,
    category: 'Court',
    color: '#5d4037',
    featured: false,
    icon: 'faGavel',
    features: [
      '300+ premium passages for HP Court Clerk (200+ English, 100+ Hindi)',
      '10-minute exam-style timer',
      'Speed, accuracy and mistake report after every attempt',
      'Qualifying speed and accuracy target checked on every attempt',
      '6 months access'
    ]
  },
  {
    courseId: 'telangana-court-typist',
    title: 'Telangana District Court Typing Course',
    description: 'English typing practice on legal passages for Telangana District Court Typist: a 10-minute test at 45 WPM for 100 marks (Notification 3/2026).',
    originalPrice: 199,
    discountedPrice: 99,
    validityMonths: 6,
    category: 'Court',
    color: '#ad1457',
    featured: false,
    icon: 'faGavel',
    features: [
      '200+ premium English passages for Telangana Court Typist',
      '10-minute exam-style timer',
      'Speed, accuracy and mistake report after every attempt',
      'Qualifying speed and accuracy target checked on every attempt',
      '6 months access'
    ]
  },
  {
    courseId: 'ap-court-typist',
    title: 'AP District Court Typing Course',
    description: 'English typing practice on legal passages for AP District Court Typist and Copyist: 10 minutes, Backspace disabled, up to 450 words, as in the AP High Court test.',
    originalPrice: 199,
    discountedPrice: 99,
    validityMonths: 6,
    category: 'Court',
    color: '#283593',
    featured: false,
    icon: 'faGavel',
    features: [
      '200+ premium English passages for AP Court Typist',
      '10-minute exam-style timer',
      'Speed, accuracy and mistake report after every attempt',
      'Backspace locked off, as in the AP High Court test',
      '6 months access'
    ]
  },
  {
    courseId: 'csir-jsa',
    title: 'CSIR JSA Typing Course',
    description: 'Typing practice for CSIR Junior Secretariat Assistant: 35 WPM English in 10 minutes under CSIR net-speed rules (5% or 7% of mistakes ignored).',
    originalPrice: 249,
    discountedPrice: 129,
    validityMonths: 6,
    category: 'SSC',
    color: '#00695c',
    featured: false,
    icon: 'faKeyboard',
    features: [
      '300+ premium passages for CSIR JSA (200+ English, 100+ Hindi)',
      '10-minute exam-style timer',
      'Speed, accuracy and mistake report after every attempt',
      'Qualifying speed and accuracy target checked on every attempt',
      '6 months access'
    ]
  },
  {
    courseId: 'emrs-jsa',
    title: 'EMRS JSA Typing Course',
    description: 'Typing practice for EMRS (NESTS) Junior Secretariat Assistant, which asks for 35 WPM English or 30 WPM Hindi on computer.',
    originalPrice: 199,
    discountedPrice: 99,
    validityMonths: 6,
    category: 'Teaching',
    color: '#4a148c',
    featured: false,
    icon: 'faGraduationCap',
    features: [
      '300+ premium passages for EMRS JSA (200+ English, 100+ Hindi)',
      '10-minute exam-style timer',
      'Speed, accuracy and mistake report after every attempt',
      'Qualifying speed and accuracy target checked on every attempt',
      '6 months access'
    ]
  },
  {
    courseId: 'wbpsc-clerkship',
    title: 'WBPSC Clerkship Typing Course',
    description: 'Typing practice for the WBPSC Clerkship computer typing test, which asks for 20 WPM in English (Advt 12/2024).',
    originalPrice: 199,
    discountedPrice: 99,
    validityMonths: 6,
    category: 'State',
    color: '#d84315',
    featured: false,
    icon: 'faKeyboard',
    features: [
      '200+ premium English passages for WBPSC Clerkship',
      '10-minute exam-style timer',
      'Speed, accuracy and mistake report after every attempt',
      'Qualifying speed and accuracy target checked on every attempt',
      '6 months access'
    ]
  },
  {
    courseId: 'rsmssb-ldc',
    title: 'RSMSSB LDC Typing Course',
    description: 'English typing practice for RSSB / RSMSSB LDC (Clerk Grade-II / Junior Assistant) in 10-minute timed sessions.',
    originalPrice: 199,
    discountedPrice: 99,
    validityMonths: 6,
    category: 'State',
    color: '#e65100',
    featured: false,
    icon: 'faKeyboard',
    features: [
      '300+ premium passages for RSMSSB LDC (200+ English, 100+ Hindi)',
      '10-minute exam-style timer',
      'Speed, accuracy and mistake report after every attempt',
      'Qualifying speed and accuracy target checked on every attempt',
      '6 months access'
    ]
  },
  {
    courseId: 'upsssc-ja',
    title: 'UPSSSC Junior Assistant Typing Course',
    description: 'English typing practice for UPSSSC Junior Assistant in timed sessions. Check your advertisement for the official speed and time.',
    originalPrice: 199,
    discountedPrice: 99,
    validityMonths: 6,
    category: 'State',
    color: '#1565c0',
    featured: false,
    icon: 'faKeyboard',
    features: [
      '300+ premium passages for UPSSSC Junior Assistant (200+ English, 100+ Hindi)',
      '5-minute exam-style timer',
      'Speed, accuracy and mistake report after every attempt',
      'Qualifying speed and accuracy target checked on every attempt',
      '6 months access'
    ]
  },
  {
    courseId: 'psssb-clerk',
    title: 'PSSSB Clerk Typing Course',
    description: 'English typing practice for PSSSB Clerk in 10-minute timed sessions toward 30 WPM. Punjabi typing is tested separately.',
    originalPrice: 199,
    discountedPrice: 99,
    validityMonths: 6,
    category: 'State',
    color: '#558b2f',
    featured: false,
    icon: 'faKeyboard',
    features: [
      '200+ premium English passages for PSSSB Clerk',
      '10-minute exam-style timer',
      'Speed, accuracy and mistake report after every attempt',
      'Qualifying speed and accuracy target checked on every attempt',
      '6 months access'
    ]
  },
  {
    courseId: 'district-court',
    title: 'District Court Typing Course',
    description: 'English typing practice on legal passages for District and Sessions Court clerk, typist and copyist posts, in 10-minute timed sessions.',
    originalPrice: 199,
    discountedPrice: 99,
    validityMonths: 6,
    category: 'Court',
    color: '#4e342e',
    featured: false,
    icon: 'faGavel',
    features: [
      '300+ premium passages for District Court (200+ English, 100+ Hindi)',
      '10-minute exam-style timer',
      'Speed, accuracy and mistake report after every attempt',
      'Qualifying speed and accuracy target checked on every attempt',
      '6 months access'
    ]
  },
  {
    courseId: 'delhi-high-court',
    title: 'Delhi High Court Typing Course',
    description: 'English typing practice on legal passages for the Delhi High Court 10-minute typing test: 35 WPM for JJA / Restorer, 40 WPM for SPA / PA.',
    originalPrice: 249,
    discountedPrice: 129,
    validityMonths: 6,
    category: 'Court',
    color: '#8e24aa',
    featured: false,
    icon: 'faGavel',
    features: [
      '200+ premium English passages for Delhi High Court',
      '10-minute exam-style timer',
      'Speed, accuracy and mistake report after every attempt',
      'Qualifying speed and accuracy target checked on every attempt',
      '6 months access'
    ]
  },
  {
    courseId: 'patna-high-court',
    title: 'Patna High Court Typing Course',
    description: 'English typing practice on legal passages for Patna High Court, toward the 40 WPM English standard of the Computer Operator-cum-Typist 2026 scheme.',
    originalPrice: 249,
    discountedPrice: 129,
    validityMonths: 6,
    category: 'Court',
    color: '#00695c',
    featured: false,
    icon: 'faGavel',
    features: [
      '300+ premium passages for Patna High Court (200+ English, 100+ Hindi)',
      '10-minute exam-style timer',
      'Speed, accuracy and mistake report after every attempt',
      'Qualifying speed and accuracy target checked on every attempt',
      '6 months access'
    ]
  },
  {
    courseId: 'rajasthan-high-court',
    title: 'Rajasthan High Court Typing Course',
    description: 'English typing practice on legal passages for Rajasthan High Court clerical recruitment, in 10-minute timed sessions.',
    originalPrice: 249,
    discountedPrice: 129,
    validityMonths: 6,
    category: 'Court',
    color: '#bf360c',
    featured: false,
    icon: 'faGavel',
    features: [
      '300+ premium passages for Rajasthan High Court (200+ English, 100+ Hindi)',
      '5-minute exam-style timer',
      'Speed, accuracy and mistake report after every attempt',
      'Qualifying speed and accuracy target checked on every attempt',
      '6 months access'
    ]
  },
  {
    courseId: 'punjab-haryana-high-court',
    title: 'Punjab & Haryana High Court Typing Course',
    description: 'English typing practice on legal passages for Punjab & Haryana High Court clerk posts, toward 30 WPM net in 10 minutes.',
    originalPrice: 249,
    discountedPrice: 129,
    validityMonths: 6,
    category: 'Court',
    color: '#1565c0',
    featured: false,
    icon: 'faGavel',
    features: [
      '200+ premium English passages for Punjab & Haryana High Court',
      '10-minute exam-style timer',
      'Speed, accuracy and mistake report after every attempt',
      'Qualifying speed and accuracy target checked on every attempt',
      '6 months access'
    ]
  },
  {
    courseId: 'bombay-high-court',
    title: 'Bombay High Court Typing Course',
    description: 'English typing practice on legal passages for Bombay High Court clerk posts, in 10-minute timed sessions.',
    originalPrice: 249,
    discountedPrice: 129,
    validityMonths: 6,
    category: 'Court',
    color: '#37474f',
    featured: false,
    icon: 'faGavel',
    features: [
      '200+ premium English passages for Bombay High Court',
      '10-minute exam-style timer',
      'Speed, accuracy and mistake report after every attempt',
      'Qualifying speed and accuracy target checked on every attempt',
      '6 months access'
    ]
  },
  // Courses added 17 Oct 2026 (docs/new-courses/catalog.json)
  {
    courseId: 'mp-high-court',
    title: 'MP High Court (MPHC) Assistant Grade-III Hindi Typing Course',
    description: 'District court Hindi typing practice for Assistant Grade-III with court records, hearings and orders on Remington GAIL.',
    originalPrice: 199,
    discountedPrice: 99,
    validityMonths: 6,
    category: 'Court',
    color: '#3949ab',
    featured: false,
    isActive: false, // Activate only after the private course bank has been verified.
    icon: 'faGavel',
    features: [
      '100+ Hindi court passages across Easy, Medium and Hard',
      '350 words per passage, 10 minutes on screen',
      'Remington GAIL with Backspace-only correction',
      'Practice speed, accuracy and error reports',
      '6 months access'
    ]
  },
  {
    courseId: 'uksssc-ja',
    title: 'UKSSSC Junior Assistant Typing Course',
    description: 'Hindi typing practice for UKSSSC Junior Assistant on the Kruti Dev 010 keys in 10-minute timed sessions toward the 4,000 KDPH minimum.',
    originalPrice: 199,
    discountedPrice: 99,
    validityMonths: 6,
    category: 'State',
    color: '#00796b',
    featured: false,
    icon: 'faKeyboard',
    features: [
      '100+ premium Hindi passages sized to the test',
      'Hindi on the Kruti Dev 010 keys, typed as Unicode',
      '10-minute exam-style timer with a 14 WPM (about 4,200 KDPH) target',
      'Speed, accuracy and mistake report after every attempt',
      '6 months access'
    ]
  },
  {
    courseId: 'mp-police-asi',
    title: 'MP Police ASI Typing Course',
    description: 'Hindi typing practice for MP Police ASI (Ministerial) in 30-minute sessions on Remington GAIL or Inscript. Practical-test rules are reported; check the MPESB notice.',
    originalPrice: 249,
    discountedPrice: 129,
    validityMonths: 6,
    category: 'Police',
    color: '#4e342e',
    featured: false,
    icon: 'faShieldAlt',
    features: [
      '100+ premium Hindi passages sized to the test',
      '30-minute Hindi sessions with a 20 WPM target',
      'Remington GAIL or Inscript, as in CPCT',
      'Speed, accuracy and mistake report after every attempt',
      '6 months access'
    ]
  },
  {
    courseId: 'bssc-inter-level',
    title: 'BSSC Inter Level Typing Course',
    description: 'Hindi and English typing practice for BSSC 2nd Inter Level LDC and clerk posts in 10-minute sessions toward the reported 30 WPM Hindi and 40 WPM English.',
    originalPrice: 249,
    discountedPrice: 129,
    validityMonths: 6,
    category: 'State',
    color: '#ad1457',
    featured: false,
    icon: 'faKeyboard',
    features: [
      '300+ premium passages (200+ English, 100+ Hindi)',
      '10-minute exam-style timer',
      'Reported targets: 30 WPM Hindi, 40 WPM English (Unicode Hindi)',
      'Speed, accuracy and mistake report after every attempt',
      '6 months access'
    ]
  },
  {
    courseId: 'agniveer-clerk',
    title: 'Agniveer Clerk Typing Course',
    description: 'English typing practice for Indian Army Agniveer Clerk / Store Keeper Technical toward the 30 WPM typing test held during the online CEE.',
    originalPrice: 199,
    discountedPrice: 99,
    validityMonths: 6,
    category: 'Govt',
    color: '#33691e',
    featured: false,
    icon: 'faShieldAlt',
    features: [
      '200+ premium English passages',
      '10-minute exam-style timer with a 30 WPM target',
      'Speed, accuracy and mistake report after every attempt',
      'Qualifying speed and accuracy target checked on every attempt',
      '6 months access'
    ]
  }
];

module.exports = defaultCourses;
