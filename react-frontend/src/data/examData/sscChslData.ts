import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const sscChslData: ExamInfoData = {
  examName: 'SSC CHSL Typing Test',
  ...examUniqueCopy['ssc-chsl-test'],
  overview: [
    'The <strong>SSC CHSL Typing & Skill Test</strong> is a mandatory qualifying stage conducted in SSC CHSL Tier-2 (Module-II of Section-III). It carries no marks toward final merit, but qualifying it at the prescribed speed and accuracy level is mandatory for final selection to LDC, JSA, DEO, and DEO Grade-A posts.',
    'The typing test is fully <strong>computer-based</strong> where an English or Hindi passage is displayed on-screen, and candidates must type it in the text area below within the allotted time limit using SSC-provided computer terminals.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Time Duration', value: '10 Minutes (LDC) / 15 Minutes (DEO)', sub: '10 min for LDC/JSA; 15 min for DEO posts' },
    { icon: '⌨️', label: 'Typing Speed', value: '35 WPM (Eng) / 30 WPM (Hin)', sub: '10,500 KDPH (English) or 9,000 KDPH (Hindi)' },
    { icon: '🌐', label: 'Language Options', value: 'English or Hindi', sub: 'Selected during application stage — non-changeable' },
    { icon: '🏆', label: 'Nature of Test', value: 'Qualifying Only', sub: 'No marks added to merit list — pass/fail basis' },
    { icon: '💻', label: 'Equipment', value: 'SSC Computers', sub: 'Commission-provided systems at exam center' },
    { icon: '📄', label: 'Passage Format', value: 'On-Screen Passage', sub: 'Typed into on-screen text box below displayed text' },
    { icon: '🖊️', label: 'Typing Mode', value: 'Touch Typing', sub: 'All 10 fingers recommended for optimal WPM' },
    { icon: '⚙️', label: 'Software Interface', value: 'SSC Official Interface', sub: 'TCS / NIC computer-based test platform' }
  ],
  eligiblePosts: {
    title: 'Posts Requiring CHSL Skill Test',
    posts: [
      'Lower Division Clerk (LDC)',
      'Junior Secretariat Assistant (JSA)',
      'Data Entry Operator (DEO)',
      'Data Entry Operator (DEO Grade A)',
      'DEO in CAG / Ministry of Consumer Affairs'
    ],
    footerNote: 'Speed requirement for DEO in CAG is 15,000 KDPH (~50 WPM); standard DEO is 8,000 KDPH; LDC/JSA is 35 WPM.'
  },
  qualifyingStandards: {
    title: 'Eligibility & Qualifying Standards',
    tableHeaders: ['Category', 'Max Error Allowed (%)', 'Status'],
    tableRows: [
      { category: 'UR (Unreserved)', requirement: 'Up to 7% of key depressions', statusBadge: { text: '~122 errors max', type: 'green' } },
      { category: 'EWS', requirement: 'Up to 7% of key depressions', statusBadge: { text: '~122 errors max', type: 'green' } },
      { category: 'OBC', requirement: 'Up to 10% of key depressions', statusBadge: { text: '~175 errors max', type: 'yellow' } },
      { category: 'SC / ST / ESM', requirement: 'Up to 10% of key depressions', statusBadge: { text: '~175 errors max', type: 'red' } },
      { category: 'PwBD (OH/VH)', requirement: 'Up to 10% of key depressions', statusBadge: { text: '+5 min extra', type: 'blue' } }
    ],
    tableFooter: 'Error % is calculated on total key depressions in the passage (~1750 for 10 min LDC test). Evaluation is accurate to two decimal places.',
    notes: [
      { text: 'Qualifying standards are strictly enforced based on official SSC CHSL Tier-2 guidelines', isWarning: false },
      { text: "Standards will not be relaxed below SSC's prescribed category error thresholds", isWarning: false },
      { text: 'Candidates can use remaining time to review and correct mistakes with Backspace', isWarning: false },
      { text: 'Only net correct key depressions are counted for qualifying speed calculation', isWarning: false },
      { text: 'Marks are NOT awarded — it is purely qualifying in nature', isWarning: true },
      { text: 'Failing the skill test leads to complete disqualification from final appointment', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Test Pattern — How CHSL Skill Test is Conducted',
    card1: {
      title: 'Step-by-Step Process',
      items: [
        { badge: '1', badgeType: 'info', text: 'Candidate is seated at an SSC-provided computer terminal' },
        { badge: '2', badgeType: 'info', text: 'Login credentials and password are provided by invigilator' },
        { badge: '3', badgeType: 'info', text: 'Personal details shown on screen — candidate must verify and click CONFIRM' },
        { badge: '4', badgeType: 'info', text: 'An English or Hindi passage (~1750 key depressions) is displayed on screen' },
        { badge: '5', badgeType: 'info', text: 'Timer starts — candidate types the passage in text box below within 10 minutes' },
        { badge: '6', badgeType: 'info', text: 'After 10 minutes, the software auto-locks and evaluates net typing speed and accuracy' }
      ]
    },
    card2: {
      title: 'Software & Error Handling',
      items: [
        { badge: 'i', badgeType: 'info', text: 'SSC uses TCS / NIC developed computer-based software interface' },
        { badge: '✓', badgeType: 'ok', text: 'Backspace and delete keys are allowed to correct errors during test' },
        { badge: '✓', badgeType: 'ok', text: 'After completing the passage, remaining time can be used for corrections' },
        { badge: '✗', badgeType: 'warn', text: 'Candidates cannot go back and retype passages from scratch once completed' },
        { badge: 'i', badgeType: 'info', text: 'Both typed text and errors are recorded by the software automatically' },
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
        { badge: '✓', badgeType: 'ok', text: 'Using remaining time after completing the passage for error correction' },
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
      { num: 4, title: 'Target speed', text: 'Aim for 40–45 WPM to build a safe safety margin for exam day' },
      { num: 5, title: 'Mock tests', text: 'Practice full 10-minute timed sessions regularly' }
    ],
    col2Title: 'Content & Keyboard Tips',
    col2Tips: [
      { num: 1, title: 'Read ahead', text: 'Train your eyes to read 1–2 words ahead while typing' },
      { num: 2, title: 'Special characters', text: 'Practice commas, full stops, apostrophes, and capital letters' },
      { num: 3, title: 'Rhythm', text: 'Maintain a steady typing rhythm — avoid bursts followed by pauses' },
      { num: 4, title: 'Familiar content', text: 'Practice with government-style passages — similar to actual CHSL content' },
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
        { badge: '✓', badgeType: 'ok', text: 'Exemption must be claimed during application stage for Commission verification' },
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
        { badge: '✗', badgeType: 'warn', text: 'Not practicing on similar software before exam day' },
        { badge: '✗', badgeType: 'warn', text: 'Underestimating the importance of posture and hand position' }
      ]
    }
  },
  proTips: {
    title: 'Pro Tips for Success',
    tips: [
      { num: 1, title: 'Simulate exam conditions', text: "Practice with 10-min timed tests using similar software — don't just do short drills" },
      { num: 2, title: 'Error budget', text: 'At 1750 key depressions, UR candidates can afford ~122 errors. Know your budget and type confidently' },
      { num: 3, title: 'Correction strategy', text: 'Fix only obvious large errors mid-passage — correct the rest at the end with remaining time' },
      { num: 4, title: 'Consistent WPM target', text: 'Achieving 40 WPM consistently is better than peaking at 50 WPM with many errors' },
      { num: 5, title: 'Know the passage type', text: 'CHSL passages are formal English government content — practice with government notifications and policy letters' },
      { num: 6, title: 'Start slow, finish strong', text: 'Build rhythm in the first 1–2 minutes, then maintain steady pace through the remaining 8 minutes' }
    ]
  },
  errorEvaluationRules: {
    title: 'Official SSC Error Evaluation Rules (Full vs Half Mistakes)',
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
      q: 'What is the required typing speed for SSC CHSL LDC and DEO posts?',
      a: 'For LDC/JSA posts, the requirement is 35 WPM in English (10,500 KDPH) or 30 WPM in Hindi (9,000 KDPH) in 10 minutes. For DEO, it is 8,000 KDPH (~27 WPM) in 15 minutes, while DEO in CAG requires 15,000 KDPH (~50 WPM).'
    },
    {
      tag: 'ERROR LIMIT',
      q: 'What is the maximum permissible error percentage for SSC CHSL typing test?',
      a: 'For UR (Unreserved) and EWS candidates, the maximum permissible error limit is 7% (~122 errors). For OBC, SC, ST, PwBD, and ESM candidates, the maximum permissible error limit is 10% (~175 errors).'
    },
    {
      tag: 'KEYBOARD & KEYS',
      q: 'Is Backspace key allowed during SSC CHSL typing test?',
      a: 'Yes, Backspace and Delete keys are fully allowed in the official SSC CHSL typing software. Candidates can move the cursor and correct errors anytime within the 10-minute test duration.'
    },
    {
      tag: 'MERIT & MARKS',
      q: 'Are CHSL skill test marks added to the final merit list?',
      a: 'No, the CHSL Typing & Skill Test is purely qualifying in nature. Marks are not added to the Tier-2 merit score, but qualifying it is mandatory for final appointment.'
    },
    {
      tag: 'TEST FORMAT',
      q: 'How is the passage displayed in SSC CHSL typing test?',
      a: 'The passage is displayed on the upper half of the computer screen, and candidates must type it into the text box provided in the lower half of the screen.'
    },
    {
      tag: 'EVALUATION RULES',
      q: 'How are Full Mistakes and Half Mistakes calculated in SSC CHSL?',
      a: 'Full Mistakes (1.0 penalty) include omissions, substitutions, additions, and repetition. Half Mistakes (0.5 penalty) include spacing, capitalization, punctuation, spelling errors, and word transposition.'
    }
  ],
  relatedTests: [
    { title: 'SSC CGL Test', sub: '2000 KDPH / DEST', path: '/ssc-cgl-test' },
    { title: 'RRB NTPC Test', sub: '30 WPM / Railway', path: '/rrb-ntpc-test' },
    { title: 'Delhi Police HCM', sub: '25 Marks / Head Constable', path: '/delhi-police-hcm-test' },
    { title: 'EPFO SSA Test', sub: '10,500 KDPH / NTA', path: '/epfo-ssa-test' },
    { title: 'Supreme Court JCA', sub: '35 WPM / Legal Judgments', path: '/supreme-court-jca-test' }
  ],
  disclaimer: {
    text: 'Exam patterns, qualifying standards, eligible posts, and error allowances are subject to change with each recruitment cycle. This page provides general guidance based on recent official SSC CHSL notifications (2023–2025).',
    officialUrl: 'https://ssc.gov.in',
    officialLabel: 'ssc.gov.in'
  }
};
