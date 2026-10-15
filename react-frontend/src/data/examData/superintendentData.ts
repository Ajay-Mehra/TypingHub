import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const superintendentData: ExamInfoData = {
  examName: 'Superintendent Typing Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'commonMistakes', 'pwdAccommodations'],
  ...examUniqueCopy['superintendent-test'],
  overview: [
    '<strong>Superintendent typing practice</strong> on this page uses <strong>35 WPM in English</strong> or <strong>30 WPM in Hindi</strong> in a <strong>10-minute</strong> session, with a 95% accuracy target, as a TypingHub practice target for Superintendent and similar supervisory clerical posts.',
    'There is no single official Superintendent typing rule. Many Superintendent posts are filled by promotion and have no typing test, and where a direct-recruitment test exists its speed, duration, accuracy and whether it is qualifying differ by state and department. Check your own advertisement for these details.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Practice duration', value: '10 minutes', sub: 'Default timer on this page' },
    { icon: '⌨️', label: 'Practice speed', value: '35 WPM (Eng) / 30 WPM (Hin)', sub: 'TypingHub target; check your advertisement' },
    { icon: '🎯', label: 'Practice accuracy target', value: '95%', sub: 'TypingHub target, not an official cutoff' },
    { icon: '🌐', label: 'Language preparation', value: 'English or Hindi', sub: 'Confirm the language and layout in your notice' },
    { icon: '🏆', label: 'Official typing test', value: 'Varies', sub: 'Some posts have none; others set their own rules' },
    { icon: '📄', label: 'Passage format', value: 'On-screen passage', sub: 'Typed into a box below the displayed text' },
    { icon: '⚙️', label: 'Report', value: 'Net speed and errors', sub: 'Practice report; does not establish official marks' },
    { icon: '📋', label: 'Latest instructions', value: 'Your advertisement', sub: 'Later notices and admit cards take precedence' }
  ],
  eligiblePosts: {
    title: 'Examples of Related Posts',
    posts: [
      'Office Superintendent (Secretariat)',
      'Assistant Superintendent',
      'Superintendent Grade-II',
      'Senior Clerical Superintendent',
      'Revenue Board Superintendent'
    ],
    footerNote: 'Post titles and rules vary by state and department; many of these posts are promotional and have no typing test.'
  },
  qualifyingStandards: {
    title: 'Practice Scores and Official Qualification',
    notes: [
      { text: 'Use this page’s speed and accuracy report to find weaknesses in your typing.' },
      { text: 'Use your own advertisement or recruitment rules to see whether a typing test applies and, if so, its speed, duration, accuracy and marks.' },
      { text: 'The 35 / 30 WPM and 95% figures are practice targets set by TypingHub, not an official standard.' },
      { text: 'Do not convert practice error counts into an official examination score.', isWarning: true }
    ]
  },
  testPattern: {
    title: "What 35 WPM at 95% Accuracy Means",
    card1: {
      title: "The numbers on this page",
      items: [
        { text: "10 minutes at 35 WPM English means about 350 correct words; at 30 WPM Hindi about 300." },
        { text: "A 95% accuracy target allows roughly one error in every twenty words." },
        { text: "Whether typing marks count depends on the notice: many tests are qualifying only, but some boards, such as RSSB, award marks." }
      ]
    },
    card2: {
      title: "How to practise it here",
      items: [
        { text: "Use administrative and supervisory text such as office orders and circulars." },
        { text: "Aim for about 380 words in English so a few errors do not take you below 35 net WPM." },
        { text: "Proofread your attempt against the passage; at this accuracy level small slips decide the result." }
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
    title: "A Routine for a High-Accuracy Test",
    tips: [
      { num: 1, title: "Accuracy before speed", text: "Hold 95% accuracy for full 10-minute passages before raising your pace." },
      { num: 2, title: "Administrative vocabulary", text: "Drill words common in office orders and circulars: hereby, competent authority, establishment, superannuation, sanctioned." },
      { num: 3, title: "Build a speed margin", text: "Once accuracy is stable, work toward 38–40 WPM English or 33 WPM Hindi to keep a margin above the minimum." },
      { num: 4, title: "Punctuation and capitals", text: "Designations, department names and dates are capitalised and punctuated precisely; practise them separately." }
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
      title: 'Check Your Notice',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Compensatory time, exemptions and other PwBD provisions are set by each recruitment notice' },
        { badge: '✓', badgeType: 'ok', text: 'Follow the certificate and claim process your advertisement describes' }
      ]
    },
    card2: {
      title: 'Practising Here',
      items: [
        { badge: 'i', badgeType: 'info', text: 'You can lengthen the practice timer to match any extra time your notice allows' },
        { badge: '✓', badgeType: 'ok', text: 'Confirm accommodations with the recruiting body before the test day' }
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
        { badge: '✗', badgeType: 'warn', text: 'Spending too much time correcting minor errors mid-way' },
        { badge: '✗', badgeType: 'warn', text: 'Retyping completed portions unnecessarily' },
        { badge: '✗', badgeType: 'warn', text: 'Not confirming personal details before test begins' }
      ]
    },
    card3: {
      title: 'Mindset Mistakes',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Panicking after making initial errors — composure is key' },
        { badge: '✗', badgeType: 'warn', text: 'Not practicing on official software interface before exam day' },
        { badge: '✗', badgeType: 'warn', text: 'Underestimating the importance of posture and hand position' }
      ]
    }
  },
  proTips: {
    title: "Using Your Report Before the Test",
    tips: [
      { num: 1, title: "Count errors, not just speed", text: "At 95% accuracy, more than about 17 errors in a 350-word passage is too many. Track the count each attempt." },
      { num: 2, title: "Three-attempt check", text: "Take three fresh 10-minute passages. If all three clear 35 WPM English (or 30 WPM Hindi) net at 95%, your level is stable." },
      { num: 3, title: "Know your department", text: "Superintendent posts differ between departments and states. Check the exact speed, language and accuracy rule in your notice." }
    ]
  },
  errorEvaluationRules: practiceErrorEvaluation,
  faqs: [
    {
      tag: 'SPEED WPM',
      q: 'What typing speed does this Superintendent page use?',
      a: 'This page uses 35 WPM English or 30 WPM Hindi in 10 minutes as a TypingHub practice target. Many Superintendent posts have no typing test, and where one exists the rules differ by department, so check your own advertisement.'
    },
    {
      tag: 'KEYBOARD & KEYS',
      q: 'Is Backspace key allowed during Superintendent typing test?',
      a: 'Whether Backspace and Delete may be used is set by your recruitment\u2019s typing-test instructions, so check them. This TypingHub mock allows Backspace by default so you can practise corrections.'
    },
    {
      tag: 'MERIT & MARKS',
      q: 'Are Superintendent typing test marks added to final merit list?',
      a: 'It depends on the recruitment. Some posts have no typing test, some treat it as qualifying only, and others award marks. Your advertisement or recruitment rules state which applies.'
    },
    {
      tag: 'PASSAGE CONTENT',
      q: 'What type of passages are given in Superintendent typing test?',
      a: 'Passages consist of administrative notices, official policy text, and general English/Hindi.'
    },
    {
      tag: 'ACCURACY LEVEL',
      q: 'What accuracy should I aim for in Superintendent practice?',
      a: 'This page uses 95% as a practice target. Any official accuracy or error allowance is set by your recruitment, so check your advertisement.'
    },
    {
      tag: 'EVALUATION RULES',
      q: 'How are mistakes evaluated in Superintendent typing test?',
      a: 'How mistakes are counted is set by your recruitment\u2019s evaluation instructions. The full- and half-weight errors shown here describe the TypingHub practice report only, not an official marking scheme.'
    }
  ],
  relatedTests: [
    { title: 'Junior Assistant Test', sub: '30 WPM / 10 Min', path: '/junior-assistant-test' },
    { title: 'SSC CGL DEST', sub: '2000 keys / 15 min', path: '/ssc-cgl-test' },
    { title: 'EPFO SSA Test', sub: '10,500 KDPH / NTA', path: '/epfo-ssa-test' },
    { title: 'Delhi Police HCM', sub: '25 Marks / Head Constable', path: '/delhi-police-hcm-test' },
    { title: 'Supreme Court JCA', sub: '35 WPM / Legal', path: '/supreme-court-jca-test' },
    { title: '35 WPM Typing Test', sub: '350 words / 10 min', path: '/35-wpm-typing-test' }
  ],
  disclaimer: {
    text: 'There is no single official source for Superintendent typing rules. Whether a typing test applies, and its speed, duration and evaluation, differ by state, department and recruitment cycle, so use your own advertisement and later official notices.'
  }
};
