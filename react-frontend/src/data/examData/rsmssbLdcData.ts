import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const rsmssbLdcData: ExamInfoData = {
  examName: 'RSMSSB LDC Test',
  ...examUniqueCopy['rsmssb-ldc-test'],
  overview: [
    'The <strong>RSMSSB LDC (Grade II / Junior Assistant) Phase-II Examination</strong> is a comprehensive, marks-bearing evaluation carrying a massive <strong>100 Marks</strong> (50 Marks Typing Speed + 50 Marks Efficiency Test) which directly determines final recruitment merit in Rajasthan state government.',
    'The test is divided into four 10-minute sessions on the same day: Hindi Typing Speed (10 min / 25 Marks), English Typing Speed (10 min / 25 Marks), and Efficiency Test (20 min / 50 Marks) covering MS Word and MS Excel formatting.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Time Duration', value: '40 Min Total (4 Sessions)', sub: '10 min Hin Speed, 10 min Eng Speed, 20 min Efficiency' },
    { icon: '⌨️', label: 'Total Marks', value: '100 Marks (Phase-II)', sub: '25 Marks Hin Speed + 25 Marks Eng Speed + 50 Marks Efficiency' },
    { icon: '🌐', label: 'Hindi Font & Layout', value: 'DevLys 010 / Kruti Dev', sub: 'Remington Gail / Typewriter layout' },
    { icon: '🏆', label: 'Nature of Test', value: 'Marks-Bearing (100 Marks)', sub: 'Marks added to Phase-I written score for merit rank' },
    { icon: '💻', label: 'Equipment', value: 'RSMSSB Computers', sub: 'Board-designated computer examination centers' },
    { icon: '📄', label: 'Passage Format', value: 'On-Screen Passage', sub: '400 words Hindi passage & 500 words English passage' },
    { icon: '🖊️', label: 'Typing Mode', value: 'Touch Typing', sub: 'Every correct word awards marks toward 25m score' },
    { icon: '⚙️', label: 'Efficiency Section', value: 'MS Word & MS Excel', sub: 'Formatting, table creation, and formulas (50 Marks)' }
  ],
  eligiblePosts: {
    title: 'Posts Requiring RSMSSB Phase-II Test',
    posts: [
      'Lower Division Clerk (LDC Grade-II)',
      'Junior Assistant (Kanishth Sahayak)',
      'Clerk Grade-II (State Secretariat)',
      'Rajasthan Subordinate Board Clerks',
      'Panchayat Samiti Junior Assistants'
    ],
    footerNote: 'Phase-II score (100 Marks) is added to Phase-I written score (200 Marks) for total merit score out of 300 Marks.'
  },
  qualifyingStandards: {
    title: 'Eligibility & Qualifying Standards',
    tableHeaders: ['Phase-II Component', 'Duration', 'Maximum Marks'],
    tableRows: [
      { category: 'Hindi Typing Speed Test', requirement: '10 Minutes (DevLys 010 font)', statusBadge: { text: '25 Marks', type: 'green' } },
      { category: 'English Typing Speed Test', requirement: '10 Minutes (Calibri font)', statusBadge: { text: '25 Marks', type: 'green' } },
      { category: 'Hindi Efficiency Test', requirement: '10 Minutes (MS Word formatting)', statusBadge: { text: '25 Marks', type: 'yellow' } },
      { category: 'English Efficiency Test', requirement: '10 Minutes (MS Excel formatting)', statusBadge: { text: '25 Marks', type: 'yellow' } },
      { category: 'Total Phase-II Score', requirement: '40 Minutes Total Duration', statusBadge: { text: '100 Marks', type: 'blue' } }
    ],
    tableFooter: 'Candidates must qualify each section separately. Typing marks are calculated based on correct words typed.',
    notes: [
      { text: 'Phase-II marks (100 Marks) are added to Phase-I score (200 Marks) for final merit out of 300', isWarning: false },
      { text: 'Hindi typing uses DevLys 010 / Kruti Dev 010 font on Remington layout', isWarning: false },
      { text: 'Efficiency test evaluates practical formatting skills in MS Word and MS Excel', isWarning: false },
      { text: 'Candidates can use remaining time to review and correct mistakes during typing', isWarning: false },
      { text: 'Marks ARE added to written exam score to determine final recruitment merit list', isWarning: true },
      { text: 'Failing to qualify minimum cutoff in any session results in complete disqualification', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Test Pattern — How RSMSSB LDC Test is Conducted',
    card1: {
      title: 'Step-by-Step Process',
      items: [
        { badge: '1', badgeType: 'info', text: 'Candidate is seated at an RSMSSB designated computer terminal' },
        { badge: '2', badgeType: 'info', text: 'Hindi typing speed test (10 minutes) on DevLys 010 font for 25 Marks' },
        { badge: '3', badgeType: 'info', text: 'Short 10-minute break after Hindi typing session finishes' },
        { badge: '4', badgeType: 'info', text: 'English typing speed test (10 minutes) on Calibri font for 25 Marks' },
        { badge: '5', badgeType: 'info', text: 'Short 15-minute break before Efficiency test session begins' },
        { badge: '6', badgeType: 'info', text: 'Efficiency test (20 minutes) on MS Word & MS Excel formatting for 50 Marks' }
      ]
    },
    card2: {
      title: 'Software & Error Handling',
      items: [
        { badge: 'i', badgeType: 'info', text: 'RSMSSB uses official computer-based testing software' },
        { badge: '✓', badgeType: 'ok', text: 'Backspace key is allowed to correct mistakes during typing session' },
        { badge: '✓', badgeType: 'ok', text: 'After completing passage, remaining time can be used for proofreading' },
        { badge: '✗', badgeType: 'warn', text: 'Candidates cannot retype completed text once 10-minute timer expires' },
        { badge: 'i', badgeType: 'info', text: 'Both typed text and efficiency tasks are evaluated automatically by software' },
        { badge: 'i', badgeType: 'info', text: 'Phase-II marks out of 100 are published alongside final merit list' }
      ]
    }
  },
  guidelines: {
    title: 'Important Guidelines',
    card1: {
      title: '✅ What is Allowed',
      items: [
        { badge: '✓', badgeType: 'ok', text: 'Using Backspace / Delete to correct mistakes during typing' },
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
        { badge: '✗', badgeType: 'warn', text: 'Switching keyboard layout or using unauthorized shortcut keys' },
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
      { num: 1, title: 'Accuracy first', text: 'Aim for 95%+ accuracy in both Hindi and English to maximize 50 marks' },
      { num: 2, title: 'Daily practice', text: '45–60 min daily split between typing and MS Office efficiency' },
      { num: 3, title: 'Touch typing', text: 'Learn DevLys 010 Remington keyboard layout thoroughly' },
      { num: 4, title: 'Target speed', text: 'Aim for 40 WPM Eng / 35 WPM Hin to secure maximum typing marks' },
      { num: 5, title: 'Mock tests', text: 'Practice full 40-minute Phase-II sessions regularly' }
    ],
    col2Title: 'Content & Keyboard Tips',
    col2Tips: [
      { num: 1, title: 'Read ahead', text: 'Train your eyes to read 1–2 words ahead while typing' },
      { num: 2, title: 'DevLys Code Keys', text: 'Practice DevLys 010 special Alt codes (Alt+0216, Alt+0161)' },
      { num: 3, title: 'Rhythm', text: 'Maintain a steady typing rhythm — avoid bursts followed by pauses' },
      { num: 4, title: 'MS Office Practice', text: 'Master MS Word paragraph formatting, tables, font styles, and margins' },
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
        { badge: '✓', badgeType: 'ok', text: 'Exemption must be claimed during application stage for Board verification' },
        { badge: 'i', badgeType: 'info', text: 'Error limit: PwBD candidates get relaxed speed thresholds' }
      ]
    },
    card2: {
      title: 'Other PwBD Categories',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Extra time: PwBD candidates eligible for scribe get 5 additional minutes per test' },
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
        { badge: '✗', badgeType: 'warn', text: 'Practicing typing speed while ignoring the 50-mark Efficiency test' },
        { badge: '✗', badgeType: 'warn', text: 'Looking at keyboard instead of screen/passage' },
        { badge: '✗', badgeType: 'warn', text: 'Not practicing Alt-code characters in DevLys 010 font' }
      ]
    },
    card2: {
      title: 'During Test',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Spending too much time correcting minor errors mid-way' },
        { badge: '✗', badgeType: 'warn', text: 'Retyping completed portions unnecessarily' },
        { badge: '✗', badgeType: 'warn', text: 'Failing to complete mandatory formatting tasks in Efficiency test' }
      ]
    },
    card3: {
      title: 'Mindset Mistakes',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Panicking after making initial errors — composure is key' },
        { badge: '✗', badgeType: 'warn', text: 'Not practicing MS Word formatting tasks before exam day' },
        { badge: '✗', badgeType: 'warn', text: 'Underestimating the importance of posture and hand position' }
      ]
    }
  },
  proTips: {
    title: 'Pro Tips for Success',
    tips: [
      { num: 1, title: 'Simulate exam conditions', text: "Practice full 40-minute Phase-II sessions covering Hindi, English, and MS Office" },
      { num: 2, title: 'Maximize Efficiency marks', text: 'Scoring 48+ out of 50 in MS Word/Excel efficiency is easier and boosts total score' },
      { num: 3, title: 'Correction strategy', text: 'Fix obvious large errors mid-passage — correct rest at end with remaining time' },
      { num: 4, title: 'Consistent WPM target', text: 'Achieving 40 WPM Eng / 35 WPM Hin earns maximum typing marks' },
      { num: 5, title: 'Know the passage type', text: 'Passages consist of Rajasthan state administrative notices and letters' },
      { num: 6, title: 'Start slow, finish strong', text: 'Build rhythm in first 1–2 minutes, then maintain steady pace through remaining 8 minutes' }
    ]
  },
  errorEvaluationRules: {
    title: 'Official RSMSSB Error Evaluation Rules (Full vs Half Mistakes)',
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
      q: 'Are RSMSSB LDC Phase-II typing marks added to final merit list?',
      a: 'Yes! Phase-II carries 100 Marks (25m Hindi typing + 25m English typing + 50m Efficiency test) which are added to written score for final rank.'
    },
    {
      tag: 'HINDI FONT',
      q: 'Which Hindi font is used for RSMSSB LDC typing test?',
      a: 'RSMSSB uses DevLys 010 / Kruti Dev 010 font with Remington Gail (typewriter) keyboard layout.'
    },
    {
      tag: 'EFFICIENCY TEST',
      q: 'What is evaluated in the 50-mark Efficiency Test?',
      a: 'The Efficiency Test evaluates practical formatting skills in MS Word and MS Excel, including tables, margins, header/footer, and paragraph styles.'
    },
    {
      tag: 'KEYBOARD & KEYS',
      q: 'Is Backspace key allowed during RSMSSB LDC typing test?',
      a: 'Yes, Backspace and Delete keys are allowed in official online computer-based software during the typing session.'
    },
    {
      tag: 'EXAM DURATION',
      q: 'What is the total duration of RSMSSB LDC Phase-II exam?',
      a: 'Total duration is 40 minutes split into 4 sessions: 10 min Hindi speed, 10 min English speed, and 20 min Efficiency test.'
    },
    {
      tag: 'EVALUATION RULES',
      q: 'How are marks awarded for typing speed in RSMSSB LDC?',
      a: 'Marks out of 25 are awarded based on net correct words typed over 10 minutes. Full Mistakes deduct 1.0 while Half Mistakes deduct 0.5.'
    }
  ],
  relatedTests: [
    { title: 'Rajasthan High Court', sub: '8000 KDPH / LDC', path: '/rajasthan-high-court-test' },
    { title: 'MP CPCT Test', sub: '7 Yrs Valid / MAP_IT', path: '/mp-cpct-test' },
    { title: 'UPSSSC JA Test', sub: '25 WPM / Kruti Dev', path: '/upsssc-ja-test' },
    { title: 'SSC CHSL Test', sub: '35 WPM / LDC DEO', path: '/ssc-chsl-test' },
    { title: 'Delhi Police HCM', sub: '25 Marks / Head Constable', path: '/delhi-police-hcm-test' }
  ],
  disclaimer: {
    text: 'Exam patterns, efficiency syllabus, and font rules are subject to change with each recruitment cycle. This page provides general guidance based on recent official RSMSSB LDC notifications.',
    officialUrl: 'https://rsmssb.rajasthan.gov.in',
    officialLabel: 'rsmssb.rajasthan.gov.in'
  }
};
