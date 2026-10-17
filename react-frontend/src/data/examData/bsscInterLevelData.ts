import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

// Sources: BSSC notice board (bssc.bihar.gov.in/NoticeBoard.htm, checked
// 16-17 Oct 2026): Advt 02/23(A), 2nd Inter Level CCE, is live (date
// extension 13.01.2026, corrigenda 29.01.2026 and 13.02.2026). The advertisement
// PDF is scanned and no typing clause was found in it. Post counts and the
// Hindi 30 / English 40 WPM (Mangal) figures are REPORTED by aggregators only.
export const bsscInterLevelData: ExamInfoData = {
  examName: 'BSSC Inter Level Typing Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'commonMistakes', 'pwdAccommodations'],
  ...examUniqueCopy['bssc-inter-level-test'],
  overview: [
    '<strong>BSSC 2nd Inter Level typing practice</strong> for the Bihar Staff Selection Commission’s Inter Level Combined Competitive Exam (Advt 02/23(A)). Published coverage puts the posts at about 24,000 after the count was raised (figures of 23,175, 24,492 and 26,426 appear in different sources). A typing or skill test applies only to posts that need it, such as LDC, Clerk and Clerk-cum-Typist.',
    'The typing standard has <strong>not been published by BSSC</strong>. One published source gives <strong>30 WPM in Hindi and 40 WPM in English</strong>, typed in Unicode (Mangal); we found no typing clause in the advertisement itself. The prelims had not been dated by 16 October 2026, so the typing test is likely in 2027. This page runs a 10-minute practice session with those reported targets; treat them as practice settings until BSSC issues its notice.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '📢', label: 'Advertisement', value: '02/23(A)', sub: 'Live on the BSSC notice board' },
    { icon: '👥', label: 'Posts', value: 'About 24,000', sub: 'Reported; sources differ' },
    { icon: '⌨️', label: 'Hindi target', value: '30 WPM', sub: 'Reported, one source' },
    { icon: '⌨️', label: 'English target', value: '40 WPM', sub: 'Reported, one source' },
    { icon: '🔤', label: 'Hindi font', value: 'Unicode (Mangal)', sub: 'Reported; layout not stated' },
    { icon: '⏱️', label: 'Practice timer', value: '10 minutes', sub: 'Official duration not published' }
  ],
  eligiblePosts: {
    title: 'Posts With a Typing Test',
    posts: [
      'Lower Division Clerk (LDC)',
      'Clerk',
      'Clerk-cum-Typist',
      'Other posts whose final notice asks for a typing or skill test'
    ],
    footerNote: 'Most Inter Level posts have no typing test. Check the post-wise table in the BSSC notice for your post.'
  },
  qualifyingStandards: {
    title: 'What Is Known About the Typing Test',
    tableHeaders: ['Item', 'What we found', 'Status'],
    tableRows: [
      { category: 'Advertisement 02/23(A)', requirement: 'Live, with corrigenda up to 13.02.2026', statusBadge: { text: 'BSSC notice board', type: 'green' } },
      { category: 'Typing speed', requirement: 'Hindi 30 WPM, English 40 WPM', statusBadge: { text: 'Reported', type: 'yellow' } },
      { category: 'Font', requirement: 'Unicode (Mangal)', statusBadge: { text: 'Reported', type: 'yellow' } },
      { category: 'Duration and error rule', requirement: 'Not published', statusBadge: { text: 'Check notice', type: 'yellow' } },
      { category: 'Typing test date', requirement: 'Prelims not dated; typing likely in 2027', statusBadge: { text: 'Not announced', type: 'yellow' } }
    ],
    tableFooter: 'A "300 words in 10 minutes" figure seen on some pages refers to the stenographer post, not the clerk typing test.',
    notes: [
      { text: 'Practise both languages until the notice says which one your post needs' },
      { text: 'The reported English bar (40 WPM) is higher than most state clerk tests' },
      { text: 'All typing figures on this page are reported, not official', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Practice Pattern',
    card1: {
      title: 'Reported for the Typing Posts',
      items: [
        { badge: '1', badgeType: 'info', text: 'Hindi typing at 30 WPM or English at 40 WPM' },
        { badge: '2', badgeType: 'info', text: 'Hindi typed in Unicode (Mangal)' },
        { badge: '3', badgeType: 'info', text: 'Only for LDC, Clerk and Clerk-cum-Typist type posts' }
      ]
    },
    card2: {
      title: 'Not Published Yet',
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
      { num: 1, title: 'Start with English', text: 'The reported English bar of 40 WPM takes longer to reach than 30 WPM in Hindi. Give it daily practice from now.' },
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
      a: 'BSSC has not published it. One published source gives 30 WPM in Hindi and 40 WPM in English for the typing posts, which is what this page uses as a practice target.'
    },
    {
      tag: 'POSTS',
      q: 'Do all BSSC Inter Level posts have a typing test?',
      a: 'No. A typing or skill test is reported only for posts such as LDC, Clerk and Clerk-cum-Typist. Check the post-wise details in the BSSC notice.'
    },
    {
      tag: 'DATE',
      q: 'When is the BSSC Inter Level typing test?',
      a: 'Not announced. The prelims had not been dated by 16 October 2026, so the typing test is likely in 2027. Check bssc.bihar.gov.in.'
    }
  ],
  relatedTests: [
    { title: 'Bihar Police Test', sub: '30 WPM Eng / 30 WPM Hin', path: '/bihar-police-test' },
    { title: 'Patna High Court Test', sub: '40/30 WPM (reported)', path: '/patna-high-court-test' },
    { title: 'SSC CHSL Test', sub: '35 WPM / LDC, JSA', path: '/ssc-chsl-test' },
    { title: 'UPSSSC JA Test', sub: '25 WPM Hindi / UP', path: '/upsssc-junior-assistant-test' },
    { title: 'Junior Assistant Test', sub: '30 WPM / State', path: '/junior-assistant-test' },
    { title: 'Mangal Typing Test', sub: 'Unicode Hindi', path: '/mangal-typing-test' }
  ],
  disclaimer: {
    text: 'Independent typing practice, not a BSSC product. Advertisement 02/23(A) is live on the BSSC notice board. Post counts and the 30 / 40 WPM typing figures come from published coverage only; BSSC has not published the typing standard. Confirm it in the skill-test notice.',
    officialUrl: 'https://bssc.bihar.gov.in',
    officialLabel: 'BSSC official website'
  }
};
