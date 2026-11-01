import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const delhiPoliceHcmData: ExamInfoData = {
  examName: 'Delhi Police HCM Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'commonMistakes', 'pwdAccommodations'],
  ...examUniqueCopy['delhi-police-hcm-test'],
  overview: [
    'The <strong>Delhi Police Head Constable (Ministerial) Typing Test</strong> is conducted by Delhi Police (SSC conducts the computer-based exam) and is marks-bearing: up to <strong>25 marks</strong> from the typing test are counted in the final result. Higher typing speed moves you into a higher marks slab.',
    'According to the SSC notice for the 2025 examination (<strong>509 vacancies</strong>), the test lasts <strong>10 minutes</strong> on computer, typed from a printed passage. The minimum speed is <strong>30 w.p.m.</strong> in English or <strong>25 w.p.m.</strong> in Hindi; below it the candidate is disqualified. The notice’s speed example is 40 WPM minus 10 mistakes = 30 WPM; this is not a 5% allowance rule. A separate Computer (Formatting) Test is qualifying in nature. Check your own notice for the current cycle.',
    'The stages run in this order: CBT (SSC, 100 marks), PE&amp;MT (qualifying), the typing test (Delhi Police, 25 marks) and the Computer (Formatting) Test (qualifying). Use the current Delhi Police recruitment notice for dates; older schedules are not a reliable statement of your current typing-test date.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Time Duration', value: '10 Minutes', sub: 'Typing from a printed passage' },
    { icon: '⌨️', label: 'Minimum Speed', value: '30 WPM (Eng) / 25 WPM (Hin)', sub: 'Below the minimum is disqualified' },
    { icon: '📄', label: 'Passage Length', value: '400 words (Eng) / 350 words (Hin)', sub: 'At least 2000 / 1750 strokes — passage size, not required output' },
    { icon: '🏆', label: 'Nature of Test', value: 'Marks-Bearing (up to 25)', sub: 'Slabs from 10 to 25 marks; counted in final result' },
    { icon: '❌', label: 'Mistakes', value: '1 WPM per mistake', sub: 'Omissions, substitutions, added punctuation, case, spacing and paragraph errors' },
    { icon: '🌐', label: 'Language Options', value: 'English or Hindi', sub: 'Separate speed slabs for each language' },
    { icon: '💻', label: 'Computer (Formatting) Test', value: 'Qualifying', sub: 'MS Word, PowerPoint and Excel, 10 minutes each' },
    { icon: '⚙️', label: 'Marks Slabs', value: 'Speed-based Marks', sub: 'English and Hindi have different slabs' }
  ],
  eligiblePosts: {
    title: 'Posts Requiring Delhi Police Typing Test',
    posts: [
      'Head Constable (Ministerial) — Male',
      'Head Constable (Ministerial) — Female'
    ],
    footerNote: 'English: 30 WPM = 10 | 31–35 = 12 | 36–40 = 15 | 41–45 = 18 | 46–50 = 21 | above 50 = 25 marks. Hindi: 25 WPM = 10 | 26–30 = 12 | 31–35 = 15 | 36–40 = 18 | 41–45 = 21 | above 45 = 25 marks.'
  },
  qualifyingStandards: {
    title: 'Speed Slabs & Marks',
    tableHeaders: ['English Speed (WPM)', 'Hindi Speed (WPM)', 'Marks Awarded'],
    tableRows: [
      { category: '30 WPM (minimum)', requirement: '25 WPM (minimum)', statusBadge: { text: '10 Marks', type: 'yellow' } },
      { category: '31 – 35 WPM', requirement: '26 – 30 WPM', statusBadge: { text: '12 Marks', type: 'blue' } },
      { category: '36 – 40 WPM', requirement: '31 – 35 WPM', statusBadge: { text: '15 Marks', type: 'blue' } },
      { category: '41 – 45 WPM', requirement: '36 – 40 WPM', statusBadge: { text: '18 Marks', type: 'green' } },
      { category: '46 – 50 WPM', requirement: '41 – 45 WPM', statusBadge: { text: '21 Marks', type: 'green' } },
      { category: 'Above 50 WPM', requirement: 'Above 45 WPM', statusBadge: { text: '25 Marks', type: 'green' } }
    ],
    tableFooter: 'Slabs as given in the SSC notice for the Head Constable (Ministerial) in Delhi Police Examination, 2025. Check the notice for your cycle.',
    notes: [
      { text: 'Up to 25 typing-test marks are counted in the final result', isWarning: false },
      { text: 'Minimum speed is 30 w.p.m. in English or 25 w.p.m. in Hindi', isWarning: false },
      { text: 'The printed passage is at least 400 words (2000 strokes) in English or 350 words (1750 strokes) in Hindi', isWarning: false },
      { text: 'A separate Computer (Formatting) Test is qualifying in nature', isWarning: false },
      { text: 'Notice example: 40 WPM − 10 mistakes = 30 WPM; do not divide the error deduction by 10 again', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Test Pattern — How Delhi Police HCM Test is Conducted',
    card1: {
      title: 'What the Notice Describes',
      items: [
        { badge: '1', badgeType: 'info', text: 'The typing test is taken on computer' },
        { badge: '2', badgeType: 'info', text: 'Candidates type from a printed passage' },
        { badge: '3', badgeType: 'info', text: 'English passage: at least 400 words (2000 strokes); Hindi: at least 350 words (1750 strokes)' },
        { badge: '4', badgeType: 'info', text: 'Duration is 10 minutes' },
        { badge: '5', badgeType: 'info', text: 'Net speed follows the notice’s 40 − 10 = 30 WPM example, then maps to the published marks table' }
      ]
    },
    card2: {
      title: 'Marks & Other Tests',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Typing marks (10 to 25) are counted in the final result' },
        { badge: 'i', badgeType: 'info', text: 'English and Hindi candidates are placed on different speed slabs' },
        { badge: 'i', badgeType: 'info', text: 'A separate Computer (Formatting) Test is qualifying in nature' },
        { badge: 'i', badgeType: 'info', text: 'Rules on editing keys and on-screen procedure are in your test instructions — check them' }
      ]
    }
  },
  guidelines: {
    title: 'Important Guidelines',
    card1: {
      title: '✅ What to Do',
      items: [
        { badge: '✓', badgeType: 'ok', text: 'Read the notice and admit card instructions for your cycle' },
        { badge: '✓', badgeType: 'ok', text: 'Practise typing from printed paper, not only on-screen text' },
        { badge: '✓', badgeType: 'ok', text: 'Ask the invigilator for help with login or technical issues' },
        { badge: '✓', badgeType: 'ok', text: 'Check the notice for any PwBD provisions that apply to you' }
      ]
    },
    card2: {
      title: '❌ What to Avoid',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Bringing personal keyboards or electronic devices' },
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
      { num: 1, title: 'Accuracy first', text: 'The notice subtracts each counted mistake from WPM; clean typing protects your speed band' },
      { num: 2, title: 'Daily practice', text: '30–45 min daily is more effective than occasional long sessions' },
      { num: 3, title: 'Touch typing', text: 'Learn home row position and avoid looking at the keyboard' },
      { num: 4, title: 'Target speed', text: 'Aim a little above the top slab (50 WPM English / 45 WPM Hindi) to allow for exam pressure' },
      { num: 5, title: 'Mock tests', text: 'Practice full 10-minute timed printed-sheet sessions regularly' }
    ],
    col2Title: 'Content & Keyboard Tips',
    col2Tips: [
      { num: 1, title: 'Read ahead', text: 'Train your eyes to read 1–2 words ahead from printed sheet while typing' },
      { num: 2, title: 'Special characters', text: 'Practice commas, full stops, capital letters, and numbers' },
      { num: 3, title: 'Rhythm', text: 'Maintain a steady typing rhythm — avoid bursts followed by pauses' },
      { num: 4, title: 'Varied content', text: 'Practise with notices, reports and general passages in your chosen language' },
      { num: 5, title: 'Formatting test', text: 'Also prepare for the qualifying Computer (Formatting) Test described in the notice' }
    ]
  },
  testDayInstructions: {
    title: 'Test Day Instructions',
    card1: {
      title: 'Before the Test',
      items: [
        { badge: '✓', badgeType: 'ok', text: 'Arrive early and follow the reporting time on your admit card' },
        { badge: '✓', badgeType: 'ok', text: 'Carry the admit card and photo ID required by the notice' },
        { badge: '✓', badgeType: 'ok', text: 'Carry any certificates the notice asks for, if applicable' },
        { badge: '✓', badgeType: 'ok', text: 'Do light finger warm-up exercises before entering the hall' },
        { badge: '✗', badgeType: 'warn', text: 'Do not carry mobile phones, smart watches, or electronic gadgets' }
      ]
    },
    card2: {
      title: 'During the Test',
      items: [
        { badge: '✓', badgeType: 'ok', text: 'Check your details on screen carefully if asked to confirm them' },
        { badge: '✓', badgeType: 'ok', text: 'Maintain proper posture — feet flat, back straight, wrists relaxed' },
        { badge: '✓', badgeType: 'ok', text: 'Type steadily — errors reduce the assessed speed' },
        { badge: '✓', badgeType: 'ok', text: 'Do not panic if you make errors — stay focused on rhythm and accuracy' }
      ]
    }
  },
  pwdAccommodations: {
    title: 'PWD & Special Accommodations',
    card1: {
      title: 'Check the Notice',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Provisions for PwBD candidates are set out in the SSC notice for your cycle' },
        { badge: '✓', badgeType: 'ok', text: 'Read the eligibility and certificate requirements before applying' }
      ]
    },
    card2: {
      title: 'Before Test Day',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Keep the certificates the notice asks for ready' },
        { badge: '✓', badgeType: 'ok', text: 'Contact SSC or Delhi Police through the channels in the notice if anything is unclear' }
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
        { badge: '✗', badgeType: 'warn', text: 'Skipping punctuation and numbers during practice' }
      ]
    },
    card2: {
      title: 'During Test',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Losing your place on the printed sheet' },
        { badge: '✗', badgeType: 'warn', text: 'Rushing and adding avoidable mistakes' },
        { badge: '✗', badgeType: 'warn', text: 'Not checking personal details before the test begins' }
      ]
    },
    card3: {
      title: 'Mindset Mistakes',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Panicking after making initial errors — composure is key' },
        { badge: '✗', badgeType: 'warn', text: 'Not practicing from printed paper sheets before exam day' },
        { badge: '✗', badgeType: 'warn', text: 'Underestimating the importance of posture and hand position' }
      ]
    }
  },
  proTips: {
    title: 'Pro Tips for Success',
    tips: [
      { num: 1, title: 'Simulate exam conditions', text: "Practice with 10-min timed printed-sheet tests — don't just do casual drills" },
      { num: 2, title: 'Know your slab', text: 'The top slab (25 marks) is above 50 WPM in English or above 45 WPM in Hindi' },
      { num: 3, title: 'Count your mistakes', text: 'Use the notice’s speed example to understand deductions; platform weighted diagnostic mistakes remain practice estimates' },
      { num: 4, title: 'Steady speed', text: 'Practise until you clear your target slab consistently, not just on your best day' },
      { num: 5, title: 'Read from paper', text: 'The passage is printed, so practise keeping your place on a sheet while typing' },
      { num: 6, title: 'Start slow, finish strong', text: 'Build rhythm in first 1–2 minutes, then maintain steady pace through remaining 8 minutes' }
    ]
  },
  errorEvaluationRules: practiceErrorEvaluation,
  faqs: [
    {
      tag: 'MARKS SLABS',
      q: 'Are Delhi Police HCM typing test marks added to final merit list?',
      a: 'Yes. According to the SSC notice, up to 25 typing-test marks are counted in the final result. Marks run from 10 at the minimum speed to 25 in the top slab.'
    },
    {
      tag: 'SPEED WPM',
      q: 'What is the minimum required typing speed for Delhi Police HCM?',
      a: 'The minimum is 30 w.p.m. in English or 25 w.p.m. in Hindi over 10 minutes. The printed passage is at least 400 words (English) or 350 words (Hindi) long — that is the passage size, not the number of words you must type.'
    },
    {
      tag: 'PASSAGE FORMAT',
      q: 'Is Delhi Police HCM typing test paper-to-screen or on-screen?',
      a: 'The notice describes a printed passage that candidates type on computer.'
    },
    {
      tag: 'KEYBOARD & KEYS',
      q: 'Is Backspace key allowed in Delhi Police typing test?',
      a: 'Whether Backspace and Delete may be used is set by your recruitment’s typing-test instructions, so check them. This TypingHub mock allows Backspace by default so you can practise corrections.'
    },
    {
      tag: 'SPEED CALCULATION',
      q: 'How is typing speed worked out in the Delhi Police HCM test?',
      a: 'According to the SSC notice, speed is strokes ÷ 5 ÷ 10, minus one word per mistake. The notice’s example: 2,000 strokes is 400 words, or 40 w.p.m.; 10 mistakes bring it to 30 w.p.m. Your speed after deductions decides your marks slab.'
    },
    {
      tag: 'EVALUATION RULES',
      q: 'How are marks awarded for typing speed in Delhi Police HCM?',
      a: 'English: 30 WPM (10), 31–35 (12), 36–40 (15), 41–45 (18), 46–50 (21), above 50 (25). Hindi: 25 WPM (10), 26–30 (12), 31–35 (15), 36–40 (18), 41–45 (21), above 45 (25).'
    },
    {
      tag: 'OTHER TESTS',
      q: 'Is there a computer test besides typing?',
      a: 'Yes. The notice also lists a Computer (Formatting) Test, which is qualifying in nature: 10 minutes each in MS Word, MS PowerPoint and MS Excel, reproducing a printed handout and printing it.'
    }
  ],
  relatedTests: [
    { title: 'SSC CHSL Test', sub: '35 WPM / LDC, JSA', path: '/ssc-chsl-test' },
    { title: 'RRB NTPC Test', sub: '30 WPM / Railway', path: '/rrb-ntpc-test' },
    { title: 'SSC CGL DEST', sub: '2000 keys / 15 min', path: '/ssc-cgl-test' },
    { title: 'EPFO SSA Test', sub: '10,500 KDPH / NTA', path: '/epfo-ssa-test' },
    { title: 'Supreme Court JCA', sub: '35 WPM / Legal', path: '/supreme-court-jca-test' },
    { title: 'Typing Test Paragraphs', sub: '6 English passages', path: '/typing-test-paragraph' }
  ],
  disclaimer: {
    text: 'Speed slabs and marks on this page follow the SSC notice for the Head Constable (Ministerial) in Delhi Police Examination, 2025. This simulator uses weighted full/half diagnostic errors and does not reproduce the official error count or award official marks. Match the printed-passage mode and final keyboard instructions to your recruitment notice.',
    officialUrl: 'https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_DPHCM_2025.pdf',
    officialLabel: 'ssc.gov.in — check your exam notice'
  }
};
