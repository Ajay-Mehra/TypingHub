import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const mpCpctData: ExamInfoData = {
  examName: 'MP CPCT Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'commonMistakes'],
  ...examUniqueCopy['mp-cpct-test'],
  overview: [
    'The <strong>MP CPCT (Computer Proficiency Certification Test)</strong> is required for Madhya Pradesh government posts specified by MP GAD orders, such as Assistant Grade-3, Steno-Typist, Data Entry Operator and similar clerical posts. Check your recruitment notice to confirm it applies to your post.',
    'The score card is officially valid for <strong>7 Years</strong> from the exam date. The test evaluates computer proficiency alongside English typing (min <strong>30 WPM</strong>) and Hindi typing (min <strong>20 WPM</strong> in Unicode, on Remington (GAIL) or Inscript layout) over <strong>15 minutes</strong> each. Qualification is recorded separately for each skill.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Time Duration', value: '15 Min Eng / 15 Min Hin', sub: 'Separate 15-minute test for each language' },
    { icon: '⌨️', label: 'Minimum Speed', value: '30 WPM (Eng) / 20 WPM (Hin)', sub: 'Net WPM requirement to obtain qualifying certificate' },
    { icon: '🌐', label: 'Hindi Layouts', value: 'Inscript & Remington (GAIL)', sub: 'Hindi typing is in Unicode' },
    { icon: '🏆', label: 'Scorecard Validity', value: '7 Years', sub: 'As stated in the official CPCT Rule Book' },
    { icon: '💻', label: 'Equipment', value: 'MAP_IT Computers', sub: 'State government designated exam centers' },
    { icon: '📄', label: 'Passage Format', value: 'On-Screen Passage', sub: 'Typed into text box below displayed text' },
    { icon: '🖊️', label: 'Typing Mode', value: 'Touch Typing', sub: 'Net speed formula calculation' },
    { icon: '⚙️', label: 'Official Mock Tests', value: 'Short official mocks', sub: 'Check the CPCT site for current mock tests' }
  ],
  eligiblePosts: {
    title: 'Posts Requiring MP CPCT Score Card',
    posts: [
      'Assistant Grade-3 (MP Govt Departments)',
      'Steno-Typist & Stenographer',
      'Data Entry Operator (DEO)',
      'Other MP Government posts whose advertisement asks for CPCT'
    ],
    footerNote: 'The CPCT score card is required where MP Government orders and the recruitment advertisement say so. Post titles are examples; check each recruitment notice.'
  },
  qualifyingStandards: {
    title: 'Eligibility & Qualifying Standards',
    tableHeaders: ['Language / Section', 'Minimum Qualifying Net Speed', 'Status'],
    tableRows: [
      { category: 'English Typing', requirement: 'Minimum 30 Net WPM', statusBadge: { text: 'Qualifying Standard', type: 'green' } },
      { category: 'Hindi Typing (Inscript)', requirement: 'Minimum 20 Net WPM', statusBadge: { text: 'Qualifying Standard', type: 'green' } },
      { category: 'Hindi Typing (Remington)', requirement: 'Minimum 20 Net WPM', statusBadge: { text: 'Qualifying Standard', type: 'green' } },
      { category: 'Computer Proficiency', requirement: 'Minimum 50% Marks (38/75)', statusBadge: { text: 'Qualifying Standard', type: 'blue' } },
      { category: 'Scorecard Validity', requirement: '7 Years from Exam Date', statusBadge: { text: '7-Year Valid', type: 'yellow' } }
    ],
    tableFooter: 'Qualification is recorded per skill (MCQ, English typing, Hindi typing). Check which skills your post requires.',
    notes: [
      { text: 'Score card is valid for 7 years from the exam date as per the official CPCT Rule Book; the CPCT portal points to its “Orders for CPCT” for the government orders', isWarning: false },
      { text: 'Candidates can qualify in English only, Hindi only, or both typing sections', isWarning: false },
      { text: 'CPCT permits unrestricted editing. Its instructions say to submit once the passage is complete; elapsed time is used for NWPM. Incomplete text auto-submits at the time limit.', isWarning: false },
      { text: 'Short official mock tests are offered; check the CPCT site for the current format', isWarning: false },
      { text: 'Computer theory test requires minimum 38 out of 75 marks (50%) to qualify', isWarning: true },
      { text: 'Your post’s recruitment notice states which CPCT skills it requires', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Test Pattern — How MP CPCT Test is Conducted',
    card1: {
      title: 'Step-by-Step Process',
      items: [
        { badge: '1', badgeType: 'info', text: 'Candidate is seated at a MAP_IT designated computer terminal' },
        { badge: '2', badgeType: 'info', text: 'Login credentials and password are provided by invigilator' },
        { badge: '3', badgeType: 'info', text: 'Computer proficiency theory test (75 MCQ questions) in 75 minutes' },
        { badge: '4', badgeType: 'info', text: 'English typing test (15 minutes) on screen displayed text' },
        { badge: '5', badgeType: 'info', text: 'Hindi typing test (15 minutes) in Unicode on Remington (GAIL) or Inscript layout' },
        { badge: '6', badgeType: 'info', text: 'Short official mock tests are offered (check the CPCT site); the score card is valid for 7 years' }
      ]
    },
    card2: {
      title: 'Software & Error Handling',
      items: [
        { badge: 'i', badgeType: 'info', text: 'MAP_IT uses official online computer-based evaluation software' },
        { badge: '✓', badgeType: 'ok', text: 'Backspace and delete keys are allowed to correct errors during test' },
        { badge: '✓', badgeType: 'ok', text: 'Review while typing; submit the completed passage as instructed. This drill does not award marks for retyping it.' },
        { badge: '✗', badgeType: 'warn', text: 'Candidates cannot retype completed text once 15-minute timer expires' },
        { badge: 'i', badgeType: 'info', text: 'Both typed text and mistakes are evaluated automatically by algorithm' },
        { badge: 'i', badgeType: 'info', text: 'Score card with WPM breakdown is available for download online' }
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
        { badge: '✓', badgeType: 'ok', text: 'Typing Hindi on Remington (GAIL) or Inscript layout' },
        { badge: '✓', badgeType: 'ok', text: 'Taking a short practice trial session before actual test starts' }
      ]
    },
    card2: {
      title: '❌ What is NOT Allowed',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Using personal laptops, keyboards, or external devices' },
        { badge: '✗', badgeType: 'warn', text: 'Switching keyboard layout during the test session' },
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
      { num: 1, title: 'Accuracy first', text: 'Aim for 95%+ accuracy to maximize net WPM calculation' },
      { num: 2, title: 'Daily practice', text: '30–45 min daily is more effective than occasional long sessions' },
      { num: 3, title: 'Touch typing', text: 'Learn home row position for your Hindi layout and for English' },
      { num: 4, title: 'Target speed', text: 'Aim for 40 WPM Eng / 30 WPM Hin for comfortable qualification' },
      { num: 5, title: 'Mock tests', text: 'Practice full 15-minute timed sessions regularly' }
    ],
    col2Title: 'Content & Keyboard Tips',
    col2Tips: [
      { num: 1, title: 'Read ahead', text: 'Train your eyes to read 1–2 words ahead while typing' },
      { num: 2, title: 'Hindi Matras', text: 'Practice Inscript / Remington (GAIL) matras and half letters in Unicode' },
      { num: 3, title: 'Rhythm', text: 'Maintain a steady typing rhythm — avoid bursts followed by pauses' },
      { num: 4, title: 'Familiar content', text: 'Practice with government-style passages — similar to actual CPCT content' },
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
    title: 'PwD Compensatory Time',
    card1: {
      title: 'Official CPCT Rule Book',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Verified PwD candidates get 25 minutes compensatory time for the MCQ section' },
        { badge: 'i', badgeType: 'info', text: '5 minutes compensatory time for English typing' },
        { badge: 'i', badgeType: 'info', text: '5 minutes compensatory time for Hindi typing' }
      ]
    },
    card2: {
      title: 'Before the Test',
      items: [
        { badge: '✓', badgeType: 'ok', text: 'Follow the verification process described in the CPCT Rule Book and admit card' },
        { badge: 'i', badgeType: 'info', text: 'You can lengthen the practice timer here to match your compensatory time' }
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
        { badge: '✗', badgeType: 'warn', text: 'Confusing Remington Gail with Inscript layout during practice' }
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
        { badge: '✗', badgeType: 'warn', text: 'Not practicing Unicode Hindi on your chosen layout before exam day' },
        { badge: '✗', badgeType: 'warn', text: 'Underestimating the importance of posture and hand position' }
      ]
    }
  },
  proTips: {
    title: 'Pro Tips for Success',
    tips: [
      { num: 1, title: 'Simulate exam conditions', text: "Practice with 15-min timed tests in Unicode Hindi — don't just do casual drills" },
      { num: 2, title: 'Know score card validity', text: 'CPCT score card is valid for 7 years — qualifying with high WPM opens 7 years of MP jobs' },
      { num: 3, title: 'Correction strategy', text: 'Fix obvious large errors mid-passage — correct rest at end with remaining time' },
      { num: 4, title: 'Consistent WPM target', text: 'Practising toward 40 WPM Eng / 30 WPM Hin gives a margin above the 30 / 20 NWPM minimums' },
      { num: 5, title: 'Vary your reading', text: 'Practise general, cultural, scientific and administrative prose. Historical CPCT Hindi typing papers are not limited to office vocabulary.' },
      { num: 6, title: 'Start slow, finish strong', text: 'Build rhythm in first 2 minutes, then maintain steady pace through remaining 13 minutes' }
    ]
  },
  errorEvaluationRules: practiceErrorEvaluation,
  faqs: [
    {
      tag: 'VALIDITY 7 YRS',
      q: 'How long is the MP CPCT score card valid?',
      a: 'The official CPCT Rule Book states the score card is valid for 7 years. It is used for posts specified by MP GAD orders; check your recruitment notice.'
    },
    {
      tag: 'SPEED WPM',
      q: 'What is the minimum typing speed required to pass MP CPCT?',
      a: 'The minimum qualifying speed is 30 WPM for English typing and 20 WPM for Hindi typing (conducted for 15 minutes each).'
    },
    {
      tag: 'HINDI LAYOUT',
      q: 'Which Hindi font and keyboard layouts are used in MP CPCT?',
      a: 'Per the official CPCT Rule Book, Hindi typing is in Unicode on either Remington (GAIL) or Inscript layout.'
    },
    {
      tag: 'KEYBOARD & KEYS',
      q: 'Is Backspace key allowed in MP CPCT typing test?',
      a: 'Yes. CPCT publishes an unrestricted typing assessment that permits editing and deleting typed text. This drill enables Backspace by default. Follow the current centre instructions for your session.'
    },
    {
      tag: 'THEORY TEST',
      q: 'Is passing the computer theory section compulsory?',
      a: 'The minimum for the MCQ section is 38 marks (50%). Qualification is recorded per skill, so check which skills your post requires.'
    },
    {
      tag: 'EVALUATION RULES',
      q: 'How is net typing speed calculated in MP CPCT?',
      a: 'CPCT defines NWPM as correctly typed space-separated words divided by elapsed minutes. Wrong words earn no credit, with no five-mistake allowance or extra deduction. The published instructions allow submission after the whole passage is typed; incomplete text auto-submits at 15 minutes. TypingHub alignment and full/half error rows are practice diagnostics, not certified CPCT marks. The 85% screen benchmark is training feedback, not an extra qualifying gate.'
    }
  ],
  relatedTests: [
    { title: 'MP High Court Test', sub: '10 Min Hindi / Assistant', path: '/mp-high-court-test' },
    { title: 'SSC CGL DEST', sub: '2000 keys / 15 min', path: '/ssc-cgl-test' },
    { title: 'RSMSSB LDC Test', sub: 'Hindi + English / Rajasthan', path: '/rsmssb-ldc-test' },
    { title: 'UPSSSC JA Test', sub: '25 WPM Hindi / UP', path: '/upsssc-junior-assistant-test' },
    { title: 'Supreme Court JCA', sub: '35 WPM / Legal', path: '/supreme-court-jca-test' },
    { title: 'Hindi Typing Paragraphs', sub: '10 passages in full', path: '/hindi-typing-paragraph' }
  ],
  disclaimer: {
    text: 'Exam rules, validity terms, and software layouts are subject to change. This page summarises the official MP CPCT Rule Book; check cpct.mp.gov.in and your recruitment notice for current rules.',
    officialUrl: 'https://cpct.mp.gov.in',
    officialLabel: 'cpct.mp.gov.in'
  }
};
