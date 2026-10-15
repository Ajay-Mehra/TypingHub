import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

// Source: DSSSB Advt No. 04/2026 (Post Code 806/26, Junior Judicial Assistant,
// Delhi District Courts) and the previous cycle's general instructions for
// Post Code 802/24. Researched 9 Oct 2026.
export const dsssbJjaData: ExamInfoData = {
  examName: 'DSSSB JJA Typing Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'commonMistakes', 'pwdAccommodations'],
  ...examUniqueCopy['dsssb-jja-test'],
  overview: [
    'The <strong>DSSSB Junior Judicial Assistant (JJA) typing test</strong> is the skill test for JJA posts in the Delhi District Courts. DSSSB Advt No. 04/2026 (Post Code 806/26) lists 174 vacancies, 151 in the District &amp; Sessions Courts and 23 in the Family Courts, with applications from 6 October to 4 November 2026. It asks for a graduate with a typing speed of <strong>not less than 40 WPM on computer</strong>, in <strong>English</strong>.',
    'The skill test is <strong>qualifying</strong>; final merit comes from the Tier-II descriptive test and the interview. Advt 04/2026 does not state the test duration, how mistakes are counted or whether Backspace works. The previous cycle’s instructions (Post Code 802/24) gave 10 minutes, so this page uses a 10-minute timer with a 40 WPM and 95% accuracy target. Those are practice settings; check the instructions DSSSB issues for 806/26.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⌨️', label: 'Minimum speed', value: '40 WPM', sub: 'On computer, per Advt 04/2026' },
    { icon: '🌐', label: 'Language', value: 'English only', sub: 'No Hindi option for JJA' },
    { icon: '🏆', label: 'Nature of test', value: 'Qualifying', sub: 'Merit: Tier-II descriptive test and interview' },
    { icon: '⏱️', label: 'Duration', value: 'Not stated in 04/2026', sub: 'Previous cycle (802/24): 10 minutes' },
    { icon: '🎯', label: 'Error rule', value: 'Not stated', sub: 'Check the 806/26 skill-test instructions' },
    { icon: '🏛️', label: 'Vacancies', value: '174', sub: '151 District & Sessions Courts, 23 Family Courts' },
    { icon: '📢', label: 'Applications', value: '6 Oct – 4 Nov 2026', sub: 'Skill-test date: to be intimated' }
  ],
  eligiblePosts: {
    title: 'Post Covered on This Page',
    posts: [
      'Junior Judicial Assistant, Post Code 806/26 — Delhi District Courts'
    ],
    footerNote: 'Senior Personal Assistant and Personal Assistant posts in the same advertisement take a shorthand test as well. Delhi High Court JJA is a different recruitment with a 35 WPM standard.'
  },
  qualifyingStandards: {
    title: 'What Advt 04/2026 States',
    tableHeaders: ['Item', 'Advt 04/2026', 'Status'],
    tableRows: [
      { category: 'Typing speed', requirement: 'Not less than 40 WPM on computer, English', statusBadge: { text: 'Stated', type: 'green' } },
      { category: 'Nature of skill test', requirement: 'Qualifying', statusBadge: { text: 'Stated', type: 'green' } },
      { category: 'Duration', requirement: 'Not stated (802/24 instructions: 10 minutes)', statusBadge: { text: 'Check notice', type: 'yellow' } },
      { category: 'Error rule and Backspace', requirement: 'Not stated', statusBadge: { text: 'Check notice', type: 'yellow' } }
    ],
    tableFooter: 'The stage order is Tier-I objective test, Tier-II descriptive test, the typing test and then the interview, as set out in Advt 04/2026.',
    notes: [
      { text: 'Do not use the 35 WPM Delhi High Court figure or the 30 WPM District Court practice target for this post' },
      { text: 'Extra typing speed does not add marks; it only has to clear 40 WPM' },
      { text: 'How mistakes are counted is not in the advertisement; DSSSB will publish skill-test instructions', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Test Pattern — What Is Known',
    card1: {
      title: 'Stated in Advt 04/2026',
      items: [
        { badge: '1', badgeType: 'info', text: 'Typing test at 40 WPM on computer' },
        { badge: '2', badgeType: 'info', text: 'English language' },
        { badge: '3', badgeType: 'info', text: 'Qualifying in nature' },
        { badge: '4', badgeType: 'info', text: 'Held after the Tier-II descriptive test, before the interview' }
      ]
    },
    card2: {
      title: 'Not Stated — Check the Instructions',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Test duration (the 802/24 cycle used 10 minutes)' },
        { badge: 'i', badgeType: 'info', text: 'How mistakes are counted and any error allowance' },
        { badge: 'i', badgeType: 'info', text: 'Whether Backspace and Delete work' },
        { badge: 'i', badgeType: 'info', text: 'Skill-test date: “will be intimated in due course”' }
      ]
    }
  },
  preparationTips: {
    title: 'Preparing for 40 WPM on Legal Text',
    tips: [
      { num: 1, title: 'Build a margin', text: 'At 40 WPM you need about 400 words in 10 minutes. Practise until you clear 45 WPM so nerves do not pull you under.' },
      { num: 2, title: 'Practise court vocabulary', text: 'Legal passages carry long words, names and punctuation. Use the legal passages here rather than general prose.' },
      { num: 3, title: 'Keep accuracy high', text: 'The error rule is not published yet, so treat every mistake as costly and keep accuracy above 95%.' }
    ]
  },
  proTips: {
    title: 'Before the Skill Test',
    tips: [
      { num: 1, title: 'Watch for the 806/26 instructions', text: 'DSSSB will publish the skill-test rules. Re-check duration, error rule and Backspace before the test.' },
      { num: 2, title: 'Practise both Backspace settings', text: 'Until the rule is known, alternate runs with Backspace on and off.' },
      { num: 3, title: 'Prepare Tier-II too', text: 'Typing is only qualifying. Your rank depends on the descriptive test and the interview.' },
      { num: 4, title: 'Use the full 10 minutes', text: 'Train stamina for a complete 10-minute run, the duration used in the previous cycle.' }
    ]
  },
  errorEvaluationRules: practiceErrorEvaluation,
  faqs: [
    {
      tag: 'VS DELHI HC',
      q: 'Is DSSSB JJA the same as Delhi High Court JJA?',
      a: 'No. DSSSB recruits JJAs for the Delhi District Courts at 40 WPM. The Delhi High Court runs its own JJA recruitment at 35 WPM.'
    },
    {
      tag: 'LANGUAGE',
      q: 'Can I take the DSSSB JJA typing test in Hindi?',
      a: 'Advt 04/2026 lists the JJA typing test in English. Check the skill-test instructions for any change.'
    },
    {
      tag: 'BACKSPACE',
      q: 'Is Backspace allowed in the DSSSB JJA typing test?',
      a: 'Advt 04/2026 does not say. Check the instructions DSSSB issues for Post Code 806/26. This practice page leaves Backspace on by default; you can switch it off.'
    },
    {
      tag: 'MERIT',
      q: 'Do typing marks count in the final merit?',
      a: 'No. The skill test is qualifying. Final merit comes from the Tier-II descriptive test and the interview.'
    }
  ],
  relatedTests: [
    { title: 'Delhi High Court Test', sub: '35 WPM JJA / 3% errors', path: '/delhi-high-court-test' },
    { title: 'Supreme Court JCA', sub: '35 WPM / 50 marks', path: '/supreme-court-jca-test' },
    { title: 'District Court Clerk', sub: '30 WPM / Judicial', path: '/district-court-test' },
    { title: 'DSSSB LDC Test', sub: '35 WPM / Delhi', path: '/dsssb-ldc-test' },
    { title: 'HP Court Clerk Test', sub: '30 + 25 WPM / 10% errors', path: '/hp-court-clerk-test' },
    { title: 'Typing Test Paragraphs', sub: '6 English passages', path: '/typing-test-paragraph' }
  ],
  disclaimer: {
    text: 'Independent preparation guidance based on DSSSB Advertisement No. 04/2026 (Post Code 806/26) and the general instructions for Post Code 802/24, checked 9 October 2026. Confirm the duration, error rule and Backspace rule in the skill-test instructions DSSSB issues for this post.',
    officialUrl: 'https://dsssb.delhi.gov.in',
    officialLabel: 'DSSSB official website'
  }
};
