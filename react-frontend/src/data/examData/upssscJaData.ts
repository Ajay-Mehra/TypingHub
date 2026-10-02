import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const upssscJaData: ExamInfoData = {
  examName: 'UPSSSC Junior Assistant Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'pwdAccommodations'],
  ...examUniqueCopy['upsssc-junior-assistant-test'],
  overview: [
    'The <strong>UPSSSC Junior Assistant typing test</strong> is a qualifying skill test for Junior Assistant and similar posts. In its notice of 15-09-2026, UPSSSC shortlisted candidates of <strong>Advt 12-Exam/2024</strong> (3,279 Junior Assistant posts) for this test.',
    'Per published coverage of Advt 12-Exam/2024 — confirm in your notice: candidates must qualify BOTH <strong>Hindi typing at 25 WPM</strong> (5 minutes) and <strong>English typing at 30 WPM</strong> (5 minutes). Hindi may be typed in <strong>Kruti Dev 010</strong> (Remington) or <strong>Mangal</strong> (Inscript). 5 keystrokes count as 1 word, the first 5 errors are free and each further error deducts 5 words.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Time Duration', value: '5 Min Hin + 5 Min Eng', sub: 'Per published coverage — confirm in your notice' },
    { icon: '⌨️', label: 'Minimum Speed', value: '25 WPM (Hin) & 30 WPM (Eng)', sub: 'Both languages required, per published coverage' },
    { icon: '🌐', label: 'Hindi Fonts', value: 'Kruti Dev 010 & Mangal', sub: 'Kruti Dev (Remington) / Mangal (Inscript)' },
    { icon: '🏆', label: 'Nature of Test', value: 'Qualifying', sub: 'Per published coverage — confirm in your notice' },
    { icon: '📋', label: 'Recruitment', value: 'Advt 12-Exam/2024', sub: 'Shortlist notice dated 15-09-2026; 3,279 posts' },
    { icon: '🔢', label: 'Word Count', value: '5 Keystrokes = 1 Word', sub: 'Per published coverage — confirm in your notice' },
    { icon: '⚙️', label: 'Free Mistakes', value: '5 Free Errors', sub: 'Then 5 words deducted per error (per coverage)' },
    { icon: '📄', label: 'Backspace / Editing', value: 'Check your instructions', sub: 'Editing rules are not confirmed by the sources used here' }
  ],
  eligiblePosts: {
    title: 'Posts Covered by This Practice Page',
    posts: [
      'Junior Assistant (Kanishth Sahayak) — Advt 12-Exam/2024',
      'Similar UPSSSC clerical posts — check each advertisement'
    ],
    footerNote: 'Per published coverage of Advt 12-Exam/2024, both Hindi (25 WPM) and English (30 WPM) must be qualified. Other UPSSSC advertisements may differ.'
  },
  qualifyingStandards: {
    title: 'Qualifying Standards (Per Published Coverage)',
    tableHeaders: ['Language Section', 'Min Speed', 'Status'],
    tableRows: [
      { category: 'Hindi Typing (Kruti Dev / Mangal)', requirement: 'Minimum 25 WPM (5 Min)', statusBadge: { text: 'Both required', type: 'green' } },
      { category: 'English Typing', requirement: 'Minimum 30 WPM (5 Min)', statusBadge: { text: 'Both required', type: 'green' } },
      { category: 'Free Mistakes Allowance', requirement: 'First 5 errors free', statusBadge: { text: '5 Free Errors', type: 'yellow' } },
      { category: 'Error Penalty', requirement: '5 words deducted per further error', statusBadge: { text: 'Penalty', type: 'red' } },
      { category: 'Word Count', requirement: '5 keystrokes = 1 word', statusBadge: { text: 'Per coverage', type: 'blue' } }
    ],
    tableFooter: 'Figures are from published coverage of Advt 12-Exam/2024 (indiatyping.com, testbook) — confirm them in your UPSSSC notice and admit card.',
    notes: [
      { text: 'Per published coverage, both Hindi (25 WPM) and English (30 WPM) must be qualified' },
      { text: 'Hindi may be typed in Kruti Dev 010 (Remington) or Mangal (Inscript), per published coverage' },
      { text: 'Backspace and editing rules are not confirmed by these sources; follow the on-screen test instructions' },
      { text: 'The TypingHub practice report uses its own error weights and does not reproduce the official 5-word penalty', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Test Pattern — What Published Coverage Describes',
    card1: {
      title: 'Test Structure',
      items: [
        { badge: '1', badgeType: 'info', text: 'Hindi typing test of 5 minutes in Kruti Dev 010 (Remington) or Mangal (Inscript)' },
        { badge: '2', badgeType: 'info', text: 'English typing test of 5 minutes' },
        { badge: '3', badgeType: 'info', text: 'Both tests must be qualified: 25 WPM Hindi and 30 WPM English' },
        { badge: '4', badgeType: 'info', text: 'Check your admit card for the order, timing and centre instructions' }
      ]
    },
    card2: {
      title: 'Error Handling (Per Coverage)',
      items: [
        { badge: 'i', badgeType: 'info', text: '5 keystrokes are counted as 1 word' },
        { badge: '✓', badgeType: 'ok', text: 'The first 5 errors carry no penalty' },
        { badge: '✗', badgeType: 'warn', text: 'Each further error deducts 5 words' },
        { badge: 'i', badgeType: 'info', text: 'Backspace and editing limits are not confirmed here — follow the test instructions' }
      ]
    }
  },
  guidelines: {
    title: 'Important Guidelines',
    card1: {
      title: '✅ What is Allowed',
      items: [
        { badge: '✓', badgeType: 'ok', text: 'Correcting text as the on-screen test instructions permit' },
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
        { badge: '✗', badgeType: 'warn', text: 'Editing in ways the test instructions do not permit' },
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
      { num: 1, title: 'Accuracy first', text: 'Aim for fewer than 5 errors; per coverage, each error after that costs 5 words' },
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
      { num: 5, title: 'Error correction', text: 'Fix slips quickly without breaking rhythm, and follow the editing rules in your instructions' }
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
        { badge: '✓', badgeType: 'ok', text: 'Type continuously — fix errors as the test instructions permit' },
        { badge: '✓', badgeType: 'ok', text: 'Do not panic if you make errors — stay focused on rhythm and accuracy' },
        { badge: '✗', badgeType: 'warn', text: 'Do not retype the entire passage — it wastes time unnecessarily' }
      ]
    }
  },
  pwdAccommodations: {
    title: 'PwBD Provisions',
    card1: {
      title: 'Check Your Notice',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Compensatory time, scribes and any exemptions are set by the UPSSSC advertisement and notices' },
        { badge: '✓', badgeType: 'ok', text: 'Follow the certificate and claim process your notice describes' }
      ]
    },
    card2: {
      title: 'Practising Here',
      items: [
        { badge: 'i', badgeType: 'info', text: 'You can lengthen the practice timer to match any extra time your notice allows' },
        { badge: '✓', badgeType: 'ok', text: 'Confirm accommodations with UPSSSC before the test day' }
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
        { badge: '✗', badgeType: 'warn', text: 'Making more than 5 errors, each of which costs 5 words per coverage' },
        { badge: '✗', badgeType: 'warn', text: 'Retyping completed portions unnecessarily' },
        { badge: '✗', badgeType: 'warn', text: 'Not confirming selected Hindi font before test starts' }
      ]
    },
    card3: {
      title: 'Mindset Mistakes',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Panicking after making initial errors — composure is key' },
        { badge: '✗', badgeType: 'warn', text: 'Not reading the test-day editing instructions carefully' },
        { badge: '✗', badgeType: 'warn', text: 'Underestimating the importance of posture and hand position' }
      ]
    }
  },
  proTips: {
    title: 'Pro Tips for Success',
    tips: [
      { num: 1, title: 'Simulate exam conditions', text: "Practice 5-min timed tests for BOTH Hindi and English in the same session" },
      { num: 2, title: 'Count your errors', text: 'With 5 free errors and a 5-word deduction after that (per coverage), a few extra slips can cost more than slow typing' },
      { num: 3, title: 'Correction strategy', text: 'Correct slips as soon as you notice them, within whatever editing the test allows' },
      { num: 4, title: 'Consistent WPM target', text: 'Aim for 35 WPM Eng / 30 WPM Hin to comfortably pass under 5-minute pressure' },
      { num: 5, title: 'Know the passage type', text: 'UPSSSC passages consist of UP administrative notices, letters, and policy text' },
      { num: 6, title: 'Start slow, finish strong', text: 'Build rhythm in first 30 seconds, then maintain steady pace through remaining 4.5 minutes' }
    ]
  },
  errorEvaluationRules: practiceErrorEvaluation,
  faqs: [
    {
      tag: 'SPEED WPM',
      q: 'What is the required typing speed for UPSSSC Junior Assistant?',
      a: 'Per published coverage of Advt 12-Exam/2024, candidates must qualify both Hindi typing at 25 WPM (5 minutes) and English typing at 30 WPM (5 minutes). Confirm in your notice.'
    },
    {
      tag: 'HINDI FONTS',
      q: 'Which Hindi fonts are allowed in UPSSSC Junior Assistant test?',
      a: 'Per published coverage, Hindi may be typed in Kruti Dev 010 (Remington layout) or Mangal (Inscript layout). Confirm in your notice.'
    },
    {
      tag: 'BACKSPACE RULE',
      q: 'Is there a backspace limit in the UPSSSC typing test?',
      a: 'A limit on backspacing beyond recent words is sometimes described online, but it is not confirmed by the sources used for this page. Follow the editing instructions shown on your test screen.'
    },
    {
      tag: 'FREE MISTAKES',
      q: 'How many free mistakes are allowed in UPSSSC typing test?',
      a: 'Per published coverage, the first 5 errors carry no penalty and each further error deducts 5 words; 5 keystrokes count as 1 word. Confirm in your notice.'
    },
    {
      tag: 'MERIT & MARKS',
      q: 'Are UPSSSC typing test marks added to final merit list?',
      a: 'Per published coverage of Advt 12-Exam/2024, the typing test is qualifying and both Hindi and English must be passed. Confirm in your notice.'
    },
    {
      tag: 'EVALUATION RULES',
      q: 'How are mistakes evaluated in UPSSSC typing test?',
      a: 'How mistakes are counted is set by your recruitment\u2019s evaluation instructions. The full- and half-weight errors shown here describe the TypingHub practice report only, not an official marking scheme.'
    }
  ],
  relatedTests: [
    { title: 'MP CPCT Test', sub: '7 Yrs Valid / MAP_IT', path: '/mp-cpct-test' },
    { title: 'RSMSSB LDC Test', sub: '100 Marks / Rajasthan', path: '/rsmssb-ldc-test' },
    { title: 'SSC CHSL Test', sub: '35 WPM / LDC DEO', path: '/ssc-chsl-test' },
    { title: 'Allahabad High Court', sub: 'Legal text practice', path: '/allahabad-high-court-test' },
    { title: 'EPFO SSA Test', sub: '10,500 KDPH / NTA', path: '/epfo-ssa-test' }
  ],
  disclaimer: {
    text: 'This page refers to UPSSSC Advt 12-Exam/2024 and its shortlist notice of 15-09-2026. Speed, font and error figures are per published coverage, not the official notice text; patterns may change between advertisements, so confirm everything in your notice and admit card.',
    officialUrl: 'https://upsssc.gov.in',
    officialLabel: 'upsssc.gov.in — notices for Advt 12-Exam/2024'
  }
};
