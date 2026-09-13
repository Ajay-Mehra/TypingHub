import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const rrbNtpcData: ExamInfoData = {
  examName: 'RRB NTPC Typing Test',
  ...examUniqueCopy['rrb-ntpc-test'],
  overview: [
    'The <strong>RRB NTPC Computer Based Typing Skill Test (CBTST)</strong> is a mandatory qualifying evaluation phase for posts such as Senior Clerk-cum-Typist, Junior Accounts Assistant-cum-Typist, Senior Time Keeper, Accounts Clerk-cum-Typist, and Junior Clerk-cum-Typist in Indian Railways.',
    'Candidates must achieve a minimum typing speed of <strong>30 WPM in English</strong> or <strong>25 WPM in Hindi</strong> (on Kruti Dev 010 or Mangal fonts with Remington Gail layout) over a duration of <strong>10 minutes</strong>. Crucially, <strong>Backspace key is DISABLED</strong> during the actual exam.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Time Duration', value: '10 Minutes', sub: 'Fixed 10-minute computer-based skill test' },
    { icon: '⌨️', label: 'Minimum Speed', value: '30 WPM (Eng) / 25 WPM (Hin)', sub: '300 words (English) or 250 words (Hindi)' },
    { icon: '🌐', label: 'Hindi Fonts', value: 'Kruti Dev 010 & Mangal', sub: 'Remington Gail keyboard layout' },
    { icon: '🚫', label: 'Backspace Rule', value: 'DISABLED (No Correction)', sub: 'Editing/movement keys locked during test' },
    { icon: '🏆', label: 'Nature of Test', value: 'Qualifying Only', sub: 'No marks added to CBT-2 score — pass/fail' },
    { icon: '💻', label: 'Equipment', value: 'RRB Test Computers', sub: 'Railway Recruitment Board test centers' },
    { icon: '📄', label: 'Passage Format', value: 'On-Screen Passage', sub: 'Typed into text box below displayed text' },
    { icon: '⚙️', label: 'Error Allowance', value: '5% Error Margin', sub: '5% errors forgiven; extra errors incur 10-word penalty' }
  ],
  eligiblePosts: {
    title: 'Posts Requiring Railway Typing Test',
    posts: [
      'Senior Clerk-cum-Typist (Level 5)',
      'Junior Accounts Assistant-cum-Typist (Level 5)',
      'Senior Time Keeper (Level 5)',
      'Accounts Clerk-cum-Typist (Level 2)',
      'Junior Clerk-cum-Typist (Level 2)'
    ],
    footerNote: 'Speed formula: Net WPM = [Total Words Typed - (Final Mistakes × 10)] / 10 Minutes.'
  },
  qualifyingStandards: {
    title: 'Eligibility & Qualifying Standards',
    tableHeaders: ['Category', 'Min Speed Required', 'Status'],
    tableRows: [
      { category: 'UR (Unreserved)', requirement: '30 WPM Eng / 25 WPM Hin (Min 5% Error)', statusBadge: { text: 'Qualifying Standard', type: 'green' } },
      { category: 'EWS', requirement: '30 WPM Eng / 25 WPM Hin (Min 5% Error)', statusBadge: { text: 'Qualifying Standard', type: 'green' } },
      { category: 'OBC', requirement: '30 WPM Eng / 25 WPM Hin (Min 5% Error)', statusBadge: { text: 'Qualifying Standard', type: 'yellow' } },
      { category: 'SC / ST', requirement: '30 WPM Eng / 25 WPM Hin (Min 5% Error)', statusBadge: { text: 'Qualifying Standard', type: 'red' } },
      { category: 'PwBD (OH/VH)', requirement: 'Exemption available upon medical cert', statusBadge: { text: '+5 min extra', type: 'blue' } }
    ],
    tableFooter: 'Test is qualifying in nature. 5% of total words typed are ignored as free error margin.',
    notes: [
      { text: 'Qualifying standards require minimum 30 WPM English (300 words) or 25 WPM Hindi (250 words)', isWarning: false },
      { text: '5% error margin relative to total words typed is forgiven during speed evaluation', isWarning: false },
      { text: 'Retyping passage from beginning is encouraged if completed before 10-minute timer', isWarning: false },
      { text: 'Only net correct words typed are counted for qualifying speed calculation', isWarning: false },
      { text: 'Backspace key is strictly DISABLED — errors cannot be deleted or corrected', isWarning: true },
      { text: 'Failing the skill test leads to complete disqualification from final merit list', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Test Pattern — How RRB NTPC CBTST is Conducted',
    card1: {
      title: 'Step-by-Step Process',
      items: [
        { badge: '1', badgeType: 'info', text: 'Candidate is seated at an RRB designated computer terminal' },
        { badge: '2', badgeType: 'info', text: 'Login credentials and password are provided by invigilator' },
        { badge: '3', badgeType: 'info', text: 'Personal details shown on screen — candidate must verify and click CONFIRM' },
        { badge: '4', badgeType: 'info', text: 'An English or Hindi passage (~300 words) is displayed on screen' },
        { badge: '5', badgeType: 'info', text: 'Timer starts — candidate types the text into box within 10 minutes' },
        { badge: '6', badgeType: 'info', text: 'After 10 minutes, software auto-locks and evaluates net WPM' }
      ]
    },
    card2: {
      title: 'Software & Error Handling',
      items: [
        { badge: 'i', badgeType: 'info', text: 'RRB uses official computer-based evaluation software' },
        { badge: '✗', badgeType: 'warn', text: 'Backspace and delete keys are strictly DISABLED during actual test' },
        { badge: '✓', badgeType: 'ok', text: 'Retyping passage from start is allowed if you finish before 10 min' },
        { badge: '✗', badgeType: 'warn', text: 'Candidates cannot move cursor back or edit typed text' },
        { badge: 'i', badgeType: 'info', text: 'Both typed text and mistakes are evaluated automatically by algorithm' },
        { badge: 'i', badgeType: 'info', text: 'Result is declared as Qualified / Not Qualified online' }
      ]
    }
  },
  guidelines: {
    title: 'Important Guidelines',
    card1: {
      title: '✅ What is Allowed',
      items: [
        { badge: '✓', badgeType: 'ok', text: 'Retyping the passage from start if finished before 10 minutes' },
        { badge: '✓', badgeType: 'ok', text: 'Choosing Kruti Dev 010 or Mangal Remington Gail font for Hindi' },
        { badge: '✓', badgeType: 'ok', text: 'Requesting invigilator help for login or technical issues' },
        { badge: '✓', badgeType: 'ok', text: 'Requesting PwBD accommodations (scribe / extra time) if pre-approved' },
        { badge: '✓', badgeType: 'ok', text: 'Taking a short practice trial session before actual test starts' }
      ]
    },
    card2: {
      title: '❌ What is NOT Allowed',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Using Backspace, Delete, or arrow keys to correct mistakes' },
        { badge: '✗', badgeType: 'warn', text: 'Using personal laptops, keyboards, or external devices' },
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
      { num: 1, title: 'No-Backspace practice', text: 'Practice with Backspace disabled to build steady accuracy without stopping' },
      { num: 2, title: 'Daily practice', text: '30–45 min daily is more effective than occasional long sessions' },
      { num: 3, title: 'Touch typing', text: 'Learn home row position and avoid looking at the keyboard' },
      { num: 4, title: 'Target speed', text: 'Aim for 40 WPM Eng / 35 WPM Hin to comfortably qualify under 10 min' },
      { num: 5, title: 'Mock tests', text: 'Practice full 10-minute timed sessions with Railway passages' }
    ],
    col2Title: 'Content & Keyboard Tips',
    col2Tips: [
      { num: 1, title: 'Read ahead', text: 'Train your eyes to read 1–2 words ahead while typing' },
      { num: 2, title: 'Hindi Alt Codes', text: 'Practice Kruti Dev / Mangal special code keys' },
      { num: 3, title: 'Rhythm', text: 'Maintain a steady typing rhythm — avoid bursts followed by pauses' },
      { num: 4, title: 'Familiar content', text: 'Practice with Indian Railway notices, official letters, and general English' },
      { num: 5, title: 'Error tolerance', text: 'Stay calm after making an error — move to next word immediately' }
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
        { badge: '✓', badgeType: 'ok', text: 'Type continuously — do not pause or try to fix errors since backspace is disabled' },
        { badge: '✓', badgeType: 'ok', text: 'Do not panic if you make errors — stay focused on rhythm and accuracy' },
        { badge: '✗', badgeType: 'warn', text: 'Do not press Backspace — it will not work and breaks typing rhythm' }
      ]
    }
  },
  pwdAccommodations: {
    title: 'PWD & Special Accommodations',
    card1: {
      title: 'Orthopedically Handicapped (OH)',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Exemption from skill test available for candidates submitting medical physical incapacity certificate' },
        { badge: '✓', badgeType: 'ok', text: 'Exemption must be claimed during application stage for RRB verification' },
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
        { badge: '✗', badgeType: 'warn', text: 'Practicing with Backspace enabled when exam strictly disables it' },
        { badge: '✗', badgeType: 'warn', text: 'Looking at keyboard instead of screen/passage' },
        { badge: '✗', badgeType: 'warn', text: 'Not practicing Kruti Dev / Mangal Remington Gail font' }
      ]
    },
    card2: {
      title: 'During Test',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Wasting time trying to press backspace key' },
        { badge: '✗', badgeType: 'warn', text: 'Stopping after making an error instead of moving ahead' },
        { badge: '✗', badgeType: 'warn', text: 'Not confirming personal details before test begins' }
      ]
    },
    card3: {
      title: 'Mindset Mistakes',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Panicking after making initial errors — composure is key' },
        { badge: '✗', badgeType: 'warn', text: 'Not practicing no-backspace mode before exam day' },
        { badge: '✗', badgeType: 'warn', text: 'Underestimating the importance of posture and hand position' }
      ]
    }
  },
  proTips: {
    title: 'Pro Tips for Success',
    tips: [
      { num: 1, title: 'Simulate exam conditions', text: "Practice 10-min timed tests strictly with Backspace DISABLED" },
      { num: 2, title: 'Error budget (5%)', text: 'At 300 words, you get 15 free mistakes. Use steady pace rather than rushing' },
      { num: 3, title: 'No-correction mindset', text: 'If a word is typed wrong, hit spacebar and move to next word immediately' },
      { num: 4, title: 'Consistent WPM target', text: 'Aim for 35–40 WPM to comfortably qualify under Railway evaluation' },
      { num: 5, title: 'Know the passage type', text: 'Passages consist of Railway admin notices, official letters, and general text' },
      { num: 6, title: 'Start slow, finish strong', text: 'Build rhythm in first 1–2 minutes, then maintain steady pace through remaining 8 minutes' }
    ]
  },
  errorEvaluationRules: {
    title: 'Official RRB NTPC Error Evaluation Rules (Full vs Half Mistakes)',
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
      tag: 'BACKSPACE RULE',
      q: 'Is Backspace key allowed during RRB NTPC typing test?',
      a: 'No! Backspace, Delete, and arrow keys are strictly DISABLED during the actual RRB NTPC typing skill test.'
    },
    {
      tag: 'SPEED WPM',
      q: 'What is the required typing speed for RRB NTPC posts?',
      a: 'The requirement is 30 WPM in English (300 words) or 25 WPM in Hindi (250 words) over a 10-minute test duration.'
    },
    {
      tag: 'ERROR MARGIN',
      q: 'What is the error allowance percentage in RRB NTPC typing test?',
      a: 'A 5% error margin relative to total words typed is ignored as free error allowance during calculation.'
    },
    {
      tag: 'HINDI FONTS',
      q: 'Which Hindi fonts are allowed in RRB NTPC typing test?',
      a: 'Candidates can choose between Kruti Dev 010 or Mangal font with Remington Gail keyboard layout.'
    },
    {
      tag: 'MERIT & MARKS',
      q: 'Are RRB NTPC typing test marks added to final merit list?',
      a: 'No, the RRB NTPC typing test is purely qualifying in nature. Passing it is mandatory for Level 2 & 5 typing posts.'
    },
    {
      tag: 'EVALUATION RULES',
      q: 'How is net typing speed calculated in RRB NTPC?',
      a: 'Net WPM = [Total Words Typed - (Final Count of Mistakes × 10)] / 10 Minutes.'
    }
  ],
  relatedTests: [
    { title: 'SSC CHSL Test', sub: '35 WPM / LDC DEO', path: '/ssc-chsl-test' },
    { title: 'EPFO SSA Test', sub: '10,500 KDPH / NTA', path: '/epfo-ssa-test' },
    { title: 'Delhi Police HCM', sub: '25 Marks / Head Constable', path: '/delhi-police-hcm-test' },
    { title: 'UP Police Operator', sub: '30 WPM Eng / 25 WPM Hin', path: '/up-police-test' },
    { title: 'Supreme Court JCA', sub: '35 WPM / Legal', path: '/supreme-court-jca-test' }
  ],
  disclaimer: {
    text: 'Exam rules, backspace restrictions, and evaluation formulas are subject to change with each RRB notification. Always refer to official Railway Recruitment Board guidelines.',
    officialUrl: 'https://indianrailways.gov.in',
    officialLabel: 'indianrailways.gov.in'
  }
};
