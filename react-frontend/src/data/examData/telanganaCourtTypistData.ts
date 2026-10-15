import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

// Source: High Court for the State of Telangana, Typist Notification No. 3/2026
// and Copyist Notification No. 6/2026, both dated 19 Jan 2026. Researched 9 Oct 2026.
export const telanganaCourtTypistData: ExamInfoData = {
  examName: 'Telangana Court Typist Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'commonMistakes', 'pwdAccommodations'],
  ...examUniqueCopy['telangana-court-typist-test'],
  overview: [
    'The <strong>Telangana District Court Typist test</strong> is the skill test for Typist and Copyist posts in the Telangana Judicial Ministerial and Subordinate Service, recruited by the High Court for the State of Telangana. Typist Notification No. 3/2026 (19 January 2026) says the <strong>English typewriting test with the use of computers</strong> will be for <strong>10 minutes</strong>, with a speed of <strong>45 WPM</strong>, for <strong>100 marks</strong>.',
    'The method of recruitment has no written exam, so the typing marks decide selection. Minimum qualifying marks are 40% for OC/EWS, 35% for BC and 30% for SC/ST/PH. The notification does not state how mistakes are counted, whether Backspace works or the passage length. This page practises the English test with a 10-minute timer, a 45 WPM target and a 95% accuracy target.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Duration', value: '10 minutes', sub: 'Notification 3/2026' },
    { icon: '⌨️', label: 'Speed', value: '45 WPM', sub: 'English typewriting on computer' },
    { icon: '🏆', label: 'Marks', value: '100', sub: 'Selection is on typing marks' },
    { icon: '🎯', label: 'Minimum marks', value: '40% / 35% / 30%', sub: 'OC/EWS / BC / SC, ST, PH' },
    { icon: '🌐', label: 'Language', value: 'English only', sub: 'Typing test in English' },
    { icon: '📄', label: 'Error rule', value: 'Not stated', sub: 'Check the hall-ticket instructions' }
  ],
  eligiblePosts: {
    title: 'Posts Covered on This Page',
    posts: [
      'Typist — Notification No. 3/2026 (42 posts)',
      'Copyist — Notification No. 6/2026 (same date; read its own skill-test clause)'
    ],
    footerNote: 'The figures on this page are quoted from the Typist notification. Eligibility for Typist includes the Telangana Government Technical Examination in English Typewriting, Higher Grade. Check your own notification for the full eligibility and post counts.'
  },
  qualifyingStandards: {
    title: 'Typing Test and Minimum Marks',
    tableHeaders: ['Category', 'Minimum marks (of 100)', 'Source'],
    tableRows: [
      { category: 'OC / EWS', requirement: '40%', statusBadge: { text: 'Notification 3/2026', type: 'green' } },
      { category: 'BC', requirement: '35%', statusBadge: { text: 'Notification 3/2026', type: 'green' } },
      { category: 'SC / ST / PH', requirement: '30%', statusBadge: { text: 'Notification 3/2026', type: 'green' } }
    ],
    tableFooter: 'The typing test is 10 minutes at 45 WPM for 100 marks. The notification does not explain how speed and mistakes are converted into marks.',
    notes: [
      { text: 'There is no written exam in the method of recruitment; the typing marks decide selection' },
      { text: 'The notification does not explain how speed and mistakes become marks, so practise for both speed and accuracy' },
      { text: 'How mistakes are counted and whether Backspace works are not stated', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Test Pattern — What the Notification Says',
    card1: {
      title: 'Stated in Notification 3/2026',
      items: [
        { badge: '1', badgeType: 'info', text: 'English typewriting test with the use of computers' },
        { badge: '2', badgeType: 'info', text: 'Duration: 10 minutes' },
        { badge: '3', badgeType: 'info', text: 'Speed: 45 WPM' },
        { badge: '4', badgeType: 'info', text: '100 marks; minimum 40% / 35% / 30% by category' }
      ]
    },
    card2: {
      title: 'Not Stated — Check the Instructions',
      items: [
        { badge: 'i', badgeType: 'info', text: 'How mistakes are counted' },
        { badge: 'i', badgeType: 'info', text: 'Whether Backspace and Delete work' },
        { badge: 'i', badgeType: 'info', text: 'Passage length and on-screen layout' },
        { badge: 'i', badgeType: 'info', text: 'Next notification: not announced on 9 October 2026' }
      ]
    }
  },
  preparationTips: {
    title: 'Preparing for a Marks-Based Test',
    tips: [
      { num: 1, title: 'Aim above 45 WPM', text: 'At 45 WPM you type about 450 words in 10 minutes. Because marks decide selection, train beyond the bar.' },
      { num: 2, title: 'Protect accuracy', text: 'The mistake rule is not published, so keep accuracy above 95% while you build speed.' },
      { num: 3, title: 'Practise legal text', text: 'Court passages carry long words and punctuation. Use the legal passages on this page.' }
    ]
  },
  proTips: {
    title: 'Before the Next Cycle',
    tips: [
      { num: 1, title: 'Practise with Backspace off too', text: 'AP’s district courts disable Backspace. Until Telangana’s rule is known, alternate runs with it on and off.' },
      { num: 2, title: 'Watch the High Court website', text: 'Notifications came in January 2025 and January 2026. Check the recruitment page for the next one.' }
    ]
  },
  errorEvaluationRules: practiceErrorEvaluation,
  faqs: [
    {
      tag: 'SPEED',
      q: 'What typing speed does the Telangana court Typist test need?',
      a: '45 WPM in English on computer, in a 10-minute test for 100 marks, per Notification 3/2026.'
    },
    {
      tag: 'WRITTEN EXAM',
      q: 'Is there a written exam for Telangana court Typist?',
      a: 'No written exam is listed in the method of recruitment. Selection is on the typing test marks.'
    },
    {
      tag: 'BACKSPACE',
      q: 'Is Backspace allowed in the Telangana court typing test?',
      a: 'The notification does not say. Check the hall-ticket instructions. This practice page leaves Backspace on by default; you can switch it off.'
    },
    {
      tag: 'VS AP',
      q: 'Is the Telangana test the same as the AP court typist test?',
      a: 'No. Telangana uses 45 WPM for 100 marks. AP publishes no WPM figure, disables Backspace, caps typing at 450 words and marks out of 50.'
    }
  ],
  relatedTests: [
    { title: 'AP Court Typist Test', sub: 'No Backspace / 50 marks', path: '/ap-court-typist-test' },
    { title: 'Supreme Court JCA', sub: '35 WPM / 50 marks', path: '/supreme-court-jca-test' },
    { title: 'Patna High Court Test', sub: '40/30 WPM (reported)', path: '/patna-high-court-test' },
    { title: 'District Court Clerk', sub: '30 WPM / Judicial', path: '/district-court-test' },
    { title: 'DSSSB JJA Test', sub: '40 WPM / Delhi courts', path: '/dsssb-jja-test' },
    { title: 'WPM Calculator', sub: 'Net WPM with mistakes', path: '/wpm-calculator' }
  ],
  disclaimer: {
    text: 'Independent preparation guidance based on Telangana High Court Typist Notification No. 3/2026 and Copyist Notification No. 6/2026, both dated 19 January 2026, checked 9 October 2026. Confirm the rules in the notification and hall-ticket instructions for your cycle.',
    officialUrl: 'https://tshc.gov.in',
    officialLabel: 'High Court for the State of Telangana'
  }
};
