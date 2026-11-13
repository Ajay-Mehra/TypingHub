import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const epfoSsaData: ExamInfoData = {
  examName: 'EPFO SSA Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'commonMistakes', 'pwdAccommodations'],
  ...examUniqueCopy['epfo-ssa-test'],
  overview: [
    'The <strong>EPFO Social Security Assistant (SSA) Skill Test</strong> was a qualifying typing test in the 2023 recruitment, which EPFO conducted through NTA (National Testing Agency).',
    'For the 2023 recruitment, candidates needed <strong>35 w.p.m. in English</strong> (10,500 key depressions per hour) or <strong>30 w.p.m. in Hindi</strong> (9,000 key depressions per hour) over ten minutes. The archived official instructions specify <strong>Mangal with Inscript for Hindi</strong> and permit corrections throughout the sitting. This page uses its own language banks with an Inscript Hindi default. Check the next EPFO notice for the rules that apply to you.',
    'The general TypingHub aligner uses full and half word weights, while the 2023 EPFO instructions list the specified omission, spelling, paragraphing, punctuation and extra-content errors as full mistakes. The report and 95% character-accuracy indicator are <strong>practice feedback</strong>, not an official qualifying result or published error allowance.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Practice Timer', value: '10 Minutes', sub: 'Matches the 2023 EPFO skill-test passage time — confirm for a new cycle' },
    { icon: '⌨️', label: 'Required Speed (2023)', value: '35 WPM (Eng) / 30 WPM (Hin)', sub: '10,500 KDPH (English) or 9,000 KDPH (Hindi)' },
    { icon: '🌐', label: 'Language Options', value: 'English or Hindi', sub: 'Check the notice for how the language is chosen' },
    { icon: '🏆', label: 'Nature of Test', value: 'Qualifying', sub: 'Skill test was qualifying in the 2023 recruitment' },
    { icon: '💻', label: 'Mode', value: 'On Computer', sub: 'Typing test taken on computer' },
    { icon: '⚙️', label: 'Conducted By', value: 'NTA for EPFO (2023)', sub: 'Check the next EPFO notice for the agency' }
  ],
  eligiblePosts: {
    title: 'Post Requiring EPFO Skill Test',
    posts: [
      'Social Security Assistant (SSA)'
    ],
    footerNote: 'Speeds are worked out at 5 key depressions per word (35 WPM = 10,500 KDPH; 30 WPM = 9,000 KDPH).'
  },
  qualifyingStandards: {
    title: 'Qualifying Standard (2023 Recruitment)',
    notes: [
      { text: 'English: 35 w.p.m. (10,500 key depressions per hour) on computer', isWarning: false },
      { text: 'Hindi: 30 w.p.m. (9,000 key depressions per hour) on computer', isWarning: false },
      { text: 'The skill test was qualifying in nature', isWarning: false },
      { text: 'The 2023 instructions list the specified mistakes as full errors; they do not publish a 95% character-accuracy threshold. That indicator here is a practice target', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Test Pattern — EPFO SSA Skill Test',
    card1: {
      title: 'What We Know (2023)',
      items: [
        { badge: '1', badgeType: 'info', text: 'The skill test was taken on computer' },
        { badge: '2', badgeType: 'info', text: 'Candidates could type in English (35 w.p.m.) or Hindi (30 w.p.m.)' },
        { badge: '3', badgeType: 'info', text: 'The test was qualifying in nature' },
        { badge: '4', badgeType: 'info', text: 'EPFO conducted the 2023 recruitment through NTA' }
      ]
    },
    card2: {
      title: 'Check Your Notice',
      items: [
        { badge: 'i', badgeType: 'info', text: 'The November 2023 instructions gave 10 minutes, or 15 for PwBD candidates eligible for a scribe; Hindi used Mangal with Inscript' },
        { badge: 'i', badgeType: 'info', text: 'Those instructions allowed correction at any time and Backspace while the timer continued' },
        { badge: 'i', badgeType: 'info', text: 'Official speed was correct five-stroke words divided by ten; this general practice report does not reproduce every official error rule' },
        { badge: 'i', badgeType: 'info', text: 'Requirements may change in the next EPFO recruitment' }
      ]
    }
  },
  guidelines: {
    title: 'Important Guidelines',
    card1: {
      title: '✅ What to Do',
      items: [
        { badge: '✓', badgeType: 'ok', text: 'Read the notice and admit card instructions for your cycle' },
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
      { num: 1, title: 'Accuracy first', text: 'Aim for less than 3% errors before trying to increase speed' },
      { num: 2, title: 'Daily practice', text: '30–45 min daily is more effective than occasional long sessions' },
      { num: 3, title: 'Touch typing', text: 'Learn home row position and avoid looking at the keyboard' },
      { num: 4, title: 'Target speed', text: 'Aim for 40–45 WPM in practice to leave a margin above 35 WPM' },
      { num: 5, title: 'Mock tests', text: 'Practice full timed sessions regularly' }
    ],
    col2Title: 'Content & Keyboard Tips',
    col2Tips: [
      { num: 1, title: 'Read ahead', text: 'Train your eyes to read 1–2 words ahead while typing' },
      { num: 2, title: 'Special characters', text: 'Practice commas, full stops, apostrophes, and capital letters' },
      { num: 3, title: 'Rhythm', text: 'Maintain a steady typing rhythm — avoid bursts followed by pauses' },
      { num: 4, title: 'Varied content', text: 'Practise with general and administrative passages' },
      { num: 5, title: 'Hindi typists', text: 'Practise on the Hindi layout your notice specifies' }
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
        { badge: '✓', badgeType: 'ok', text: 'Type steadily and follow the on-screen instructions' },
        { badge: '✓', badgeType: 'ok', text: 'Do not panic if you make errors — stay focused on rhythm and accuracy' }
      ]
    }
  },
  pwdAccommodations: {
    title: 'PWD & Special Accommodations',
    card1: {
      title: 'Check the Notice',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Provisions for PwBD candidates are set out in the EPFO notice' },
        { badge: '✓', badgeType: 'ok', text: 'Read the eligibility and certificate requirements before applying' }
      ]
    },
    card2: {
      title: 'Before Test Day',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Keep the certificates the notice asks for ready' },
        { badge: '✓', badgeType: 'ok', text: 'Contact the help channels in the notice if anything is unclear' }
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
        { badge: '✗', badgeType: 'warn', text: 'Rushing and adding avoidable mistakes' },
        { badge: '✗', badgeType: 'warn', text: 'Skipping the on-screen instructions' },
        { badge: '✗', badgeType: 'warn', text: 'Not confirming personal details before test begins' }
      ]
    },
    card3: {
      title: 'Mindset Mistakes',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Panicking after making initial errors — composure is key' },
        { badge: '✗', badgeType: 'warn', text: 'Not practising timed computer-based tests before exam day' },
        { badge: '✗', badgeType: 'warn', text: 'Underestimating the importance of posture and hand position' }
      ]
    }
  },
  proTips: {
    title: 'Pro Tips for Success',
    tips: [
      { num: 1, title: 'Simulate exam conditions', text: "Practice with full timed tests on a computer — don't just do short drills" },
      { num: 2, title: 'Build a margin', text: 'Practise until you clear 35 WPM (English) or 30 WPM (Hindi) comfortably, not just occasionally' },
      { num: 3, title: 'Read the rules early', text: 'When the next EPFO notice is out, check its duration, error and editing-key rules first' },
      { num: 4, title: 'Consistent WPM target', text: 'Achieving 40 WPM consistently is better than peaking at 50 WPM with many errors' },
      { num: 5, title: 'Varied passages', text: 'Practise with administrative and general passages so unfamiliar words do not slow you down' },
      { num: 6, title: 'Start slow, finish strong', text: 'Build rhythm in the first minutes, then hold a steady pace to the end' }
    ]
  },
  errorEvaluationRules: practiceErrorEvaluation,
  faqs: [
    {
      tag: 'SPEED WPM',
      q: 'What is the required typing speed for EPFO SSA skill test?',
      a: 'In the 2023 recruitment it was 35 w.p.m. in English (10,500 key depressions per hour) or 30 w.p.m. in Hindi (9,000 key depressions per hour) on computer. EPFO’s November 2023 skill-test notice gave 10 minutes to type the passage, or 15 minutes for PwBD candidates eligible for a scribe. Check the next EPFO notice for the current requirement and test duration.'
    },
    {
      tag: 'EXAM BODY',
      q: 'Which agency conducts the EPFO SSA typing skill test?',
      a: 'EPFO conducted the 2023 SSA recruitment through the National Testing Agency (NTA). The next notice will name the agency for that cycle.'
    },
    {
      tag: 'HINDI FONT',
      q: 'Which Hindi font and layout are used for EPFO SSA test?',
      a: 'Point 3 of the archived official November 2023 SSA instructions names Mangal font with Inscript keyboard layout for Hindi. This page defaults to Inscript with Unicode output. Confirm the requirement for a later recruitment cycle.'
    },
    {
      tag: 'KEYBOARD & KEYS',
      q: 'Is Backspace key allowed during EPFO SSA typing test?',
      a: 'The 2023 instructions permit correction at any time during the test and expressly allow Backspace while the timer continues. This practice leaves Backspace enabled by default and does not impose a committed-word lock. Check later instructions for your cycle.'
    },
    {
      tag: 'MERIT & MARKS',
      q: 'Are EPFO SSA typing test marks added to final merit list?',
      a: 'In the 2023 recruitment the skill test was qualifying in nature. Check the next EPFO notice for how it is treated.'
    },
    {
      tag: 'EVALUATION RULES',
      q: 'How are mistakes evaluated in EPFO SSA typing test?',
      a: 'The 2023 instructions list omitted words, spelling, paragraphing, punctuation and extra content as full mistakes, then define speed as correct words divided by ten. They count words from total strokes including spaces divided by five, but do not fully explain the derivation of correct words. TypingHub’s full/half aligner and character accuracy are practice metrics rather than that official result.'
    }
  ],
  relatedTests: [
    { title: 'SSC CHSL Test', sub: '35 WPM / LDC, JSA', path: '/ssc-chsl-test' },
    { title: 'RRB NTPC Test', sub: '30 WPM / Railway', path: '/rrb-ntpc-test' },
    { title: 'SSC CGL DEST', sub: '2000 keys / 15 min', path: '/ssc-cgl-test' },
    { title: 'Delhi Police HCM', sub: '25 Marks / Head Constable', path: '/delhi-police-hcm-test' },
    { title: 'Superintendent Test', sub: '35 WPM / 10 Min', path: '/superintendent-test' },
    { title: '35 WPM Typing Test', sub: '350 words / 10 min', path: '/35-wpm-typing-test' }
  ],
  disclaimer: {
    text: 'The 2023 direct-recruitment advertisement and archived official November 2023 instructions were reviewed on 13 November 2026. The general practice report is not an official EPFO result. Departmental/probation tests and later recruitment cycles can differ; check the applicable current notice.',
    officialUrl: 'https://epfindia.gov.in',
    officialLabel: 'epfindia.gov.in — check the latest notice'
  }
};
