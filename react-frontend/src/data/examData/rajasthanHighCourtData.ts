import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const rajasthanHighCourtData: ExamInfoData = {
  examName: 'Rajasthan High Court Test',
  ...examUniqueCopy['rajasthan-high-court-test'],
  overview: [
    'The <strong>Rajasthan High Court LDC / Junior Judicial Assistant (JJA) Typing Test</strong> is a mandatory, marks-bearing evaluation phase carrying a total of <strong>50 Marks</strong> (25 Marks Speed Test + 25 Marks Efficiency Test).',
    'The speed test is conducted for <strong>5 minutes in Hindi</strong> (25 Marks) and <strong>5 minutes in English</strong> (25 Marks) on DevLys 010 / Kruti Dev 010 font (Remington) and Calibri font, followed by an Efficiency Test evaluating formatting skills.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Time Duration', value: '5 Min Hin + 5 Min Eng', sub: '5-minute Speed Test + 5-minute Efficiency Test' },
    { icon: '⌨️', label: 'Total Marks', value: '50 Marks Total', sub: '25 Marks Speed Test + 25 Marks Efficiency Test' },
    { icon: '🌐', label: 'Hindi Font & Layout', value: 'DevLys 010 / Kruti Dev', sub: 'Remington Gail / Typewriter keyboard layout' },
    { icon: '🏆', label: 'Nature of Test', value: 'Marks-Bearing (50 Marks)', sub: 'Marks added to written score for final merit rank' },
    { icon: '💻', label: 'Equipment', value: 'RHC Computers', sub: 'High Court designated computer examination centers' },
    { icon: '📄', label: 'Passage Format', value: 'On-Screen Passage', sub: 'Typed into text box below displayed text' },
    { icon: '🖊️', label: 'Typing Mode', value: 'Touch Typing', sub: 'Every correct word awards marks towards 25m score' },
    { icon: '⚙️', label: 'Efficiency Test', value: 'Formatting & Styles', sub: 'Evaluates MS Word formatting and paragraph styles' }
  ],
  eligiblePosts: {
    title: 'Posts Requiring Rajasthan High Court Skill Test',
    posts: [
      'Junior Judicial Assistant (JJA)',
      'Clerk Grade-II (Rajasthan High Court)',
      'Junior Assistant (District Courts Rajasthan)',
      'Legal Stenographer / Typist',
      'High Court Bench Clerks'
    ],
    footerNote: 'RHC skill test score (50 Marks) is added to written exam score (200 Marks) for total merit score out of 250 Marks.'
  },
  qualifyingStandards: {
    title: 'Eligibility & Qualifying Standards',
    tableHeaders: ['Test Component', 'Duration', 'Maximum Marks'],
    tableRows: [
      { category: 'Hindi Speed Test (DevLys 010)', requirement: '5 Minutes (Min 20 WPM)', statusBadge: { text: '25 Marks', type: 'green' } },
      { category: 'English Speed Test (Calibri)', requirement: '5 Minutes (Min 25 WPM)', statusBadge: { text: '25 Marks', type: 'green' } },
      { category: 'Efficiency Test (Formatting)', requirement: '10 Minutes (Word & Excel)', statusBadge: { text: '50 Marks', type: 'yellow' } },
      { category: 'Min Qualifying Marks (UR)', requirement: 'Min 22.5 Marks in Speed & Eff', statusBadge: { text: 'Min 22.5m', type: 'blue' } },
      { category: 'Min Qualifying Marks (SC/ST)', requirement: 'Min 20.0 Marks in Speed & Eff', statusBadge: { text: 'Min 20.0m', type: 'blue' } }
    ],
    tableFooter: 'Candidates must qualify speed and efficiency tests separately. Marks are added to final written merit list.',
    notes: [
      { text: 'RHC skill test marks (50 Marks) are added to written exam score (200 Marks) for final rank', isWarning: false },
      { text: 'Hindi typing uses DevLys 010 / Kruti Dev 010 font on Remington layout', isWarning: false },
      { text: 'Efficiency test evaluates practical formatting skills in MS Word and MS Excel', isWarning: false },
      { text: 'Candidates can use remaining time to review and correct mistakes during typing', isWarning: false },
      { text: 'Marks ARE added to written exam score to determine final recruitment merit list', isWarning: true },
      { text: 'Failing to qualify minimum cutoff score results in immediate disqualification', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Test Pattern — How Rajasthan High Court Test is Conducted',
    card1: {
      title: 'Step-by-Step Process',
      items: [
        { badge: '1', badgeType: 'info', text: 'Candidate is seated at a Rajasthan High Court designated computer terminal' },
        { badge: '2', badgeType: 'info', text: 'Hindi typing speed test (5 minutes) on DevLys 010 font for 25 Marks' },
        { badge: '3', badgeType: 'info', text: 'Short 2-minute break after Hindi typing session finishes' },
        { badge: '4', badgeType: 'info', text: 'English typing speed test (5 minutes) on Calibri font for 25 Marks' },
        { badge: '5', badgeType: 'info', text: 'Short 5-minute break before Efficiency test session begins' },
        { badge: '6', badgeType: 'info', text: 'Efficiency test (10 minutes) on MS Word formatting for 50 Marks' }
      ]
    },
    card2: {
      title: 'Software & Error Handling',
      items: [
        { badge: 'i', badgeType: 'info', text: 'RHC uses official computer-based testing software' },
        { badge: '✓', badgeType: 'ok', text: 'Backspace key is allowed to correct mistakes during typing session' },
        { badge: '✓', badgeType: 'ok', text: 'After completing passage, remaining time can be used for proofreading' },
        { badge: '✗', badgeType: 'warn', text: 'Candidates cannot retype completed text once 5-minute timer expires' },
        { badge: 'i', badgeType: 'info', text: 'Both typed text and efficiency tasks are evaluated automatically by software' },
        { badge: 'i', badgeType: 'info', text: 'Marks out of 50 are published alongside final merit list' }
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
      { num: 2, title: 'Daily practice', text: '30–45 min daily split between typing and MS Word efficiency' },
      { num: 3, title: 'Touch typing', text: 'Learn DevLys 010 Remington keyboard layout thoroughly' },
      { num: 4, title: 'Target speed', text: 'Aim for 40 WPM Eng / 35 WPM Hin to secure maximum typing marks' },
      { num: 5, title: 'Mock tests', text: 'Practice full 5-minute timed sessions regularly' }
    ],
    col2Title: 'Content & Keyboard Tips',
    col2Tips: [
      { num: 1, title: 'Read ahead', text: 'Train your eyes to read 1–2 words ahead while typing' },
      { num: 2, title: 'DevLys Code Keys', text: 'Practice DevLys 010 special Alt codes (Alt+0216, Alt+0161)' },
      { num: 3, title: 'Rhythm', text: 'Maintain a steady typing rhythm — avoid bursts followed by pauses' },
      { num: 4, title: 'MS Word Formatting', text: 'Master paragraph formatting, tables, font styles, and margins' },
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
        { badge: '✗', badgeType: 'warn', text: 'Practicing typing speed while ignoring the Efficiency test' },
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
      { num: 1, title: 'Simulate exam conditions', text: "Practice 5-min timed typing + 10-min efficiency sessions regularly" },
      { num: 2, title: 'Maximize Efficiency marks', text: 'Scoring 24+ out of 25 in MS Word formatting gives a huge rank boost' },
      { num: 3, title: 'Correction strategy', text: 'Fix obvious large errors mid-passage — correct rest at end with remaining time' },
      { num: 4, title: 'Consistent WPM target', text: 'Achieving 40 WPM Eng / 35 WPM Hin earns maximum typing marks' },
      { num: 5, title: 'Know the passage type', text: 'Passages consist of Rajasthan High Court judgments and legal petitions' },
      { num: 6, title: 'Start slow, finish strong', text: 'Build rhythm in first 30 seconds, then maintain steady pace through remaining 4.5 minutes' }
    ]
  },
  errorEvaluationRules: {
    title: 'Official Rajasthan High Court Error Evaluation Rules (Full vs Half Mistakes)',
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
      q: 'Are Rajasthan High Court typing test marks added to final merit list?',
      a: 'Yes! The skill test carries 50 Marks (25m Speed Test + 25m Efficiency Test) which are added to written score for final rank out of 250 Marks.'
    },
    {
      tag: 'HINDI FONT',
      q: 'Which Hindi font is used for Rajasthan High Court typing test?',
      a: 'Rajasthan High Court uses DevLys 010 / Kruti Dev 010 font with Remington Gail keyboard layout.'
    },
    {
      tag: 'EFFICIENCY TEST',
      q: 'What is evaluated in Rajasthan High Court Efficiency Test?',
      a: 'The Efficiency Test evaluates formatting skills in MS Word, including font formatting, alignment, paragraph indent, and table creation.'
    },
    {
      tag: 'KEYBOARD & KEYS',
      q: 'Is Backspace key allowed during Rajasthan High Court typing test?',
      a: 'Yes, Backspace and Delete keys are fully allowed during the typing session.'
    },
    {
      tag: 'EXAM DURATION',
      q: 'What is the duration of Rajasthan High Court typing test?',
      a: 'The Speed Test lasts 5 minutes for Hindi and 5 minutes for English, followed by a 10-minute Efficiency Test.'
    },
    {
      tag: 'EVALUATION RULES',
      q: 'How are marks awarded for typing speed in Rajasthan High Court?',
      a: 'Marks out of 25 are awarded based on net correct words typed in 5 minutes. Full Mistakes deduct 1.0 while Half Mistakes deduct 0.5.'
    }
  ],
  relatedTests: [
    { title: 'RSMSSB LDC Test', sub: '100 Marks / Rajasthan', path: '/rsmssb-ldc-test' },
    { title: 'Supreme Court JCA', sub: '35 WPM / 50 Marks', path: '/supreme-court-jca-test' },
    { title: 'Delhi High Court SPA', sub: '40 WPM / Legal', path: '/delhi-high-court-test' },
    { title: 'Patna High Court Test', sub: '30 WPM / Court', path: '/patna-high-court-test' },
    { title: 'Allahabad High Court', sub: '25 WPM / 50 Marks', path: '/allahabad-high-court-test' }
  ],
  disclaimer: {
    text: 'Exam patterns, speed requirements, and efficiency test syllabus are subject to change with each recruitment cycle. Always refer to official Rajasthan High Court notifications.',
    officialUrl: 'https://hcraj.nic.in',
    officialLabel: 'hcraj.nic.in'
  }
};
