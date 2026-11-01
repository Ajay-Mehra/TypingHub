import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

// Source: CAPF HC (Ministerial) & Assam Rifles Havildar (Clerk) detailed
// advertisement dated 9 June 2024 (BSF nodal force), corrigenda 6 and 13
// March 2025; BSF CBT notices of 1 Sep 2025 and Aug 2026. Researched 9 Oct 2026.
export const capfHcmData: ExamInfoData = {
  examName: 'CAPF HCM Typing Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'commonMistakes', 'pwdAccommodations'],
  ...examUniqueCopy['capf-hcm-test'],
  overview: [
    'The <strong>CAPF Head Constable (Ministerial) typing test</strong> is the skill test in the 2024 common recruitment run by the Ministry of Home Affairs, with BSF as the nodal force. It covers HC (Ministerial) in BSF, CRPF, ITBP, CISF and SSB and Havildar (Clerk) in Assam Rifles. The detailed advertisement dated 9 June 2024 asks for <strong>35 WPM in English</strong> on computer or <strong>30 WPM in Hindi</strong> in Mangal, with <strong>10 minutes</strong> allowed.',
    'Mistakes up to <strong>5% of the words typed</strong> are allowed; for each mistake beyond 5%, <strong>10 words</strong> are deducted from the total typed. The skill test is qualifying, and ranking comes from the CBT. The notice does not state whether Backspace works or how long the passage is. This page offers English and Hindi practice using a fixed 10-minute, 5% allowance preset. Shared full/half diagnostic errors are practice estimates, not official error counting or qualification.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Time allowed', value: '10 minutes', sub: '2024 detailed advertisement' },
    { icon: '⌨️', label: 'English speed', value: '35 WPM', sub: '10,500 key depressions per hour, on computer' },
    { icon: '🌐', label: 'Hindi option', value: '30 WPM in Mangal', sub: '9,000 key depressions per hour' },
    { icon: '🎯', label: 'Mistakes allowed', value: 'Up to 5% of words typed', sub: '10 words deducted per mistake beyond 5%' },
    { icon: '🏆', label: 'Nature of test', value: 'Qualifying', sub: 'Merit comes from the CBT' },
    { icon: '📢', label: 'Next stage', value: 'Check current notice', sub: 'Force, cycle and admit-card instructions govern' }
  ],
  eligiblePosts: {
    title: 'Posts Covered by the 2024 Common Recruitment',
    posts: [
      'Head Constable (Ministerial) — BSF, CRPF, ITBP, CISF and SSB',
      'Havildar (Clerk) — Assam Rifles'
    ],
    footerNote: 'ASI (Stenographer) in the same notice takes a shorthand test instead. Older force-specific notices (for example CRPF 2022 or CISF 2022) used their own rules; use the 2024 common notice for this cycle.'
  },
  qualifyingStandards: {
    title: 'Typing Standard (2024 Notice)',
    tableHeaders: ['Language', 'Standard in 10 minutes', 'Source'],
    tableRows: [
      { category: 'English (on computer)', requirement: '35 WPM (10,500 KDPH)', statusBadge: { text: '2024 notice', type: 'green' } },
      { category: 'Hindi (Mangal font)', requirement: '30 WPM (9,000 KDPH)', statusBadge: { text: '2024 notice', type: 'green' } }
    ],
    tableFooter: 'Speed is counted at an average of 5 key depressions per word. The notice does not use the words "net" or "gross"; it deducts 10 words from the total typed for each mistake beyond 5%.',
    notes: [
      { text: 'Spelling errors, omissions, repetitions and words not in the passage count as mistakes' },
      { text: 'The test is qualifying only; it does not add marks to the CBT merit' },
      { text: 'Whether Backspace works and the passage length are not stated; check the skill-test instructions BSF issues', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Test Pattern — What the Notice Says',
    card1: {
      title: 'Typing Test Basics',
      items: [
        { badge: '1', badgeType: 'info', text: 'English typing on computer at 35 WPM, or Hindi at 30 WPM in Mangal' },
        { badge: '2', badgeType: 'info', text: 'Time allowed: 10 minutes' },
        { badge: '3', badgeType: 'info', text: 'Mistakes up to 5% of the words typed are allowed' },
        { badge: '4', badgeType: 'info', text: '10 words are deducted for each mistake beyond 5%' },
        { badge: '5', badgeType: 'info', text: 'Qualifying; ranking comes from the CBT' }
      ]
    },
    card2: {
      title: 'What to Confirm Yourself',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Whether Backspace and Delete work: not stated in the notice' },
        { badge: 'i', badgeType: 'info', text: 'Passage length and on-screen layout: not stated' },
        { badge: 'i', badgeType: 'info', text: 'Skill-test date and venue: watch the BSF recruitment portal' },
        { badge: 'i', badgeType: 'info', text: 'Read your admit card and the skill-test instructions before the test' }
      ]
    }
  },
  preparationTips: {
    title: 'How the 5% Rule Shapes Practice',
    tips: [
      { num: 1, title: 'Work out your budget', text: 'At 350 words typed, 5% is about 17 mistakes. Each mistake past that costs 10 words, so three extra mistakes cost 30 words.' },
      { num: 2, title: 'Aim for accuracy first', text: 'Keep practice accuracy above 95% before you push for speed above 35 WPM.' },
      { num: 3, title: 'Count whole words', text: 'Omitted and repeated words count as mistakes. Keep your eyes on the passage so you do not skip a line.' }
    ]
  },
  proTips: {
    title: 'Before the Skill Test',
    tips: [
      { num: 1, title: 'Practise with Backspace off too', text: 'The notice does not say whether Backspace works. Alternate runs with it on and off so neither setting surprises you.' },
      { num: 2, title: 'Use a full-size keyboard', text: 'The test is on computer. Practise on a full-size keyboard as well, so the test-centre keyboard does not feel unfamiliar.' },
      { num: 3, title: 'Do not confuse it with Delhi Police HCM', text: 'Delhi Police HCM has a lower speed and a marks-based typing test. Practise the CAPF standard.' },
      { num: 4, title: 'Keep checking BSF notices', text: 'Watch the BSF recruitment portal for the skill-test date and instructions.' }
    ]
  },
  errorEvaluationRules: practiceErrorEvaluation,
  faqs: [
    {
      tag: 'SPEED',
      q: 'What typing speed is needed for CAPF Head Constable (Ministerial)?',
      a: '35 WPM in English on computer or 30 WPM in Hindi in Mangal font, in 10 minutes, under the 2024 detailed advertisement.'
    },
    {
      tag: 'MISTAKES',
      q: 'How are mistakes treated in the CAPF HCM typing test?',
      a: 'Mistakes up to 5% of the words typed are allowed. For each mistake beyond 5%, 10 words are deducted from the total typed. Spelling errors, omissions, repetitions and words not in the passage count as mistakes.'
    },
    {
      tag: 'MERIT',
      q: 'Does the typing test add marks?',
      a: 'No. The skill test is qualifying only. Ranking is based on the CBT.'
    },
    {
      tag: 'BACKSPACE',
      q: 'Is Backspace allowed in the CAPF HCM typing test?',
      a: 'The 2024 notice does not say. Check the skill-test instructions issued with your admit card. This practice page leaves Backspace on by default; you can switch it off.'
    },
    {
      tag: 'FORCES',
      q: 'Is the typing test different for BSF, CRPF, ITBP, CISF and SSB?',
      a: 'Not in the 2024 cycle. It is one common recruitment with one rule set. Older force-specific notices had their own rules.'
    }
  ],
  relatedTests: [
    { title: 'Delhi Police HCM', sub: '25 Marks / Head Constable', path: '/delhi-police-hcm-test' },
    { title: 'SSC CHSL Test', sub: '35 WPM / LDC, JSA', path: '/ssc-chsl-test' },
    { title: 'CSIR JSA Test', sub: '35 WPM / 5% rule', path: '/csir-jsa-test' },
    { title: 'DSSSB LDC Test', sub: '35 WPM / Delhi', path: '/dsssb-ldc-test' },
    { title: 'EPFO SSA Test', sub: '10,500 KDPH / NTA', path: '/epfo-ssa-test' },
    { title: '35 WPM Typing Test', sub: '350 words / 10 min', path: '/35-wpm-typing-test' }
  ],
  disclaimer: {
    text: 'Independent practice based on published CAPF and Assam Rifles recruitment guidance. Check your force and recruitment-cycle notice for the Hindi layout, editing keys and dates. Platform diagnostics do not certify official qualification.',
    officialUrl: 'https://rectt.bsf.gov.in',
    officialLabel: 'BSF recruitment portal'
  }
};
