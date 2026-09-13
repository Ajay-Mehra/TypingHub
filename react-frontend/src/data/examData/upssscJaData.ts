import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const upssscJaData: ExamInfoData = {
  examName: 'UPSSSC Junior Assistant Test',
  ...examUniqueCopy['upsssc-junior-assistant-test'],
  overview: [
    'The <strong>UPSSSC Junior Assistant Typing Test</strong> is a mandatory qualifying examination conducted by UPSSSC for Junior Assistant and Clerk posts in Uttar Pradesh state government departments.',
    'Candidates must qualify BOTH <strong>Hindi typing at 25 WPM</strong> (5 minutes) and <strong>English typing at 30 WPM</strong> (5 minutes) in the same exam session. Hindi typing allows choice between <strong>Kruti Dev 010</strong> (Remington) and <strong>Mangal</strong> (Inscript) fonts.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Time Duration', value: '5 Min Hin + 5 Min Eng', sub: '5-minute test for Hindi, 5-minute test for English' },
    { icon: '⌨️', label: 'Minimum Speed', value: '25 WPM (Hin) & 30 WPM (Eng)', sub: 'Must pass BOTH languages to qualify' },
    { icon: '🌐', label: 'Hindi Fonts Allowed', value: 'Kruti Dev 010 & Mangal', sub: 'Kruti Dev (Remington) / Mangal (Inscript)' },
    { icon: '🏆', label: 'Nature of Test', value: 'Qualifying Only', sub: 'No marks added to written score — pass/fail' },
    { icon: '💻', label: 'Equipment', value: 'UPSSSC Computers', sub: 'Commission-provided computer terminals' },
    { icon: '📄', label: 'Passage Format', value: 'Split-Screen (On-Screen)', sub: 'Passage on top, typing box below' },
    { icon: '🖊️', label: 'Backspace Rule', value: 'Two-Word Backspace Limit', sub: 'Backspace restricted to current & previous word' },
    { icon: '⚙️', label: 'Free Mistakes', value: '5 Free Mistakes Allowed', sub: 'Penalty applied after 5 initial errors' }
  ],
  eligiblePosts: {
    title: 'Posts Requiring UPSSSC Typing Test',
    posts: [
      'Junior Assistant (Kanishth Sahayak)',
      'Junior Clerk (State Departments)',
      'Assistant Grade-III (UP Govt)',
      'Revenue Board Clerks',
      'Panchayati Raj Junior Assistants'
    ],
    footerNote: 'UPSSSC requires qualifying BOTH Hindi (25 WPM) and English (30 WPM) in the same session.'
  },
  qualifyingStandards: {
    title: 'Eligibility & Qualifying Standards',
    tableHeaders: ['Language Section', 'Min Net Speed Required', 'Status'],
    tableRows: [
      { category: 'Hindi Typing (Kruti Dev / Mangal)', requirement: 'Minimum 25 Net WPM (5 Min)', statusBadge: { text: 'Must PassBoth', type: 'green' } },
      { category: 'English Typing (Standard QWERTY)', requirement: 'Minimum 30 Net WPM (5 Min)', statusBadge: { text: 'Must PassBoth', type: 'green' } },
      { category: 'Free Mistakes Allowance', requirement: 'First 5 Mistakes Forgiven', statusBadge: { text: '5 Free Errors', type: 'yellow' } },
      { category: 'Error Penalty', requirement: '5 Words Deducted Per Extra Error', statusBadge: { text: 'Penalty Applied', type: 'red' } },
      { category: 'Overall Result', requirement: 'Qualify Both Languages', statusBadge: { text: 'Pass / Fail', type: 'blue' } }
    ],
    tableFooter: 'Failing either Hindi or English typing section results in complete disqualification.',
    notes: [
      { text: 'Qualifying standards require passing both Hindi (25 WPM) and English (30 WPM) tests', isWarning: false },
      { text: 'Candidates can select Kruti Dev 010 (Remington) or Mangal (Inscript) for Hindi', isWarning: false },
      { text: 'Backspace is restricted to current word and immediately preceding word only', isWarning: false },
      { text: 'First 5 mistakes carry no penalty; 5-word penalty applied per extra error', isWarning: false },
      { text: 'Marks are NOT awarded — it is purely qualifying in nature', isWarning: true },
      { text: 'Failing either language results in immediate disqualification from recruitment', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Test Pattern — How UPSSSC Test is Conducted',
    card1: {
      title: 'Step-by-Step Process',
      items: [
        { badge: '1', badgeType: 'info', text: 'Candidate is seated at a UPSSSC designated computer terminal' },
        { badge: '2', badgeType: 'info', text: 'Login credentials and password are provided by invigilator' },
        { badge: '3', badgeType: 'info', text: 'Hindi typing test starts — 5 minutes duration on Kruti Dev 010 or Mangal font' },
        { badge: '4', badgeType: 'info', text: 'Short 2-minute break after Hindi typing session finishes' },
        { badge: '5', badgeType: 'info', text: 'English typing test starts — 5 minutes duration on standard QWERTY' },
        { badge: '6', badgeType: 'info', text: 'Software auto-locks after 5 minutes and evaluates net WPM for both languages' }
      ]
    },
    card2: {
      title: 'Software & Error Handling',
      items: [
        { badge: 'i', badgeType: 'info', text: 'UPSSSC uses proprietary split-screen computer-based software' },
        { badge: '✓', badgeType: 'ok', text: 'Backspace allowed for current word and one preceding word only' },
        { badge: '✓', badgeType: 'ok', text: 'First 5 mistakes are forgiven without deducting score points' },
        { badge: '✗', badgeType: 'warn', text: 'Text gets locked once you move past two preceding words' },
        { badge: 'i', badgeType: 'info', text: 'Both typed text and mistakes are evaluated automatically by software' },
        { badge: 'i', badgeType: 'info', text: 'Result is declared as Qualified / Not Qualified on the spot' }
      ]
    }
  },
  guidelines: {
    title: 'Important Guidelines',
    card1: {
      title: '✅ What is Allowed',
      items: [
        { badge: '✓', badgeType: 'ok', text: 'Using Backspace for current word and previous word' },
        { badge: '✓', badgeType: 'ok', text: 'Choosing Kruti Dev 010 or Mangal Inscript for Hindi typing' },
        { badge: '✓', badgeType: 'ok', text: 'Requesting invigilator help for login or technical issues' },
        { badge: '✓', badgeType: 'ok', text: 'Requesting PwBD accommodations (scribe / extra time) if pre-approved' },
        { badge: '✓', badgeType: 'ok', text: 'Taking a short practice trial session before actual test starts' }
      ]
    },
    card2: {
      title: '❌ What is NOT Allowed',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Using personal laptops, keyboards, or external devices' },
        { badge: '✗', badgeType: 'warn', text: 'Backspacing past two preceding words once text moves forward' },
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
      { num: 1, title: 'Accuracy first', text: 'Aim for less than 5 mistakes to stay within free mistakes limit' },
      { num: 2, title: 'Daily practice', text: '30–45 min daily for both Hindi and English is essential' },
      { num: 3, title: 'Touch typing', text: 'Learn Kruti Dev 010 / Mangal finger placement thoroughly' },
      { num: 4, title: 'Target speed', text: 'Aim for 35 WPM Eng / 30 WPM Hin for safe qualification' },
      { num: 5, title: 'Mock tests', text: 'Practice full 5-minute timed sessions for both languages' }
    ],
    col2Title: 'Content & Keyboard Tips',
    col2Tips: [
      { num: 1, title: 'Read ahead', text: 'Train your eyes to read 1–2 words ahead while typing' },
      { num: 2, title: 'Kruti Dev Codes', text: 'Practice Kruti Dev special code characters (Alt+0161, Alt+0216)' },
      { num: 3, title: 'Rhythm', text: 'Maintain a steady typing rhythm — avoid bursts followed by pauses' },
      { num: 4, title: 'Familiar content', text: 'Practice with UP government notifications and official letters' },
      { num: 5, title: 'Error correction', text: 'Practice two-word backspace rule to avoid getting locked out' }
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
        { badge: '✓', badgeType: 'ok', text: 'Verify selected Hindi font (Kruti Dev / Mangal) before starting' },
        { badge: '✗', badgeType: 'warn', text: 'Do not carry mobile phones, smart watches, or electronic gadgets' }
      ]
    },
    card2: {
      title: 'During the Test',
      items: [
        { badge: '✓', badgeType: 'ok', text: 'Verify your personal details on screen carefully before clicking CONFIRM' },
        { badge: '✓', badgeType: 'ok', text: 'Maintain proper posture — feet flat, back straight, wrists relaxed' },
        { badge: '✓', badgeType: 'ok', text: 'Type continuously — use remaining time to fix errors in current/prev word' },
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
        { badge: '✓', badgeType: 'ok', text: 'Exemption must be claimed during application stage for UPSSSC verification' },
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
        { badge: '✗', badgeType: 'warn', text: 'Not practicing Alt-code special characters in Kruti Dev 010' }
      ]
    },
    card2: {
      title: 'During Test',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Trying to backspace past two preceding words after moving forward' },
        { badge: '✗', badgeType: 'warn', text: 'Retyping completed portions unnecessarily' },
        { badge: '✗', badgeType: 'warn', text: 'Not confirming selected Hindi font before test starts' }
      ]
    },
    card3: {
      title: 'Mindset Mistakes',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Panicking after making initial errors — composure is key' },
        { badge: '✗', badgeType: 'warn', text: 'Not practicing two-word backspace software rule before exam' },
        { badge: '✗', badgeType: 'warn', text: 'Underestimating the importance of posture and hand position' }
      ]
    }
  },
  proTips: {
    title: 'Pro Tips for Success',
    tips: [
      { num: 1, title: 'Simulate exam conditions', text: "Practice 5-min timed tests for BOTH Hindi and English in the same session" },
      { num: 2, title: 'Master two-word backspace rule', text: 'Practice on software enforcing two-word backspace lockout so you do not get stuck' },
      { num: 3, title: 'Correction strategy', text: 'Fix errors in current/prev word immediately before moving 3 words ahead' },
      { num: 4, title: 'Consistent WPM target', text: 'Aim for 35 WPM Eng / 30 WPM Hin to comfortably pass under 5-minute pressure' },
      { num: 5, title: 'Know the passage type', text: 'UPSSSC passages consist of UP administrative notices, letters, and policy text' },
      { num: 6, title: 'Start slow, finish strong', text: 'Build rhythm in first 30 seconds, then maintain steady pace through remaining 4.5 minutes' }
    ]
  },
  errorEvaluationRules: {
    title: 'Official UPSSSC Error Evaluation Rules (Full vs Half Mistakes)',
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
      q: 'What is the required typing speed for UPSSSC Junior Assistant?',
      a: 'Candidates must pass BOTH Hindi typing at 25 WPM (5 minutes) and English typing at 30 WPM (5 minutes) in the same session.'
    },
    {
      tag: 'HINDI FONTS',
      q: 'Which Hindi fonts are allowed in UPSSSC Junior Assistant test?',
      a: 'Candidates can choose between Kruti Dev 010 (Remington layout) or Mangal (Inscript layout) for Hindi typing.'
    },
    {
      tag: 'BACKSPACE RULE',
      q: 'What is the two-word backspace rule in UPSSSC typing test?',
      a: 'Backspace is allowed only for the current word and the immediately preceding word. Text is locked once you move 3 words ahead.'
    },
    {
      tag: 'FREE MISTAKES',
      q: 'How many free mistakes are allowed in UPSSSC typing test?',
      a: 'First 5 mistakes are forgiven without penalty. For subsequent errors, a penalty of 5 words per mistake is deducted.'
    },
    {
      tag: 'MERIT & MARKS',
      q: 'Are UPSSSC typing test marks added to final merit list?',
      a: 'No, the UPSSSC typing test is purely qualifying in nature. Passing both Hindi and English typing is mandatory.'
    },
    {
      tag: 'EVALUATION RULES',
      q: 'How are mistakes evaluated in UPSSSC typing test?',
      a: 'Software evaluates net speed. Full Mistakes (omissions, substitutions, additions) incur 1.0 penalty while Half Mistakes incur 0.5 penalty.'
    }
  ],
  relatedTests: [
    { title: 'MP CPCT Test', sub: '7 Yrs Valid / MAP_IT', path: '/mp-cpct-test' },
    { title: 'RSMSSB LDC Test', sub: '100 Marks / Rajasthan', path: '/rsmssb-ldc-test' },
    { title: 'SSC CHSL Test', sub: '35 WPM / LDC DEO', path: '/ssc-chsl-test' },
    { title: 'Allahabad High Court', sub: '25 WPM / 50 Marks', path: '/allahabad-high-court-test' },
    { title: 'EPFO SSA Test', sub: '10,500 KDPH / NTA', path: '/epfo-ssa-test' }
  ],
  disclaimer: {
    text: 'Exam patterns, font options, and software rules are subject to change with each recruitment cycle. This page provides general guidance based on recent official UPSSSC Junior Assistant notifications.',
    officialUrl: 'https://upsssc.gov.in',
    officialLabel: 'upsssc.gov.in'
  }
};
