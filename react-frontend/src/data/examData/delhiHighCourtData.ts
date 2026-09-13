import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const delhiHighCourtData: ExamInfoData = {
  examName: 'Delhi High Court Test',
  ...examUniqueCopy['delhi-high-court-test'],
  overview: [
    'The <strong>Delhi High Court Typing Skill Test</strong> is a mandatory, highly competitive evaluation for posts such as Senior Personal Assistant (SPA), Personal Assistant (PA), Judicial Assistant (JA), and Restorer.',
    'Candidates must achieve a minimum typing speed of <strong>40 WPM (English)</strong> for Senior Personal Assistant / SPA posts or <strong>35 WPM (English)</strong> for Judicial Assistant / Restorer posts within <strong>10 minutes</strong> with a maximum permissible error limit of <strong>3%</strong>.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Time Duration', value: '10 Minutes', sub: 'Fixed 10-minute computer-based court typing test' },
    { icon: '⌨️', label: 'Minimum Speed', value: '40 WPM (SPA) / 35 WPM (JA)', sub: '40 WPM for SPA/PA; 35 WPM for JA/Restorer' },
    { icon: '🌐', label: 'Language', value: 'English Only', sub: 'High Court legal judgment content' },
    { icon: '🏆', label: 'Nature of Test', value: 'Qualifying / Marks-Bearing', sub: 'Varies by post notification — strict 3% error limit' },
    { icon: '💻', label: 'Equipment', value: 'DHC Computers', sub: 'Court-provided computer terminals' },
    { icon: '📄', label: 'Passage Format', value: 'On-Screen Passage', sub: 'Typed into text box below displayed legal text' },
    { icon: '🖊️', label: 'Typing Mode', value: 'Touch Typing', sub: 'Strict legal formatting & punctuation accuracy' },
    { icon: '⚙️', label: 'Error Allowance', value: 'Max 3% Errors Allowed', sub: 'Errors exceeding 3% lead to disqualification' }
  ],
  eligiblePosts: {
    title: 'Posts Requiring Delhi High Court Skill Test',
    posts: [
      'Senior Personal Assistant (SPA)',
      'Personal Assistant (PA)',
      'Judicial Assistant (JA)',
      'Junior Judicial Assistant (JJA)',
      'Court Restorer & Registry Staff'
    ],
    footerNote: 'Delhi High Court requires typing formal legal judgments, statutes, and High Court orders with high precision.'
  },
  qualifyingStandards: {
    title: 'Eligibility & Qualifying Standards',
    tableHeaders: ['Post Category', 'Min Net Speed', 'Max Permissible Errors'],
    tableRows: [
      { category: 'Senior Personal Assistant (SPA)', requirement: 'Minimum 40 Net WPM', statusBadge: { text: 'Max 3% Errors', type: 'green' } },
      { category: 'Personal Assistant (PA)', requirement: 'Minimum 40 Net WPM', statusBadge: { text: 'Max 3% Errors', type: 'green' } },
      { category: 'Judicial Assistant (JA)', requirement: 'Minimum 35 Net WPM', statusBadge: { text: 'Max 3% Errors', type: 'yellow' } },
      { category: 'Junior Judicial Assistant (JJA)', requirement: 'Minimum 35 Net WPM', statusBadge: { text: 'Max 3% Errors', type: 'yellow' } },
      { category: 'Court Restorer', requirement: 'Minimum 35 Net WPM', statusBadge: { text: 'Max 3% Errors', type: 'blue' } }
    ],
    tableFooter: 'Error limit is strictly 3% for all categories. Exceeding 3% errors results in immediate disqualification.',
    notes: [
      { text: 'Qualifying standards require achieving minimum 40 WPM (SPA) or 35 WPM (JA) net speed', isWarning: false },
      { text: 'Errors above 3% result in immediate disqualification regardless of typing speed', isWarning: false },
      { text: 'Candidates can use remaining time to review and correct mistakes with Backspace', isWarning: false },
      { text: 'Higher net speed with zero errors ensures safety against competitive cutoff', isWarning: false },
      { text: 'Legal punctuation, section numbers, and capitalization are evaluated strictly', isWarning: true },
      { text: 'Failing the skill test leads to complete disqualification from interview round', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Test Pattern — How Delhi High Court Test is Conducted',
    card1: {
      title: 'Step-by-Step Process',
      items: [
        { badge: '1', badgeType: 'info', text: 'Candidate is seated at a Delhi High Court designated computer terminal' },
        { badge: '2', badgeType: 'info', text: 'Login credentials and password are provided by invigilator' },
        { badge: '3', badgeType: 'info', text: 'Personal details shown on screen — candidate must verify and click CONFIRM' },
        { badge: '4', badgeType: 'info', text: 'An English legal passage (~400 words) is displayed on screen' },
        { badge: '5', badgeType: 'info', text: 'Timer starts — candidate types the legal text in text box within 10 minutes' },
        { badge: '6', badgeType: 'info', text: 'After 10 minutes, software auto-locks and evaluates net WPM and error percentage' }
      ]
    },
    card2: {
      title: 'Software & Error Handling',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Delhi High Court uses proprietary computer-based evaluation software' },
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
      { num: 1, title: 'Accuracy first', text: 'Aim for 98%+ accuracy to safely stay within the strict 3% error limit' },
      { num: 2, title: 'Daily practice', text: '30–45 min daily is more effective than occasional long sessions' },
      { num: 3, title: 'Touch typing', text: 'Learn home row position and avoid looking at the keyboard' },
      { num: 4, title: 'Target speed', text: 'Aim for 50 WPM to comfortably qualify under 40 WPM pressure' },
      { num: 5, title: 'Mock tests', text: 'Practice full 10-minute timed sessions regularly' }
    ],
    col2Title: 'Content & Keyboard Tips',
    col2Tips: [
      { num: 1, title: 'Read ahead', text: 'Train your eyes to read 1–2 words ahead while typing' },
      { num: 2, title: 'Legal Terminology', text: 'Practice DHC judgments, legal terms, citations, and section numbers' },
      { num: 3, title: 'Rhythm', text: 'Maintain a steady typing rhythm — avoid bursts followed by pauses' },
      { num: 4, title: 'Familiar content', text: 'Practice with Delhi High Court orders and legal petitions' },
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
        { badge: 'i', badgeType: 'info', text: 'Error limit: PwBD candidates get up to 3% error allowance' }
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
        { badge: '✗', badgeType: 'warn', text: 'Not practicing on DHC judgment passages before exam day' },
        { badge: '✗', badgeType: 'warn', text: 'Underestimating the importance of posture and hand position' }
      ]
    }
  },
  proTips: {
    title: 'Pro Tips for Success',
    tips: [
      { num: 1, title: 'Simulate exam conditions', text: "Practice with 10-min timed legal passages — don't just do casual drills" },
      { num: 2, title: 'Strict 3% error limit', text: 'Maintain 97%+ accuracy as DHC disqualifies candidates exceeding 3% errors' },
      { num: 3, title: 'Correction strategy', text: 'Fix obvious large errors mid-passage — correct rest at end with remaining time' },
      { num: 4, title: 'Consistent WPM target', text: 'Aim for 50 WPM to comfortably qualify under 40 WPM SPA requirement' },
      { num: 5, title: 'Know the passage type', text: 'DHC passages consist of High Court judgments, petitions, and statutes' },
      { num: 6, title: 'Start slow, finish strong', text: 'Build rhythm in first 1–2 minutes, then maintain steady pace through remaining 8 minutes' }
    ]
  },
  errorEvaluationRules: {
    title: 'Official Delhi High Court Error Evaluation Rules (Full vs Half Mistakes)',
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
      q: 'What is the required typing speed for Delhi High Court posts?',
      a: 'The requirement is 40 WPM in English for Senior Personal Assistant (SPA/PA) posts and 35 WPM in English for Judicial Assistant (JA/JJA) posts over 10 minutes.'
    },
    {
      tag: 'ERROR LIMIT',
      q: 'What is the maximum permissible error limit for Delhi High Court test?',
      a: 'The maximum permissible error limit is strictly 3% of total words typed. Exceeding 3% errors results in immediate disqualification.'
    },
    {
      tag: 'PASSAGE CONTENT',
      q: 'What type of passages are given in Delhi High Court typing test?',
      a: 'Passages consist of formal High Court judgments, legal citations, statutes, and legal terminology requiring accurate capitalization.'
    },
    {
      tag: 'KEYBOARD & KEYS',
      q: 'Is Backspace key allowed during Delhi High Court typing test?',
      a: 'Yes, Backspace and Delete keys are fully allowed in the software interface. Candidates can correct errors anytime during the test.'
    },
    {
      tag: 'MERIT & MARKS',
      q: 'Are Delhi High Court typing test marks added to final merit list?',
      a: 'In some posts it is qualifying while in SPA/PA it is marks-bearing. Refer to your specific post recruitment notification.'
    },
    {
      tag: 'EVALUATION RULES',
      q: 'How are mistakes evaluated in Delhi High Court typing test?',
      a: 'Software evaluates net speed and accuracy. Full Mistakes incur 1.0 penalty while Half Mistakes incur 0.5 penalty.'
    }
  ],
  relatedTests: [
    { title: 'Supreme Court JCA', sub: '35 WPM / 50 Marks', path: '/supreme-court-jca-test' },
    { title: 'Patna High Court Test', sub: '30 WPM / Court', path: '/patna-high-court-test' },
    { title: 'Allahabad High Court', sub: '25 WPM / 50 Marks', path: '/allahabad-high-court-test' },
    { title: 'District Court Clerk', sub: '30 WPM / Judicial', path: '/district-court-test' },
    { title: 'SSC CHSL Test', sub: '35 WPM / LDC DEO', path: '/ssc-chsl-test' }
  ],
  disclaimer: {
    text: 'Exam patterns, speed requirements, and error allowances are subject to change with each recruitment cycle. Always refer to official Delhi High Court notifications.',
    officialUrl: 'https://delhihighcourt.nic.in',
    officialLabel: 'delhihighcourt.nic.in'
  }
};
