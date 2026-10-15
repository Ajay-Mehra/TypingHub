import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const juniorAssistantData: ExamInfoData = {
  examName: 'Junior Assistant Typing Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'commonMistakes', 'pwdAccommodations'],
  ...examUniqueCopy['junior-assistant-test'],
  overview: [
    '<strong>Junior Assistant typing practice</strong> on this page uses <strong>30 WPM in English</strong> or <strong>25 WPM in Hindi</strong> in a <strong>10-minute</strong> session as a TypingHub practice target. It is a general page for Junior Assistant, Junior Clerk and similar clerical posts.',
    'There is no single official Junior Assistant typing rule. Speed, duration, language, keyboard layout, error counting and whether the test is qualifying or marks-bearing differ by state, commission and department. Check your own advertisement for these details before choosing a practice pattern.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Practice duration', value: '10 minutes', sub: 'Default timer on this page' },
    { icon: '⌨️', label: 'Practice speed', value: '30 WPM (Eng) / 25 WPM (Hin)', sub: 'TypingHub target; check your advertisement' },
    { icon: '🎯', label: 'Practice accuracy target', value: '90%', sub: 'TypingHub target, not an official cutoff' },
    { icon: '🌐', label: 'Language preparation', value: 'English or Hindi', sub: 'Confirm the language and layout in your notice' },
    { icon: '🏆', label: 'Nature of official test', value: 'Varies', sub: 'Qualifying in some recruitments, marks-bearing in others' },
    { icon: '📄', label: 'Passage format', value: 'On-screen passage', sub: 'Typed into a box below the displayed text' },
    { icon: '⚙️', label: 'Report', value: 'Net speed and errors', sub: 'Practice report; does not establish official marks' },
    { icon: '📋', label: 'Latest instructions', value: 'Your advertisement', sub: 'Later notices and admit cards take precedence' }
  ],
  eligiblePosts: {
    title: 'Examples of Posts with a Typing Test',
    posts: [
      'Junior Assistant (State Secretariat)',
      'Junior Clerk / Clerical Cadre',
      'Assistant Grade-III',
      'Revenue Department Clerks',
      'Panchayati Raj Junior Assistants'
    ],
    footerNote: 'Post titles and typing rules vary by state and department; not every such post has the same test, and some have none.'
  },
  qualifyingStandards: {
    title: 'Practice Scores and Official Qualification',
    notes: [
      { text: 'Use this page’s speed and accuracy report to find weaknesses in your typing.' },
      { text: 'Use your own advertisement for the qualifying speed, duration, accuracy or error allowance, marks and accommodation conditions.' },
      { text: 'Some Junior Assistant recruitments test both Hindi and English, some use a single language, and some award marks for typing.' },
      { text: 'Do not convert practice error counts into an official examination score.', isWarning: true }
    ]
  },
  testPattern: {
    title: "What 30 WPM in 10 Minutes Means",
    card1: {
      title: "The numbers on this page",
      items: [
        { text: "10 minutes at 30 WPM English means about 300 correct words; at 25 WPM Hindi about 250." },
        { text: "Whether typing marks count depends on the notice: many tests are qualifying only, but some boards, such as RSSB, award marks." },
        { text: "The page uses a 90% accuracy target, so errors cost as much as slow typing." }
      ]
    },
    card2: {
      title: "How to practise it here",
      items: [
        { text: "Use official-letter and notice-style passages, since that is the text these posts handle." },
        { text: "Aim to finish around 330 words in English so a few errors do not drop you below 30 net WPM." },
        { text: "Practise the language you selected at the application stage only." }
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
    title: "A Routine for Clerical Typing",
    tips: [
      { num: 1, title: "Start with accuracy", text: "Type at a comfortable pace until accuracy stays above 90% for the full 10 minutes." },
      { num: 2, title: "Office vocabulary", text: "Drill words common in government letters and notices: reference, subject, department, directorate, sanction, forwarded." },
      { num: 3, title: "Build a speed margin", text: "Once accuracy is stable, push toward 33–35 WPM English or 28 WPM Hindi so you keep a margin above the minimum." },
      { num: 4, title: "Format details", text: "Practise numbers, dates and file references, which appear often in administrative text." }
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
      { num: 1, title: "Net, not gross", text: "Qualification depends on net speed after errors. A high gross speed with many errors can still fall short." },
      { num: 2, title: "Three-attempt check", text: "Take three fresh 10-minute passages. If all three clear 30 WPM English (or 25 WPM Hindi) net, your level is stable." },
      { num: 3, title: "Know your state", text: "Junior Assistant posts belong to different states and bodies. Check the exact speed, language and layout in your own notice." }
    ]
  },
  errorEvaluationRules: practiceErrorEvaluation,
  faqs: [
    {
      tag: 'SPEED WPM',
      q: 'What typing speed does this Junior Assistant page use?',
      a: 'This page uses 30 WPM English or 25 WPM Hindi in 10 minutes as a TypingHub practice target. Official speeds and durations differ by state and department, so check your own advertisement.'
    },
    {
      tag: 'KEYBOARD & KEYS',
      q: 'Is Backspace key allowed during Junior Assistant typing test?',
      a: 'Whether Backspace and Delete may be used is set by your recruitment\u2019s typing-test instructions, so check them. This TypingHub mock allows Backspace by default so you can practise corrections.'
    },
    {
      tag: 'MERIT & MARKS',
      q: 'Are Junior Assistant typing test marks added to final merit list?',
      a: 'It depends on the recruitment. Some treat the typing test as qualifying only, while others award marks for it. Your advertisement states which applies.'
    },
    {
      tag: 'PASSAGE CONTENT',
      q: 'What type of passages are given in Junior Assistant typing test?',
      a: 'Passages consist of government administrative notices, official letters, and general text.'
    },
    {
      tag: 'ACCURACY LEVEL',
      q: 'What accuracy should I aim for in Junior Assistant practice?',
      a: 'This page uses 90% as a practice target. Official tests set their own accuracy or error allowance, which differs by recruitment, so check your advertisement.'
    },
    {
      tag: 'EVALUATION RULES',
      q: 'How are mistakes evaluated in Junior Assistant typing test?',
      a: 'How mistakes are counted is set by your recruitment\u2019s evaluation instructions. The full- and half-weight errors shown here describe the TypingHub practice report only, not an official marking scheme.'
    }
  ],
  relatedTests: [
    { title: 'UPSSSC JA Test', sub: '25 WPM Hindi / UP', path: '/upsssc-junior-assistant-test' },
    { title: 'SSC CHSL Test', sub: '35 WPM / LDC, JSA', path: '/ssc-chsl-test' },
    { title: 'KVS JSA Test', sub: '35 WPM / 10 Min', path: '/kvs-nvs-test' },
    { title: 'EPFO SSA Test', sub: '10,500 KDPH / NTA', path: '/epfo-ssa-test' },
    { title: 'Superintendent Test', sub: '35 WPM / 10 Min', path: '/superintendent-test' },
    { title: 'WPM Calculator', sub: 'Net WPM with mistakes', path: '/wpm-calculator' }
  ],
  disclaimer: {
    text: 'There is no single official source for Junior Assistant typing rules. Speeds, durations and evaluation differ by state, commission and recruitment cycle, so use your own advertisement and later official notices.'
  }
};
