import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

// Source: High Court of Himachal Pradesh, Advt DJ-ADVT./2026 (1) dated
// 5 Aug 2026 (Clerk, District Judiciary) and the Clerk typing-test
// instructions of 28 Mar 2023. Researched 9 Oct 2026.
export const hpCourtClerkData: ExamInfoData = {
  examName: 'HP District Court Clerk Typing Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'commonMistakes', 'pwdAccommodations'],
  ...examUniqueCopy['hp-court-clerk-test'],
  overview: [
    'The <strong>HP District Court Clerk typing test</strong> is run by the High Court of Himachal Pradesh for Clerk (Group-C) posts in the District Judiciary. Advt DJ-ADVT./2026 (1), dated 5 August 2026, covers 141 posts (84 regular and 57 on contract) and asks for <strong>30 WPM in English and 25 WPM in Hindi</strong> on computers, using the <strong>Kruti Dev-10</strong> font. Both languages must be qualified.',
    'The typing-test instructions give <strong>10 minutes</strong> for each test and permit <strong>only 10% mistakes</strong>, without saying how mistakes are counted. The test is merely qualifying; merit comes from the written test. The High Court provides the software and keyboards. This page practises the English test with a 10-minute timer, a 30 WPM target and a 90% accuracy target; it does not cover the Hindi test.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⌨️', label: 'English speed', value: '30 WPM', sub: 'On computer' },
    { icon: '🌐', label: 'Hindi speed', value: '25 WPM', sub: 'Kruti Dev-10 font; also compulsory' },
    { icon: '⏱️', label: 'Duration', value: '10 minutes per test', sub: 'Per the typing-test instructions' },
    { icon: '🎯', label: 'Mistakes permitted', value: 'Only 10%', sub: 'Counting method not stated' },
    { icon: '🏆', label: 'Nature of test', value: 'Merely qualifying', sub: 'Merit from the written test' },
    { icon: '💻', label: 'Equipment', value: 'Provided by the High Court', sub: 'Own keyboards are not allowed' },
    { icon: '🏛️', label: 'Posts', value: '141 Clerk posts', sub: 'Applications closed 10 September 2026' }
  ],
  eligiblePosts: {
    title: 'Post Covered on This Page',
    posts: [
      'Clerk (Group-C), District Judiciary of Himachal Pradesh — Advt DJ-ADVT./2026 (1)'
    ],
    footerNote: 'HPRCA Clerk and JOA (IT) posts are a different recruitment: they accept English or Hindi, not both. Use the HPRCA page for those.'
  },
  qualifyingStandards: {
    title: 'Typing Standard (2026 Advertisement)',
    tableHeaders: ['Test', 'Standard', 'Font / mode'],
    tableRows: [
      { category: 'English typing (10 minutes)', requirement: '30 WPM, only 10% mistakes', statusBadge: { text: 'On computer', type: 'blue' } },
      { category: 'Hindi typing (10 minutes)', requirement: '25 WPM, only 10% mistakes', statusBadge: { text: 'Kruti Dev-10', type: 'blue' } }
    ],
    tableFooter: 'Both tests must be qualified. The instructions permit only 10% mistakes "as per rules" but do not explain how mistakes are counted.',
    notes: [
      { text: 'Practise both halves here: choose Hindi in the Language menu for the Hindi test, typed on the Remington keys that Kruti Dev-10 uses' },
      { text: 'The typing test follows the screening and written tests; its date had not been announced on 9 October 2026' },
      { text: 'Whether Backspace works and the passage length are not stated', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Test Pattern — What the Notices Say',
    card1: {
      title: 'Stated by the High Court',
      items: [
        { badge: '1', badgeType: 'info', text: 'English 30 WPM and Hindi 25 WPM on computers' },
        { badge: '2', badgeType: 'info', text: 'Hindi in Kruti Dev-10 font' },
        { badge: '3', badgeType: 'info', text: '10 minutes for each test' },
        { badge: '4', badgeType: 'info', text: 'Only 10% mistakes permitted' },
        { badge: '5', badgeType: 'info', text: 'Merely qualifying; High Court software and keyboards' }
      ]
    },
    card2: {
      title: 'What to Confirm Yourself',
      items: [
        { badge: 'i', badgeType: 'info', text: 'How mistakes are counted: not stated' },
        { badge: 'i', badgeType: 'info', text: 'Whether Backspace works: not stated' },
        { badge: 'i', badgeType: 'info', text: 'Typing-test date: not announced on 9 October 2026' },
        { badge: 'i', badgeType: 'info', text: 'Read the instructions sent with your admit card' }
      ]
    }
  },
  preparationTips: {
    title: 'Preparing for Two Languages',
    tips: [
      { num: 1, title: 'Split your time', text: 'Both tests must be qualified, so give Hindi practice in Kruti Dev-10 its own daily slot.' },
      { num: 2, title: 'Stay inside 10%', text: 'Keep English accuracy well above 90% so the 10% allowance is never close.' },
      { num: 3, title: 'Build a margin', text: 'At 30 WPM you need about 300 words in 10 minutes. Train to 35 WPM in English.' }
    ]
  },
  proTips: {
    title: 'Before the Typing Test',
    tips: [
      { num: 1, title: 'Practise on a standard keyboard', text: 'You cannot bring your own keyboard, so practise on an ordinary full-size one.' },
      { num: 2, title: 'Practise both Backspace settings', text: 'The Backspace rule is not stated. Alternate runs with it on and off.' }
    ]
  },
  errorEvaluationRules: practiceErrorEvaluation,
  faqs: [
    {
      tag: 'SPEED',
      q: 'What typing speed does HP District Court Clerk need?',
      a: '30 WPM in English and 25 WPM in Hindi on computers, with Hindi in Kruti Dev-10, per Advt DJ-ADVT./2026 (1). Both must be qualified.'
    },
    {
      tag: 'DURATION',
      q: 'How long is each HP court typing test?',
      a: '10 minutes for each test, per the High Court’s typing-test instructions.'
    },
    {
      tag: 'MERIT',
      q: 'Do typing marks count in the final merit?',
      a: 'No. The typing test is merely qualifying. Merit comes from the written test.'
    },
    {
      tag: 'KEYBOARD',
      q: 'Can I bring my own keyboard?',
      a: 'No. The High Court provides the typing software and keyboards, and own keyboards are not allowed.'
    }
  ],
  relatedTests: [
    { title: 'HPRCA JOA & Clerk', sub: '30 or 25 WPM / one language', path: '/hprca-clerk-test' },
    { title: 'District Court Clerk', sub: '30 WPM / Judicial', path: '/district-court-test' },
    { title: 'Punjab & Haryana HC', sub: '30 WPM net / Clerk', path: '/punjab-haryana-high-court-test' },
    { title: 'Delhi High Court Test', sub: '35 / 40 WPM / Legal', path: '/delhi-high-court-test' },
    { title: 'DSSSB JJA Test', sub: '40 WPM / Delhi courts', path: '/dsssb-jja-test' },
    { title: '10 Minute Hindi Test', sub: '25 / 30 WPM Hindi', path: '/10-minute-hindi-typing-test' }
  ],
  disclaimer: {
    text: 'Independent preparation guidance based on High Court of Himachal Pradesh Advt DJ-ADVT./2026 (1) dated 5 August 2026 and the Clerk typing-test instructions dated 28 March 2023, checked 9 October 2026. Confirm the rules in the instructions for your test.',
    officialUrl: 'https://highcourt.hp.gov.in',
    officialLabel: 'High Court of Himachal Pradesh'
  }
};
