import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const psssbClerkData: ExamInfoData = {
  examName: 'PSSSB Clerk Test',
  ...examUniqueCopy['psssb-clerk-test'],
  overview: [
    'The <strong>PSSSB Clerk Typing Test</strong> is a mandatory qualifying evaluation conducted by Subordinate Services Selection Board, Punjab (PSSSB) for Clerk, Clerk IT, and Clerk Accounts posts.',
    'Candidates must qualify BOTH <strong>English typing at 30 WPM</strong> (10 minutes) and <strong>Punjabi typing at 30 WPM</strong> (10 minutes) on <strong>Raavi Unicode Font</strong> (Inscript layout) with minimum <strong>92% Accuracy</strong> (max 8% errors allowed).'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Time Duration', value: '10 Min Eng / 10 Min Pun', sub: '10-minute test for English & 10-minute test for Punjabi' },
    { icon: '⌨️', label: 'Minimum Speed', value: '30 WPM (Eng) & 30 WPM (Pun)', sub: 'Approx. 1,500 characters in 10 minutes' },
    { icon: '🌐', label: 'Punjabi Font & Layout', value: 'Raavi Font (Inscript)', sub: 'Unicode compliant Raavi font with Inscript keyboard' },
    { icon: '🏆', label: 'Accuracy Requirement', value: 'Min 92% Accuracy', sub: 'Max 8% permissible errors; pass/fail basis' },
    { icon: '💻', label: 'Equipment', value: 'PSSSB Computers', sub: 'Board-designated exam centers in Punjab' },
    { icon: '📄', label: 'Passage Format', value: 'On-Screen Passage', sub: 'Typed into text box below displayed text' },
    { icon: '🖊️', label: 'Typing Mode', value: 'Touch Typing', sub: 'Must pass BOTH languages to qualify' },
    { icon: '⚙️', label: 'Nature of Test', value: 'Qualifying Only', sub: 'No marks added to written score — pass/fail' }
  ],
  eligiblePosts: {
    title: 'Posts Requiring PSSSB Typing Test',
    posts: [
      'PSSSB Clerk (General Cadre)',
      'PSSSB Clerk IT',
      'PSSSB Clerk Accounts',
      'Punjab District Collectorate Clerks',
      'Punjab Secretariat Junior Clerks'
    ],
    footerNote: 'PSSSB requires passing BOTH English (30 WPM) and Punjabi Raavi font (30 WPM) tests.'
  },
  qualifyingStandards: {
    title: 'Eligibility & Qualifying Standards',
    tableHeaders: ['Language Section', 'Min Speed / Accuracy', 'Status'],
    tableRows: [
      { category: 'Punjabi Typing (Raavi Font)', requirement: '30 WPM with Min 92% Accuracy', statusBadge: { text: 'Must PassBoth', type: 'green' } },
      { category: 'English Typing (Standard QWERTY)', requirement: '30 WPM with Min 92% Accuracy', statusBadge: { text: 'Must PassBoth', type: 'green' } },
      { category: 'Max Permissible Mistakes', requirement: 'Up to 8% total character errors', statusBadge: { text: 'Max 8% Errors', type: 'yellow' } },
      { category: 'Category Error Relaxation', requirement: 'Standard 8% errors for all', statusBadge: { text: 'Strict 92% Acc', type: 'blue' } },
      { category: 'Overall Result', requirement: 'Qualify Both Languages', statusBadge: { text: 'Pass / Fail', type: 'blue' } }
    ],
    tableFooter: 'Failing either English or Punjabi typing section results in complete disqualification.',
    notes: [
      { text: 'Qualifying standards require passing both English (30 WPM) and Punjabi (30 WPM) tests', isWarning: false },
      { text: 'Punjabi typing is strictly conducted using Raavi font on Inscript keyboard layout', isWarning: false },
      { text: 'Candidates can use remaining time to review and correct mistakes with Backspace', isWarning: false },
      { text: 'Only net correct characters typed are counted for qualifying speed calculation', isWarning: false },
      { text: 'Marks are NOT awarded — it is purely qualifying in nature', isWarning: true },
      { text: 'Failing either language results in immediate disqualification from final merit list', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Test Pattern — How PSSSB Test is Conducted',
    card1: {
      title: 'Step-by-Step Process',
      items: [
        { badge: '1', badgeType: 'info', text: 'Candidate is seated at a PSSSB designated computer terminal' },
        { badge: '2', badgeType: 'info', text: 'Login credentials and password are provided by invigilator' },
        { badge: '3', badgeType: 'info', text: 'Punjabi typing test starts — 10 minutes duration on Raavi Inscript font' },
        { badge: '4', badgeType: 'info', text: 'Short 5-minute break after Punjabi typing session finishes' },
        { badge: '5', badgeType: 'info', text: 'English typing test starts — 10 minutes duration on standard QWERTY' },
        { badge: '6', badgeType: 'info', text: 'Software auto-locks after 10 minutes and evaluates net WPM and accuracy' }
      ]
    },
    card2: {
      title: 'Software & Error Handling',
      items: [
        { badge: 'i', badgeType: 'info', text: 'PSSSB uses official computer-based evaluation software' },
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
        { badge: '✗', badgeType: 'warn', text: 'Switching keyboard layout during Punjabi typing session' },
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
      { num: 1, title: 'Accuracy first', text: 'Aim for 95%+ accuracy to safely stay within the 8% error limit' },
      { num: 2, title: 'Daily practice', text: '30–45 min daily for both Punjabi Raavi and English is essential' },
      { num: 3, title: 'Touch typing', text: 'Learn Raavi Inscript finger placement and matra combinations' },
      { num: 4, title: 'Target speed', text: 'Aim for 40 WPM for both languages to build a comfortable buffer' },
      { num: 5, title: 'Mock tests', text: 'Practice full 10-minute timed sessions for both languages' }
    ],
    col2Title: 'Content & Keyboard Tips',
    col2Tips: [
      { num: 1, title: 'Read ahead', text: 'Train your eyes to read 1–2 words ahead while typing' },
      { num: 2, title: 'Punjabi Matras', text: 'Practice Raavi Inscript matras (Sihari, Bihari, Aunkar, Dulainkar)' },
      { num: 3, title: 'Rhythm', text: 'Maintain a steady typing rhythm — avoid bursts followed by pauses' },
      { num: 4, title: 'Familiar content', text: 'Practice with Punjab government notifications and official Punjabi text' },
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
        { badge: '✓', badgeType: 'ok', text: 'Exemption must be claimed during application stage for PSSSB verification' },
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
        { badge: '✗', badgeType: 'warn', text: 'Practicing only English and neglecting Punjabi Raavi font practice' },
        { badge: '✗', badgeType: 'warn', text: 'Looking at keyboard instead of screen/passage' },
        { badge: '✗', badgeType: 'warn', text: 'Confusing Inscript Punjabi layout with Phonic layout' }
      ]
    },
    card2: {
      title: 'During Test',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Spending too much time correcting minor errors mid-way' },
        { badge: '✗', badgeType: 'warn', text: 'Retyping completed portions unnecessarily' },
        { badge: '✗', badgeType: 'warn', text: 'Not confirming Punjabi Raavi font before test starts' }
      ]
    },
    card3: {
      title: 'Mindset Mistakes',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Panicking after making initial errors — composure is key' },
        { badge: '✗', badgeType: 'warn', text: 'Not practicing Punjabi matras on Raavi font before exam day' },
        { badge: '✗', badgeType: 'warn', text: 'Underestimating the importance of posture and hand position' }
      ]
    }
  },
  proTips: {
    title: 'Pro Tips for Success',
    tips: [
      { num: 1, title: 'Simulate exam conditions', text: "Practice 10-min timed tests for BOTH Punjabi and English in the same session" },
      { num: 2, title: 'Master Raavi Inscript font', text: 'Practice Raavi Inscript layout daily so Punjabi matra typing becomes second nature' },
      { num: 3, title: 'Correction strategy', text: 'Fix obvious large errors mid-passage — correct rest at end with remaining time' },
      { num: 4, title: 'Consistent WPM target', text: 'Aim for 35–40 WPM for both languages to comfortably pass under 92% accuracy requirement' },
      { num: 5, title: 'Know the passage type', text: 'PSSSB passages consist of Punjab government notices, letters, and general Punjabi text' },
      { num: 6, title: 'Start slow, finish strong', text: 'Build rhythm in first 1–2 minutes, then maintain steady pace through remaining 8 minutes' }
    ]
  },
  errorEvaluationRules: {
    title: 'Official PSSSB Error Evaluation Rules (Full vs Half Mistakes)',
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
      q: 'What is the required typing speed for PSSSB Clerk exam?',
      a: 'Candidates must pass BOTH English typing at 30 WPM (10 min) and Punjabi typing at 30 WPM (10 min) with minimum 92% Accuracy.'
    },
    {
      tag: 'PUNJABI FONT',
      q: 'Which Punjabi font and keyboard layout are used in PSSSB Clerk test?',
      a: 'PSSSB strictly uses Raavi Unicode font on the Inscript keyboard layout for Punjabi typing.'
    },
    {
      tag: 'ACCURACY LIMIT',
      q: 'What is the minimum accuracy required for PSSSB Clerk test?',
      a: 'A minimum of 92% accuracy is required in both English and Punjabi typing (maximum 8% errors allowed).'
    },
    {
      tag: 'KEYBOARD & KEYS',
      q: 'Is Backspace key allowed during PSSSB Clerk typing test?',
      a: 'Yes, Backspace and Delete keys are fully allowed during both English and Punjabi typing sessions.'
    },
    {
      tag: 'MERIT & MARKS',
      q: 'Are PSSSB Clerk typing test marks added to final merit list?',
      a: 'No, the PSSSB Clerk typing test is purely qualifying in nature. Passing both languages is mandatory.'
    },
    {
      tag: 'EVALUATION RULES',
      q: 'How are mistakes evaluated in PSSSB Clerk typing test?',
      a: 'Software evaluates net characters and WPM accuracy. Full Mistakes deduct 1.0 while Half Mistakes deduct 0.5.'
    }
  ],
  relatedTests: [
    { title: 'Punjab High Court', sub: '30 WPM / Clerk', path: '/punjab-haryana-high-court-test' },
    { title: 'SSC CHSL Test', sub: '35 WPM / LDC DEO', path: '/ssc-chsl-test' },
    { title: 'EPFO SSA Test', sub: '10,500 KDPH / NTA', path: '/epfo-ssa-test' },
    { title: 'Delhi Police HCM', sub: '25 Marks / Head Constable', path: '/delhi-police-hcm-test' },
    { title: 'Supreme Court JCA', sub: '35 WPM / Legal', path: '/supreme-court-jca-test' }
  ],
  disclaimer: {
    text: 'Exam patterns, font rules, and software layouts are subject to change with each recruitment cycle. This page provides general guidance based on recent official PSSSB Clerk notifications.',
    officialUrl: 'https://sssb.punjab.gov.in',
    officialLabel: 'sssb.punjab.gov.in'
  }
};
