import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

// Visually reviewed13November2026: standing typing instructions pp.1–3,
// Advt80 pp.1–3,7–9, and the4November written-exam postponement notice.
// Hindi4000KDPH is not universal for all posts: e.g. Senior Assistant p.7
// names25WPM Hindi/30English; Transport JA p.9 adds separate data-entry criteria.
export const ukssscJaData: ExamInfoData = {
  examName: 'UKSSSC Junior Assistant Typing Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'commonMistakes', 'pwdAccommodations'],
  ...examUniqueCopy['uksssc-junior-assistant-test'],
  overview: [
    'This page provides <strong>Hindi-focused UKSSSC Junior Assistant practice</strong>. The standing typing instructions describe a <strong>10-minute Hindi test in Kruti Dev 010</strong>, a minimum of <strong>4,000 key depressions per hour</strong> and a Qualified/Not Qualified result. Advt 80/2026 includes several posts with different technical requirements; use the row for your post rather than treating one scheme as universal.',
    'The standing instructions ignore errors up to 5% of total key depressions and then deduct 5 correct key depressions per excess wrong key depression. TypingHub’s Unicode character and weighted-word analysis does not reproduce that physical-key-depression calculation. The <strong>14 WPM/95% character-accuracy indicators are training targets</strong>. The Commission’s <strong>4 November 2026 notice postponed the proposed 15 November written exam</strong> for Advt 80; that notice does not give a replacement date.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Duration', value: '10 minutes', sub: 'The test closes on its own' },
    { icon: '⌨️', label: 'Standing Hindi scheme', value: '4,000 KDPH', sub: 'Physical-key-depression standard; check your post' },
    { icon: '🔤', label: 'Font', value: 'Kruti Dev 010', sub: 'Typewriter key order; this page types Unicode' },
    { icon: '🏆', label: 'Nature of test', value: 'Qualifying', sub: 'Qualified / Not Qualified only' },
    { icon: '✏️', label: 'Error allowance', value: '5% of key depressions', sub: 'Then 5 correct KD cut per wrong KD' },
    { icon: '📅', label: 'Written exam', value: '15 Nov date postponed', sub: 'Official notice: 4 November 2026' }
  ],
  eligiblePosts: {
    title: 'Posts Covered on This Page',
    posts: [
      'Junior Assistant (Inter Level Group C, Advt 80/UKSSSC/2026)',
      'Hindi preparation for posts whose applicable notice specifies 4,000 KDPH'
    ],
    footerNote: 'Advt 80 also includes posts with English or separate data-entry requirements. This bank covers Hindi practice only. High Court Nainital posts under Advt 78 are a separate recruitment.'
  },
  qualifyingStandards: {
    title: 'What the UKSSSC Typing Instructions State',
    tableHeaders: ['Item', 'UKSSSC instructions', 'Status'],
    tableRows: [
      { category: 'Duration', requirement: '10 minutes, closes automatically', statusBadge: { text: 'Stated', type: 'green' } },
      { category: 'Minimum speed', requirement: '4,000 key depressions per hour', statusBadge: { text: 'Stated', type: 'green' } },
      { category: 'Font', requirement: 'Kruti Dev 010', statusBadge: { text: 'Stated', type: 'green' } },
      { category: 'Errors', requirement: 'Up to 5% of KD ignored; then 5 correct KD cut per wrong KD', statusBadge: { text: 'Stated', type: 'green' } },
      { category: 'Advt 80 written exam', requirement: 'Proposed 15 November date postponed by the 4 November 2026 notice', statusBadge: { text: 'Official update', type: 'yellow' } }
    ],
    tableFooter: 'The instructions also allow a 2-minute trial before the test. A correct Space counts as a key depression; a wrong Space counts against you.',
    notes: [
      { text: '4,000 KDPH corresponds to about 667 physical key depressions in ten minutes; Unicode character counts are not a substitute for that measurement' },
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
        { badge: 'i', badgeType: 'info', text: '14 WPM and 95% character accuracy are training indicators, not proof of meeting official KDPH' },
        { badge: 'i', badgeType: 'info', text: 'Mistakes are counted per word, not per key depression' },
        { badge: 'i', badgeType: 'info', text: 'Text is typed on the Kruti Dev 010 keys but stored as Unicode' },
        { badge: 'i', badgeType: 'info', text: 'The separate English, data-entry or MS Office requirements of some posts are not reproduced here' }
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
      a: 'Using five physical key depressions per word gives about 13.33 WPM, or about 667 physical depressions in ten minutes. That arithmetic does not make Unicode character-based WPM identical to the official Kruti Dev key-depression score. Meeting this page’s 14 WPM/95% practice target is not proof of official qualification.'
    },
    {
      tag: 'ENGLISH',
      q: 'Is there an English typing test for UKSSSC Junior Assistant?',
      a: 'Requirements vary even within Advt 80. Its Senior Assistant entry specifies Hindi and English speeds, and some Junior Assistant entries add other technical requirements. This page’s bank is Hindi-focused and does not offer an unrelated English fallback. Check the exact post row and skill-test instructions.'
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
    text: 'Independent Hindi-focused practice. Sources reviewed 13 November 2026: UKSSSC standing typing instructions, post-specific Advt 80 requirements and the 4 November written-exam postponement notice. Practice Unicode/WPM/accuracy feedback does not reproduce the official physical-key-depression score. Follow your post’s applicable instructions.',
    officialUrl: 'https://sssc.uk.gov.in',
    officialLabel: 'UKSSSC official website'
  }
};
