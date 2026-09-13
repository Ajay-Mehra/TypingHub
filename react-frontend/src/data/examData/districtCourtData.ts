import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const districtCourtData: ExamInfoData = {
  examName: 'District Court Typing Test',
  ...examUniqueCopy['district-court-test'],
  overview: [
    'The <strong>District Court Typing Test</strong> is a mandatory skill-based evaluation conducted for recruitment of Clerks, Stenographers, and Typists in District & Sessions Courts nationwide.',
    'Candidates are required to type an official court passage of approximately 300 to 400 words at a minimum speed of <strong>30 WPM (English)</strong> or <strong>25 WPM (Hindi)</strong> within <strong>10 minutes</strong> on computer terminals with minimum 90% accuracy.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Time Duration', value: '10 Minutes', sub: 'Fixed 10-minute computer-based court typing test' },
    { icon: '⌨️', label: 'Minimum Speed', value: '30 WPM (Eng) / 25 WPM (Hin)', sub: '30 WPM for English; 25 WPM for Hindi' },
    { icon: '🌐', label: 'Language Options', value: 'English or Hindi', sub: 'Selected at application — court legal content' },
    { icon: '🏆', label: 'Nature of Test', value: 'Qualifying / Marks-Bearing', sub: 'Varies by state district court notification' },
    { icon: '💻', label: 'Equipment', value: 'District Court Computers', sub: 'Court-provided computer terminals' },
    { icon: '📄', label: 'Passage Format', value: 'On-Screen / Printed', sub: 'Legal judgments, court orders, and petitions' },
    { icon: '🖊️', label: 'Typing Mode', value: 'Touch Typing', sub: 'High accuracy required for court record keeping' },
    { icon: '⚙️', label: 'Evaluation Method', value: 'Net Speed Formula', sub: 'Gross WPM minus error penalty' }
  ],
  eligiblePosts: {
    title: 'Posts Requiring District Court Typing Test',
    posts: [
      'District Court Clerk / Junior Assistant',
      'Stenographer Grade-III / Typist',
      'Court Reader / Copyist',
      'Bench Clerk (District & Sessions Court)',
      'Judicial Assistant (District Cadre)'
    ],
    footerNote: 'Judicial typing tests require typing legal citations, act sections, and formal court orders with precision.'
  },
  qualifyingStandards: {
    title: 'Eligibility & Qualifying Standards',
    tableHeaders: ['Category', 'Min Net Speed Required', 'Status'],
    tableRows: [
      { category: 'UR (Unreserved)', requirement: '30 WPM English / 25 WPM Hindi', statusBadge: { text: 'Min 30 Net WPM', type: 'green' } },
      { category: 'EWS', requirement: '30 WPM English / 25 WPM Hindi', statusBadge: { text: 'Min 30 Net WPM', type: 'green' } },
      { category: 'OBC', requirement: '30 WPM English / 25 WPM Hindi', statusBadge: { text: 'Min 30 Net WPM', type: 'yellow' } },
      { category: 'SC / ST', requirement: '30 WPM English / 25 WPM Hindi', statusBadge: { text: 'Min 30 Net WPM', type: 'red' } },
      { category: 'PwBD (OH/VH)', requirement: '30 WPM English / 25 WPM Hindi', statusBadge: { text: '+5 min extra', type: 'blue' } }
    ],
    tableFooter: 'Minimum qualifying accuracy is 90%. Net speed calculation deducts penalty for spelling and punctuation errors.',
    notes: [
      { text: 'Qualifying standards require achieving minimum 30 WPM English or 25 WPM Hindi net speed', isWarning: false },
      { text: 'Standards are strictly enforced based on official District Court recruitment rules', isWarning: false },
      { text: 'Candidates can use remaining time to review and correct mistakes with Backspace', isWarning: false },
      { text: 'Higher net typing speed ensures safety against error penalties during evaluation', isWarning: false },
      { text: 'Accuracy below 90% results in disqualification in most District Court recruitments', isWarning: true },
      { text: 'Failing the typing test results in immediate disqualification from final merit list', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Test Pattern — How District Court Test is Conducted',
    card1: {
      title: 'Step-by-Step Process',
      items: [
        { badge: '1', badgeType: 'info', text: 'Candidate is seated at a District Court designated computer terminal' },
        { badge: '2', badgeType: 'info', text: 'Login credentials and password are provided by invigilator' },
        { badge: '3', badgeType: 'info', text: 'Personal details shown on screen — candidate must verify and click CONFIRM' },
        { badge: '4', badgeType: 'info', text: 'A legal passage (~300–400 words) is displayed on screen or printed sheet' },
        { badge: '5', badgeType: 'info', text: 'Timer starts — candidate types the legal text in text box within 10 minutes' },
        { badge: '6', badgeType: 'info', text: 'After 10 minutes, software auto-locks and evaluates net WPM and accuracy' }
      ]
    },
    card2: {
      title: 'Software & Error Handling',
      items: [
        { badge: 'i', badgeType: 'info', text: 'District Courts use official computer-based evaluation software' },
        { badge: '✓', badgeType: 'ok', text: 'Backspace and delete keys are allowed to correct errors during test' },
        { badge: '✓', badgeType: 'ok', text: 'After completing passage, remaining time can be used for proofreading' },
        { badge: '✗', badgeType: 'warn', text: 'Candidates cannot retype completed text once 10-minute timer expires' },
        { badge: 'i', badgeType: 'info', text: 'Both typed text and mistakes are evaluated automatically by algorithm' },
        { badge: 'i', badgeType: 'info', text: 'Result is declared as Qualified / Not Qualified on the spot or within hours' }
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
      { num: 1, title: 'Accuracy first', text: 'Aim for 95%+ accuracy to safely pass strict court evaluation' },
      { num: 2, title: 'Daily practice', text: '30–45 min daily is more effective than occasional long sessions' },
      { num: 3, title: 'Touch typing', text: 'Learn home row position and avoid looking at the keyboard' },
      { num: 4, title: 'Target speed', text: 'Aim for 40 WPM Eng / 35 WPM Hin for comfortable qualification' },
      { num: 5, title: 'Mock tests', text: 'Practice full 10-minute timed sessions regularly' }
    ],
    col2Title: 'Content & Keyboard Tips',
    col2Tips: [
      { num: 1, title: 'Read ahead', text: 'Train your eyes to read 1–2 words ahead while typing' },
      { num: 2, title: 'Legal Terminology', text: 'Practice section numbers, legal terms, and court citations' },
      { num: 3, title: 'Rhythm', text: 'Maintain a steady typing rhythm — avoid bursts followed by pauses' },
      { num: 4, title: 'Familiar content', text: 'Practice with judicial orders, judgments, and legal petitions' },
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
        { badge: 'i', badgeType: 'info', text: 'Exemption from skill test available for candidates submitting medical physical incapacity certificate' },
        { badge: '✓', badgeType: 'ok', text: 'Exemption must be claimed during application stage for Court verification' },
        { badge: 'i', badgeType: 'info', text: 'Error limit: PwBD candidates get relaxed speed thresholds' }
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
        { badge: '✗', badgeType: 'warn', text: 'Skipping legal punctuation and numbers during practice' }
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
        { badge: '✗', badgeType: 'warn', text: 'Not practicing court judgment passages before exam day' },
        { badge: '✗', badgeType: 'warn', text: 'Underestimating the importance of posture and hand position' }
      ]
    }
  },
  proTips: {
    title: 'Pro Tips for Success',
    tips: [
      { num: 1, title: 'Simulate exam conditions', text: "Practice with 10-min timed legal passages — don't just do casual drills" },
      { num: 2, title: 'Accuracy above 90%', text: 'Maintain 90%+ net accuracy to pass judicial evaluation' },
      { num: 3, title: 'Correction strategy', text: 'Fix obvious large errors mid-passage — correct rest at end with remaining time' },
      { num: 4, title: 'Consistent WPM target', text: 'Aim for 40 WPM to comfortably qualify under 10-minute pressure' },
      { num: 5, title: 'Know the passage type', text: 'District Court passages contain legal terms, citations, and formal court orders' },
      { num: 6, title: 'Start slow, finish strong', text: 'Build rhythm in first 1–2 minutes, then maintain steady pace through remaining 8 minutes' }
    ]
  },
  errorEvaluationRules: {
    title: 'Official District Court Error Evaluation Rules (Full vs Half Mistakes)',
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
      tag: 'SPEED WPM',
      q: 'What is the required typing speed for District Court exams?',
      a: 'The minimum required speed is 30 WPM for English typing or 25 WPM for Hindi typing over a 10-minute duration.'
    },
    {
      tag: 'PASSAGE CONTENT',
      q: 'What type of passages are given in District Court typing test?',
      a: 'Passages consist of legal court orders, judgments, petitions, and legal terminology requiring precise punctuation.'
    },
    {
      tag: 'ACCURACY LEVEL',
      q: 'What is the minimum accuracy required for District Court typing test?',
      a: 'A minimum of 90% net accuracy is required. Speed below 30 WPM or accuracy below 90% results in disqualification.'
    },
    {
      tag: 'KEYBOARD & KEYS',
      q: 'Is Backspace key allowed in District Court typing test?',
      a: 'Yes, Backspace and Delete keys are fully allowed during the test session.'
    },
    {
      tag: 'MERIT & MARKS',
      q: 'Are District Court typing test marks added to final merit list?',
      a: 'In some states it is marks-bearing, while in others it is qualifying. Check your specific District Court recruitment notification.'
    },
    {
      tag: 'EVALUATION RULES',
      q: 'How are mistakes evaluated in District Court typing test?',
      a: 'Software calculates net speed. Full Mistakes (omissions, substitutions, additions) incur 1.0 penalty while Half Mistakes incur 0.5 penalty.'
    }
  ],
  relatedTests: [
    { title: 'Supreme Court JCA', sub: '35 WPM / 50 Marks', path: '/supreme-court-jca-test' },
    { title: 'Delhi High Court SPA', sub: '40 WPM / Legal', path: '/delhi-high-court-test' },
    { title: 'Patna High Court Test', sub: '30 WPM / Court', path: '/patna-high-court-test' },
    { title: 'Allahabad High Court', sub: '25 WPM / 50 Marks', path: '/allahabad-high-court-test' },
    { title: 'SSC CHSL Test', sub: '35 WPM / LDC DEO', path: '/ssc-chsl-test' }
  ],
  disclaimer: {
    text: 'Exam patterns, speed requirements, and evaluation rules vary by state District Court recruitment notifications. Always refer to your specific court notification.',
    officialUrl: 'https://districts.ecourts.gov.in',
    officialLabel: 'districts.ecourts.gov.in'
  }
};
