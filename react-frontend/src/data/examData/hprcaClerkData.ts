import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

// Source: HPRCA Advt 01/2026 (21 Jan 2026, JOA (IT) Post Code 26001) and
// Advt 13/2026 (7 Aug 2026, Clerk Post Code 26045). The JOA qualifying clause
// and the 30 Mar 2026 addendum were not read. Researched 9 Oct 2026.
export const hprcaClerkData: ExamInfoData = {
  examName: 'HPRCA JOA (IT) & Clerk Typing Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'commonMistakes', 'pwdAccommodations'],
  ...examUniqueCopy['hprca-clerk-test'],
  overview: [
    'The <strong>HPRCA typing test</strong> is the skill test for Himachal Pradesh Rajya Chayan Aayog, Hamirpur (successor to HPSSC) clerical posts. Advt 01/2026 (21 January 2026) for <strong>Junior Office Assistant (IT)</strong>, Post Code 26001, asks for a computer typing speed of <strong>30 WPM in English or 25 WPM in Hindi</strong>. Advt 13/2026 (7 August 2026) for <strong>Clerk</strong>, Post Code 26045, asks for the same speeds on computer.',
    'Advt 13/2026 says the skill test is of <strong>qualifying nature</strong>. The advertisements read for this page do not state the test duration, how mistakes are counted or whether Backspace works, so the 10-minute timer, 30 WPM target and 90% accuracy target here are practice settings. Check the typing-test notice and any addendum HPRCA issues for your post code.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⌨️', label: 'English speed', value: '30 WPM', sub: 'On computer, per Advt 01/2026 and 13/2026' },
    { icon: '🌐', label: 'Hindi option', value: '25 WPM', sub: 'One language is enough' },
    { icon: '🏆', label: 'Nature of test', value: 'Qualifying', sub: 'Stated in Advt 13/2026 (Clerk)' },
    { icon: '⏱️', label: 'Duration', value: 'Not stated', sub: '10 minutes here is a practice setting' },
    { icon: '🎯', label: 'Error rule', value: 'Not stated', sub: 'Check the typing-test notice' },
    { icon: '📢', label: 'JOA (IT) status', value: 'Typing test next', sub: 'CBT held 28 Sep – 1 Oct 2026' }
  ],
  eligiblePosts: {
    title: 'Posts Covered on This Page',
    posts: [
      'Junior Office Assistant (IT) Job Trainee — Post Code 26001, Advt 01/2026 (234 posts)',
      'Clerk Job Trainee — Post Code 26045, Advt 13/2026 (40 posts)'
    ],
    footerNote: 'HP district court Clerk posts are recruited by the High Court of Himachal Pradesh with a different typing rule. Use the HP Court Clerk page for those.'
  },
  qualifyingStandards: {
    title: 'What the Advertisements State',
    tableHeaders: ['Item', 'HPRCA adverts', 'Status'],
    tableRows: [
      { category: 'Typing speed', requirement: '30 WPM English or 25 WPM Hindi, on computer', statusBadge: { text: 'Stated', type: 'green' } },
      { category: 'Nature of skill test', requirement: 'Qualifying (Advt 13/2026)', statusBadge: { text: 'Stated', type: 'green' } },
      { category: 'Duration', requirement: 'Not stated in the adverts read', statusBadge: { text: 'Check notice', type: 'yellow' } },
      { category: 'Error rule and Backspace', requirement: 'Not stated in the adverts read', statusBadge: { text: 'Check notice', type: 'yellow' } }
    ],
    tableFooter: 'The qualifying clause of Advt 01/2026 (JOA IT) and its addendum of 30 March 2026 were not read for this page. Check both on the HPRCA website.',
    notes: [
      { text: 'You type in English or Hindi, not both' },
      { text: 'The typing test follows the CBT; the JOA (IT) CBT was held from 28 September to 1 October 2026' },
      { text: 'Duration, error rule and Backspace rule must come from the HPRCA typing-test notice', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Test Pattern — What Is Known',
    card1: {
      title: 'Stated in the Adverts',
      items: [
        { badge: '1', badgeType: 'info', text: 'Typing on computer' },
        { badge: '2', badgeType: 'info', text: 'English 30 WPM or Hindi 25 WPM' },
        { badge: '3', badgeType: 'info', text: 'Skill test of qualifying nature (Advt 13/2026)' }
      ]
    },
    card2: {
      title: 'Not Stated — Check the Notice',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Test duration' },
        { badge: 'i', badgeType: 'info', text: 'How mistakes are counted' },
        { badge: 'i', badgeType: 'info', text: 'Whether Backspace and Delete work' },
        { badge: 'i', badgeType: 'info', text: 'Typing-test date (not announced on 9 October 2026)' }
      ]
    }
  },
  preparationTips: {
    title: 'Preparing for 30 WPM',
    tips: [
      { num: 1, title: 'Train past the bar', text: 'At 30 WPM you need about 300 words in 10 minutes. Aim for 35 WPM in practice for a safe margin.' },
      { num: 2, title: 'Keep accuracy steady', text: 'The error rule is not published, so hold accuracy above 90% while you build speed.' },
      { num: 3, title: 'Use full-length runs', text: 'Practise complete 10-minute sessions until the real duration is announced.' }
    ]
  },
  proTips: {
    title: 'Before the Typing Test',
    tips: [
      { num: 1, title: 'Watch HPRCA notices', text: 'The JOA (IT) typing test is the next stage. Check the HPRCA website for the date and instructions.' },
      { num: 2, title: 'Practise both Backspace settings', text: 'Until the rule is known, alternate runs with Backspace on and off.' }
    ]
  },
  errorEvaluationRules: practiceErrorEvaluation,
  faqs: [
    {
      tag: 'SPEED',
      q: 'What typing speed does HPRCA JOA (IT) need?',
      a: '30 WPM in English or 25 WPM in Hindi on computer, per Advt 01/2026. The Clerk post (Advt 13/2026) asks for the same speeds.'
    },
    {
      tag: 'QUALIFYING',
      q: 'Is the HPRCA typing test qualifying?',
      a: 'Advt 13/2026 (Clerk) says the skill test is of qualifying nature. Check Advt 01/2026 and its addendum for the JOA (IT) wording.'
    },
    {
      tag: 'BACKSPACE',
      q: 'Is Backspace allowed in the HPRCA typing test?',
      a: 'The advertisements read for this page do not say. Check the HPRCA typing-test notice. This practice page leaves Backspace on by default; you can switch it off.'
    },
    {
      tag: 'DATE',
      q: 'When is the HPRCA JOA (IT) typing test?',
      a: 'Not announced on 9 October 2026. The CBT was held from 28 September to 1 October 2026 and the typing test is the next stage.'
    }
  ],
  relatedTests: [
    { title: 'HP Court Clerk Test', sub: '30 + 25 WPM / both languages', path: '/hp-court-clerk-test' },
    { title: 'Junior Assistant Test', sub: '30 WPM / State', path: '/junior-assistant-test' },
    { title: 'PSSSB Clerk Test', sub: '30 WPM / Punjab', path: '/psssb-clerk-test' },
    { title: 'RSMSSB LDC Test', sub: 'Speed + efficiency / Rajasthan', path: '/rsmssb-ldc-test' },
    { title: 'WBPSC Clerkship Test', sub: '20 WPM / West Bengal', path: '/wbpsc-clerkship-test' },
    { title: 'WPM Calculator', sub: 'Net WPM with mistakes', path: '/wpm-calculator' }
  ],
  disclaimer: {
    text: 'Independent preparation guidance based on HPRCA Advertisements 01/2026 and 13/2026, checked 9 October 2026. The JOA (IT) qualifying clause and the 30 March 2026 addendum were not read. Confirm duration, error rule and Backspace rule in the HPRCA typing-test notice.',
    officialUrl: 'https://hprca.hp.gov.in',
    officialLabel: 'HPRCA official website'
  }
};
