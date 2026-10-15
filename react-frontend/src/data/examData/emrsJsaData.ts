import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

// Source: NESTS (Ministry of Tribal Affairs) ESSE-2025 Information Bulletin
// dated 19 Sep 2025 and the Tier-II JSA result notice of 5 Sep 2026.
// Duration and error rules are not published. Researched 9 Oct 2026.
export const emrsJsaData: ExamInfoData = {
  examName: 'EMRS JSA Typing Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'commonMistakes', 'pwdAccommodations'],
  ...examUniqueCopy['emrs-jsa-test'],
  overview: [
    'The <strong>EMRS Junior Secretariat Assistant (JSA) skill test</strong> is part of the Eklavya Model Residential Schools Staff Selection Exam (ESSE-2025), run by NESTS under the Ministry of Tribal Affairs, with Tier-II conducted by CBSE. The Information Bulletin of 19 September 2025 asks for a minimum of <strong>35 WPM in English</strong> or <strong>30 WPM in Hindi</strong>, and says the skill test (<strong>type test through computer</strong>) is of <strong>qualifying nature</strong>.',
    'Candidates are called at 1:3 on Tier-II marks for 228 JSA posts. The Tier-II JSA result notice of 5 September 2026 says the skill-test schedule will be notified subsequently. NESTS has not published the test duration, how mistakes are counted or the Backspace rule, so the 10-minute timer, 35 WPM target and 95% accuracy target here are practice settings.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⌨️', label: 'English speed', value: '35 WPM', sub: 'ESSE-2025 Information Bulletin' },
    { icon: '🌐', label: 'Hindi option', value: '30 WPM', sub: 'Type test through computer' },
    { icon: '🏆', label: 'Nature of test', value: 'Qualifying', sub: 'Called at 1:3 on Tier-II marks' },
    { icon: '🏛️', label: 'Posts', value: '228 JSA', sub: 'ESSE-2025' },
    { icon: '⏱️', label: 'Duration', value: 'Not published', sub: '10 minutes here is a practice setting' },
    { icon: '📢', label: 'Skill-test date', value: 'To be notified', sub: 'Per the notice of 5 September 2026' }
  ],
  eligiblePosts: {
    title: 'Post Covered on This Page',
    posts: [
      'Junior Secretariat Assistant (JSA) — Eklavya Model Residential Schools, ESSE-2025'
    ],
    footerNote: 'Other ESSE-2025 posts follow their own selection process. KVS JSA has the same speeds but is a separate recruitment.'
  },
  qualifyingStandards: {
    title: 'What the Bulletin States',
    tableHeaders: ['Item', 'ESSE-2025', 'Status'],
    tableRows: [
      { category: 'Typing speed', requirement: '35 WPM English or 30 WPM Hindi', statusBadge: { text: 'Stated', type: 'green' } },
      { category: 'Mode and nature', requirement: 'Type test through computer, qualifying', statusBadge: { text: 'Stated', type: 'green' } },
      { category: 'Duration', requirement: 'Not published', statusBadge: { text: 'Check notice', type: 'yellow' } },
      { category: 'Error rule and Backspace', requirement: 'Not published', statusBadge: { text: 'Check notice', type: 'yellow' } }
    ],
    tableFooter: 'NESTS will notify the skill-test schedule. Read that notice for the duration, error rule and keys.',
    notes: [
      { text: 'The skill test is qualifying; it does not add to Tier-II marks' },
      { text: 'Up to three candidates per post are called, based on Tier-II marks' },
      { text: 'Do not assume KVS, SSC or CSIR error rules apply; NESTS has not published its own', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Test Pattern — What Is Known',
    card1: {
      title: 'Stated in the Bulletin',
      items: [
        { badge: '1', badgeType: 'info', text: 'Minimum 35 WPM English or 30 WPM Hindi' },
        { badge: '2', badgeType: 'info', text: 'Type test through computer' },
        { badge: '3', badgeType: 'info', text: 'Qualifying in nature' }
      ]
    },
    card2: {
      title: 'Not Published — Check the Notice',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Test duration' },
        { badge: 'i', badgeType: 'info', text: 'How mistakes are counted' },
        { badge: 'i', badgeType: 'info', text: 'Whether Backspace and Delete work' },
        { badge: 'i', badgeType: 'info', text: 'Date and venue: “will be notified subsequently”' }
      ]
    }
  },
  preparationTips: {
    title: 'Preparing While the Schedule Is Pending',
    tips: [
      { num: 1, title: 'Train for 10 minutes', text: 'Similar 35 / 30 WPM tests last 10 minutes. Build stamina for a full run until NESTS states the duration.' },
      { num: 2, title: 'Build a margin', text: 'At 35 WPM you need about 350 words in 10 minutes. Train to 40 WPM.' },
      { num: 3, title: 'Practise both Backspace settings', text: 'The Backspace rule is not published, so alternate runs with it on and off.' }
    ]
  },
  proTips: {
    title: 'Before the Skill Test',
    tips: [
      { num: 1, title: 'Watch NESTS notices', text: 'The schedule will be notified on the NESTS website. Read it for the duration and rules.' },
      { num: 2, title: 'Keep accuracy high', text: 'With no published error rule, keep practice accuracy above 95%.' }
    ]
  },
  errorEvaluationRules: practiceErrorEvaluation,
  faqs: [
    {
      tag: 'SPEED',
      q: 'What typing speed does EMRS JSA need?',
      a: '35 WPM in English or 30 WPM in Hindi, per the ESSE-2025 Information Bulletin. The type test is on computer and qualifying.'
    },
    {
      tag: 'DURATION',
      q: 'How long is the EMRS JSA typing test?',
      a: 'NESTS has not published the duration. Check the skill-test notice. The 10-minute timer on this page is a practice setting.'
    },
    {
      tag: 'SHORTLIST',
      q: 'How many candidates are called to the EMRS JSA skill test?',
      a: 'Candidates are called in the ratio 1:3 on Tier-II marks, for 228 JSA posts.'
    }
  ],
  relatedTests: [
    { title: 'KVS / NVS JSA', sub: '35 / 30 WPM / JSA', path: '/kvs-nvs-test' },
    { title: 'CSIR JSA Test', sub: '35 WPM / 5% rule', path: '/csir-jsa-test' },
    { title: 'SSC CHSL Test', sub: '35 WPM / LDC, JSA', path: '/ssc-chsl-test' },
    { title: 'DSSSB LDC Test', sub: '35 WPM / Delhi', path: '/dsssb-ldc-test' },
    { title: 'EPFO SSA Test', sub: '10,500 KDPH / NTA', path: '/epfo-ssa-test' },
    { title: '35 WPM Typing Test', sub: '350 words / 10 min', path: '/35-wpm-typing-test' }
  ],
  disclaimer: {
    text: 'Independent preparation guidance based on the NESTS ESSE-2025 Information Bulletin (19 September 2025) and the Tier-II JSA result notice of 5 September 2026, checked 9 October 2026. Duration and error rules are not published; read the skill-test notice when it is issued.',
    officialUrl: 'https://nests.tribal.gov.in',
    officialLabel: 'NESTS official website'
  }
};
