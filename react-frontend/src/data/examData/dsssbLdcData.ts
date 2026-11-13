import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

// Source: DSSSB Advt No. 05/2023 dated 22 Dec 2023 (Post Code 802/23) and the
// DSSSB typing-test notice and July2026general instructions (all6pages
// rendered/read13Nov). No93% character accuracy or7%error rule established.
export const dsssbLdcData: ExamInfoData = {
  examName: 'DSSSB LDC Typing Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'commonMistakes', 'pwdAccommodations'],
  ...examUniqueCopy['dsssb-ldc-test'],
  overview: [
    'The <strong>DSSSB LDC / Junior Assistant typing test</strong> is the skill test for Delhi government clerical posts such as Grade-IV / Junior Assistant, LDC-cum-Typist, LDC and Junior Assistant in various departments. DSSSB Advt No. 05/2023 (Post Code 802/23, dated 22 December 2023) asks for <strong>35 WPM in English</strong> or <strong>30 WPM in Hindi</strong> (10,500 / 9,000 key depressions per hour), in the language selected under the applicable skill-test instructions.',
    'The July 2026 general instructions give <strong>10 minutes</strong> (15 for eligible PwBD candidates) in <strong>screen-to-screen mode</strong>. Hindi uses KrutiDev/Mangal with Remington GAIL/Inscript options. For that sitting, language was selected through OARS in advance and could not be changed on test day. The reviewed instructions do not establish a numeric error allowance or Backspace restriction. The <strong>93% character-accuracy indicator and general error report here are practice targets</strong>, not an official 7% error rule or qualifying result.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Time allowed', value: '10 minutes', sub: '15 minutes for PwBD candidates' },
    { icon: '⌨️', label: 'English speed', value: '35 WPM', sub: '10,500 key depressions per hour' },
    { icon: '🌐', label: 'Hindi option', value: '30 WPM', sub: '9,000 key depressions per hour' },
    { icon: '💻', label: 'Mode', value: 'Computer, screen-to-screen', sub: 'Per the DSSSB typing-test notice' },
    { icon: '🏆', label: 'Selection basis', value: 'Written examination scores', sub: 'Skill test as required for the post' },
    { icon: '🎯', label: 'Error rule', value: 'Not stated', sub: 'Check the instructions with your admit card' }
  ],
  eligiblePosts: {
    title: 'Posts in Advt 05/2023 (Post Code 802/23)',
    posts: [
      'Grade-IV / Junior Assistant',
      'LDC-cum-Typist',
      'Junior Assistant (various departments)',
      'Lower Division Clerk (LDC)',
      'Assistant Grade-I'
    ],
    footerNote: 'Each later DSSSB advertisement sets its own posts and rules. Delhi District Courts JJA (Advt 04/2026) needs 40 WPM and has its own page.'
  },
  qualifyingStandards: {
    title: 'Typing Standard (Advt 05/2023)',
    tableHeaders: ['Language', 'Standard', 'Time allowed'],
    tableRows: [
      { category: 'English', requirement: '35 WPM (10,500 KDPH)', statusBadge: { text: '10 minutes', type: 'blue' } },
      { category: 'Hindi', requirement: '30 WPM (9,000 KDPH)', statusBadge: { text: '10 minutes', type: 'blue' } }
    ],
    tableFooter: 'For the July 2026 sitting, candidates selected English/Hindi through OARS from 9–13 July; no selection meant English and test-day changes were not allowed. The practice selector is for training before an attempt.',
    notes: [
      { text: 'The typing test is held only on computers, in screen-to-screen mode' },
      { text: 'Hindi typing is in KrutiDev or Mangal font, on a Remington GAIL or Inscript layout, per the cited instructions' },
      { text: 'The reviewed 802/23 instructions do not state the numeric error allowance or Backspace policy. The 93% character-accuracy target here is practice feedback', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Test Pattern — What the Notices Say',
    card1: {
      title: 'Stated by DSSSB',
      items: [
        { badge: '1', badgeType: 'info', text: 'Skill test only on computers' },
        { badge: '2', badgeType: 'info', text: 'Time allowed: 10 minutes (PwBD: 15 minutes)' },
        { badge: '3', badgeType: 'info', text: 'Screen-to-screen mode' },
        { badge: '4', badgeType: 'info', text: 'English 35 WPM or Hindi 30 WPM' },
        { badge: '5', badgeType: 'info', text: 'Written examination scores determine merit; the post also requires its skill test' }
      ]
    },
    card2: {
      title: 'What to Confirm Yourself',
      items: [
        { badge: 'i', badgeType: 'info', text: 'How mistakes are counted: not stated in the documents read' },
        { badge: 'i', badgeType: 'info', text: 'Whether Backspace works: not stated' },
        { badge: 'i', badgeType: 'info', text: 'DSSSB publishes an English mock; use it to learn the screen' },
        { badge: 'i', badgeType: 'info', text: 'Later advertisements can change the rules; read yours' }
      ]
    }
  },
  preparationTips: {
    title: 'Preparing for a Screen-to-Screen Test',
    tips: [
      { num: 1, title: 'Read from the screen', text: 'Your eyes move between two parts of one screen. Practise keeping your place in the passage without looking at the keys.' },
      { num: 2, title: 'Build a margin over 35 WPM', text: 'At 35 WPM you need about 350 words in 10 minutes. Train to 40 WPM so test nerves do not drop you below the bar.' },
      { num: 3, title: 'Use the DSSSB mock', text: 'DSSSB publishes an English mock. Try it once to see the layout before the real test.' }
    ]
  },
  proTips: {
    title: 'Before the Skill Test',
    tips: [
      { num: 1, title: 'Practise both Backspace settings', text: 'The error and Backspace rules are not stated, so alternate runs with Backspace on and off.' },
      { num: 2, title: 'Keep the same language', text: 'Practise in the language you chose in the application; it decides your test.' }
    ]
  },
  errorEvaluationRules: practiceErrorEvaluation,
  faqs: [
    {
      tag: 'SPEED',
      q: 'What typing speed does DSSSB LDC need?',
      a: 'Advt 05/2023 sets 35 WPM in English or 30 WPM in Hindi, which is 10,500 or 9,000 key depressions per hour.'
    },
    {
      tag: 'DURATION',
      q: 'How long is the DSSSB typing test?',
      a: '10 minutes on computer, or 15 minutes for PwBD candidates, per the DSSSB typing-test notice.'
    },
    {
      tag: 'MERIT',
      q: 'Does the DSSSB typing test add marks?',
      a: 'The advertisement uses written-examination scores for final merit and requires the applicable skill test. The reviewed typing instructions specify speed standards, not a separate typing-marks table. The report here is practice feedback.'
    },
    {
      tag: 'BACKSPACE',
      q: 'Is Backspace allowed in the DSSSB LDC typing test?',
      a: 'The documents read for this page do not say. Check the instructions DSSSB issues with your admit card. This practice page leaves Backspace on by default; you can switch it off.'
    }
  ],
  relatedTests: [
    { title: 'SSC CHSL Test', sub: '35 WPM / LDC, JSA', path: '/ssc-chsl-test' },
    { title: 'DSSSB JJA Test', sub: '40 WPM / Delhi courts', path: '/dsssb-jja-test' },
    { title: 'KVS / NVS JSA', sub: '35 / 30 WPM / JSA', path: '/kvs-nvs-test' },
    { title: 'CAPF HCM Test', sub: '35 WPM / 5% rule', path: '/capf-hcm-test' },
    { title: 'EMRS JSA Test', sub: '35 WPM / NESTS', path: '/emrs-jsa-test' },
    { title: '35 WPM Typing Test', sub: '350 words / 10 min', path: '/35-wpm-typing-test' }
  ],
  disclaimer: {
    text: 'Independent practice based on DSSSB Advertisement 05/2023 and the July 2026 802/23 typing instructions, visually reviewed on 13 November 2026. The general practice report and character-accuracy target are not an official result. Later post codes and sitting instructions can differ.',
    officialUrl: 'https://dsssb.delhi.gov.in',
    officialLabel: 'DSSSB official website'
  }
};
