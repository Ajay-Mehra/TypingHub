import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const epfoSsaData: ExamInfoData = {
  examName: 'EPFO SSA Test',
  ...examUniqueCopy['epfo-ssa-test'],
  overview: [
    'The <strong>EPFO Social Security Assistant (SSA) Skill Test</strong> is a mandatory qualifying computer-based evaluation stage conducted by NTA (National Testing Agency) for EPFO recruitment.',
    'Candidates must achieve a minimum typing speed of <strong>35 WPM in English</strong> (equivalent to 10,500 KDPH) or <strong>30 WPM in Hindi</strong> (equivalent to 9,000 KDPH) within a duration of <strong>10 minutes</strong>.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Time Duration', value: '10 Minutes', sub: 'Fixed 10-minute computer-based skill test' },
    { icon: '⌨️', label: 'Minimum Speed', value: '35 WPM (Eng) / 30 WPM (Hin)', sub: '10,500 KDPH (English) or 9,000 KDPH (Hindi)' },
    { icon: '🌐', label: 'Language Options', value: 'English or Hindi', sub: 'Selected at application — non-changeable' },
    { icon: '🏆', label: 'Nature of Test', value: 'Qualifying Only', sub: 'No marks added to Stage-1 score — pass/fail' },
    { icon: '💻', label: 'Equipment', value: 'NTA Exam Computers', sub: 'Agency-designated test centers nationwide' },
    { icon: '📄', label: 'Passage Format', value: 'On-Screen Passage', sub: 'Typed into text box below displayed text' },
    { icon: '🖊️', label: 'Typing Mode', value: 'Touch Typing', sub: 'Net speed formula calculation' },
    { icon: '⚙️', label: 'Exam Conducting Body', value: 'NTA / EPFO', sub: 'National Testing Agency official platform' }
  ],
  eligiblePosts: {
    title: 'Posts Requiring EPFO Skill Test',
    posts: [
      'Social Security Assistant (SSA)',
      'Senior Secretariat Assistant',
      'Junior Social Security Assistant',
      'EPFO Cadre Data Entry Staff'
    ],
    footerNote: 'Speed requirement is calculated at 5 key depressions per word (35 WPM = 10,500 KDPH; 30 WPM = 9,000 KDPH).'
  },
  qualifyingStandards: {
    title: 'Eligibility & Qualifying Standards',
    tableHeaders: ['Category', 'Max Error Allowed (%)', 'Status'],
    tableRows: [
      { category: 'UR (Unreserved)', requirement: 'Up to 5% of key depressions', statusBadge: { text: '~87 errors max', type: 'green' } },
      { category: 'EWS', requirement: 'Up to 5% of key depressions', statusBadge: { text: '~87 errors max', type: 'green' } },
      { category: 'OBC', requirement: 'Up to 7% of key depressions', statusBadge: { text: '~122 errors max', type: 'yellow' } },
      { category: 'SC / ST', requirement: 'Up to 7% of key depressions', statusBadge: { text: '~122 errors max', type: 'red' } },
      { category: 'PwBD (OH/VH)', requirement: 'Up to 10% of key depressions', statusBadge: { text: '+5 min extra', type: 'blue' } }
    ],
    tableFooter: 'Error % is calculated on total key depressions in 10 minutes (~1750 keys). Net speed must be 35+ WPM (Eng) / 30+ WPM (Hin).',
    notes: [
      { text: 'Qualifying standards require achieving prescribed net WPM under NTA evaluation rules', isWarning: false },
      { text: "Standards will not be relaxed below NTA's prescribed category error thresholds", isWarning: false },
      { text: 'Candidates can use remaining time to review and correct mistakes with Backspace', isWarning: false },
      { text: 'Only net correct key depressions are counted for qualifying speed calculation', isWarning: false },
      { text: 'Marks are NOT awarded — it is purely qualifying in nature', isWarning: true },
      { text: 'Failing the skill test leads to complete disqualification from final selection', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Test Pattern — How EPFO SSA Test is Conducted',
    card1: {
      title: 'Step-by-Step Process',
      items: [
        { badge: '1', badgeType: 'info', text: 'Candidate is seated at an NTA-provided computer terminal' },
        { badge: '2', badgeType: 'info', text: 'Login credentials and password are provided by invigilator' },
        { badge: '3', badgeType: 'info', text: 'Personal details shown on screen — candidate must verify and click CONFIRM' },
        { badge: '4', badgeType: 'info', text: 'An English or Hindi passage (~1750 key depressions) is displayed on screen' },
        { badge: '5', badgeType: 'info', text: 'Timer starts — candidate types the passage in text box below within 10 minutes' },
        { badge: '6', badgeType: 'info', text: 'After 10 minutes, software auto-locks and evaluates net typing speed and accuracy' }
      ]
    },
    card2: {
      title: 'Software & Error Handling',
      items: [
        { badge: 'i', badgeType: 'info', text: 'NTA uses official online computer-based evaluation software' },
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
      { num: 1, title: 'Accuracy first', text: 'Aim for less than 3% errors before trying to increase speed' },
      { num: 2, title: 'Daily practice', text: '30–45 min daily is more effective than occasional long sessions' },
      { num: 3, title: 'Touch typing', text: 'Learn home row position and avoid looking at the keyboard' },
      { num: 4, title: 'Target speed', text: 'Aim for 40–45 WPM for comfortable qualification' },
      { num: 5, title: 'Mock tests', text: 'Practice full 10-minute timed sessions regularly' }
    ],
    col2Title: 'Content & Keyboard Tips',
    col2Tips: [
      { num: 1, title: 'Read ahead', text: 'Train your eyes to read 1–2 words ahead while typing' },
      { num: 2, title: 'Special characters', text: 'Practice commas, full stops, apostrophes, and capital letters' },
      { num: 3, title: 'Rhythm', text: 'Maintain a steady typing rhythm — avoid bursts followed by pauses' },
      { num: 4, title: 'Familiar content', text: 'Practice with government-style passages — similar to actual EPFO content' },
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
        { badge: '✓', badgeType: 'ok', text: 'Exemption must be claimed during application stage for NTA verification' },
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
        { badge: '✗', badgeType: 'warn', text: 'Skipping special characters (commas, apostrophes) during practice' }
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
        { badge: '✗', badgeType: 'warn', text: 'Not practicing on NTA-pattern software before exam day' },
        { badge: '✗', badgeType: 'warn', text: 'Underestimating the importance of posture and hand position' }
      ]
    }
  },
  proTips: {
    title: 'Pro Tips for Success',
    tips: [
      { num: 1, title: 'Simulate exam conditions', text: "Practice with 10-min timed tests using NTA-pattern software — don't just do short drills" },
      { num: 2, title: 'Error budget', text: 'At 1750 key depressions, UR candidates can afford ~87 errors. Know your budget and type confidently' },
      { num: 3, title: 'Correction strategy', text: 'Fix only obvious large errors mid-passage — correct rest at end with remaining time' },
      { num: 4, title: 'Consistent WPM target', text: 'Achieving 40 WPM consistently is better than peaking at 50 WPM with many errors' },
      { num: 5, title: 'Know the passage type', text: 'EPFO SSA passages consist of general administrative and social security notifications' },
      { num: 6, title: 'Start slow, finish strong', text: 'Build rhythm in first 1–2 minutes, then maintain steady pace through remaining 8 minutes' }
    ]
  },
  errorEvaluationRules: {
    title: 'Official EPFO SSA Error Evaluation Rules (Full vs Half Mistakes)',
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
      q: 'What is the required typing speed for EPFO SSA skill test?',
      a: 'The requirement is 35 WPM in English (equivalent to 10,500 KDPH) or 30 WPM in Hindi (equivalent to 9,000 KDPH) over a 10-minute duration.'
    },
    {
      tag: 'EXAM BODY',
      q: 'Which agency conducts the EPFO SSA typing skill test?',
      a: 'The EPFO SSA Skill Test is conducted by the National Testing Agency (NTA) on computer-based test terminals.'
    },
    {
      tag: 'HINDI FONT',
      q: 'Which Hindi font and layout are used for EPFO SSA test?',
      a: 'For Hindi typing, Mangal font with Inscript keyboard layout is used during the NTA skill test.'
    },
    {
      tag: 'KEYBOARD & KEYS',
      q: 'Is Backspace key allowed during EPFO SSA typing test?',
      a: 'Yes, Backspace and Delete keys are fully allowed during the test. Candidates can correct errors anytime during the 10-minute session.'
    },
    {
      tag: 'MERIT & MARKS',
      q: 'Are EPFO SSA typing test marks added to final merit list?',
      a: 'No, the EPFO SSA typing test is purely qualifying in nature. Passing it is mandatory to qualify Stage-2 for final appointment.'
    },
    {
      tag: 'EVALUATION RULES',
      q: 'How are mistakes evaluated in EPFO SSA typing test?',
      a: 'Full Mistakes (omissions, substitutions, additions) incur 1.0 penalty while Half Mistakes (spacing, capitalization, punctuation, spelling) incur 0.5 penalty.'
    }
  ],
  relatedTests: [
    { title: 'SSC CHSL Test', sub: '35 WPM / LDC DEO', path: '/ssc-chsl-test' },
    { title: 'RRB NTPC Test', sub: '30 WPM / Railway', path: '/rrb-ntpc-test' },
    { title: 'SSC CGL DEST', sub: '2000 KDPH / Govt', path: '/ssc-cgl-test' },
    { title: 'Delhi Police HCM', sub: '25 Marks / Head Constable', path: '/delhi-police-hcm-test' },
    { title: 'Supreme Court JCA', sub: '35 WPM / Legal', path: '/supreme-court-jca-test' }
  ],
  disclaimer: {
    text: 'Exam patterns, speed requirements, and software layouts are subject to change with each recruitment cycle. This page provides general guidance based on recent official EPFO / NTA SSA notifications.',
    officialUrl: 'https://epfindia.gov.in',
    officialLabel: 'epfindia.gov.in'
  }
};
