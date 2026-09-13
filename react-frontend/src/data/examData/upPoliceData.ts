import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const upPoliceData: ExamInfoData = {
  examName: 'UP Police Typing Test',
  ...examUniqueCopy['up-police-test'],
  overview: [
    'The <strong>UP Police Computer Operator / Assistant Sub-Inspector (Clerk & Accounts) Typing Test</strong> is a mandatory qualifying examination conducted by UPPRPB (Uttar Pradesh Police Recruitment and Promotion Board).',
    'Candidates must achieve a minimum speed of <strong>30 WPM in English</strong> (15 minutes) and <strong>25 WPM in Hindi</strong> (15 minutes) on <strong>Mangal Font (Inscript layout)</strong> with a mandatory minimum accuracy of <strong>85%</strong>.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Time Duration', value: '15 Min Eng / 15 Min Hin', sub: '15-minute test for English & 15-minute test for Hindi' },
    { icon: '⌨️', label: 'Minimum Speed', value: '30 WPM (Eng) & 25 WPM (Hin)', sub: 'Must pass BOTH languages to qualify' },
    { icon: '🌐', label: 'Hindi Font & Layout', value: 'Mangal Font (Inscript)', sub: 'Unicode Mangal font with Inscript keyboard (No Kruti Dev)' },
    { icon: '🏆', label: 'Accuracy Requirement', value: 'Min 85% Accuracy', sub: 'Must maintain min 85% accuracy in both tests' },
    { icon: '💻', label: 'Equipment', value: 'UPPRPB Computers', sub: 'Board-designated exam centers in UP' },
    { icon: '📄', label: 'Passage Format', value: 'On-Screen Passage', sub: 'Typed into text box below displayed text' },
    { icon: '🖊️', label: 'Typing Mode', value: 'Touch Typing', sub: 'Must pass BOTH languages to qualify' },
    { icon: '⚙️', label: 'Nature of Test', value: 'Qualifying Only', sub: 'No marks added to written score — pass/fail' }
  ],
  eligiblePosts: {
    title: 'Posts Requiring UP Police Typing Test',
    posts: [
      'Computer Operator Grade-A',
      'Assistant Sub-Inspector (Clerk)',
      'Assistant Sub-Inspector (Accounts)',
      'UP Police Confidential Assistant',
      'UP Police Headquarters Clerical Staff'
    ],
    footerNote: 'UP Police strictly uses Mangal font (Inscript layout) for Hindi. Kruti Dev is NOT allowed.'
  },
  qualifyingStandards: {
    title: 'Eligibility & Qualifying Standards',
    tableHeaders: ['Language Section', 'Min Speed / Accuracy', 'Status'],
    tableRows: [
      { category: 'Hindi Typing (Mangal Inscript)', requirement: '25 WPM with Min 85% Accuracy', statusBadge: { text: 'Must PassBoth', type: 'green' } },
      { category: 'English Typing (Standard QWERTY)', requirement: '30 WPM with Min 85% Accuracy', statusBadge: { text: 'Must PassBoth', type: 'green' } },
      { category: 'Min Accuracy Allowance', requirement: '85% Minimum Net Accuracy', statusBadge: { text: 'Min 85% Acc', type: 'yellow' } },
      { category: 'Category Relaxation', requirement: 'Standard 85% accuracy for all', statusBadge: { text: 'Strict Standard', type: 'blue' } },
      { category: 'Overall Result', requirement: 'Qualify Both Languages', statusBadge: { text: 'Pass / Fail', type: 'blue' } }
    ],
    tableFooter: 'Failing either English or Hindi typing section results in complete disqualification.',
    notes: [
      { text: 'Qualifying standards require passing both English (30 WPM) and Hindi (25 WPM) tests', isWarning: false },
      { text: 'Hindi typing is strictly conducted using Mangal font on Inscript keyboard layout', isWarning: false },
      { text: 'Candidates can use remaining time to review and correct mistakes with Backspace', isWarning: false },
      { text: 'Only net correct words typed are counted for qualifying speed calculation', isWarning: false },
      { text: 'Marks are NOT awarded — it is purely qualifying in nature', isWarning: true },
      { text: 'Failing either language or scoring below 85% accuracy results in disqualification', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Test Pattern — How UP Police Test is Conducted',
    card1: {
      title: 'Step-by-Step Process',
      items: [
        { badge: '1', badgeType: 'info', text: 'Candidate is seated at a UPPRPB designated computer terminal' },
        { badge: '2', badgeType: 'info', text: 'Login credentials and password are provided by invigilator' },
        { badge: '3', badgeType: 'info', text: 'Hindi typing test starts — 15 minutes duration on Mangal Inscript font' },
        { badge: '4', badgeType: 'info', text: 'Short 5-minute break after Hindi typing session finishes' },
        { badge: '5', badgeType: 'info', text: 'English typing test starts — 15 minutes duration on standard QWERTY' },
        { badge: '6', badgeType: 'info', text: 'Software auto-locks after 15 minutes and evaluates net WPM and accuracy' }
      ]
    },
    card2: {
      title: 'Software & Error Handling',
      items: [
        { badge: 'i', badgeType: 'info', text: 'UPPRPB uses official computer-based evaluation software' },
        { badge: '✓', badgeType: 'ok', text: 'Backspace and delete keys are allowed to correct errors during test' },
        { badge: '✓', badgeType: 'ok', text: 'After completing passage, remaining time can be used for proofreading' },
        { badge: '✗', badgeType: 'warn', text: 'Candidates cannot retype completed text once 15-minute timer expires' },
        { badge: 'i', badgeType: 'info', text: 'Both typed text and mistakes are evaluated automatically by algorithm' },
        { badge: 'i', badgeType: 'info', text: 'Result is declared as Qualified / Not Qualified on the spot or online' }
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
        { badge: '✗', badgeType: 'warn', text: 'Using Kruti Dev font (only Mangal Inscript is permitted)' },
        { badge: '✗', badgeType: 'warn', text: 'Using personal laptops, keyboards, or external devices' },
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
      { num: 1, title: 'Accuracy first', text: 'Aim for 90%+ accuracy to safely stay above 85% accuracy threshold' },
      { num: 2, title: 'Daily practice', text: '30–45 min daily for both Hindi Mangal and English is essential' },
      { num: 3, title: 'Touch typing', text: 'Learn Mangal Inscript finger placement and matras thoroughly' },
      { num: 4, title: 'Target speed', text: 'Aim for 35 WPM Eng / 30 WPM Hin to build a comfortable buffer' },
      { num: 5, title: 'Mock tests', text: 'Practice full 15-minute timed sessions for both languages' }
    ],
    col2Title: 'Content & Keyboard Tips',
    col2Tips: [
      { num: 1, title: 'Read ahead', text: 'Train your eyes to read 1–2 words ahead while typing' },
      { num: 2, title: 'Mangal Inscript Matras', text: 'Practice Mangal Inscript half letters and special characters' },
      { num: 3, title: 'Rhythm', text: 'Maintain a steady typing rhythm — avoid bursts followed by pauses' },
      { num: 4, title: 'Familiar content', text: 'Practice with UP Police notifications, official letters, and general text' },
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
        { badge: '✓', badgeType: 'ok', text: 'Exemption must be claimed during application stage for UPPRPB verification' },
        { badge: 'i', badgeType: 'info', text: 'Error limit: PwBD candidates get relaxed speed thresholds' }
      ]
    },
    card2: {
      title: 'Other PwBD Categories',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Extra time: PwBD candidates eligible for scribe get 5 additional minutes per section' },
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
        { badge: '✗', badgeType: 'warn', text: 'Practicing Kruti Dev font (UP Police strictly uses Mangal Inscript)' },
        { badge: '✗', badgeType: 'warn', text: 'Looking at keyboard instead of screen/passage' },
        { badge: '✗', badgeType: 'warn', text: 'Ignoring accuracy (min 85% accuracy is mandatory to pass)' }
      ]
    },
    card2: {
      title: 'During Test',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Spending too much time correcting minor errors mid-way' },
        { badge: '✗', badgeType: 'warn', text: 'Retyping completed portions unnecessarily' },
        { badge: '✗', badgeType: 'warn', text: 'Not confirming Mangal Inscript font selection before test' }
      ]
    },
    card3: {
      title: 'Mindset Mistakes',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Panicking after making initial errors — composure is key' },
        { badge: '✗', badgeType: 'warn', text: 'Not practicing on Mangal Inscript font before exam day' },
        { badge: '✗', badgeType: 'warn', text: 'Underestimating the importance of posture and hand position' }
      ]
    }
  },
  proTips: {
    title: 'Pro Tips for Success',
    tips: [
      { num: 1, title: 'Simulate exam conditions', text: "Practice 15-min timed tests for BOTH Hindi Mangal and English" },
      { num: 2, title: 'Master Mangal Inscript layout', text: 'UP Police strictly uses Mangal Inscript — do not practice on Kruti Dev' },
      { num: 3, title: 'Correction strategy', text: 'Fix obvious large errors mid-passage — correct rest at end with remaining time' },
      { num: 4, title: 'Consistent WPM target', text: 'Aim for 35 WPM Eng / 30 WPM Hin to comfortably qualify above 85% accuracy' },
      { num: 5, title: 'Know the passage type', text: 'Passages consist of UP Police administrative text and general Hindi/English' },
      { num: 6, title: 'Start slow, finish strong', text: 'Build rhythm in first 2 minutes, then maintain steady pace through remaining 13 minutes' }
    ]
  },
  errorEvaluationRules: {
    title: 'Official UP Police Error Evaluation Rules (Full vs Half Mistakes)',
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
      q: 'What is the required typing speed for UP Police Computer Operator?',
      a: 'Candidates must pass BOTH English typing at 30 WPM (15 min) and Hindi typing at 25 WPM (15 min) with minimum 85% Accuracy.'
    },
    {
      tag: 'HINDI FONT',
      q: 'Which Hindi font and layout are used in UP Police typing test?',
      a: 'UP Police strictly uses Mangal Unicode font on the Inscript keyboard layout. Kruti Dev is NOT allowed.'
    },
    {
      tag: 'ACCURACY LIMIT',
      q: 'What is the minimum accuracy required for UP Police typing test?',
      a: 'A minimum of 85% net accuracy is required in both English and Hindi typing sessions.'
    },
    {
      tag: 'KEYBOARD & KEYS',
      q: 'Is Backspace key allowed during UP Police typing test?',
      a: 'Yes, Backspace and Delete keys are fully allowed during both English and Hindi typing sessions.'
    },
    {
      tag: 'MERIT & MARKS',
      q: 'Are UP Police typing test marks added to final merit list?',
      a: 'No, the UP Police typing test is purely qualifying in nature. Passing both languages is mandatory.'
    },
    {
      tag: 'EVALUATION RULES',
      q: 'How are mistakes evaluated in UP Police typing test?',
      a: 'Software evaluates net speed and accuracy. Full Mistakes deduct 1.0 while Half Mistakes deduct 0.5.'
    }
  ],
  relatedTests: [
    { title: 'Delhi Police HCM', sub: '25 Marks / Head Constable', path: '/delhi-police-hcm-test' },
    { title: 'UPSSSC JA Test', sub: '25 WPM / Kruti Dev', path: '/upsssc-ja-test' },
    { title: 'Bihar Police Test', sub: '30 WPM Eng / 30 WPM Hin', path: '/bihar-police-test' },
    { title: 'SSC CHSL Test', sub: '35 WPM / LDC DEO', path: '/ssc-chsl-test' },
    { title: 'Supreme Court JCA', sub: '35 WPM / Legal', path: '/supreme-court-jca-test' }
  ],
  disclaimer: {
    text: 'Exam patterns, font rules, and software layouts are subject to change with each recruitment cycle. Always refer to official UPPRPB notifications.',
    officialUrl: 'https://uppbpb.gov.in',
    officialLabel: 'uppbpb.gov.in'
  }
};
