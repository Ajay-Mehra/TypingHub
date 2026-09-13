import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const sscCglData: ExamInfoData = {
  examName: 'SSC CGL DEST',
  ...examUniqueCopy['ssc-cgl-test'],
  overview: [
    'The <strong>Data Entry Speed Test (DEST)</strong> is a mandatory skill-based qualifying round conducted in SSC CGL Tier-2 (Paper-I, Module-II, Section-III). It carries no marks toward final merit, but qualifying it is mandatory for posts such as Tax Assistant (CBDT & CBIC), Central Bureau of Narcotics Sub-Inspector, and other clerical cadres.',
    'Candidates are required to type an official English passage of approximately <strong>2,000 key depressions</strong> within <strong>15 minutes</strong> on SSC-provided computers using official examination software.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Time Duration', value: '15 Minutes', sub: 'Fixed — no extension for general candidates' },
    { icon: '⌨️', label: 'Key Depressions', value: '~2000 Keys', sub: 'Approx. 8000 KDPH (26.6 WPM equivalent)' },
    { icon: '🌐', label: 'Language', value: 'English', sub: 'Passage provided in English only' },
    { icon: '🏆', label: 'Nature', value: 'Qualifying Only', sub: 'No marks awarded — pass/fail basis' },
    { icon: '💻', label: 'Equipment', value: 'SSC Computers', sub: 'Commission-provided systems only' },
    { icon: '📄', label: 'Passage Type', value: 'On-Screen Passage', sub: 'Typed from on-screen displayed text' },
    { icon: '🖊️', label: 'Typing Mode', value: 'Touch Typing', sub: 'All fingers recommended — no specific requirement' },
    { icon: '⚙️', label: 'Software', value: 'SSC Official Software', sub: 'NIC-developed custom application' }
  ],
  eligiblePosts: {
    title: 'Posts Requiring DEST',
    posts: [
      'Tax Assistant — CBDT',
      'Tax Assistant — CBIC',
      'Sub-Inspector — Central Bureau of Narcotics',
      'Junior Statistical Officer (JSO)',
      'Statistical Investigator Gr. II',
      'Compiler — RGI',
      'Junior Accountant'
    ],
    footerNote: 'Posts requiring CPT (not DEST): ASO in CSS, MEA, SFIO, AFHQ, IB, Intelligence Bureau, etc.'
  },
  qualifyingStandards: {
    title: 'Eligibility & Qualifying Standards',
    tableHeaders: ['Category', 'Max Error Allowed (%)', 'Status'],
    tableRows: [
      { category: 'UR (Unreserved)', requirement: 'Up to 20% of key depressions', statusBadge: { text: '~400 errors max', type: 'green' } },
      { category: 'OBC / EWS', requirement: 'Up to 25% of key depressions', statusBadge: { text: '~500 errors max', type: 'yellow' } },
      { category: 'SC / ST', requirement: 'Up to 30% of key depressions', statusBadge: { text: '~600 errors max', type: 'red' } },
      { category: 'PwBD (OH/VH)', requirement: 'Up to 30% of key depressions', statusBadge: { text: '+5 min extra', type: 'blue' } }
    ],
    tableFooter: 'Error % is calculated on total key depressions in the passage (~2000). Standards may vary based on total qualified candidates and available vacancies.',
    notes: [
      { text: 'Qualifying standards are set based on overall candidate performance and vacancy count', isWarning: false },
      { text: "Standards will not be set below SSC's minimum prescribed error limits", isWarning: false },
      { text: 'Candidates can use remaining time to correct errors — no need to retype', isWarning: false },
      { text: 'Only net key depressions (correct) are counted for qualifying', isWarning: false },
      { text: 'Marks are NOT awarded — it is purely qualifying in nature', isWarning: true },
      { text: 'Candidates who do not appear for DEST will be disqualified', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Test Pattern — How DEST is Conducted',
    card1: {
      title: 'Step-by-Step Process',
      items: [
        { badge: '1', badgeType: 'info', text: 'Candidate is seated at an SSC-provided computer terminal' },
        { badge: '2', badgeType: 'info', text: 'Login credentials are provided by invigilator' },
        { badge: '3', badgeType: 'info', text: 'Personal details shown on screen — candidate must verify and click CONFIRM' },
        { badge: '4', badgeType: 'info', text: 'An English passage (~2000 key depressions) is displayed on screen' },
        { badge: '5', badgeType: 'info', text: 'Timer starts — candidate types the passage within 15 minutes' },
        { badge: '6', badgeType: 'info', text: 'After 15 minutes, the software auto-locks and evaluates net key depressions' }
      ]
    },
    card2: {
      title: 'Software & Error Handling',
      items: [
        { badge: 'i', badgeType: 'info', text: 'SSC uses NIC-developed proprietary software — similar to standard typing software' },
        { badge: '✓', badgeType: 'ok', text: 'Backspace and delete keys are allowed to correct errors' },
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
      { num: 1, title: 'Accuracy first', text: 'Aim for less than 5% errors before trying to increase speed' },
      { num: 2, title: 'Daily practice', text: '30–45 min daily is more effective than occasional long sessions' },
      { num: 3, title: 'Touch typing', text: 'Learn home row position and avoid looking at the keyboard' },
      { num: 4, title: 'Target speed', text: 'Aim for 35–40 WPM for comfortable qualification' },
      { num: 5, title: 'Mock tests', text: 'Practice full 15-minute timed sessions regularly' }
    ],
    col2Title: 'Content & Keyboard Tips',
    col2Tips: [
      { num: 1, title: 'Read ahead', text: 'Train your eyes to read 1–2 words ahead while typing' },
      { num: 2, title: 'Special characters', text: 'Practice commas, full stops, apostrophes, and capital letters' },
      { num: 3, title: 'Rhythm', text: 'Maintain a steady typing rhythm — avoid bursts followed by pauses' },
      { num: 4, title: 'Familiar content', text: 'Practice with government-style passages — similar to actual DEST content' },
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
        { badge: 'i', badgeType: 'info', text: 'Exemption from DEST available for candidates submitting medical physical incapacity certificate' },
        { badge: '✓', badgeType: 'ok', text: 'Exemption must be claimed during application stage for Commission verification' },
        { badge: 'i', badgeType: 'info', text: 'Error limit: PwBD (OH) candidates get up to 30% error allowance' }
      ]
    },
    card2: {
      title: 'Other PwBD Categories',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Extra time: PwBD candidates eligible for scribe get 5 additional minutes in DEST' },
        { badge: 'i', badgeType: 'info', text: 'Passage readers provided for VH candidates during DEST' },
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
      { num: 1, title: 'Simulate exam conditions', text: "Practice with 15-min timed tests using similar software — don't just do short drills" },
      { num: 2, title: 'Error budget', text: 'At 2000 key depressions, UR candidates can afford ~400 errors. Know your budget and type confidently' },
      { num: 3, title: 'Correction strategy', text: 'Fix only obvious large errors mid-passage — correct the rest at the end with remaining time' },
      { num: 4, title: 'Consistent WPM target', text: 'Achieving 35–40 WPM consistently is better than peaking at 50 WPM with many errors' },
      { num: 5, title: 'Know the passage type', text: 'DEST passages are formal English government content — practice with government notifications, policy documents, and official letters' },
      { num: 6, title: 'Start slow, finish strong', text: 'Build rhythm in the first 2–3 minutes, then maintain steady pace through the remaining 12 minutes' }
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
      tag: 'ERROR LIMIT',
      q: 'What is the error limit for UR category in SSC CGL DEST typing test?',
      a: 'For UR (Unreserved) category candidates, the maximum permissible error limit is 20% of total key depressions (~400 errors out of 2000 key depressions). For OBC/EWS it is 25%, and for SC/ST/PwBD it is 30%.'
    },
    {
      tag: 'KEYBOARD & KEYS',
      q: 'Is Backspace key allowed in SSC CGL typing test?',
      a: 'Yes, Backspace and Delete keys are fully allowed in the official SSC CGL DEST typing software. Candidates can use remaining time to move the cursor and correct typing errors.'
    },
    {
      tag: 'MERIT & MARKS',
      q: 'Are DEST marks added to the final SSC CGL merit list?',
      a: 'No, the DEST typing test is purely qualifying in nature. Marks are not added to final paper merit, but passing it is mandatory for Tax Assistant and clerical posts.'
    },
    {
      tag: 'SPEED & TIME',
      q: 'What is the time duration and key depression requirement?',
      a: 'The official test duration is 15 minutes, requiring candidates to type a passage of approximately 2,000 key depressions (approx. 27 WPM or 8,000 KDPH).'
    },
    {
      tag: 'TEST STRATEGY',
      q: 'What happens if I finish typing the passage before 15 minutes?',
      a: 'Do NOT retype the passage! Use the remaining time to carefully proofread your typed text and correct any spelling, punctuation, or spacing errors.'
    },
    {
      tag: 'EVALUATION RULES',
      q: 'How are Full Mistakes and Half Mistakes calculated in SSC DEST?',
      a: 'Full Mistakes (1.0 error penalty) include omissions, substitutions, additions, and repetition. Half Mistakes (0.5 error penalty) include spacing, capitalization, punctuation, spelling errors, and word transposition.'
    }
  ],
  relatedTests: [
    { title: 'SSC CHSL Test', sub: '35 WPM / LDC DEO', path: '/ssc-chsl-test' },
    { title: 'RRB NTPC Test', sub: '30 WPM / Railway', path: '/rrb-ntpc-test' },
    { title: 'Delhi Police HCM', sub: '25 Marks / Head Constable', path: '/delhi-police-hcm-test' },
    { title: 'EPFO SSA Test', sub: '10,500 KDPH / NTA', path: '/epfo-ssa-test' },
    { title: 'Supreme Court JCA', sub: '35 WPM / Legal Judgments', path: '/supreme-court-jca-test' }
  ],
  disclaimer: {
    text: 'Exam patterns, qualifying standards, eligible posts, and error allowances are subject to change with each recruitment cycle. This page provides general guidance based on recent official SSC CGL notifications (2023–2025).',
    officialUrl: 'https://ssc.gov.in',
    officialLabel: 'ssc.gov.in'
  }
};
