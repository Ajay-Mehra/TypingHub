import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

// Primary source visually reviewed 12 November 2026: revised 02/23(A),
// page 1 post-specific technical requirements; page 17, Note B explicitly
// defers detailed typing/computer instructions. Corrigendum 13 February2026,
// page3 gives30HI/40EN for two specific LDC entries. Do not borrow02/25 rules.
export const bsscInterLevelData: ExamInfoData = {
  examName: 'BSSC Inter Level Typing Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'commonMistakes', 'pwdAccommodations'],
  ...examUniqueCopy['bssc-inter-level-test'],
  overview: [
    '<strong>BSSC 2nd Inter Level typing practice</strong> relates to the Inter Level Combined Competitive Examination, revised Advt 02/23(A). Technical qualifications vary by department and post: the advertisement includes Hindi typing requirements and entries that explicitly require both Hindi and English.',
    'The <strong>13 February 2026 corrigendum, page 3</strong> specifies Hindi 30 WPM and English 40 WPM for two named LDC entries. These are post-specific technical qualifications, not a universal standard for every Inter Level post. This tool uses those speeds with <strong>90% character accuracy and a 10-minute default</strong> for training. The base advertisement’s page 17, Note B defers detailed typing/computer-check information; confirm the actual duration, keyboard and evaluation in the instructions for your post.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '📢', label: 'Advertisement', value: '02/23(A)', sub: 'Revised Inter Level recruitment' },
    { icon: '👥', label: 'Language requirement', value: 'Post-specific', sub: 'Read the technical-qualification column' },
    { icon: '⌨️', label: 'Hindi practice target', value: '30 WPM', sub: 'TypingHub training setting' },
    { icon: '⌨️', label: 'English practice target', value: '40 WPM', sub: 'TypingHub training setting' },
    { icon: '🔤', label: 'Hindi practice output', value: 'Unicode', sub: 'Selectable layout; confirm the exam requirement' },
    { icon: '⏱️', label: 'Practice timer', value: '10 minutes', sub: 'Not an official duration claim' }
  ],
  eligiblePosts: {
    title: 'Check Your Post’s Technical Requirements',
    posts: [
      'LDC entries specifying Hindi word processing or typing',
      'LDC entries explicitly specifying Hindi and English typing',
      'Other post entries with their own computer or technical qualification'
    ],
    footerNote: 'A computer-knowledge requirement does not by itself establish both-language typing, a speed or a duration. Read the exact post row and subsequent skill-test instructions.'
  },
  qualifyingStandards: {
    title: 'What Is Known About the Typing Test',
    tableHeaders: ['Item', 'What we found', 'Status'],
    tableRows: [
      { category: 'Language requirement', requirement: 'Varies by post and department', statusBadge: { text: 'Advertisement table', type: 'green' } },
      { category: 'Detailed typing/computer check', requirement: 'Note B says details will follow the written examination', statusBadge: { text: 'Page 17', type: 'green' } },
      { category: 'Specified LDC entries', requirement: 'Hindi 30 WPM and English 40 WPM in the 13 February 2026 corrigendum', statusBadge: { text: 'Post-specific, page 3', type: 'green' } },
      { category: 'Tool speed and accuracy', requirement: '40 WPM English / 30 WPM Hindi; 90% character accuracy', statusBadge: { text: 'Practice targets', type: 'blue' } },
      { category: 'Duration, font and keyboard', requirement: 'Use the applicable skill-test instructions', statusBadge: { text: 'Verify for your post', type: 'yellow' } },
      { category: 'Error formula and correction keys', requirement: 'Not established by the reviewed advertisement', statusBadge: { text: 'Verify for your post', type: 'yellow' } }
    ],
    tableFooter: 'Advt 07/25 Stenographer and Advt 02/25 Sainik Kalyan have separate instructions. Their speeds, error limits and keyboard rules must not be applied automatically to Inter Level.',
    notes: [
      { text: 'Prepare the language or languages required by your intended post' },
      { text: 'The report measures practice speed and accuracy, not official BSSC marks' },
      { text: 'Confirm the detailed skill-test notice before treating a training result as qualification', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Practice Pattern',
    card1: {
      title: 'This Practice Tool',
      items: [
        { badge: '1', badgeType: 'info', text: 'Independent English and Hindi training with a 10-minute default' },
        { badge: '2', badgeType: 'info', text: 'Unicode Hindi output with selectable keyboard layouts' },
        { badge: '3', badgeType: 'info', text: 'Easy, Medium and Hard choices with practice error reports' }
      ]
    },
    card2: {
      title: 'Confirm in Your Skill-Test Notice',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Test duration' },
        { badge: 'i', badgeType: 'info', text: 'How mistakes are counted and whether Backspace works' },
        { badge: 'i', badgeType: 'info', text: 'Hindi keyboard layout (Inscript or Remington GAIL)' }
      ]
    }
  },
  preparationTips: {
    title: 'Preparing Early',
    tips: [
      { num: 1, title: 'Choose the required language', text: 'Use your post’s technical-qualification row to plan English, Hindi or both. The tool targets help structure practice; they are not the recruitment cutoff.' },
      { num: 2, title: 'Pick one Hindi layout', text: 'Unicode Hindi can be typed on Inscript or Remington GAIL. Choose one in the Layout menu and stay with it.' },
      { num: 3, title: 'Practise full sessions', text: 'Type the full 10 minutes without stopping, then read the report for repeated mistakes.' }
    ]
  },
  proTips: {
    title: 'Before the Typing Test',
    tips: [
      { num: 1, title: 'Prepare for the written stages', text: 'Only candidates who clear the written stages for a typing post are called to the skill test.' },
      { num: 2, title: 'Watch bssc.bihar.gov.in', text: 'Read the skill-test notice for the speed, duration, layout and marking, and follow it over this page.' }
    ]
  },
  errorEvaluationRules: practiceErrorEvaluation,
  faqs: [
    {
      tag: 'SPEED',
      q: 'What typing speed does BSSC Inter Level need?',
      a: 'It depends on the post. Page 3 of the 13 February 2026 corrigendum specifies Hindi 30 WPM and English 40 WPM for two LDC entries. TypingHub uses those speeds as training targets, with a 90% character-accuracy target that is not an official error rule. The base advertisement defers detailed typing/computer-check instructions; confirm the rules for your post.'
    },
    {
      tag: 'POSTS',
      q: 'Do all BSSC Inter Level posts have a typing test?',
      a: 'Requirements vary by post and department. The advertisement’s table has Hindi typing entries and entries requiring Hindi and English. Read your post row and the applicable subsequent instructions rather than assuming every post uses this tool’s bilingual practice pattern.'
    },
    {
      tag: 'DATE',
      q: 'When is the BSSC Inter Level typing test?',
      a: 'Use the current BSSC notice board and your admit-card instructions for the schedule. The revised advertisement says detailed typing/computer-check information will follow the written examination; this practice page does not predict a test date.'
    }
  ],
  relatedTests: [
    { title: 'Bihar Police Test', sub: '30 WPM Eng / 30 WPM Hin', path: '/bihar-police-test' },
    { title: 'Patna High Court Test', sub: '40/30 WPM · COT practice', path: '/patna-high-court-test' },
    { title: 'SSC CHSL Test', sub: '35 WPM / LDC, JSA', path: '/ssc-chsl-test' },
    { title: 'UPSSSC JA Test', sub: '25 WPM Hindi / UP', path: '/upsssc-junior-assistant-test' },
    { title: 'Junior Assistant Test', sub: '30 WPM / State', path: '/junior-assistant-test' },
    { title: 'Mangal Typing Test', sub: 'Unicode Hindi', path: '/mangal-typing-test' }
  ],
  disclaimer: {
    text: 'Independent BSSC Inter Level preparation. Reviewed sources: revised Advt 02/23(A), page 17 Note B, and the 13 February 2026 corrigendum, page 3. Speed qualifications are post-specific; the tool’s accuracy, timer and layout defaults are training settings. Follow the applicable skill-test instructions.',
    officialUrl: 'https://bssc.bihar.gov.in',
    officialLabel: 'BSSC official website'
  }
};
