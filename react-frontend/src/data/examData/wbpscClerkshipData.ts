import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

// Source: Public Service Commission, West Bengal, Clerkship Examination 2024,
// Advt No. 12/2024 published 6 Oct 2026. Duration and error rules are not
// stated. Researched 9 Oct 2026.
export const wbpscClerkshipData: ExamInfoData = {
  examName: 'WBPSC Clerkship Typing Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'commonMistakes', 'pwdAccommodations'],
  ...examUniqueCopy['wbpsc-clerkship-test'],
  overview: [
    'The <strong>WBPSC Clerkship typing test</strong> checks elementary knowledge of computer operation and the ability to type on computer at <strong>20 WPM in English</strong> or <strong>10 WPM in Bengali</strong>. It applies to Lower Division Assistant / Clerk posts in the Secretariat, Directorates and district and regional offices, under the Clerkship Examination 2024 (Advt No. 12/2024, published 6 October 2026, applications 6 to 26 October 2026).',
    'Final merit is on Part-I and Part-II marks, <strong>provided the candidate is found qualified</strong> in the computer operation and typing test. Part-I is tentatively in December 2026, and the typing test comes after Part-I and Part-II. The advertisement does not state the duration, how mistakes are counted or the Backspace rule, so the 10-minute timer, 20 WPM target and 90% accuracy target here are practice settings.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⌨️', label: 'English speed', value: '20 WPM', sub: 'Typing on computer, Advt 12/2024' },
    { icon: '🌐', label: 'Bengali option', value: '10 WPM', sub: 'One language is enough' },
    { icon: '🏆', label: 'Nature of test', value: 'Must be qualified', sub: 'Merit on Part-I and Part-II marks' },
    { icon: '💻', label: 'Also tested', value: 'Computer operation', sub: 'Elementary knowledge' },
    { icon: '⏱️', label: 'Duration', value: 'Not stated', sub: '10 minutes here is a practice setting' },
    { icon: '📢', label: 'Applications', value: '6–26 Oct 2026', sub: 'Vacancies to be announced later' }
  ],
  eligiblePosts: {
    title: 'Posts Covered on This Page',
    posts: [
      'Lower Division Assistant / Clerk — Secretariat and Directorates',
      'Lower Division Assistant / Clerk — district and regional offices'
    ],
    footerNote: 'The advertisement says vacancies will be announced later. Check WBPSC notices for the post list and counts.'
  },
  qualifyingStandards: {
    title: 'What Advt 12/2024 States',
    tableHeaders: ['Item', 'Advt 12/2024', 'Status'],
    tableRows: [
      { category: 'Typing speed', requirement: '20 WPM English or 10 WPM Bengali, on computer', statusBadge: { text: 'Stated', type: 'green' } },
      { category: 'Role in selection', requirement: 'Must be qualified before final merit', statusBadge: { text: 'Stated', type: 'green' } },
      { category: 'Duration', requirement: 'Not stated', statusBadge: { text: 'Check notice', type: 'yellow' } },
      { category: 'Error rule and Backspace', requirement: 'Not stated', statusBadge: { text: 'Check notice', type: 'yellow' } }
    ],
    tableFooter: 'The typing test follows Part-I and Part-II. WBPSC will publish its instructions before the test.',
    notes: [
      { text: 'The speed bar is low; accuracy and ease with a computer matter more than speed' },
      { text: 'The same test also judges elementary knowledge of computer operation' },
      { text: 'Duration, error rule and Backspace rule must come from WBPSC’s instructions', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Test Pattern — What Is Known',
    card1: {
      title: 'Stated in the Advertisement',
      items: [
        { badge: '1', badgeType: 'info', text: 'Typing on computer: 20 WPM English or 10 WPM Bengali' },
        { badge: '2', badgeType: 'info', text: 'Elementary knowledge of computer operation is also judged' },
        { badge: '3', badgeType: 'info', text: 'Must be qualified; merit on Part-I and Part-II marks' }
      ]
    },
    card2: {
      title: 'Not Stated — Check the Notice',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Test duration' },
        { badge: 'i', badgeType: 'info', text: 'How mistakes are counted' },
        { badge: 'i', badgeType: 'info', text: 'Whether Backspace and Delete work' },
        { badge: 'i', badgeType: 'info', text: 'Test date: after Part-I (tentatively December 2026) and Part-II' }
      ]
    }
  },
  preparationTips: {
    title: 'Preparing for a 20 WPM Test',
    tips: [
      { num: 1, title: 'Learn touch typing', text: 'If you are new to typing, build correct finger placement first. 20 WPM comes quickly once you stop looking at the keys.' },
      { num: 2, title: 'Make accuracy a habit', text: 'Keep practice accuracy above 90%; the error rule is not published.' },
      { num: 3, title: 'Get comfortable on a computer', text: 'The test also checks basic computer operation. Practise basic file handling and typing on a computer, not only a phone.' }
    ]
  },
  proTips: {
    title: 'Before the Typing Test',
    tips: [
      { num: 1, title: 'Prepare the papers first', text: 'The typing test comes after Part-I and Part-II, and merit is on those papers.' },
      { num: 2, title: 'Watch WBPSC notices', text: 'Read the typing-test instructions WBPSC issues for the duration and rules.' }
    ]
  },
  errorEvaluationRules: practiceErrorEvaluation,
  faqs: [
    {
      tag: 'MERIT',
      q: 'Does the WBPSC Clerkship typing test add marks?',
      a: 'No marks are mentioned for it. Final merit is on Part-I and Part-II marks, provided the candidate is found qualified in the computer and typing test.'
    },
    {
      tag: 'LANGUAGE',
      q: 'Can I type in Bengali instead of English?',
      a: 'Yes. Advt 12/2024 accepts 20 WPM in English or 10 WPM in Bengali. This practice page covers English.'
    },
    {
      tag: 'BACKSPACE',
      q: 'Is Backspace allowed in the WBPSC Clerkship typing test?',
      a: 'The advertisement does not say. Check WBPSC’s typing-test instructions. This practice page leaves Backspace on by default; you can switch it off.'
    }
  ],
  relatedTests: [
    { title: 'Junior Assistant Test', sub: '30 WPM / State', path: '/junior-assistant-test' },
    { title: 'HPRCA JOA & Clerk', sub: '30 or 25 WPM / Himachal', path: '/hprca-clerk-test' },
    { title: 'DSSSB LDC Test', sub: '35 WPM / Delhi', path: '/dsssb-ldc-test' },
    { title: 'SSC CHSL Test', sub: '35 WPM / LDC, JSA', path: '/ssc-chsl-test' },
    { title: 'UPSSSC JA Test', sub: '25 WPM Hindi / UP', path: '/upsssc-junior-assistant-test' },
    { title: 'Number Typing Test', sub: 'Figures and amounts', path: '/number-typing-test' }
  ],
  disclaimer: {
    text: 'Independent preparation guidance based on WBPSC Clerkship Examination 2024, Advertisement No. 12/2024 (published 6 October 2026), checked 9 October 2026. Duration and error rules are not stated; read WBPSC’s typing-test instructions when they are issued.',
    officialUrl: 'https://psc.wb.gov.in',
    officialLabel: 'WBPSC official website'
  }
};
