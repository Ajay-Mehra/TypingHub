import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

// Source: Indian Army recruitment notification, Recruiting Office (HQ) Jaipur,
// Agniveer intake for Recruiting Year 2027 (registration 13 Feb - 1 Apr 2026,
// online exam 1-15 Jun 2026 tentatively), para 21.9 and para 19.7, read
// 17 Oct 2026 from a mirrored PDF. The notification states no typing
// duration, error rule or Hindi option.
export const agniveerClerkData: ExamInfoData = {
  examName: 'Agniveer Clerk Typing Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'commonMistakes', 'pwdAccommodations'],
  ...examUniqueCopy['agniveer-clerk-test'],
  overview: [
    '<strong>Indian Army Agniveer Clerk / Store Keeper Technical typing practice.</strong> The Army recruitment notification for Recruiting Year 2027 says the typing test for Clerk / Store Keeper Technical is held <strong>during the online Common Entrance Exam (CEE)</strong>, and that <strong>30 words per minute in English</strong> is desirable. Only candidates who qualify the typing test are called for Phase-II (the recruitment rally).',
    'Candidates who choose Clerk / Store Keeper Technical can pick only exam centres with typing-test facilities. The notification does not state the duration, how mistakes are counted or whether Backspace works, so the 10-minute timer, 30 WPM target and 90% accuracy target on this page are practice settings. For the 2027 intake the online exam was listed for June 2026; the next cycle’s dates come on joinindianarmy.nic.in.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⌨️', label: 'Speed', value: '30 WPM English', sub: '"Desirable" in the notification' },
    { icon: '🖥️', label: 'When', value: 'During the online CEE', sub: 'At centres with typing facility' },
    { icon: '🏆', label: 'Nature of test', value: 'Must be qualified', sub: 'Needed for the Phase-II call-up' },
    { icon: '👤', label: 'Categories', value: 'Clerk / Store Keeper Technical', sub: 'Not for GD, Technical or Tradesmen' },
    { icon: '⏱️', label: 'Duration', value: 'Not stated', sub: '10 minutes here is a practice setting' },
    { icon: '🎓', label: 'Education', value: '10+2, 60% aggregate', sub: '50% in each subject and in English' }
  ],
  eligiblePosts: {
    title: 'Categories Covered on This Page',
    posts: [
      'Agniveer Clerk',
      'Agniveer Store Keeper Technical (SKT)'
    ],
    footerNote: 'The notification also asks for Maths / Accounts / Book Keeping in Class XII for this category. Check the full eligibility for your recruiting year.'
  },
  qualifyingStandards: {
    title: 'What the Notification States',
    tableHeaders: ['Item', 'Recruiting Year 2027 notification', 'Status'],
    tableRows: [
      { category: 'Typing speed', requirement: '30 words per minute in English is desirable', statusBadge: { text: 'Stated', type: 'green' } },
      { category: 'When it is held', requirement: 'During the online Common Entrance Exam', statusBadge: { text: 'Stated', type: 'green' } },
      { category: 'Role in selection', requirement: 'Only those who qualify are called for Phase-II', statusBadge: { text: 'Stated', type: 'green' } },
      { category: 'Duration, error rule, Backspace', requirement: 'Not stated', statusBadge: { text: 'Check notice', type: 'yellow' } }
    ],
    tableFooter: 'Para 21.9 of the notification covers the typing test; para 19.7 limits Clerk / SKT candidates to centres with typing-test facilities.',
    notes: [
      { text: 'Some coaching pages quote 15 WPM; the notification we read says 30 WPM' },
      { text: 'The typing test is in English only in the notification we read' },
      { text: 'Rules can change between recruiting years. Read the notification for your year', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Test Pattern',
    card1: {
      title: 'Stated in the Notification',
      items: [
        { badge: '1', badgeType: 'info', text: 'Online CEE written paper, with the typing test held during the CEE' },
        { badge: '2', badgeType: 'info', text: '30 WPM in English is desirable' },
        { badge: '3', badgeType: 'info', text: 'Qualifying the typing test is needed for the Phase-II rally call-up' }
      ]
    },
    card2: {
      title: 'Not Stated: Check Your Year',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Test duration' },
        { badge: 'i', badgeType: 'info', text: 'How mistakes are counted' },
        { badge: 'i', badgeType: 'info', text: 'Whether Backspace and Delete work' }
      ]
    }
  },
  preparationTips: {
    title: 'Reaching 30 WPM',
    tips: [
      { num: 1, title: 'Learn touch typing early', text: 'If you type with two fingers, start with the home row now. Touch typing makes 30 WPM reachable within a few months of daily practice.' },
      { num: 2, title: 'Keep accuracy high', text: 'The error rule is not published, so aim for 90% accuracy or better at your target speed.' },
      { num: 3, title: 'Practise on a full keyboard', text: 'The test is typed at an exam centre computer. Practise on a desktop keyboard, not only a laptop or phone.' }
    ]
  },
  proTips: {
    title: 'Before the CEE',
    tips: [
      { num: 1, title: 'Prepare the written paper too', text: 'The typing test is part of the online CEE day. Plan your preparation for both.' },
      { num: 2, title: 'Watch joinindianarmy.nic.in', text: 'Registration, exam dates and any change to the typing rules are announced there and by your Army Recruiting Office.' }
    ]
  },
  errorEvaluationRules: practiceErrorEvaluation,
  faqs: [
    {
      tag: 'SPEED',
      q: 'What typing speed is needed for Agniveer Clerk?',
      a: 'The Recruiting Year 2027 notification says 30 words per minute in English is desirable, and only candidates who qualify the typing test are called for Phase-II.'
    },
    {
      tag: 'WHEN',
      q: 'When is the Agniveer Clerk typing test held?',
      a: 'During the online Common Entrance Exam, at centres with typing-test facilities. Candidates who opt for Clerk / Store Keeper Technical can choose only those centres.'
    },
    {
      tag: 'HINDI',
      q: 'Is there a Hindi typing test for Agniveer Clerk?',
      a: 'The notification we read mentions only English at 30 WPM. Check the notification for your recruiting year.'
    }
  ],
  relatedTests: [
    { title: 'CAPF HCM Test', sub: '35/30 WPM / Ministerial', path: '/capf-hcm-test' },
    { title: 'Delhi Police HCM', sub: '25 Marks / Head Constable', path: '/delhi-police-hcm-test' },
    { title: 'SSC CHSL Test', sub: '35 WPM / LDC, JSA', path: '/ssc-chsl-test' },
    { title: 'RRB NTPC Test', sub: '30 WPM / Railway', path: '/rrb-ntpc-test' },
    { title: 'English Typing Test', sub: 'Free English practice', path: '/english-typing-test' },
    { title: '10 Minute Typing Test', sub: 'Full exam-length run', path: '/10-minute-typing-test' }
  ],
  disclaimer: {
    text: 'Independent typing practice, not an Indian Army product. The 30 WPM English typing test during the online CEE and the Phase-II rule come from the Indian Army Agniveer notification for Recruiting Year 2027 (Recruiting Office Jaipur, para 21.9), read 17 October 2026. Duration and error rules are not stated; confirm the rules for your recruiting year.',
    officialUrl: 'https://joinindianarmy.nic.in',
    officialLabel: 'Join Indian Army official website'
  }
};
