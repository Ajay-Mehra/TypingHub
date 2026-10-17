import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

// Sources: UKSSSC standing typing-test instructions (uploaded June 2025, read
// 17 Oct 2026): Kruti Dev 010 font, 10 minutes, minimum 4,000 KDPH, errors up
// to 5% of key depressions ignored, then 5 correct KD cut per wrong KD,
// Qualified / Not Qualified only. Advt 80/UKSSSC/2026 (31 Aug 2026) is a
// scanned PDF; its post count and written-exam date are REPORTED.
export const ukssscJaData: ExamInfoData = {
  examName: 'UKSSSC Junior Assistant Typing Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'commonMistakes', 'pwdAccommodations'],
  ...examUniqueCopy['uksssc-junior-assistant-test'],
  overview: [
    'The <strong>UKSSSC Junior Assistant typing test</strong> is a Hindi typing test on computer. Under the Commission’s standing typing-test instructions it lasts <strong>10 minutes</strong>, is typed in the <strong>Kruti Dev 010</strong> font, and needs a minimum speed of <strong>4,000 key depressions per hour (KDPH)</strong>. It is qualifying: the result is only Qualified or Not Qualified.',
    'Errors up to 5% of the total key depressions are ignored. Above that, 5 correct key depressions are cut for each wrong one before KDPH is worked out. Published coverage of Advt 80/UKSSSC/2026 (Inter Level Group C, including Junior Assistant) reports about 553 posts and a written exam on 15 November 2026; the typing test comes after the written exam and has not been dated. This page opens in Hindi on the Kruti Dev 010 keys with a 14 WPM target (about 4,200 KDPH, just above the bar). TypingHub does not apply the Commission’s key-depression error rule, so treat the result as practice feedback.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Duration', value: '10 minutes', sub: 'The test closes on its own' },
    { icon: '⌨️', label: 'Minimum speed', value: '4,000 KDPH', sub: 'About 13 WPM at 5 key depressions per word' },
    { icon: '🔤', label: 'Font', value: 'Kruti Dev 010', sub: 'Typewriter key order; this page types Unicode' },
    { icon: '🏆', label: 'Nature of test', value: 'Qualifying', sub: 'Qualified / Not Qualified only' },
    { icon: '✏️', label: 'Error allowance', value: '5% of key depressions', sub: 'Then 5 correct KD cut per wrong KD' },
    { icon: '📅', label: 'Written exam', value: '15 Nov 2026 (reported)', sub: 'Typing test date not announced' }
  ],
  eligiblePosts: {
    title: 'Posts Covered on This Page',
    posts: [
      'Junior Assistant (Inter Level Group C, Advt 80/UKSSSC/2026)',
      'Other Advt 80 posts whose notice asks for the 4,000 KDPH Hindi typing test'
    ],
    footerNote: 'The High Court Nainital Junior Assistant posts (Advt 78/UKSSSC/2026) are a separate recruitment with their own skill test. Check which advertisement you applied under.'
  },
  qualifyingStandards: {
    title: 'What the UKSSSC Typing Instructions State',
    tableHeaders: ['Item', 'UKSSSC instructions', 'Status'],
    tableRows: [
      { category: 'Duration', requirement: '10 minutes, closes automatically', statusBadge: { text: 'Stated', type: 'green' } },
      { category: 'Minimum speed', requirement: '4,000 key depressions per hour', statusBadge: { text: 'Stated', type: 'green' } },
      { category: 'Font', requirement: 'Kruti Dev 010', statusBadge: { text: 'Stated', type: 'green' } },
      { category: 'Errors', requirement: 'Up to 5% of KD ignored; then 5 correct KD cut per wrong KD', statusBadge: { text: 'Stated', type: 'green' } },
      { category: 'Typing test date', requirement: 'After the written exam (reported 15 Nov 2026)', statusBadge: { text: 'Not announced', type: 'yellow' } }
    ],
    tableFooter: 'The instructions also allow a 2-minute trial before the test. A correct Space counts as a key depression; a wrong Space counts against you.',
    notes: [
      { text: '4,000 KDPH is about 667 key depressions in 10 minutes, roughly 13 words per minute' },
      { text: 'A wrong key shows on screen; Backspace may erase it, or Space moves on' },
      { text: 'Function keys and shortcut keys are not allowed in the test', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Test Pattern',
    card1: {
      title: 'Stated in the Instructions',
      items: [
        { badge: '1', badgeType: 'info', text: 'A 2-minute trial, then a 10-minute Hindi typing test on computer' },
        { badge: '2', badgeType: 'info', text: 'Kruti Dev 010 font; a minimum of 4,000 KDPH' },
        { badge: '3', badgeType: 'info', text: 'Errors above 5% of key depressions cost 5 correct key depressions each' },
        { badge: '4', badgeType: 'info', text: 'Result: Qualified or Not Qualified' }
      ]
    },
    card2: {
      title: 'How This Practice Page Differs',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Speed is reported in WPM; 14 WPM is about 4,200 KDPH' },
        { badge: 'i', badgeType: 'info', text: 'Mistakes are counted per word, not per key depression' },
        { badge: 'i', badgeType: 'info', text: 'Text is typed on the Kruti Dev 010 keys but stored as Unicode' }
      ]
    }
  },
  preparationTips: {
    title: 'Preparing for 4,000 KDPH',
    tips: [
      { num: 1, title: 'Learn the Kruti Dev keys', text: 'The test uses the Kruti Dev 010 typewriter order: ि is typed before the consonant and the half letters have their own keys. Keep the Layout on Kruti Dev here.' },
      { num: 2, title: 'Keep errors under 5%', text: 'Every wrong key depression above the 5% allowance costs five correct ones. Slow down until your errors stay low, then build speed.' },
      { num: 3, title: 'Type through the full 10 minutes', text: 'The speed is measured over the whole test. Practise steady typing for the full time rather than short bursts.' }
    ]
  },
  proTips: {
    title: 'Before the Typing Test',
    tips: [
      { num: 1, title: 'Prepare for the written exam first', text: 'The typing test is held only for candidates called after the written exam.' },
      { num: 2, title: 'Watch sssc.uk.gov.in', text: 'Read the typing-test notice and admit card for the date, centre and any changes to the instructions.' }
    ]
  },
  errorEvaluationRules: practiceErrorEvaluation,
  faqs: [
    {
      tag: 'KDPH',
      q: 'How many words per minute is 4,000 KDPH?',
      a: 'About 13 WPM. 4,000 key depressions per hour is about 667 in 10 minutes, and a word is usually counted as 5 key depressions. This page uses a 14 WPM target so that meeting it clears the bar.'
    },
    {
      tag: 'ENGLISH',
      q: 'Is there an English typing test for UKSSSC Junior Assistant?',
      a: 'The standing instructions describe a Hindi test. Some posts in other UKSSSC advertisements also mention English typing; check the advertisement for your post. This page opens in Hindi and also lets you practise English.'
    },
    {
      tag: 'BACKSPACE',
      q: 'Can I use Backspace in the UKSSSC typing test?',
      a: 'Yes. Under the instructions a wrong key shows on screen, and you may erase it with Backspace or move on with Space. Function keys and shortcuts are not allowed.'
    }
  ],
  relatedTests: [
    { title: 'UPSSSC JA Test', sub: '25 WPM Hindi / UP', path: '/upsssc-junior-assistant-test' },
    { title: 'RSMSSB LDC Test', sub: 'Kruti Dev / Rajasthan', path: '/rsmssb-ldc-test' },
    { title: 'HP District Court Clerk', sub: '25 WPM Hindi / Kruti Dev 10', path: '/hp-court-clerk-test' },
    { title: 'Kruti Dev Typing Test', sub: 'Typewriter key order', path: '/kruti-dev-typing-test' },
    { title: 'KDPH to WPM Calculator', sub: 'Convert key depressions', path: '/kdph-to-wpm-calculator' },
    { title: 'Hindi Typing Paragraphs', sub: '10 passages in full', path: '/hindi-typing-paragraph' }
  ],
  disclaimer: {
    text: 'Independent typing practice. The 10-minute duration, Kruti Dev 010 font, 4,000 KDPH minimum and 5% error allowance come from the UKSSSC standing typing-test instructions (read 17 October 2026). The post count and the 15 November 2026 written-exam date are from published coverage of Advt 80/UKSSSC/2026. Confirm everything in your own advertisement and admit card.',
    officialUrl: 'https://sssc.uk.gov.in',
    officialLabel: 'UKSSSC official website'
  }
};
