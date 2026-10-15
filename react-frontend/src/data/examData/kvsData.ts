import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const kvsData: ExamInfoData = {
  examName: 'KVS Typing Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'commonMistakes'],
  ...examUniqueCopy['kvs-nvs-test'],
  overview: [
    'The <strong>Kendriya Vidyalaya Sangathan (KVS) Typing Skill Test</strong> applies to the <strong>Junior Secretariat Assistant (JSA)</strong> post. In the 2025 cycle (KVS/NVS Recruitment Notification 01/2025, conducted by CBSE) the notice also includes a Computer Proficiency Test — check the notice for its details.',
    'According to Corrigendum-2 dated 04-12-2025, the typing requirement for KVS JSA is <strong>35 w.p.m. in English</strong> or <strong>30 w.p.m. in Hindi</strong> on computer. The same corrigendum row covers <strong>Junior Assistant (NVS)</strong>, so the 35/30 w.p.m. requirement applies to both posts.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⌨️', label: 'Required Speed', value: '35 WPM (Eng) / 30 WPM (Hin)', sub: 'On computer, per Corrigendum-2 (04-12-2025)' },
    { icon: '🧮', label: 'Key Depressions', value: '10,500 / 9,000 KDPH', sub: 'Our conversion at 5 key depressions per word' },
    { icon: '🌐', label: 'Language Options', value: 'English or Hindi', sub: 'Check the notice for how the language is chosen' },
    { icon: '💻', label: 'Computer Proficiency Test', value: 'Part of 2025 cycle', sub: 'Check the notice for its pattern' },
    { icon: '⏱️', label: 'Practice Timer', value: '10 Minutes', sub: 'TypingHub practice length — check the notice for the official duration' },
    { icon: '⚙️', label: 'Conducted By', value: 'CBSE (2025 cycle)', sub: 'KVS/NVS Recruitment Notification 01/2025' }
  ],
  eligiblePosts: {
    title: 'Posts Requiring KVS Skill Test',
    posts: [
      'Junior Secretariat Assistant (JSA) — KVS',
      'Junior Assistant — NVS (same corrigendum row)'
    ],
    footerNote: 'Source: KVS/NVS Recruitment Notification 01/2025, Corrigendum-2 dated 04-12-2025.'
  },
  qualifyingStandards: {
    title: 'Typing Requirement (2025 Cycle)',
    tableHeaders: ['Language', 'Required Speed', 'Source'],
    tableRows: [
      { category: 'English', requirement: '35 w.p.m. on computer', statusBadge: { text: 'Corrigendum-2', type: 'green' } },
      { category: 'Hindi', requirement: '30 w.p.m. on computer', statusBadge: { text: 'Corrigendum-2', type: 'green' } }
    ],
    tableFooter: 'Error rules, test duration and PwBD provisions are set out in the notice and test instructions — check them.',
    notes: [
      { text: 'KVS JSA: 35 w.p.m. in English or 30 w.p.m. in Hindi on computer', isWarning: false },
      { text: 'The 2025 cycle also includes a Computer Proficiency Test — check the notice for its details', isWarning: false },
      { text: 'Corrigendum-2 lists Junior Assistant (NVS) and JSA (KVS) in one row with the same typing requirement', isWarning: false },
      { text: 'How mistakes are counted is set by the evaluation instructions for your recruitment', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Test Pattern — KVS Skill Test',
    card1: {
      title: 'What the Notice States',
      items: [
        { badge: '1', badgeType: 'info', text: 'Typing is tested on computer' },
        { badge: '2', badgeType: 'info', text: 'English: 35 w.p.m.; Hindi: 30 w.p.m.' },
        { badge: '3', badgeType: 'info', text: 'The 2025 cycle also includes a Computer Proficiency Test' },
        { badge: '4', badgeType: 'info', text: 'CBSE conducted the 2025 KVS/NVS recruitment' }
      ]
    },
    card2: {
      title: 'Check Your Notice',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Test duration and any trial session are set by the test instructions' },
        { badge: 'i', badgeType: 'info', text: 'Whether editing keys may be used is set by the test instructions' },
        { badge: 'i', badgeType: 'info', text: 'How errors and net speed are worked out is set by the evaluation rules' },
        { badge: 'i', badgeType: 'info', text: 'Requirements may change in later notifications' }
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
      { num: 5, title: 'Computer skills', text: 'Prepare for the Computer Proficiency Test described in the notice too' }
    ],
    col2Title: 'Content & Keyboard Tips',
    col2Tips: [
      { num: 1, title: 'Read ahead', text: 'Train your eyes to read 1–2 words ahead while typing' },
      { num: 2, title: 'Special characters', text: 'Practice commas, full stops, apostrophes, and capital letters' },
      { num: 3, title: 'Rhythm', text: 'Maintain a steady typing rhythm — avoid bursts followed by pauses' },
      { num: 4, title: 'Varied content', text: 'Practice with educational and administrative passages' },
      { num: 5, title: 'Timed sessions', text: 'Practise full timed sessions regularly on a computer' }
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
        { badge: 'i', badgeType: 'info', text: 'Accommodations for PwBD candidates are set out in the KVS/NVS notice' },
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
        { badge: '✗', badgeType: 'warn', text: 'Not practicing on a computer before exam day' },
        { badge: '✗', badgeType: 'warn', text: 'Underestimating the importance of posture and hand position' }
      ]
    }
  },
  proTips: {
    title: 'Pro Tips for Success',
    tips: [
      { num: 1, title: 'Simulate exam conditions', text: "Practice with full timed tests on a computer — don't just do short drills" },
      { num: 2, title: 'Read the instructions', text: 'Check the notice for duration, error and editing-key rules before you plan your practice' },
      { num: 3, title: 'Two tests to prepare', text: 'The 2025 cycle includes a Computer Proficiency Test as well as typing — prepare for both' },
      { num: 4, title: 'Consistent WPM target', text: 'Achieving 40 WPM consistently gives a margin above the 35 WPM requirement' },
      { num: 5, title: 'Varied passages', text: 'Practise with official letters and general passages so unfamiliar words do not slow you down' },
      { num: 6, title: 'Start slow, finish strong', text: 'Build rhythm in the first minutes, then hold a steady pace to the end' }
    ]
  },
  errorEvaluationRules: practiceErrorEvaluation,
  faqs: [
    {
      tag: 'SPEED WPM',
      q: 'What is the required typing speed for the KVS JSA post?',
      a: 'According to Corrigendum-2 (04-12-2025) to KVS/NVS Recruitment Notification 01/2025, it is 35 w.p.m. in English or 30 w.p.m. in Hindi on computer, for both JSA (KVS) and Junior Assistant (NVS).'
    },
    {
      tag: 'OTHER TESTS',
      q: 'Is there a computer test besides typing in KVS 2025?',
      a: 'Yes. The 2025 cycle also includes a Computer Proficiency Test. Check the notice for its pattern and how it is assessed.'
    },
    {
      tag: 'NET SPEED',
      q: 'How is net typing speed calculated in KVS typing test?',
      a: 'We could not confirm an official net-speed formula. The evaluation rules are set out in the notice and test instructions — check them. TypingHub practice reports use their own practice formula.'
    },
    {
      tag: 'KEYBOARD & KEYS',
      q: 'Is Backspace key allowed during KVS typing test?',
      a: 'Whether Backspace and Delete may be used is set by your recruitment’s typing-test instructions, so check them. This TypingHub mock allows Backspace by default so you can practise corrections.'
    },
    {
      tag: 'PWBD',
      q: 'Are there accommodations for PwBD candidates?',
      a: 'Provisions for PwBD candidates are set out in the KVS/NVS notice. Read the notice for eligibility and the certificates required.'
    },
    {
      tag: 'EVALUATION RULES',
      q: 'How are mistakes evaluated in KVS typing test?',
      a: 'How mistakes are counted is set by your recruitment’s evaluation instructions. The full- and half-weight errors shown here describe the TypingHub practice report only, not an official marking scheme.'
    }
  ],
  relatedTests: [
    { title: 'SSC CHSL Test', sub: '35 WPM / LDC, JSA', path: '/ssc-chsl-test' },
    { title: 'EPFO SSA Test', sub: '10,500 KDPH / NTA', path: '/epfo-ssa-test' },
    { title: 'SSC CGL DEST', sub: '2000 keys / 15 min', path: '/ssc-cgl-test' },
    { title: 'Delhi Police HCM', sub: '25 Marks / Head Constable', path: '/delhi-police-hcm-test' },
    { title: 'Junior Assistant Test', sub: '30 WPM / 10 Min', path: '/junior-assistant-test' },
    { title: '35 WPM Typing Test', sub: '350 words / 10 min', path: '/35-wpm-typing-test' }
  ],
  disclaimer: {
    text: 'The typing speed on this page follows Corrigendum-2 (04-12-2025) to KVS/NVS Recruitment Notification 01/2025. Patterns can change with each recruitment, so always check the notice for your exam.',
    officialUrl: 'https://www.cbse.gov.in/cbsenew/documents/Qualification_Corrigendum_05122025.pdf',
    officialLabel: 'CBSE — KVS/NVS Corrigendum-2 (check your notice)'
  }
};
