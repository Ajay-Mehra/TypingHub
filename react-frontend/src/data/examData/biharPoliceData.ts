import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const biharPoliceData: ExamInfoData = {
  examName: 'Bihar Police Typing Test',
  ...examUniqueCopy['bihar-police-test'],
  overview: [
    'The <strong>Bihar Police (BPSSC / CSBC) Typing & Skill Test</strong> is a mandatory evaluation phase for posts such as Stenographer Assistant Sub-Inspector (ASI), Data Entry Operator (DEO), and Police Clerks.',
    'Candidates must achieve a minimum speed of <strong>30 WPM in English</strong> and <strong>30 WPM in Hindi</strong> over a <strong>10-minute</strong> test session. Hindi typing allows choice between <strong>Mangal (Inscript)</strong> and <strong>Kruti Dev 010</strong> fonts.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Time Duration', value: '10 Min Eng / 10 Min Hin', sub: '10-minute test for English & 10-minute test for Hindi' },
    { icon: '⌨️', label: 'Minimum Speed', value: '30 WPM (Eng) & 30 WPM (Hin)', sub: '300 words English / 300 words Hindi in 10 min' },
    { icon: '🌐', label: 'Hindi Font Options', value: 'Mangal & Kruti Dev 010', sub: 'Mangal (Inscript layout) or Kruti Dev 010' },
    { icon: '🏆', label: 'Nature of Test', value: 'Marks-Bearing / Qualifying', sub: 'Min qualifying marks required per section' },
    { icon: '💻', label: 'Equipment', value: 'BPSSC Computers', sub: 'Commission-designated computer exam centers' },
    { icon: '📄', label: 'Passage Format', value: 'On-Screen Passage', sub: 'Typed into text box below displayed text' },
    { icon: '🖊️', label: 'Typing Mode', value: 'Touch Typing', sub: 'Must pass BOTH languages to qualify' },
    { icon: '⚙️', label: 'Evaluation Method', value: 'Net Speed Formula', sub: 'Gross WPM minus error penalty' }
  ],
  eligiblePosts: {
    title: 'Posts Requiring Bihar Police Typing Test',
    posts: [
      'Steno Assistant Sub-Inspector (ASI Steno)',
      'Data Entry Operator (DEO Cadre)',
      'Police Constable Clerk',
      'BPSSC Registry Typist',
      'Bihar Special Armed Police Clerks'
    ],
    footerNote: 'Bihar Police typing test requires passing both English (30 WPM) and Hindi (30 WPM) sections.'
  },
  qualifyingStandards: {
    title: 'Eligibility & Qualifying Standards',
    tableHeaders: ['Language Section', 'Min Speed / Accuracy', 'Status'],
    tableRows: [
      { category: 'Hindi Typing (Mangal / Kruti Dev)', requirement: '30 WPM with Min 90% Accuracy', statusBadge: { text: 'Must PassBoth', type: 'green' } },
      { category: 'English Typing (Standard QWERTY)', requirement: '30 WPM with Min 90% Accuracy', statusBadge: { text: 'Must PassBoth', type: 'green' } },
      { category: 'Min Accuracy Allowance', requirement: '90% Minimum Net Accuracy', statusBadge: { text: 'Min 90% Acc', type: 'yellow' } },
      { category: 'Category Relaxation', requirement: 'Standard 90% accuracy for all', statusBadge: { text: 'Strict Standard', type: 'blue' } },
      { category: 'Overall Result', requirement: 'Qualify Both Languages', statusBadge: { text: 'Pass / Fail', type: 'blue' } }
    ],
    tableFooter: 'Failing either English or Hindi typing section results in complete disqualification.',
    notes: [
      { text: 'Qualifying standards require passing both English (30 WPM) and Hindi (30 WPM) tests', isWarning: false },
      { text: 'Candidates can choose between Mangal (Inscript) or Kruti Dev 010 for Hindi typing', isWarning: false },
      { text: 'Candidates can use remaining time to review and correct mistakes with Backspace', isWarning: false },
      { text: 'Only net correct words typed are counted for qualifying speed calculation', isWarning: false },
      { text: 'Accuracy below 90% results in disqualification regardless of typing speed', isWarning: true },
      { text: 'Failing either language results in immediate disqualification from final merit list', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Test Pattern — How Bihar Police Test is Conducted',
    card1: {
      title: 'Step-by-Step Process',
      items: [
        { badge: '1', badgeType: 'info', text: 'Candidate is seated at a BPSSC designated computer terminal' },
        { badge: '2', badgeType: 'info', text: 'Login credentials and password are provided by invigilator' },
        { badge: '3', badgeType: 'info', text: 'Hindi typing test starts — 10 minutes duration on selected font (Mangal/Kruti Dev)' },
        { badge: '4', badgeType: 'info', text: 'Short 5-minute break after Hindi typing session finishes' },
        { badge: '5', badgeType: 'info', text: 'English typing test starts — 10 minutes duration on standard QWERTY' },
        { badge: '6', badgeType: 'info', text: 'Software auto-locks after 10 minutes and evaluates net WPM and accuracy' }
      ]
    },
    card2: {
      title: 'Software & Error Handling',
      items: [
        { badge: 'i', badgeType: 'info', text: 'BPSSC uses official computer-based evaluation software' },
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
        { badge: '✓', badgeType: 'ok', text: 'Choosing Mangal (Inscript) or Kruti Dev 010 for Hindi typing' },
        { badge: '✓', badgeType: 'ok', text: 'Taking a short practice trial session before actual test starts' }
      ]
    },
    card2: {
      title: '❌ What is NOT Allowed',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Using personal laptops, keyboards, or external devices' },
        { badge: '✗', badgeType: 'warn', text: 'Switching keyboard layout during the typing session' },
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
      { num: 1, title: 'Accuracy first', text: 'Aim for 95%+ accuracy to safely exceed 90% accuracy threshold' },
      { num: 2, title: 'Daily practice', text: '30–45 min daily for both Hindi and English is essential' },
      { num: 3, title: 'Touch typing', text: 'Learn finger placement for your selected font (Mangal or Kruti Dev)' },
      { num: 4, title: 'Target speed', text: 'Aim for 40 WPM Eng / 35 WPM Hin to build a comfortable buffer' },
      { num: 5, title: 'Mock tests', text: 'Practice full 10-minute timed sessions for both languages' }
    ],
    col2Title: 'Content & Keyboard Tips',
    col2Tips: [
      { num: 1, title: 'Read ahead', text: 'Train your eyes to read 1–2 words ahead while typing' },
      { num: 2, title: 'Hindi Matras', text: 'Practice selected font matras and special code characters' },
      { num: 3, title: 'Rhythm', text: 'Maintain a steady typing rhythm — avoid bursts followed by pauses' },
      { num: 4, title: 'Familiar content', text: 'Practice with Bihar Police notifications, administrative text, and general English' },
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
        { badge: '✓', badgeType: 'ok', text: 'Exemption must be claimed during application stage for BPSSC verification' },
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
        { badge: '✗', badgeType: 'warn', text: 'Practicing only English and neglecting Hindi typing practice' },
        { badge: '✗', badgeType: 'warn', text: 'Looking at keyboard instead of screen/passage' },
        { badge: '✗', badgeType: 'warn', text: 'Confusing Kruti Dev with Mangal font during practice' }
      ]
    },
    card2: {
      title: 'During Test',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Spending too much time correcting minor errors mid-way' },
        { badge: '✗', badgeType: 'warn', text: 'Retyping completed portions unnecessarily' },
        { badge: '✗', badgeType: 'warn', text: 'Not confirming selected Hindi font before test begins' }
      ]
    },
    card3: {
      title: 'Mindset Mistakes',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Panicking after making initial errors — composure is key' },
        { badge: '✗', badgeType: 'warn', text: 'Not practicing on selected Hindi font before exam day' },
        { badge: '✗', badgeType: 'warn', text: 'Underestimating the importance of posture and hand position' }
      ]
    }
  },
  proTips: {
    title: 'Pro Tips for Success',
    tips: [
      { num: 1, title: 'Simulate exam conditions', text: "Practice 10-min timed tests for BOTH Hindi and English in the same session" },
      { num: 2, title: 'Choose font wisely', text: 'Pick Mangal (Inscript) if learning fresh or Kruti Dev 010 if experienced with typewriter' },
      { num: 3, title: 'Correction strategy', text: 'Fix obvious large errors mid-passage — correct rest at end with remaining time' },
      { num: 4, title: 'Consistent WPM target', text: 'Aim for 35–40 WPM for both languages to comfortably pass under 90% accuracy requirement' },
      { num: 5, title: 'Know the passage type', text: 'Passages consist of Bihar state administrative text, police notifications, and general English' },
      { num: 6, title: 'Start slow, finish strong', text: 'Build rhythm in first 1–2 minutes, then maintain steady pace through remaining 8 minutes' }
    ]
  },
  errorEvaluationRules: {
    title: 'Official Bihar Police Error Evaluation Rules (Full vs Half Mistakes)',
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
      q: 'What is the required typing speed for Bihar Police ASI Steno & DEO?',
      a: 'Candidates must pass BOTH English typing at 30 WPM (10 min) and Hindi typing at 30 WPM (10 min) with minimum 90% Accuracy.'
    },
    {
      tag: 'HINDI FONTS',
      q: 'Which Hindi fonts are allowed in Bihar Police typing test?',
      a: 'Candidates can choose between Mangal (Inscript layout) or Kruti Dev 010 font options.'
    },
    {
      tag: 'ACCURACY LIMIT',
      q: 'What is the minimum accuracy required for Bihar Police typing test?',
      a: 'A minimum of 90% net accuracy is required in both English and Hindi typing sessions.'
    },
    {
      tag: 'KEYBOARD & KEYS',
      q: 'Is Backspace key allowed during Bihar Police typing test?',
      a: 'Yes, Backspace and Delete keys are fully allowed during both English and Hindi typing sessions.'
    },
    {
      tag: 'MERIT & MARKS',
      q: 'Are Bihar Police typing test marks added to final merit list?',
      a: 'In some posts it carries marks contributing to final merit, while in others it is qualifying. Check your specific notification.'
    },
    {
      tag: 'EVALUATION RULES',
      q: 'How are mistakes evaluated in Bihar Police typing test?',
      a: 'Software evaluates net speed and accuracy. Full Mistakes deduct 1.0 while Half Mistakes deduct 0.5.'
    }
  ],
  relatedTests: [
    { title: 'UP Police Operator', sub: '30 WPM Eng / 25 WPM Hin', path: '/up-police-test' },
    { title: 'Delhi Police HCM', sub: '25 Marks / Head Constable', path: '/delhi-police-hcm-test' },
    { title: 'UPSSSC JA Test', sub: '25 WPM / Kruti Dev', path: '/upsssc-ja-test' },
    { title: 'Patna High Court Test', sub: '30 WPM / Court', path: '/patna-high-court-test' },
    { title: 'SSC CHSL Test', sub: '35 WPM / LDC DEO', path: '/ssc-chsl-test' }
  ],
  disclaimer: {
    text: 'Exam patterns, speed requirements, and font rules are subject to change with each recruitment cycle. Always refer to official BPSSC / CSBC Bihar notifications.',
    officialUrl: 'https://bpssc.bih.nic.in',
    officialLabel: 'bpssc.bih.nic.in'
  }
};
