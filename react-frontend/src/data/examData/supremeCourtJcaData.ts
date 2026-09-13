import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const supremeCourtJcaData: ExamInfoData = {
  examName: 'Supreme Court JCA Test',
  ...examUniqueCopy['supreme-court-jca-test'],
  overview: [
    'The <strong>Supreme Court Junior Court Assistant (JCA) Typing Test</strong> is a critical, marks-bearing evaluation conducted as part of the recruitment process. Unlike qualifying-only exams, your performance in the JCA typing test directly contributes to your score out of <strong>50 Marks</strong> and final merit ranking.',
    'Candidates are required to type an official English legal passage of approximately 350 words at a minimum speed of <strong>35 WPM</strong> within <strong>10 minutes</strong> on computer terminals with a maximum permissible error limit of <strong>3%</strong>.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Time Duration', value: '10 Minutes', sub: 'Fixed 10-minute computer-based test' },
    { icon: '⌨️', label: 'Minimum Speed', value: '35 WPM', sub: 'Approx. 10,500 KDPH equivalent speed' },
    { icon: '🌐', label: 'Language', value: 'English Only', sub: 'Legal passage provided in English only' },
    { icon: '🏆', label: 'Nature of Test', value: 'Marks-Bearing (50 Marks)', sub: 'Min 25 marks required to qualify; counts for merit' },
    { icon: '💻', label: 'Equipment', value: 'SCI Computers', sub: 'Court-provided computer terminals' },
    { icon: '📄', label: 'Passage Format', value: 'On-Screen / Printed', sub: 'Legal judgments, court orders, and formal text' },
    { icon: '🖊️', label: 'Typing Mode', value: 'Touch Typing', sub: 'High accuracy essential to stay under 3% error limit' },
    { icon: '⚙️', label: 'Evaluation Method', value: 'Automated Scoring', sub: 'Software calculates net speed & error marks' }
  ],
  eligiblePosts: {
    title: 'Posts Requiring Supreme Court Typing Test',
    posts: [
      'Junior Court Assistant (JCA)',
      'Court Master (Typing Cadre)',
      'Senior Personal Assistant (SPA)',
      'Personal Assistant (PA)',
      'Court Stenographer'
    ],
    footerNote: 'JCA typing test score carries 50 marks. Scoring higher WPM (45+ WPM) yields maximum marks for final merit selection.'
  },
  qualifyingStandards: {
    title: 'Eligibility & Qualifying Standards',
    tableHeaders: ['Category', 'Max Error Allowed (%)', 'Status'],
    tableRows: [
      { category: 'UR (Unreserved)', requirement: 'Up to 3% of total words typed', statusBadge: { text: '~10 errors max', type: 'green' } },
      { category: 'EWS', requirement: 'Up to 3% of total words typed', statusBadge: { text: '~10 errors max', type: 'green' } },
      { category: 'OBC', requirement: 'Up to 3% of total words typed', statusBadge: { text: '~10 errors max', type: 'yellow' } },
      { category: 'SC / ST', requirement: 'Up to 3% of total words typed', statusBadge: { text: '~10 errors max', type: 'red' } },
      { category: 'PwBD (OH/VH)', requirement: 'Up to 3% of total words typed', statusBadge: { text: '+5 min extra', type: 'blue' } }
    ],
    tableFooter: 'Error limit is strictly 3% for all categories. Min qualifying score is 25 out of 50 marks.',
    notes: [
      { text: 'Qualifying standards require both minimum 35 WPM speed and min 25/50 marks', isWarning: false },
      { text: 'Errors above 3% result in immediate reduction of marks below 25 qualification threshold', isWarning: false },
      { text: 'Candidates can use remaining time to review and correct mistakes with Backspace', isWarning: false },
      { text: 'Higher net speed with zero errors awards maximum 50 marks towards final rank', isWarning: false },
      { text: 'Marks ARE added to written exam score to determine final recruitment merit list', isWarning: true },
      { text: 'Failing to reach 25 marks results in immediate disqualification from interview round', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Test Pattern — How JCA Test is Conducted',
    card1: {
      title: 'Step-by-Step Process',
      items: [
        { badge: '1', badgeType: 'info', text: 'Candidate is seated at a Supreme Court designated computer terminal' },
        { badge: '2', badgeType: 'info', text: 'Login credentials and password are provided by invigilator' },
        { badge: '3', badgeType: 'info', text: 'Personal details shown on screen — candidate must verify and click CONFIRM' },
        { badge: '4', badgeType: 'info', text: 'An English legal passage (~350 words) is displayed on screen' },
        { badge: '5', badgeType: 'info', text: 'Timer starts — candidate types the legal text in text box below within 10 minutes' },
        { badge: '6', badgeType: 'info', text: 'After 10 minutes, software auto-locks and evaluates net WPM and error marks' }
      ]
    },
    card2: {
      title: 'Software & Error Handling',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Supreme Court uses custom automated evaluation software' },
        { badge: '✓', badgeType: 'ok', text: 'Backspace and delete keys are allowed to correct errors during test' },
        { badge: '✓', badgeType: 'ok', text: 'After completing passage, remaining time can be used for proofreading' },
        { badge: '✗', badgeType: 'warn', text: 'Candidates cannot retype completed text once 10-minute timer expires' },
        { badge: 'i', badgeType: 'info', text: 'Both typed text and mistakes are evaluated automatically by algorithm' },
        { badge: 'i', badgeType: 'info', text: 'Marks out of 50 are published alongside computer knowledge test results' }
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
      { num: 1, title: 'Accuracy first', text: 'Aim for less than 2% errors to secure 45+ marks out of 50' },
      { num: 2, title: 'Daily practice', text: '30–45 min daily is more effective than occasional long sessions' },
      { num: 3, title: 'Touch typing', text: 'Learn home row position and avoid looking at the keyboard' },
      { num: 4, title: 'Target speed', text: 'Aim for 45–50 WPM to comfortably qualify under exam pressure' },
      { num: 5, title: 'Mock tests', text: 'Practice full 10-minute timed sessions regularly' }
    ],
    col2Title: 'Content & Keyboard Tips',
    col2Tips: [
      { num: 1, title: 'Read ahead', text: 'Train your eyes to read 1–2 words ahead while typing' },
      { num: 2, title: 'Special characters', text: 'Practice legal terms, section numbers, quotes, and punctuation' },
      { num: 3, title: 'Rhythm', text: 'Maintain a steady typing rhythm — avoid bursts followed by pauses' },
      { num: 4, title: 'Familiar content', text: 'Practice with Supreme Court judgments and legal petitions' },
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
        { badge: 'i', badgeType: 'info', text: 'Exemption available for candidates submitting medical physical incapacity certificate' },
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
        { badge: '✗', badgeType: 'warn', text: 'Skipping legal punctuation and section numbers during practice' }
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
        { badge: '✗', badgeType: 'warn', text: 'Not practicing on legal judgment passages before exam day' },
        { badge: '✗', badgeType: 'warn', text: 'Underestimating the importance of posture and hand position' }
      ]
    }
  },
  proTips: {
    title: 'Pro Tips for Success',
    tips: [
      { num: 1, title: 'Simulate exam conditions', text: "Practice with 10-min timed legal passages — don't just do casual drills" },
      { num: 2, title: 'Error budget', text: 'At 350 words, you can afford max ~10 errors for 3% limit. Keep accuracy above 97%' },
      { num: 3, title: 'Correction strategy', text: 'Fix obvious large errors mid-passage — correct rest at end with remaining time' },
      { num: 4, title: 'Consistent WPM target', text: 'Achieving 45 WPM with 98% accuracy earns top marks towards merit list' },
      { num: 5, title: 'Know the passage type', text: 'SCI passages contain legal terminology, court citations, and act section numbers' },
      { num: 6, title: 'Start slow, finish strong', text: 'Build rhythm in first 1–2 minutes, then maintain steady pace through remaining 8 minutes' }
    ]
  },
  errorEvaluationRules: {
    title: 'Official Supreme Court Error Evaluation Rules (Full vs Half Mistakes)',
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
      q: 'Are Supreme Court JCA typing test marks added to final merit list?',
      a: 'Yes! Unlike qualifying-only exams, the JCA typing test carries 50 marks. A minimum of 25 marks is required to pass, and higher scores (45+ WPM) directly boost your overall rank.'
    },
    {
      tag: 'SPEED WPM',
      q: 'What is the minimum required typing speed for Supreme Court JCA?',
      a: 'The minimum required typing speed is 35 WPM in English over a 10-minute duration (~350 words / 10,500 KDPH equivalent).'
    },
    {
      tag: 'ERROR LIMIT',
      q: 'What is the maximum permissible error percentage for JCA test?',
      a: 'The maximum permissible error limit is strictly 3% of total words typed. Exceeding 3% errors results in score deduction below qualifying threshold.'
    },
    {
      tag: 'KEYBOARD & KEYS',
      q: 'Is Backspace key allowed during Supreme Court JCA typing test?',
      a: 'Yes, Backspace and Delete keys are fully allowed in the software. Candidates can move the cursor to correct errors anytime during the 10-minute test.'
    },
    {
      tag: 'PASSAGE CONTENT',
      q: 'What type of passages are given in Supreme Court JCA typing test?',
      a: 'Passages consist of formal legal judgments, court orders, petitions, and legal terminology requiring precise punctuation and capitalization.'
    },
    {
      tag: 'EVALUATION RULES',
      q: 'How are mistakes evaluated in Supreme Court JCA typing test?',
      a: 'Software evaluates net speed and accuracy. Full Mistakes (omissions, substitutions, additions) incur 1.0 penalty while Half Mistakes (spacing, punctuation, spelling) incur 0.5 penalty.'
    }
  ],
  relatedTests: [
    { title: 'Delhi High Court SPA', sub: '40 WPM / Legal', path: '/delhi-high-court-test' },
    { title: 'Patna High Court Test', sub: '30 WPM / Court', path: '/patna-high-court-test' },
    { title: 'SSC CGL DEST', sub: '2000 KDPH / Govt', path: '/ssc-cgl-test' },
    { title: 'District Court Clerk', sub: '30 WPM / Judicial', path: '/district-court-test' },
    { title: 'Allahabad High Court', sub: '25 WPM / 50 Marks', path: '/allahabad-high-court-test' }
  ],
  disclaimer: {
    text: 'Exam patterns, qualifying marks, and error allowances are subject to change with each recruitment cycle. This page provides general guidance based on recent official Supreme Court of India JCA notifications.',
    officialUrl: 'https://main.sci.gov.in',
    officialLabel: 'main.sci.gov.in'
  }
};
