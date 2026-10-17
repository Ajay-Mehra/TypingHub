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
      'Access to ALL 20+ Govt Exam Mock Test Formats (SSC, Railway, Court, Police)',
      'Unlock the complete 30-Level Typing Course',
      'Advanced Speed & Error Diagnostic Dashboard Reports',
      'Instant Downloadable Verified QR Certificate Included',
      '1 Year Full Unlimited Access & Mentorship Support'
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
      'Accurate 15-Minute Exam Ticking Timer',
      'Exact 2000 Key Depression Target Evaluation',
      'Real-Time Backspace Limit Configurations',
      'Full Error/Half Error Grading Calculations',
      '100+ Exam Layout Specific Paragraphs',
      'Instant Grading scorecards matching SSC standards',
      'Interactive Diagnostic Speed Metrics'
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
      'Accurate 10-Minute Exam Ticking Timer',
      'Exact 1750 Key Depression Target Evaluation',
      'Real-Time Backspace Limit Configurations',
      'Full Error/Half Error Grading Calculations',
      '100+ Exam Layout Paragraphs',
      'Instant Grading scorecards matching SSC standards',
      'Interactive Diagnostic Speed Metrics'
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
      'Railway Specific Timed Mocks',
      'Hindi Remington GAIL / Inscript Option',
      '1500 Key Depression 10-Minute Constraints',
      'Auto Backspace Disable Simulator Toggle',
      'Official RRB speed calculation metrics',
      'Scorecard summary with net speed & accuracy',
      'Live analytics detailing key error ratios'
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
      'High Accuracy Grading Standards Mock',
      'Legal terminology dense paragraph mock database',
      'No Backspace Practice Mode Available',
      'Supreme Court JCA Pattern Specific Mocks',
      'Detailed passage results analysis engine',
      'Aspirant leaderboard rankings',
      'Printable layout grading scorecard summaries'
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
      'UP Police Specific Timed Mocks',
      'Remington GAIL Hindi & English layouts support',
      'Error calculation metrics matching official UP Police rules',
      '100+ Police Exam Specific Mock Passages',
      'Auto-save and track previous practice scorecards',
      'Finger positioning analytics',
      'Instant results grading report cards'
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
      'IBPS & SBI Exam Replica Dashboard',
      'High-speed banking-related paragraphs',
      'Live errors & diagnostic logs',
      'Timer based multiplier practice tests',
      'Detailed scorecards with error percentages',
      "Mock tests verified by banking mentors"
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
      'State level Junior Assistant replica mocks',
      'English & Hindi (Remington/Inscript) support',
      'Accuracy-first evaluation metrics',
      'Detailed key-stroke logging features',
      'History scorecard logs tracking daily speed growth',
      'Unlimited mock tests practice runs'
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
      'Superintendent level paragraph test databases',
      'Strict error calculations replica simulator',
      'Timed practice configurations with instant reports',
      'Accuracy diagnostics logging',
      'Mentorial mock support',
      'Detailed score report card prints'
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
      'High Court specific legal terminology passages',
      'Exact backspace limit configurations matching official rules',
      'Hindi Remington Gail & Inscript mock databases',
      'Score calculation according to AHC rules',
      'Detailed result analytics dashboards',
      'Interactive candidate mock simulations'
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
      'Bihar Police exam replica interface',
      'Hindi & English mock timed passages',
      'Auto-backspace lock simulation controls',
      'Accuracy & speed metrics matching Bihar Police directives',
      'Instantly generated printable scorecard reviews',
      'Comprehensive errors diagnostics analysis'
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
      'AIIMS CRE medical vocabulary timed passages',
      'English & Hindi Remington layouts support',
      'Error ratios details calculations reports',
      'Backspace configuration simulators',
      'Interactive leaderboard score summaries',
      'Verified QR PDF certificate included'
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
      'Delhi Police HCM replica user interface',
      'Full 25-marks grading rules evaluation',
      'English (30 WPM) & Hindi (25 WPM) mock timed passages',
      'Official error penalty deductions grading',
      'Instant performance diagnostics scorecards',
      'Keystroke tracking logs'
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
      'NTA EPFO SSA pattern timed mock tests',
      'Exact 35 WPM (English) and 30 WPM (Hindi) layouts',
      'TCS-style on-screen passage scroll box simulator',
      'Detailed error rate percentage calculations',
      'Practice history progress log tracking',
      'Unlimited practice runs on 50+ mock passages'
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
      'KVS & NVS JSA official exam replica tests',
      '35 WPM English and 30 WPM Hindi standard mocks',
      'Backspace key and navigation cursor settings support',
      'Instant results reporting qualifying status',
      'Detailed gross/net speed and error statistics',
      'Offline keyboard connection OTG compatibility'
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
      'MP CPCT exam layout mock paragraphs',
      'English speed & Hindi Remington Gail/Inscript layouts',
      'Exact qualifying scorecards grading criteria',
      'Live analytics with net WPM and error logs',
      'Progress tracker for both English & Hindi sections',
      'Dynamic practice tests certified by experts'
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
      '100+ premium passages for CAPF HCM',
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
      '100+ premium passages for DSSSB JJA',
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
      '100+ premium passages for DSSSB LDC',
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
      '100+ premium passages for HPRCA JOA (IT) and Clerk',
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
      '100+ premium passages for HP Court Clerk',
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
      '100+ premium passages for Telangana Court Typist',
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
      '100+ premium passages for AP Court Typist',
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
      '100+ premium passages for CSIR JSA',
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
      '100+ premium passages for EMRS JSA',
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
      '100+ premium passages for WBPSC Clerkship',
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
      '100+ premium passages for RSMSSB LDC',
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
      '100+ premium passages for UPSSSC Junior Assistant',
      '10-minute exam-style timer',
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
      '100+ premium passages for PSSSB Clerk',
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
      '100+ premium passages for District Court',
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
      '100+ premium passages for Delhi High Court',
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
      '100+ premium passages for Patna High Court',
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
      '100+ premium passages for Rajasthan High Court',
      '10-minute exam-style timer',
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
      '100+ premium passages for Punjab & Haryana High Court',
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
      '100+ premium passages for Bombay High Court',
      '10-minute exam-style timer',
      'Speed, accuracy and mistake report after every attempt',
      'Qualifying speed and accuracy target checked on every attempt',
      '6 months access'
    ]
  },
  // Courses added 17 Oct 2026 (docs/new-courses/catalog.json)
  {
    courseId: 'uksssc-ja',
    title: 'UKSSSC Junior Assistant Typing Course',
    description: 'Hindi typing practice for UKSSSC Junior Assistant on the Kruti Dev 010 keys in 10-minute timed sessions toward the 4,000 KDPH minimum, with English practice too.',
    originalPrice: 199,
    discountedPrice: 99,
    validityMonths: 6,
    category: 'State',
    color: '#00796b',
    featured: false,
    icon: 'faKeyboard',
    features: [
      '250+ premium passages (150+ English, 100+ Hindi)',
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
      '250+ premium passages (150+ English, 100+ Hindi)',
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
      '250+ premium passages (150+ English, 100+ Hindi)',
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
      '150+ premium English passages',
      '10-minute exam-style timer with a 30 WPM target',
      'Speed, accuracy and mistake report after every attempt',
      'Qualifying speed and accuracy target checked on every attempt',
      '6 months access'
    ]
  }
];

module.exports = defaultCourses;
