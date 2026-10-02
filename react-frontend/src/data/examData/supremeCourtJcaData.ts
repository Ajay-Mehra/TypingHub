import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const supremeCourtJcaData: ExamInfoData = {
  examName: 'Supreme Court JCA Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'commonMistakes', 'pwdAccommodations'],
  ...examUniqueCopy['supreme-court-jca-test'],
  overview: [
    'The <strong>Supreme Court Junior Court Assistant (JCA) Typing Test</strong> is one stage of the JCA recruitment. Under the Scheme of Examination in the Supreme Court of India notification dated 4 February 2025, candidates take a <strong>Typing (English) test on computer</strong> with a minimum speed of <strong>35 WPM</strong> in <strong>10 minutes</strong>, with mistakes allowed up to <strong>3% of total words to be typed</strong>.',
    'Candidates who qualify the typing test and the descriptive test are called for interview. The notification does not describe typing marks, so treat the typing test as a stage you must clear and check your own notification for how each stage is evaluated.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Time Duration', value: '10 Minutes', sub: 'As stated in the 2025 Scheme of Examination' },
    { icon: '⌨️', label: 'Minimum Speed', value: '35 WPM', sub: 'Typing (English) test on computer' },
    { icon: '🌐', label: 'Language', value: 'English', sub: 'Typing (English) test' },
    { icon: '🏆', label: 'Nature of Test', value: 'Must be qualified', sub: 'Qualifying candidates (typing + descriptive) are called for interview' },
    { icon: '🎯', label: 'Mistakes Allowed', value: 'Up to 3%', sub: 'Of total words to be typed' },
    { icon: '💻', label: 'Mode', value: 'On Computer', sub: 'Check your admit card / instructions for test-day details' }
  ],
  eligiblePosts: {
    title: 'Post Covered on This Page',
    posts: [
      'Junior Court Assistant (JCA)'
    ],
    footerNote: 'Other Supreme Court posts (for example Court Master, Senior Personal Assistant and Personal Assistant) are recruited through their own notices with their own schemes. Check the notice for the post you are applying for.'
  },
  qualifyingStandards: {
    title: 'Qualifying Standard (2025 Notification)',
    tableHeaders: ['Requirement', 'As per notification', 'Status'],
    tableRows: [
      { category: 'Typing (English) on computer', requirement: 'Minimum 35 WPM in 10 minutes; mistakes allowed up to 3% of total words to be typed', statusBadge: { text: 'Check your notification', type: 'blue' } }
    ],
    tableFooter: 'Standards can change between recruitment cycles. Always confirm the speed, time and mistake allowance in the notification for your cycle.',
    notes: [
      { text: 'Both conditions apply: reach the minimum speed and stay within the 3% mistake allowance', isWarning: false },
      { text: 'Candidates who qualify the typing test and the descriptive test are called for interview', isWarning: false },
      { text: 'The notification does not state typing marks or a typing score; check your notification for evaluation details', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Test Pattern — What the Notification Says',
    card1: {
      title: 'Typing Test Basics',
      items: [
        { badge: '1', badgeType: 'info', text: 'Typing (English) test on computer' },
        { badge: '2', badgeType: 'info', text: 'Duration: 10 minutes' },
        { badge: '3', badgeType: 'info', text: 'Minimum speed: 35 WPM' },
        { badge: '4', badgeType: 'info', text: 'Mistakes allowed up to 3% of total words to be typed' },
        { badge: '5', badgeType: 'info', text: 'Candidates qualifying the typing and descriptive tests are called for interview' }
      ]
    },
    card2: {
      title: 'What to Confirm Yourself',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Passage type, on-screen layout and login procedure are not described in the notification' },
        { badge: 'i', badgeType: 'info', text: 'Whether Backspace / Delete may be used is set by the test-day instructions' },
        { badge: 'i', badgeType: 'info', text: 'How mistakes are counted is set by the official evaluation instructions' },
        { badge: 'i', badgeType: 'info', text: 'Read your admit card and test-day instructions carefully' }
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
      { num: 2, title: 'Error budget', text: 'Mistakes are allowed up to 3% of total words to be typed, so keep accuracy well above 97% in practice' },
      { num: 3, title: 'Correction strategy', text: 'Fix obvious large errors mid-passage — correct rest at end with remaining time' },
      { num: 4, title: 'Consistent WPM target', text: 'Practise a little above 35 WPM so exam nerves do not push you below the minimum' },
      { num: 5, title: 'Broad practice', text: 'The notification does not describe the passage, so practise varied English text with punctuation and numbers' },
      { num: 6, title: 'Start slow, finish strong', text: 'Build rhythm in first 1–2 minutes, then maintain steady pace through remaining 8 minutes' }
    ]
  },
  errorEvaluationRules: practiceErrorEvaluation,
  faqs: [
    {
      tag: 'SELECTION',
      q: 'Are Supreme Court JCA typing test marks added to final merit list?',
      a: 'The 2025 notification does not mention typing marks. It states that candidates who qualify the typing test and the descriptive test are called for interview. Check your notification for how each stage is evaluated.'
    },
    {
      tag: 'SPEED WPM',
      q: 'What is the minimum required typing speed for Supreme Court JCA?',
      a: 'The 2025 notification specifies a Typing (English) test on computer with a minimum speed of 35 WPM, for 10 minutes.'
    },
    {
      tag: 'ERROR LIMIT',
      q: 'What is the maximum permissible error percentage for JCA test?',
      a: 'The notification allows mistakes up to 3% of total words to be typed. Check your notification for how mistakes are counted.'
    },
    {
      tag: 'KEYBOARD & KEYS',
      q: 'Is Backspace key allowed during Supreme Court JCA typing test?',
      a: 'Whether Backspace and Delete may be used is set by your recruitment\u2019s typing-test instructions, so check them. This TypingHub mock allows Backspace by default so you can practise corrections.'
    },
    {
      tag: 'PASSAGE CONTENT',
      q: 'What type of passages are given in Supreme Court JCA typing test?',
      a: 'The notification does not describe the passage beyond an English typing test on computer. Practising varied formal English, including legal-style text, is a sensible preparation.'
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
    { title: 'Allahabad High Court', sub: 'Legal text practice', path: '/allahabad-high-court-test' }
  ],
  disclaimer: {
    text: 'Based on the Scheme of Examination in Supreme Court of India notification F.6/2025-SC(RC) dated 4 February 2025. Patterns can change with each recruitment cycle, so always check the notification for your cycle.',
    officialUrl: 'https://cdnbbsr.s3waas.gov.in/s3ec0490f1f4972d133619a60c30f3559e/uploads/2025/02/2025020434.pdf',
    officialLabel: 'SCI notification (4 Feb 2025, PDF)'
  }
};
