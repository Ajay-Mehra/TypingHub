import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const superintendentData: ExamInfoData = {
  examName: 'Superintendent Typing Test',
  ...examUniqueCopy['superintendent-test'],
  overview: [
    'The <strong>Superintendent Typing & Skill Test</strong> is a high-precision clerical evaluation phase conducted for Superintendent, Office Superintendent, and Assistant Superintendent posts in state & central government departments.',
    'Candidates must achieve a minimum typing speed of <strong>35 WPM in English</strong> or <strong>30 WPM in Hindi</strong> over a <strong>10-minute</strong> test session with minimum 95% accuracy.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Time Duration', value: '10 Minutes', sub: 'Fixed 10-minute computer-based typing test' },
    { icon: '⌨️', label: 'Minimum Speed', value: '35 WPM (Eng) / 30 WPM (Hin)', sub: '35 WPM English or 30 WPM Hindi' },
    { icon: '🌐', label: 'Language Options', value: 'English or Hindi', sub: 'Selected at application stage' },
    { icon: '🏆', label: 'Nature of Test', value: 'Qualifying Only', sub: 'No marks added to written score — pass/fail' },
    { icon: '💻', label: 'Equipment', value: 'Department Computers', sub: 'Commission-provided computer terminals' },
    { icon: '📄', label: 'Passage Format', value: 'On-Screen Passage', sub: 'Typed into text box below displayed text' },
    { icon: '🖊️', label: 'Typing Mode', value: 'Touch Typing', sub: 'Net speed formula calculation' },
    { icon: '⚙️', label: 'Evaluation Method', value: 'Net Speed Formula', sub: 'Gross WPM minus error penalty' }
  ],
  eligiblePosts: {
    title: 'Posts Requiring Superintendent Skill Test',
    posts: [
      'Office Superintendent (Secretariat)',
      'Assistant Superintendent',
      'Superintendent Grade-II',
      'Senior Clerical Superintendent',
      'Revenue Board Superintendent'
    ],
    footerNote: 'Superintendent typing tests evaluate high-accuracy typing on administrative and supervisory text.'
  },
  qualifyingStandards: {
    title: 'Eligibility & Qualifying Standards',
    tableHeaders: ['Category', 'Min Net Speed Required', 'Status'],
    tableRows: [
      { category: 'UR (Unreserved)', requirement: '35 WPM English / 30 WPM Hindi', statusBadge: { text: 'Min 35 Net WPM', type: 'green' } },
      { category: 'EWS', requirement: '35 WPM English / 30 WPM Hindi', statusBadge: { text: 'Min 35 Net WPM', type: 'green' } },
      { category: 'OBC', requirement: '35 WPM English / 30 WPM Hindi', statusBadge: { text: 'Min 35 Net WPM', type: 'yellow' } },
      { category: 'SC / ST', requirement: '35 WPM English / 30 WPM Hindi', statusBadge: { text: 'Min 35 Net WPM', type: 'red' } },
      { category: 'PwBD (OH/VH)', requirement: '35 WPM English / 30 WPM Hindi', statusBadge: { text: '+5 min extra', type: 'blue' } }
    ],
    tableFooter: 'Test is qualifying in nature. Net WPM calculation deducts error penalty.',
    notes: [
      { text: 'Qualifying standards require achieving 35 WPM English or 30 WPM Hindi net speed', isWarning: false },
      { text: 'Standards are strictly enforced based on official recruitment rules', isWarning: false },
      { text: 'Candidates can use remaining time to review and correct mistakes with Backspace', isWarning: false },
      { text: 'Only net correct words typed are counted for qualifying speed calculation', isWarning: false },
      { text: 'Marks are NOT awarded — it is purely qualifying in nature', isWarning: true },
      { text: 'Failing the skill test leads to complete disqualification from final appointment', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Test Pattern — How Superintendent Test is Conducted',
    card1: {
      title: 'Step-by-Step Process',
      items: [
        { badge: '1', badgeType: 'info', text: 'Candidate is seated at a designated computer terminal' },
        { badge: '2', badgeType: 'info', text: 'Login credentials and password are provided by invigilator' },
        { badge: '3', badgeType: 'info', text: 'Personal details shown on screen — candidate must verify and click CONFIRM' },
        { badge: '4', badgeType: 'info', text: 'An English or Hindi passage (~350 words) is displayed on screen' },
        { badge: '5', badgeType: 'info', text: 'Timer starts — candidate types text in text box below within 10 minutes' },
        { badge: '6', badgeType: 'info', text: 'After 10 minutes, software auto-locks and evaluates net WPM and accuracy' }
      ]
    },
    card2: {
      title: 'Software & Error Handling',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Official computer-based evaluation software is used' },
        { badge: '✓', badgeType: 'ok', text: 'Backspace and delete keys are allowed to correct errors during test' },
        { badge: '✓', badgeType: 'ok', text: 'After completing passage, remaining time can be used for proofreading' },
        { badge: '✗', badgeType: 'warn', text: 'Candidates cannot retype completed text once 10-minute timer expires' },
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
      { num: 1, title: 'Accuracy first', text: 'Aim for 95%+ accuracy to safely exceed net speed requirement' },
      { num: 2, title: 'Daily practice', text: '30–45 min daily is more effective than occasional long sessions' },
      { num: 3, title: 'Touch typing', text: 'Learn home row position and avoid looking at the keyboard' },
      { num: 4, title: 'Target speed', text: 'Aim for 45 WPM Eng / 40 WPM Hin for comfortable qualification' },
      { num: 5, title: 'Mock tests', text: 'Practice full 10-minute timed sessions regularly' }
    ],
    col2Title: 'Content & Keyboard Tips',
    col2Tips: [
      { num: 1, title: 'Read ahead', text: 'Train your eyes to read 1–2 words ahead while typing' },
      { num: 2, title: 'Special Characters', text: 'Practice punctuation, numbers, and capital letters' },
      { num: 3, title: 'Rhythm', text: 'Maintain a steady typing rhythm — avoid bursts followed by pauses' },
      { num: 4, title: 'Familiar content', text: 'Practice with official administrative notices, policy text, and letters' },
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
        { badge: '✓', badgeType: 'ok', text: 'Exemption must be claimed during application stage for verification' },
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
        { badge: '✗', badgeType: 'warn', text: 'Not practicing on official software interface before exam day' },
        { badge: '✗', badgeType: 'warn', text: 'Underestimating the importance of posture and hand position' }
      ]
    }
  },
  proTips: {
    title: 'Pro Tips for Success',
    tips: [
      { num: 1, title: 'Simulate exam conditions', text: "Practice with 10-min timed administrative passages" },
      { num: 2, title: 'Target 45+ WPM', text: 'Achieving 45 WPM consistently ensures safe net speed after error deductions' },
      { num: 3, title: 'Correction strategy', text: 'Fix obvious large errors mid-passage — correct rest at end with remaining time' },
      { num: 4, title: 'Consistent WPM target', text: 'Aim for 40 WPM Eng / 35 WPM Hin for safe qualification' },
      { num: 5, title: 'Know the passage type', text: 'Passages consist of official administrative notices, policy text, and letters' },
      { num: 6, title: 'Start slow, finish strong', text: 'Build rhythm in first 1–2 minutes, then maintain steady pace through remaining 8 minutes' }
    ]
  },
  errorEvaluationRules: {
    title: 'Official Superintendent Error Evaluation Rules (Full vs Half Mistakes)',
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
      q: 'What is the required typing speed for Superintendent exam?',
      a: 'The requirement is 35 WPM in English or 30 WPM in Hindi over a 10-minute test duration.'
    },
    {
      tag: 'KEYBOARD & KEYS',
      q: 'Is Backspace key allowed during Superintendent typing test?',
      a: 'Yes, Backspace and Delete keys are fully allowed in the software interface during the 10-minute test.'
    },
    {
      tag: 'MERIT & MARKS',
      q: 'Are Superintendent typing test marks added to final merit list?',
      a: 'In most government departments it is purely qualifying in nature. Passing it is mandatory.'
    },
    {
      tag: 'PASSAGE CONTENT',
      q: 'What type of passages are given in Superintendent typing test?',
      a: 'Passages consist of administrative notices, official policy text, and general English/Hindi.'
    },
    {
      tag: 'ACCURACY LEVEL',
      q: 'What is the minimum accuracy required for Superintendent test?',
      a: 'A minimum of 95% net accuracy is recommended for safe qualification.'
    },
    {
      tag: 'EVALUATION RULES',
      q: 'How are mistakes evaluated in Superintendent typing test?',
      a: 'Software evaluates net speed. Full Mistakes deduct 1.0 while Half Mistakes deduct 0.5.'
    }
  ],
  relatedTests: [
    { title: 'Junior Assistant Test', sub: '30 WPM / 10 Min', path: '/junior-assistant-test' },
    { title: 'SSC CGL DEST', sub: '2000 KDPH / Govt', path: '/ssc-cgl-test' },
    { title: 'EPFO SSA Test', sub: '10,500 KDPH / NTA', path: '/epfo-ssa-test' },
    { title: 'Delhi Police HCM', sub: '25 Marks / Head Constable', path: '/delhi-police-hcm-test' },
    { title: 'Supreme Court JCA', sub: '35 WPM / Legal', path: '/supreme-court-jca-test' }
  ],
  disclaimer: {
    text: 'Exam patterns, speed requirements, and software layouts are subject to change with each recruitment cycle. Always refer to official recruitment notifications.',
    officialUrl: 'https://typinghub.in',
    officialLabel: 'typinghub.in'
  }
};
