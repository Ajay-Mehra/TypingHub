import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const allahabadHighCourtData: ExamInfoData = {
  examName: 'Allahabad High Court Test',
  ...examUniqueCopy['allahabad-high-court-test'],
  overview: [
    'The <strong>Allahabad High Court Computer Knowledge & Typing Test</strong> is a mandatory, marks-bearing evaluation phase carrying <strong>50 Marks</strong> for Review Officer (RO), Assistant Review Officer (ARO), Computer Assistant, and Additional Private Secretary (APS) posts.',
    'Candidates are required to type an English legal passage of approximately <strong>500 words</strong> at a minimum speed of <strong>25 WPM</strong> within <strong>20 minutes</strong> on computer terminals. A minimum score of <strong>25 out of 50 Marks</strong> is strictly required to qualify.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Time Duration', value: '20 Minutes', sub: 'Fixed 20-minute computer-based court typing test' },
    { icon: '⌨️', label: 'Minimum Speed', value: '25 WPM (English)', sub: '500 words in 20 minutes (min 25 WPM)' },
    { icon: '🌐', label: 'Language', value: 'English Only', sub: 'High Court legal judgment & administrative content' },
    { icon: '🏆', label: 'Nature of Test', value: 'Marks-Bearing (50 Marks)', sub: 'Min 25 marks required to qualify; counts for rank' },
    { icon: '💻', label: 'Equipment', value: 'AHC / NTA Computers', sub: 'NTA-designated examination centers' },
    { icon: '📄', label: 'Passage Format', value: 'On-Screen / Printed Sheet', sub: '500 words English legal judgment text' },
    { icon: '🖊️', label: 'Typing Mode', value: 'Touch Typing', sub: '0.1 mark penalty per mistake' },
    { icon: '⚙️', label: 'Min Qualifying Marks', value: 'Min 25 / 50 Marks', sub: 'Must pass both 25 WPM speed & 25 marks threshold' }
  ],
  eligiblePosts: {
    title: 'Posts Requiring Allahabad High Court Test',
    posts: [
      'Review Officer (RO)',
      'Assistant Review Officer (ARO)',
      'Computer Assistant',
      'Additional Private Secretary (APS)',
      'Registry Junior Assistant'
    ],
    footerNote: 'AHC typing test score (50 Marks) is added to written Stage-I score (200 Marks) for total merit rank out of 250 Marks.'
  },
  qualifyingStandards: {
    title: 'Eligibility & Qualifying Standards',
    tableHeaders: ['Category', 'Min Speed Required', 'Status'],
    tableRows: [
      { category: 'UR (Unreserved)', requirement: 'Minimum 25 WPM (500 Words / 20 Min)', statusBadge: { text: 'Min 25 / 50 Marks', type: 'green' } },
      { category: 'EWS', requirement: 'Minimum 25 WPM (500 Words / 20 Min)', statusBadge: { text: 'Min 25 / 50 Marks', type: 'green' } },
      { category: 'OBC', requirement: 'Minimum 25 WPM (500 Words / 20 Min)', statusBadge: { text: 'Min 25 / 50 Marks', type: 'yellow' } },
      { category: 'SC / ST', requirement: 'Minimum 25 WPM (500 Words / 20 Min)', statusBadge: { text: 'Min 25 / 50 Marks', type: 'red' } },
      { category: 'PwBD (OH/VH)', requirement: 'Minimum 25 WPM (500 Words / 20 Min)', statusBadge: { text: '+5 min extra', type: 'blue' } }
    ],
    tableFooter: 'Each mistake incurs 0.1 mark penalty. Scoring below 25 WPM or under 25 marks leads to disqualification.',
    notes: [
      { text: 'Typing test score (50 Marks) is added to Stage-I written score (200 Marks) for final merit rank', isWarning: false },
      { text: 'Candidates must achieve minimum 25 WPM speed over 20 minutes (500 words text)', isWarning: false },
      { text: 'Candidates can use remaining time to review and correct mistakes with Backspace', isWarning: false },
      { text: 'Each error (spelling, omission, punctuation) deducts 0.1 marks from total 50 marks', isWarning: false },
      { text: 'Scoring below 25 out of 50 marks results in immediate disqualification', isWarning: true },
      { text: 'Failing speed or marks threshold disqualifies candidate from interview round', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Test Pattern — How Allahabad High Court Test is Conducted',
    card1: {
      title: 'Step-by-Step Process',
      items: [
        { badge: '1', badgeType: 'info', text: 'Candidate is seated at an NTA / AHC designated computer terminal' },
        { badge: '2', badgeType: 'info', text: 'Login credentials and password are provided by invigilator' },
        { badge: '3', badgeType: 'info', text: 'Personal details shown on screen — candidate must verify and click CONFIRM' },
        { badge: '4', badgeType: 'info', text: 'An English legal passage (500 words) is displayed on screen or printed sheet' },
        { badge: '5', badgeType: 'info', text: 'Timer starts — candidate types the legal text in text box within 20 minutes' },
        { badge: '6', badgeType: 'info', text: 'After 20 minutes, software auto-locks and evaluates net WPM and error marks' }
      ]
    },
    card2: {
      title: 'Software & Error Handling',
      items: [
        { badge: 'i', badgeType: 'info', text: 'NTA / AHC uses official computer-based evaluation software' },
        { badge: '✓', badgeType: 'ok', text: 'Backspace and delete keys are allowed to correct errors during test' },
        { badge: '✓', badgeType: 'ok', text: 'After completing passage, remaining time can be used for proofreading' },
        { badge: '✗', badgeType: 'warn', text: 'Candidates cannot retype completed text once 20-minute timer expires' },
        { badge: 'i', badgeType: 'info', text: 'Both typed text and mistakes are evaluated automatically by algorithm' },
        { badge: 'i', badgeType: 'info', text: 'Marks out of 50 are published alongside Stage-I results' }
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
      { num: 1, title: 'Accuracy first', text: 'Aim for 98%+ accuracy to prevent 0.1 mark deductions per mistake' },
      { num: 2, title: 'Daily practice', text: '30–45 min daily is more effective than occasional long sessions' },
      { num: 3, title: 'Touch typing', text: 'Learn home row position and avoid looking at the keyboard' },
      { num: 4, title: 'Target speed', text: 'Aim for 40 WPM to comfortably qualify under 20-minute duration' },
      { num: 5, title: 'Mock tests', text: 'Practice full 20-minute timed 500-word sessions regularly' }
    ],
    col2Title: 'Content & Keyboard Tips',
    col2Tips: [
      { num: 1, title: 'Read ahead', text: 'Train your eyes to read 1–2 words ahead while typing' },
      { num: 2, title: 'Legal Terminology', text: 'Practice AHC judgments, legal terms, citations, and section numbers' },
      { num: 3, title: 'Rhythm', text: 'Maintain a steady typing rhythm — avoid bursts followed by pauses' },
      { num: 4, title: 'Familiar content', text: 'Practice with Allahabad High Court orders and legal petitions' },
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
        { badge: '✗', badgeType: 'warn', text: 'Not practicing on 20-minute 500-word legal passages before exam day' },
        { badge: '✗', badgeType: 'warn', text: 'Underestimating the importance of posture and hand position' }
      ]
    }
  },
  proTips: {
    title: 'Pro Tips for Success',
    tips: [
      { num: 1, title: 'Simulate exam conditions', text: "Practice 20-min timed 500-word legal passages — don't just do short drills" },
      { num: 2, title: 'Target 45+ marks score', text: 'Typing 40+ WPM with 98% accuracy yields top marks towards final rank out of 250' },
      { num: 3, title: 'Correction strategy', text: 'Fix obvious large errors mid-passage — correct rest at end with remaining time' },
      { num: 4, title: 'Consistent WPM target', text: 'Aim for 35–40 WPM to comfortably pass under 20-minute duration' },
      { num: 5, title: 'Know the passage type', text: 'Passages consist of Allahabad High Court judgments, statutes, and petitions' },
      { num: 6, title: 'Start slow, finish strong', text: 'Build rhythm in first 2 minutes, then maintain steady pace through remaining 18 minutes' }
    ]
  },
  errorEvaluationRules: {
    title: 'Official Allahabad High Court Error Evaluation Rules (Full vs Half Mistakes)',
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
      q: 'Are Allahabad High Court RO/ARO typing test marks added to final merit list?',
      a: 'Yes! The typing test carries 50 Marks. A minimum of 25 marks is required to qualify, and marks directly add to your Stage-I score for merit rank.'
    },
    {
      tag: 'SPEED WPM',
      q: 'What is the required typing speed for Allahabad High Court RO/ARO?',
      a: 'The requirement is 25 WPM in English over a 20-minute test duration (500 words passage).'
    },
    {
      tag: 'ERROR DEDUCTION',
      q: 'How are mistakes penalized in Allahabad High Court typing test?',
      a: 'Each mistake (spelling, omission, punctuation, extra word) incurs a deduction of 0.1 marks from total 50 marks.'
    },
    {
      tag: 'KEYBOARD & KEYS',
      q: 'Is Backspace key allowed during Allahabad High Court typing test?',
      a: 'Yes, Backspace and Delete keys are fully allowed in the software interface during the 20-minute test.'
    },
    {
      tag: 'MINIMUM MARKS',
      q: 'What is the minimum qualifying score in Allahabad High Court typing test?',
      a: 'Candidates must score at least 25 out of 50 marks AND achieve minimum 25 WPM speed to qualify.'
    },
    {
      tag: 'EVALUATION RULES',
      q: 'How are marks awarded for typing speed in Allahabad High Court?',
      a: 'Software evaluates net typing speed and accuracy. Full Mistakes deduct 1.0 while Half Mistakes deduct 0.5.'
    }
  ],
  relatedTests: [
    { title: 'Supreme Court JCA', sub: '35 WPM / 50 Marks', path: '/supreme-court-jca-test' },
    { title: 'Delhi High Court SPA', sub: '40 WPM / Legal', path: '/delhi-high-court-test' },
    { title: 'Patna High Court Test', sub: '30 WPM / Court', path: '/patna-high-court-test' },
    { title: 'UPSSSC JA Test', sub: '25 WPM / Kruti Dev', path: '/upsssc-ja-test' },
    { title: 'District Court Clerk', sub: '30 WPM / Judicial', path: '/district-court-test' }
  ],
  disclaimer: {
    text: 'Exam patterns, speed requirements, and marking schemes are subject to change with each recruitment cycle. Always refer to official Allahabad High Court notifications.',
    officialUrl: 'https://allahabadhighcourt.in',
    officialLabel: 'allahabadhighcourt.in'
  }
};
