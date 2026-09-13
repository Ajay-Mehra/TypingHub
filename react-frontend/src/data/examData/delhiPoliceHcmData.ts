import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const delhiPoliceHcmData: ExamInfoData = {
  examName: 'Delhi Police HCM Test',
  ...examUniqueCopy['delhi-police-hcm-test'],
  overview: [
    'The <strong>Delhi Police Head Constable (Ministerial) Typing Test</strong> is a crucial, marks-bearing evaluation phase carrying a maximum of <strong>25 Marks</strong> toward final recruitment merit. Higher typing speed directly translates to more marks out of 25.',
    'The test is conducted for a duration of <strong>10 minutes</strong> on computer terminals using printed passages. Minimum qualifying speed is <strong>30 WPM</strong> for English typing or <strong>25 WPM</strong> for Hindi typing with a minimum 90% accuracy requirement.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Time Duration', value: '10 Minutes', sub: 'Fixed 10-minute printed-passage typing test' },
    { icon: '⌨️', label: 'Minimum Speed', value: '30 WPM (Eng) / 25 WPM (Hin)', sub: 'Min 400 words (English) or 350 words (Hindi)' },
    { icon: '🌐', label: 'Language Options', value: 'English or Hindi', sub: 'Selected at application — non-changeable' },
    { icon: '🏆', label: 'Nature of Test', value: 'Marks-Bearing (25 Marks)', sub: '30 WPM=10m, 50+ WPM=25m; counts for merit' },
    { icon: '💻', label: 'Equipment', value: 'Delhi Police Computers', sub: 'Commission-provided computer terminals' },
    { icon: '📄', label: 'Passage Format', value: 'Printed Sheet to Screen', sub: 'Typed from printed sheet onto computer' },
    { icon: '🖊️', label: 'Typing Mode', value: 'Touch Typing', sub: '90%+ accuracy required for qualifying' },
    { icon: '⚙️', label: 'Marks Slabs', value: 'Speed-based Marks', sub: 'Speed slabs award 10 to 25 marks' }
  ],
  eligiblePosts: {
    title: 'Posts Requiring Delhi Police Typing Test',
    posts: [
      'Head Constable (Ministerial) — Male',
      'Head Constable (Ministerial) — Female',
      'Assistant Wireless Operator (AWO)',
      'Tele-Printer Operator (TPO)'
    ],
    footerNote: 'Marks breakdown: 30 WPM = 10m | 31-35 WPM = 12m | 36-40 WPM = 15m | 41-45 WPM = 18m | 46-50 WPM = 21m | 50+ WPM = 25m.'
  },
  qualifyingStandards: {
    title: 'Eligibility & Qualifying Standards',
    tableHeaders: ['Speed (WPM)', 'Accuracy Requirement', 'Marks Awarded'],
    tableRows: [
      { category: '30 WPM (Min Speed)', requirement: 'Min 90% Net Accuracy', statusBadge: { text: '10 Marks', type: 'yellow' } },
      { category: '31 – 35 WPM', requirement: 'Min 90% Net Accuracy', statusBadge: { text: '12 Marks', type: 'blue' } },
      { category: '36 – 40 WPM', requirement: 'Min 90% Net Accuracy', statusBadge: { text: '15 Marks', type: 'blue' } },
      { category: '41 – 45 WPM', requirement: 'Min 90% Net Accuracy', statusBadge: { text: '18 Marks', type: 'green' } },
      { category: '46 – 50 WPM', requirement: 'Min 90% Net Accuracy', statusBadge: { text: '21 Marks', type: 'green' } },
      { category: '50+ WPM (Max Score)', requirement: 'Min 90% Net Accuracy', statusBadge: { text: '25 Marks', type: 'green' } }
    ],
    tableFooter: 'Below 30 WPM English / 25 WPM Hindi results in immediate disqualification regardless of written marks.',
    notes: [
      { text: 'Typing test carries 25 marks which are added to written exam score for final merit', isWarning: false },
      { text: 'Minimum qualifying speed is 30 WPM in English or 25 WPM in Hindi', isWarning: false },
      { text: 'Candidates can use remaining time to review and correct mistakes with Backspace', isWarning: false },
      { text: 'Scoring 50+ WPM with zero errors awards maximum 25 marks towards rank', isWarning: false },
      { text: 'Accuracy below 90% results in disqualification regardless of typing speed', isWarning: true },
      { text: 'Candidates scoring below 30 WPM fail the recruitment process immediately', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Test Pattern — How Delhi Police HCM Test is Conducted',
    card1: {
      title: 'Step-by-Step Process',
      items: [
        { badge: '1', badgeType: 'info', text: 'Candidate is seated at a Delhi Police designated computer terminal' },
        { badge: '2', badgeType: 'info', text: 'Login credentials and password are provided by invigilator' },
        { badge: '3', badgeType: 'info', text: 'Personal details shown on screen — candidate must verify and click CONFIRM' },
        { badge: '4', badgeType: 'info', text: 'A printed sheet (~400 words English / 350 words Hindi) is provided' },
        { badge: '5', badgeType: 'info', text: 'Timer starts — candidate types the printed sheet into text box within 10 minutes' },
        { badge: '6', badgeType: 'info', text: 'After 10 minutes, software auto-locks and evaluates net WPM speed slab' }
      ]
    },
    card2: {
      title: 'Software & Error Handling',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Delhi Police uses proprietary computer-based evaluation software' },
        { badge: '✓', badgeType: 'ok', text: 'Backspace and delete keys are allowed to correct errors during test' },
        { badge: '✓', badgeType: 'ok', text: 'After completing passage, remaining time can be used for proofreading' },
        { badge: '✗', badgeType: 'warn', text: 'Candidates cannot retype completed text once 10-minute timer expires' },
        { badge: 'i', badgeType: 'info', text: 'Both typed text and mistakes are evaluated automatically by algorithm' },
        { badge: 'i', badgeType: 'info', text: 'Marks out of 25 are published alongside final merit results' }
      ]
    }
  },
  guidelines: {
    title: 'Important Guidelines',
    card1: {
      title: '✅ What is Allowed',
      items: [
        { badge: '✓', badgeType: 'ok', text: 'Using Backspace / Delete to correct mistakes during the test' },
        { badge: '✓', badgeType: 'ok', text: 'Using remaining time after completing passage for proofreading' },
        { badge: '✓', badgeType: 'ok', text: 'Requesting invigilator help for login or technical issues' },
        { badge: '✓', badgeType: 'ok', text: 'Requesting PwBD accommodations (scribe / extra time) if pre-approved' },
        { badge: '✓', badgeType: 'ok', text: 'Taking a short practice trial session before actual test starts' }
      ]
    },
    card2: {
      title: '❌ What is NOT Allowed',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Using personal laptops, keyboards, or external devices' },
        { badge: '✗', badgeType: 'warn', text: 'Switching keyboard layout or using special software' },
        { badge: '✗', badgeType: 'warn', text: 'Talking or communicating with other candidates during the test' },
        { badge: '✗', badgeType: 'warn', text: 'Using mobile phones or electronic devices in the test hall' },
        { badge: '✗', badgeType: 'warn', text: 'Leaving the seat without invigilator permission' }
      ]
    }
  },
  preparationTips: {
    title: 'Preparation Tips & Strategy',
    col1Title: 'Speed & Accuracy Strategy',
    col1Tips: [
      { num: 1, title: 'Accuracy first', text: 'Aim for 95%+ accuracy to secure maximum marks slab (25 marks)' },
      { num: 2, title: 'Daily practice', text: '30–45 min daily is more effective than occasional long sessions' },
      { num: 3, title: 'Touch typing', text: 'Learn home row position and avoid looking at the keyboard' },
      { num: 4, title: 'Target speed', text: 'Aim for 55 WPM to comfortably get 25/25 marks under exam pressure' },
      { num: 5, title: 'Mock tests', text: 'Practice full 10-minute timed printed-sheet sessions regularly' }
    ],
    col2Title: 'Content & Keyboard Tips',
    col2Tips: [
      { num: 1, title: 'Read ahead', text: 'Train your eyes to read 1–2 words ahead from printed sheet while typing' },
      { num: 2, title: 'Special characters', text: 'Practice commas, full stops, capital letters, and numbers' },
      { num: 3, title: 'Rhythm', text: 'Maintain a steady typing rhythm — avoid bursts followed by pauses' },
      { num: 4, title: 'Familiar content', text: 'Practice with official police notices and general English passages' },
      { num: 5, title: 'Error correction', text: 'Practice using Backspace efficiently without breaking rhythm' }
    ]
  },
  testDayInstructions: {
    title: 'Test Day Instructions',
    card1: {
      title: 'Before the Test',
      items: [
        { badge: '✓', badgeType: 'ok', text: 'Arrive at least 30 minutes early — late entry may not be permitted' },
        { badge: '✓', badgeType: 'ok', text: 'Carry Admit Card, original photo ID (Aadhaar / PAN / Passport), and recent photo' },
        { badge: '✓', badgeType: 'ok', text: 'Carry all relevant disability / category certificates if applicable' },
        { badge: '✓', badgeType: 'ok', text: 'Do light finger warm-up exercises before entering the hall' },
        { badge: '✗', badgeType: 'warn', text: 'Do not carry mobile phones, smart watches, or electronic gadgets' }
      ]
    },
    card2: {
      title: 'During the Test',
      items: [
        { badge: '✓', badgeType: 'ok', text: 'Verify your personal details on screen carefully before clicking CONFIRM' },
        { badge: '✓', badgeType: 'ok', text: 'Maintain proper posture — feet flat, back straight, wrists relaxed' },
        { badge: '✓', badgeType: 'ok', text: 'Type continuously — use remaining time to fix errors after completing passage' },
        { badge: '✓', badgeType: 'ok', text: 'Do not panic if you make errors — stay focused on rhythm and accuracy' },
        { badge: '✗', badgeType: 'warn', text: 'Do not retype the entire passage — it wastes time unnecessarily' }
      ]
    }
  },
  pwdAccommodations: {
    title: 'PWD & Special Accommodations',
    card1: {
      title: 'Orthopedically Handicapped (OH)',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Exemption available for candidates submitting medical physical incapacity certificate' },
        { badge: '✓', badgeType: 'ok', text: 'Exemption must be claimed during application stage for Police verification' },
        { badge: 'i', badgeType: 'info', text: 'Error limit: PwBD candidates get up to 10% error allowance' }
      ]
    },
    card2: {
      title: 'Other PwBD Categories',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Extra time: PwBD candidates eligible for scribe get 5 additional minutes in typing test' },
        { badge: 'i', badgeType: 'info', text: 'Passage readers provided for VH candidates during skill test' },
        { badge: '✓', badgeType: 'ok', text: 'All PwBD accommodations must be pre-approved during application stage' }
      ]
    }
  },
  commonMistakes: {
    title: 'Common Mistakes to Avoid',
    card1: {
      title: 'During Practice',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Practicing only for speed without focusing on accuracy' },
        { badge: '✗', badgeType: 'warn', text: 'Looking at keyboard instead of screen/passage' },
        { badge: '✗', badgeType: 'warn', text: 'Skipping punctuation and numbers during practice' }
      ]
    },
    card2: {
      title: 'During Test',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Spending too much time correcting minor errors mid-way' },
        { badge: '✗', badgeType: 'warn', text: 'Retyping completed portions unnecessarily' },
        { badge: '✗', badgeType: 'warn', text: 'Not confirming personal details before test begins' }
      ]
    },
    card3: {
      title: 'Mindset Mistakes',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Panicking after making initial errors — composure is key' },
        { badge: '✗', badgeType: 'warn', text: 'Not practicing from printed paper sheets before exam day' },
        { badge: '✗', badgeType: 'warn', text: 'Underestimating the importance of posture and hand position' }
      ]
    }
  },
  proTips: {
    title: 'Pro Tips for Success',
    tips: [
      { num: 1, title: 'Simulate exam conditions', text: "Practice with 10-min timed printed-sheet tests — don't just do casual drills" },
      { num: 2, title: 'Target 50+ WPM slab', text: 'Typing 50+ WPM secures full 25/25 marks, giving a massive boost in final merit rank' },
      { num: 3, title: 'Correction strategy', text: 'Fix obvious large errors mid-passage — correct rest at end with remaining time' },
      { num: 4, title: 'Consistent WPM target', text: 'Achieving 50 WPM with 95% accuracy earns maximum 25 marks' },
      { num: 5, title: 'Know the passage type', text: 'Delhi Police passages consist of general administrative and official English content' },
      { num: 6, title: 'Start slow, finish strong', text: 'Build rhythm in first 1–2 minutes, then maintain steady pace through remaining 8 minutes' }
    ]
  },
  errorEvaluationRules: {
    title: 'Official Delhi Police Error Evaluation Rules (Full vs Half Mistakes)',
    card1: {
      title: '🔴 Full Mistakes (1.0 Error Penalty)',
      items: [
        { badge: '1.0', badgeType: 'warn', highlight: 'Omission of Word / Figure', text: 'Missing a complete word or number from printed passage.' },
        { badge: '1.0', badgeType: 'warn', highlight: 'Substitution of Word', text: 'Typing an incorrect word or wrong number instead of given text.' },
        { badge: '1.0', badgeType: 'warn', highlight: 'Addition of Word', text: 'Typing an extra word or figure not present in printed passage.' },
        { badge: '1.0', badgeType: 'warn', highlight: 'Repetition of Words', text: 'Typing the same word or group of words twice consecutively.' },
        { badge: '1.0', badgeType: 'warn', highlight: 'Incomplete Paragraph', text: 'Leaving out an entire line or major fragment of text.' }
      ]
    },
    card2: {
      title: '🟡 Half Mistakes (0.5 Error Penalty)',
      items: [
        { badge: '0.5', badgeType: 'info', highlight: 'Spacing Errors', text: 'Missing space between words or adding space inside a word.' },
        { badge: '0.5', badgeType: 'info', highlight: 'Capitalization Errors', text: 'Small letter instead of capital, or capital letter inside a word.' },
        { badge: '0.5', badgeType: 'info', highlight: 'Punctuation Errors', text: 'Missing, wrong, or extra punctuation marks (comma, period, quote).' },
        { badge: '0.5', badgeType: 'info', highlight: 'Spelling Errors', text: 'Typing a wrong letter, missing letter, or extra letter in a word.' },
        { badge: '0.5', badgeType: 'info', highlight: 'Transposition of Words', text: 'Swapping or reversing the sequence/order of two adjacent words.' }
      ]
    }
  },
  faqs: [
    {
      tag: 'MARKS SLABS',
      q: 'Are Delhi Police HCM typing test marks added to final merit list?',
      a: 'Yes! The typing test carries 25 marks. Speeds from 30 WPM (10m) to 50+ WPM (25m) directly add to your final written score for merit rank.'
    },
    {
      tag: 'SPEED WPM',
      q: 'What is the minimum required typing speed for Delhi Police HCM?',
      a: 'The minimum qualifying speed is 30 WPM for English typing (400 words in 10 min) or 25 WPM for Hindi typing (350 words in 10 min).'
    },
    {
      tag: 'PASSAGE FORMAT',
      q: 'Is Delhi Police HCM typing test paper-to-screen or on-screen?',
      a: 'It is a paper-to-screen test where candidates are given a printed physical sheet and must type it into the computer text box.'
    },
    {
      tag: 'KEYBOARD & KEYS',
      q: 'Is Backspace key allowed in Delhi Police typing test?',
      a: 'Yes, Backspace and Delete keys are fully allowed in the software interface. Candidates can correct errors anytime during the 10-minute test.'
    },
    {
      tag: 'ACCURACY LEVEL',
      q: 'What is the minimum accuracy required for Delhi Police HCM?',
      a: 'Candidates must maintain at least 90% net accuracy. Speed below 30 WPM or accuracy below 90% results in immediate disqualification.'
    },
    {
      tag: 'EVALUATION RULES',
      q: 'How are marks awarded for typing speed in Delhi Police HCM?',
      a: 'Marks are awarded in slabs: 30 WPM (10m), 31-35 WPM (12m), 36-40 WPM (15m), 41-45 WPM (18m), 46-50 WPM (21m), and 50+ WPM (25m).'
    }
  ],
  relatedTests: [
    { title: 'SSC CHSL Test', sub: '35 WPM / LDC DEO', path: '/ssc-chsl-test' },
    { title: 'RRB NTPC Test', sub: '30 WPM / Railway', path: '/rrb-ntpc-test' },
    { title: 'SSC CGL DEST', sub: '2000 KDPH / Govt', path: '/ssc-cgl-test' },
    { title: 'EPFO SSA Test', sub: '10,500 KDPH / NTA', path: '/epfo-ssa-test' },
    { title: 'Supreme Court JCA', sub: '35 WPM / Legal', path: '/supreme-court-jca-test' }
  ],
  disclaimer: {
    text: 'Exam patterns, speed slabs, and marks allocations are subject to change with each recruitment cycle. This page provides general guidance based on recent official Delhi Police HCM notifications.',
    officialUrl: 'https://delhipolice.gov.in',
    officialLabel: 'delhipolice.gov.in'
  }
};
