import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

// Official MPESB 2026 rulebook visually reviewed 13 Nov: p.1 dates, p.9
// CPCT/Hindi requirement, p.36 Schedule Two. Rendering resolves extraction
// problems in its embedded Hindi font. No official font/edit-lock assumption.
export const mpPoliceAsiData: ExamInfoData = {
  examName: 'MP Police ASI Typing Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'commonMistakes', 'pwdAccommodations'],
  ...examUniqueCopy['mp-police-asi-test'],
  overview: [
    '<strong>MP Police ASI (Ministerial) Hindi typing practice</strong> follows the paragraph size and timing in the official MPESB 2026 rulebook. Schedule Two specifies <strong>two Hindi paragraphs of 600 words each, with 30 minutes for each paragraph</strong>: one hour and 100 marks in total, with a minimum of 30 marks. Before the practical, candidates receive two one-minute familiarisation sessions.',
    'This page provides <strong>one 30-minute practice sitting</strong>, not both paragraphs of the official practical. The 20 five-character-WPM and 90% character-accuracy indicators are training targets; they are not the official marks or proof of qualification. The official rulebook lists a CPCT certificate with Hindi typing in the eligibility requirements. Its original written-exam schedule started from 3 November 2026; check later notices and your admit card for the applicable schedule.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '📢', label: 'Applications', value: '24 Sep – 8 Oct 2026', sub: 'MPESB notice' },
    { icon: '📅', label: 'Original written schedule', value: 'From 3 Nov 2026', sub: 'Rulebook; check later notices' },
    { icon: '🎓', label: 'Typing eligibility', value: 'CPCT with Hindi typing', sub: 'Official rulebook, page 9' },
    { icon: '⌨️', label: 'ASI practical', value: '2 × 600 Hindi words', sub: '30 min each; Schedule Two' },
    { icon: '🏆', label: 'Practical marks', value: '100; minimum 30', sub: '50 per paragraph' },
    { icon: '⏱️', label: 'Practice timer', value: '30 minutes', sub: '20 WPM target here' }
  ],
  eligiblePosts: {
    title: 'Posts in the 2026 Recruitment',
    posts: [
      'Assistant Sub Inspector (Ministerial): this page covers Hindi typing practice',
      'Subedar (Stenographer): a separate shorthand practical, not covered here'
    ],
    footerNote: 'The combined rulebook covers different posts and practicals. Use Schedule Two for ASI (Ministerial); do not substitute the Subedar shorthand scheme.'
  },
  qualifyingStandards: {
    title: 'Official ASI Practical and This Practice',
    tableHeaders: ['Item', 'Rulebook / practice scope', 'Status'],
    tableRows: [
      { category: 'Application and exam dates', requirement: 'Applications 24.09–08.10.2026; exam from 03.11.2026', statusBadge: { text: 'Notice', type: 'green' } },
      { category: 'CPCT with Hindi typing', requirement: 'Included in ASI eligibility, page 9', statusBadge: { text: 'Official', type: 'green' } },
      { category: 'ASI practical test', requirement: 'Two Hindi paragraphs, 600 words and 30 minutes each', statusBadge: { text: 'Official', type: 'green' } },
      { category: 'Marks', requirement: '100 total, 50 per paragraph; minimum 30 total', statusBadge: { text: 'Official', type: 'green' } },
      { category: 'Practice sitting', requirement: 'One paragraph; WPM and character accuracy, not official marks', statusBadge: { text: 'Practice', type: 'yellow' } }
    ],
    tableFooter: 'Schedule Two, page 36, also sets full/half error categories and an error-percentage formula. TypingHub’s general word aligner and character accuracy do not reproduce every official Hindi error category or award practical marks.',
    notes: [
      { text: 'Completing 600 actual words in 30 minutes is an average of 20 actual words per minute. The report uses five-character WPM, so the measures are not interchangeable' },
      { text: 'Practise long, steady sessions: a 30-minute paragraph needs stamina as well as speed' },
      { text: 'The reviewed Schedule Two does not name a font or establish a committed-word Backspace lock. Follow later practical instructions for those controls', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Practice Pattern',
    card1: {
      title: 'Schedule Two: ASI Practical',
      items: [
        { badge: '1', badgeType: 'info', text: 'Two Hindi paragraphs, 600 words each' },
        { badge: '2', badgeType: 'info', text: '30 minutes for each paragraph' },
        { badge: '3', badgeType: 'info', text: '100 marks in all; minimum 30 marks' }
      ]
    },
    card2: {
      title: 'On This Page',
      items: [
        { badge: 'i', badgeType: 'info', text: 'One 30-minute Hindi session with a 20 WPM practice target' },
        { badge: 'i', badgeType: 'info', text: 'Remington GAIL is a practice default; Inscript and supported layouts remain selectable' },
        { badge: 'i', badgeType: 'info', text: 'No MPESB marks are awarded; the report is practice feedback' }
      ]
    }
  },
  preparationTips: {
    title: 'Preparing for the Practical',
    tips: [
      { num: 1, title: 'Check the practical keyboard', text: 'Use your familiar layout for practice, then confirm the available font and layout in your practical-test instructions. CPCT eligibility does not establish the later practical keyboard.' },
      { num: 2, title: 'Build 30-minute stamina', text: 'Practise sustained sessions and compare your control near the end with the beginning. Use a fresh reference for the next sitting.' },
      { num: 3, title: 'Read the Hindi error categories', text: 'Schedule Two distinguishes full and half errors. Practise matras, spelling, spacing and word order; this site’s general report is training feedback.' }
    ]
  },
  proTips: {
    title: 'Before the Practical Test',
    tips: [
      { num: 1, title: 'Keep your eligibility documents ready', text: 'The rulebook lists CPCT with Hindi typing for ASI. Check all qualifications and document-verification requirements for your post.' },
      { num: 2, title: 'Watch esb.mp.gov.in', text: 'Read the latest practical notice and admit card for schedule and operating instructions. Follow them over practice controls.' }
    ]
  },
  errorEvaluationRules: practiceErrorEvaluation,
  faqs: [
    {
      tag: 'CPCT',
      q: 'Do I need CPCT for MP Police ASI (Ministerial)?',
      a: 'Yes. The ASI eligibility row on page 9 of the official 2026 rulebook includes CPCT with Hindi typing. This is one requirement; check the complete qualification row and later notices.'
    },
    {
      tag: 'PATTERN',
      q: 'What is the MP Police ASI typing test pattern?',
      a: 'Schedule Two on page 36 specifies two 600-word Hindi paragraphs, 30 minutes each, with 50 marks per paragraph and a minimum of 30 out of 100 overall. It also allows two one-minute familiarisation sessions. This page provides one practice sitting and does not issue those marks.'
    },
    {
      tag: 'STENO',
      q: 'Does this page cover the Subedar (Stenographer) test?',
      a: 'No. The combined recruitment has a separate Subedar shorthand practical. This page follows the ASI Hindi paragraph practice scope.'
    }
  ],
  relatedTests: [
    { title: 'MP CPCT Test', sub: '20 WPM Hindi / 15 min', path: '/mp-cpct-test' },
    { title: 'MP High Court AG-III', sub: 'Hindi / Remington GAIL', path: '/mp-high-court-test' },
    { title: 'UP Police Operator', sub: '30 WPM Eng / 25 WPM Hin', path: '/up-police-test' },
    { title: 'Delhi Police HCM', sub: '25 Marks / Head Constable', path: '/delhi-police-hcm-test' },
    { title: 'Bihar Police Test', sub: '30 WPM Eng / 30 WPM Hin', path: '/bihar-police-test' },
    { title: '15 Minute Typing Test', sub: 'Long-session stamina', path: '/15-minute-typing-test' }
  ],
  disclaimer: {
    text: 'Independent typing practice. The official MPESB 2026 rulebook pages 1, 9 and 36 were visually reviewed on 13 November 2026. This page offers one Hindi practice sitting with training metrics, not the complete two-paragraph practical or official marks. Verify later notices and your admit card on esb.mp.gov.in.',
    officialUrl: 'https://esb.mp.gov.in',
    officialLabel: 'MPESB official website'
  }
};
