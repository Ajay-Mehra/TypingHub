import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const supremeCourtJcaData: ExamInfoData = {
  examName: 'Supreme Court JCA Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'commonMistakes', 'pwdAccommodations'],
  ...examUniqueCopy['supreme-court-jca-test'],
  overview: [
    'The <strong>Supreme Court Junior Court Assistant (JCA) Typing Test</strong> is one stage of the JCA recruitment. The Supreme Court of India notice F.6/2026-SC(RC) dated 30 September 2026 (250 vacancies, applications from 7 to 28 October 2026) lists a <strong>Typing Speed Test on Computer in English</strong> with a minimum speed of <strong>35 WPM</strong> in <strong>10 minutes</strong>, for <strong>50 marks</strong> with <strong>25 minimum qualifying marks</strong>, and mistakes allowed up to <strong>3% of the total words typed</strong>.',
    'The earlier notice of 4 February 2025 set the same speed, time and 3% allowance but did not state typing marks. Read the 2026 Scheme of Examination for how the typing marks sit alongside the other stages, and check for any later corrigendum.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Time Duration', value: '10 Minutes', sub: 'As stated in the 2026 Scheme of Examination' },
    { icon: '⌨️', label: 'Minimum Speed', value: '35 WPM', sub: 'Typing Speed Test on computer' },
    { icon: '🌐', label: 'Language', value: 'English', sub: 'English language typing test' },
    { icon: '🏆', label: 'Marks', value: '50 marks', sub: 'Minimum qualifying marks: 25' },
    { icon: '🎯', label: 'Mistakes Allowed', value: 'Up to 3%', sub: 'Of the total words typed' },
    { icon: '💻', label: 'Mode', value: 'On Computer', sub: 'Check your admit card / instructions for test-day details' },
    { icon: '📢', label: 'Vacancies and Applications', value: '250; 7–28 October 2026', sub: 'Notice F.6/2026-SC(RC), 30 September 2026' }
  ],
  eligiblePosts: {
    title: 'Post Covered on This Page',
    posts: [
      'Junior Court Assistant (JCA)'
    ],
    footerNote: 'Other Supreme Court posts (for example Court Master, Senior Personal Assistant and Personal Assistant) are recruited through their own notices with their own schemes. Check the notice for the post you are applying for.'
  },
  qualifyingStandards: {
    title: 'Qualifying Standard (2026 Notice)',
    tableHeaders: ['Requirement', 'As per notice', 'Status'],
    tableRows: [
      { category: 'Typing Speed Test on computer (English)', requirement: 'Minimum 35 WPM in 10 minutes; 50 marks with 25 minimum qualifying marks; mistakes allowed up to 3% of the total words typed', statusBadge: { text: 'Check your notice', type: 'blue' } }
    ],
    tableFooter: 'Standards can change between recruitment cycles. Always confirm the speed, time, marks and mistake allowance in the notice for your cycle.',
    notes: [
      { text: 'The 2026 notice lists four figures for the typing test: 35 WPM minimum, 10 minutes, 50 marks with 25 to qualify, and mistakes up to 3% of the total words typed', isWarning: false },
      { text: 'The February 2025 notice did not state typing marks; use the 2026 scheme for this cycle', isWarning: false },
      { text: 'How mistakes are counted and how marks are awarded are set by the official evaluation instructions; check them', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Test Pattern — What the 2026 Notice Says',
    card1: {
      title: 'Typing Test Basics',
      items: [
        { badge: '1', badgeType: 'info', text: 'Typing Speed Test on computer, in English' },
        { badge: '2', badgeType: 'info', text: 'Duration: 10 minutes' },
        { badge: '3', badgeType: 'info', text: 'Minimum speed: 35 WPM' },
        { badge: '4', badgeType: 'info', text: '50 marks; minimum qualifying marks 25' },
        { badge: '5', badgeType: 'info', text: 'Mistakes allowed: 3% of the total words typed' }
      ]
    },
    card2: {
      title: 'What to Confirm Yourself',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Passage type, on-screen layout and login procedure are not described in the notice' },
        { badge: 'i', badgeType: 'info', text: 'Whether Backspace / Delete may be used is set by the test-day instructions' },
        { badge: 'i', badgeType: 'info', text: 'How mistakes are counted and marks awarded is set by the official evaluation instructions' },
        { badge: 'i', badgeType: 'info', text: 'Read the Scheme of Examination for the other stages, and your admit card' }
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
        { badge: '✓', badgeType: 'ok', text: 'Any PwBD facility only as permitted by the notice for your post' },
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
      { num: 1, title: 'Accuracy first', text: 'Practise until you stay comfortably inside the 3% mistake allowance' },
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
      { num: 4, title: 'Varied content', text: 'Mix formal English passages, including legal-style text, into your practice' },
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
        { badge: 'i', badgeType: 'info', text: 'Any PwBD relaxation or exemption is governed by the notification for your cycle' },
        { badge: '✓', badgeType: 'ok', text: 'Check the notification and claim any facility in the manner it prescribes' }
      ]
    },
    card2: {
      title: 'Other PwBD Categories',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Scribe or compensatory time for the typing test: check your notification' },
        { badge: '✓', badgeType: 'ok', text: 'Keep the required certificates ready as the notification specifies' }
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
        { badge: '✗', badgeType: 'warn', text: 'Practising only easy text before exam day' },
        { badge: '✗', badgeType: 'warn', text: 'Underestimating the importance of posture and hand position' }
      ]
    }
  },
  proTips: {
    title: 'Pro Tips for Success',
    tips: [
      { num: 1, title: 'Simulate exam conditions', text: "Practice with 10-min timed legal passages — don't just do casual drills" },
      { num: 2, title: 'Error budget', text: 'Mistakes are allowed up to 3% of the total words typed, so keep accuracy well above 97% in practice' },
      { num: 3, title: 'Correction strategy', text: 'Fix obvious large errors mid-passage — correct rest at end with remaining time' },
      { num: 4, title: 'Consistent WPM target', text: 'Practise a little above 35 WPM so exam nerves do not push you below the minimum' },
      { num: 5, title: 'Broad practice', text: 'The notice does not describe the passage, so practise varied English text with punctuation and numbers' },
      { num: 6, title: 'Start slow, finish strong', text: 'Build rhythm in first 1–2 minutes, then maintain steady pace through remaining 8 minutes' }
    ]
  },
  errorEvaluationRules: practiceErrorEvaluation,
  faqs: [
    {
      tag: 'SELECTION',
      q: 'Are Supreme Court JCA typing test marks added to final merit list?',
      a: 'The 30 September 2026 notice gives the typing test 50 marks, with 25 as the minimum qualifying marks. Read its Scheme of Examination for how those marks are used alongside the other stages; the 2025 notice did not state typing marks.'
    },
    {
      tag: 'SPEED WPM',
      q: 'What is the minimum required typing speed for Supreme Court JCA?',
      a: 'The 2026 notice specifies a Typing Speed Test on computer in English with a minimum speed of 35 WPM, for 10 minutes.'
    },
    {
      tag: 'ERROR LIMIT',
      q: 'What is the maximum permissible error percentage for JCA test?',
      a: 'The 2026 notice allows mistakes up to 3% of the total words typed. Check the evaluation instructions for how mistakes are counted.'
    },
    {
      tag: 'KEYBOARD & KEYS',
      q: 'Is Backspace key allowed during Supreme Court JCA typing test?',
      a: 'Whether Backspace and Delete may be used is set by your recruitment\u2019s typing-test instructions, so check them. This TypingHub mock allows Backspace by default so you can practise corrections.'
    },
    {
      tag: 'PASSAGE CONTENT',
      q: 'What type of passages are given in Supreme Court JCA typing test?',
      a: 'The notice does not describe the passage beyond an English typing test on computer. Practising varied formal English, including legal-style text, is a sensible preparation.'
    },
    {
      tag: 'EVALUATION RULES',
      q: 'How are mistakes evaluated in Supreme Court JCA typing test?',
      a: 'How mistakes are counted is set by your recruitment\u2019s evaluation instructions. The full- and half-weight errors shown here describe the TypingHub practice report only, not an official marking scheme.'
    }
  ],
  relatedTests: [
    { title: 'Delhi High Court SPA', sub: '40 WPM / Legal', path: '/delhi-high-court-test' },
    { title: 'Patna High Court Test', sub: '40/30 WPM (reported)', path: '/patna-high-court-test' },
    { title: 'SSC CGL DEST', sub: '2000 keys / 15 min', path: '/ssc-cgl-test' },
    { title: 'District Court Clerk', sub: '30 WPM / Judicial', path: '/district-court-test' },
    { title: 'Allahabad High Court', sub: 'Legal text practice', path: '/allahabad-high-court-test' },
    { title: '35 WPM Typing Test', sub: '350 words / 10 min', path: '/35-wpm-typing-test' }
  ],
  disclaimer: {
    text: 'Based on the Scheme of Examination in Supreme Court of India notice F.6/2026-SC(RC) dated 30 September 2026, checked 9 October 2026; the previous cycle used notice F.6/2025-SC(RC) of 4 February 2025. Patterns can change with each recruitment cycle, so always check the notice and any corrigendum for your cycle.',
    officialUrl: 'https://cdnbbsr.s3waas.gov.in/s3ec0490f1f4972d133619a60c30f3559e/uploads/2026/09/2026093036.pdf',
    officialLabel: 'SCI notice F.6/2026-SC(RC) (30 Sep 2026, PDF)'
  }
};
