import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const bombayHighCourtData: ExamInfoData = {
  examName: 'Bombay High Court Test',
  ...examUniqueCopy['bombay-high-court-test'],
  overview: [
    'The <strong>Bombay High Court Typing Skill Test</strong> is a mandatory evaluation for posts such as Stenographer (Higher Grade & Lower Grade), Junior Clerk, and Peon/Hamal in Bombay High Court and District Courts across Maharashtra.',
    'Candidates must achieve a minimum typing speed of <strong>30 WPM in English</strong> and/or <strong>30 WPM in Marathi</strong> over a <strong>10-minute</strong> duration on computer terminals carrying a maximum of <strong>20 Marks</strong>.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Time Duration', value: '10 Minutes', sub: '10-minute computer-based court typing test' },
    { icon: '⌨️', label: 'Minimum Speed', value: '30 WPM (Eng) / 30 WPM (Mar)', sub: '30 WPM net speed requirement' },
    { icon: '🌐', label: 'Language Options', value: 'English or Marathi', sub: 'Marathi typing uses ISM / Unicode layouts' },
    { icon: '🏆', label: 'Nature of Test', value: 'Marks-Bearing (20 Marks)', sub: 'Min 10 marks required to qualify; counts for rank' },
    { icon: '💻', label: 'Equipment', value: 'Bombay HC Computers', sub: 'Court-provided computer terminals' },
    { icon: '📄', label: 'Passage Format', value: 'On-Screen Passage', sub: 'Typed into text box below displayed legal text' },
    { icon: '🖊️', label: 'Typing Mode', value: 'Touch Typing', sub: 'High accuracy required for judicial records' },
    { icon: '⚙️', label: 'Evaluation Method', value: 'Net Speed Formula', sub: 'Gross WPM minus error penalty' }
  ],
  eligiblePosts: {
    title: 'Posts Requiring Bombay High Court Test',
    posts: [
      'Junior Clerk (Bombay High Court)',
      'Stenographer (Higher Grade)',
      'Stenographer (Lower Grade)',
      'District Court Clerk (Maharashtra)',
      'Court Reader & Copyist'
    ],
    footerNote: 'Bombay High Court typing test carries 20 marks. Minimum 10 marks required to qualify for interview stage.'
  },
  qualifyingStandards: {
    title: 'Eligibility & Qualifying Standards',
    tableHeaders: ['Category', 'Min Net Speed Required', 'Status'],
    tableRows: [
      { category: 'UR (Unreserved)', requirement: '30 WPM English / 30 WPM Marathi', statusBadge: { text: '20 Marks', type: 'green' } },
      { category: 'EWS', requirement: '30 WPM English / 30 WPM Marathi', statusBadge: { text: '20 Marks', type: 'green' } },
      { category: 'OBC / SBC / VJNT', requirement: '30 WPM English / 30 WPM Marathi', statusBadge: { text: '20 Marks', type: 'yellow' } },
      { category: 'SC / ST', requirement: '30 WPM English / 30 WPM Marathi', statusBadge: { text: '20 Marks', type: 'red' } },
      { category: 'PwBD (OH/VH)', requirement: '30 WPM English / 30 WPM Marathi', statusBadge: { text: '+5 min extra', type: 'blue' } }
    ],
    tableFooter: 'Minimum qualifying score is 10 out of 20 marks. Speed below 30 WPM results in disqualification.',
    notes: [
      { text: 'Qualifying standards require minimum 30 WPM English or 30 WPM Marathi net speed', isWarning: false },
      { text: "Standards will not be relaxed below High Court's prescribed minimum speed thresholds", isWarning: false },
      { text: 'Candidates can use remaining time to review and correct mistakes with Backspace', isWarning: false },
      { text: 'Higher net speed with zero errors awards maximum 20 marks towards final rank', isWarning: false },
      { text: 'Marks ARE added to written exam score to determine final recruitment merit list', isWarning: true },
      { text: 'Failing to reach 10 marks results in immediate disqualification from interview round', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Test Pattern — How Bombay High Court Test is Conducted',
    card1: {
      title: 'Step-by-Step Process',
      items: [
        { badge: '1', badgeType: 'info', text: 'Candidate is seated at a Bombay High Court designated computer terminal' },
        { badge: '2', badgeType: 'info', text: 'Login credentials and password are provided by invigilator' },
        { badge: '3', badgeType: 'info', text: 'Personal details shown on screen — candidate must verify and click CONFIRM' },
        { badge: '4', badgeType: 'info', text: 'An English or Marathi legal passage (~300 words) is displayed on screen' },
        { badge: '5', badgeType: 'info', text: 'Timer starts — candidate types the legal text in text box within 10 minutes' },
        { badge: '6', badgeType: 'info', text: 'After 10 minutes, software auto-locks and evaluates net WPM and error marks' }
      ]
    },
    card2: {
      title: 'Software & Error Handling',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Bombay High Court uses official computer-based testing software' },
        { badge: '✓', badgeType: 'ok', text: 'Backspace and delete keys are allowed to correct errors during test' },
        { badge: '✓', badgeType: 'ok', text: 'After completing passage, remaining time can be used for proofreading' },
        { badge: '✗', badgeType: 'warn', text: 'Candidates cannot retype completed text once 10-minute timer expires' },
        { badge: 'i', badgeType: 'info', text: 'Both typed text and mistakes are evaluated automatically by algorithm' },
        { badge: 'i', badgeType: 'info', text: 'Marks out of 20 are published alongside final merit list' }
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
      { num: 1, title: 'Accuracy first', text: 'Aim for 95%+ accuracy to secure maximum marks out of 20' },
      { num: 2, title: 'Daily practice', text: '30–45 min daily is more effective than occasional long sessions' },
      { num: 3, title: 'Touch typing', text: 'Learn home row position for Marathi ISM and English layouts' },
      { num: 4, title: 'Target speed', text: 'Aim for 40 WPM Eng / 35 WPM Mar for comfortable qualification' },
      { num: 5, title: 'Mock tests', text: 'Practice full 10-minute timed sessions regularly' }
    ],
    col2Title: 'Content & Keyboard Tips',
    col2Tips: [
      { num: 1, title: 'Read ahead', text: 'Train your eyes to read 1–2 words ahead while typing' },
      { num: 2, title: 'Marathi Font Practice', text: 'Practice Marathi Unicode font matras and compound letters' },
      { num: 3, title: 'Rhythm', text: 'Maintain a steady typing rhythm — avoid bursts followed by pauses' },
      { num: 4, title: 'Familiar content', text: 'Practice with Bombay High Court judgments and legal petitions' },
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
        { badge: '✓', badgeType: 'ok', text: 'Exemption must be claimed during application stage for High Court verification' },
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
        { badge: '✗', badgeType: 'warn', text: 'Skipping Marathi matras and special characters during practice' }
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
        { badge: '✗', badgeType: 'warn', text: 'Not practicing on court judgment passages before exam day' },
        { badge: '✗', badgeType: 'warn', text: 'Underestimating the importance of posture and hand position' }
      ]
    }
  },
  proTips: {
    title: 'Pro Tips for Success',
    tips: [
      { num: 1, title: 'Simulate exam conditions', text: "Practice with 10-min timed legal passages — don't just do casual drills" },
      { num: 2, title: 'Target 20 marks score', text: 'Typing 40+ WPM with 95% accuracy yields full 20/20 marks towards rank' },
      { num: 3, title: 'Correction strategy', text: 'Fix obvious large errors mid-passage — correct rest at end with remaining time' },
      { num: 4, title: 'Consistent WPM target', text: 'Aim for 35–40 WPM for safe qualification' },
      { num: 5, title: 'Know the passage type', text: 'Passages consist of Bombay High Court judgments, petitions, and legal orders' },
      { num: 6, title: 'Start slow, finish strong', text: 'Build rhythm in first 1–2 minutes, then maintain steady pace through remaining 8 minutes' }
    ]
  },
  errorEvaluationRules: {
    title: 'Official Bombay High Court Error Evaluation Rules (Full vs Half Mistakes)',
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
      tag: 'MARKS & MERIT',
      q: 'Are Bombay High Court typing test marks added to final merit list?',
      a: 'Yes! The typing test carries 20 marks. Minimum 10 marks is required to qualify, and higher scores directly add to final rank.'
    },
    {
      tag: 'SPEED WPM',
      q: 'What is the required typing speed for Bombay High Court Clerk?',
      a: 'The minimum required speed is 30 WPM in English or 30 WPM in Marathi over a 10-minute test duration.'
    },
    {
      tag: 'MARATHI FONT',
      q: 'Which Marathi font and layout are used in Bombay High Court test?',
      a: 'Bombay High Court uses ISM / Unicode compliant font for Marathi typing.'
    },
    {
      tag: 'KEYBOARD & KEYS',
      q: 'Is Backspace key allowed during Bombay High Court typing test?',
      a: 'Yes, Backspace and Delete keys are fully allowed in the software interface during the test.'
    },
    {
      tag: 'MINIMUM MARKS',
      q: 'What is the minimum qualifying score in Bombay High Court typing test?',
      a: 'Candidates must score at least 10 out of 20 marks to qualify in the typing test.'
    },
    {
      tag: 'EVALUATION RULES',
      q: 'How are mistakes evaluated in Bombay High Court typing test?',
      a: 'Software evaluates net speed out of 20 marks. Full Mistakes deduct 1.0 while Half Mistakes deduct 0.5.'
    }
  ],
  relatedTests: [
    { title: 'Supreme Court JCA', sub: '35 WPM / 50 Marks', path: '/supreme-court-jca-test' },
    { title: 'Delhi High Court SPA', sub: '40 WPM / Legal', path: '/delhi-high-court-test' },
    { title: 'Patna High Court Test', sub: '30 WPM / Court', path: '/patna-high-court-test' },
    { title: 'Allahabad High Court', sub: '25 WPM / 50 Marks', path: '/allahabad-high-court-test' },
    { title: 'District Court Clerk', sub: '30 WPM / Judicial', path: '/district-court-test' }
  ],
  disclaimer: {
    text: 'Exam patterns, speed requirements, and marks allocations are subject to change with each recruitment cycle. Always refer to official Bombay High Court notifications.',
    officialUrl: 'https://bombayhighcourt.nic.in',
    officialLabel: 'bombayhighcourt.nic.in'
  }
};
