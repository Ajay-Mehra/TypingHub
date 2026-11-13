import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

// Source: CSIR-CMERI typing-test instructions under Advt 02/2025 (annexing CSIR
// letters 5-1(116)/2011-PD of 23 Apr 2014 and 13 Jul 2015) and CSIR-CDRI's
// 2025 proficiency-test instructions. NAL/IMTECH sources rechecked 1 Nov 2026.
export const csirJsaData: ExamInfoData = {
  examName: 'CSIR JSA Typing Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'commonMistakes', 'pwdAccommodations'],
  ...examUniqueCopy['csir-jsa-test'],
  overview: [
    'The <strong>CSIR Junior Secretariat Assistant (JSA) typing test</strong> is the skill test for JSA (General, F&amp;A and S&amp;P) posts at Level 2 in CSIR laboratories. Each lab advertises separately, but the rule comes from CSIR’s letters of 23 April 2014 and 13 July 2015, which adopt the Staff Selection Commission’s methodology: <strong>35 WPM in English</strong> (10,500 key depressions per hour) or <strong>30 WPM in Hindi</strong> (9,000), in <strong>10 minutes</strong>, in the language chosen in the application.',
    'Words are counted as key strokes divided by 5. Mistakes up to <strong>5%</strong> (UR/OBC/SC/OH/VH) or <strong>7%</strong> (ST/HH/ESM) are ignored, and net speed is reduced by the mistakes beyond that allowance. The test is qualifying; merit comes from Paper-II. Labs differ on format and keys: NAL’s October 2025 notice allowed Backspace with screen-to-screen typing, while CDRI’s June 2025 instructions prohibited it with paper-to-screen typing. Open the passage library and select a named historical CDRI or NAL/4PI practice scheme to match its editing keys and paper/screen format, then choose the applicable 5% or 7% allowance. The default is general 5% practice, not a rule for every lab.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Duration', value: '10 minutes', sub: 'CSIR rule (SSC methodology)' },
    { icon: '⌨️', label: 'English speed', value: '35 WPM', sub: '10,500 key depressions per hour' },
    { icon: '🌐', label: 'Hindi option', value: '30 WPM', sub: '9,000 key depressions per hour' },
    { icon: '🎯', label: 'Mistakes ignored', value: '5% or 7%', sub: '5% UR/OBC/SC/OH/VH; 7% ST/HH/ESM' },
    { icon: '🏆', label: 'Nature of test', value: 'Qualifying', sub: 'Merit from Paper-II' },
    { icon: '⚙️', label: 'Backspace', value: 'Varies by lab', sub: 'Not allowed in CSIR-CDRI’s 2025 instructions' }
  ],
  eligiblePosts: {
    title: 'Posts Covered on This Page',
    posts: [
      'Junior Secretariat Assistant (General)',
      'Junior Secretariat Assistant (Finance & Accounts)',
      'Junior Secretariat Assistant (Stores & Purchase)'
    ],
    footerNote: 'Each laboratory publishes its own instructions. Select the laboratory practice scheme and its 5% or 7% allowance before Start. The general default is 5%; match your actual notice rather than assuming the default applies.'
  },
  qualifyingStandards: {
    title: 'How CSIR Works Out Net Speed',
    tableHeaders: ['Step', 'CSIR worked example', 'Result'],
    tableRows: [
      { category: 'Key strokes typed in 10 minutes', requirement: '1,600 strokes ÷ 5', statusBadge: { text: '320 words', type: 'blue' } },
      { category: 'Gross speed', requirement: '320 words ÷ 10 minutes', statusBadge: { text: '32 WPM', type: 'blue' } },
      { category: 'Mistakes', requirement: '19 mistakes; 5% of 320 = 16 ignored', statusBadge: { text: '3 count', type: 'yellow' } },
      { category: 'Net speed', requirement: '32 − 3', statusBadge: { text: '29 WPM: below 35', type: 'red' } }
    ],
    tableFooter: 'Worked example from the CSIR instructions annexed to the CSIR-CMERI Advt 02/2025 typing-test notice.',
    notes: [
      { text: 'Full mistake (CSIR-CMERI 2025): an omitted, substituted or added word' },
      { text: 'Half mistake (CSIR-CMERI 2025): spacing, spelling or capitalisation errors' },
      { text: 'Format and keys vary by lab; read your own lab’s instructions', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Test Pattern — What CSIR Instructions Say',
    card1: {
      title: 'Common CSIR Rule',
      items: [
        { badge: '1', badgeType: 'info', text: 'English 35 WPM or Hindi 30 WPM' },
        { badge: '2', badgeType: 'info', text: 'Duration: 10 minutes' },
        { badge: '3', badgeType: 'info', text: 'Words = key strokes ÷ 5' },
        { badge: '4', badgeType: 'info', text: '5% or 7% of mistakes ignored by category' },
        { badge: '5', badgeType: 'info', text: 'Qualifying; merit from Paper-II' }
      ]
    },
    card2: {
      title: 'Varies by Lab',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Backspace: NAL October 2025 allowed it; CDRI June 2025 prohibited it' },
        { badge: 'i', badgeType: 'info', text: 'Test format and conducting agency' },
        { badge: 'i', badgeType: 'info', text: 'Test date and accommodations: check the current laboratory notice' },
        { badge: 'i', badgeType: 'info', text: 'Read the notice issued by the lab you applied to' }
      ]
    }
  },
  preparationTips: {
    title: 'Using the CSIR Net-Speed Rule',
    tips: [
      { num: 1, title: 'Know your allowance', text: 'At 350 words, 5% is about 17 mistakes. Each mistake beyond that costs a full word per minute in the worked example.' },
      { num: 2, title: 'Fix full mistakes first', text: 'Omitted and added words are full mistakes. Keep your eyes on the passage so you do not skip words.' },
      { num: 3, title: 'Practise with Backspace off', text: 'Choose CDRI 2025 practice for fixed no-Backspace, or NAL/4PI 2025 practice for allowed Backspace. Read your own lab notice for later cycles.' }
    ]
  },
  proTips: {
    title: 'Before Your Lab’s Test',
    tips: [
      { num: 1, title: 'Read your lab’s notice', text: 'Each lab issues its own instructions. Check the keys, format and date in yours.' },
      { num: 2, title: 'Aim for a margin', text: 'Train to 40 WPM with few mistakes so excess errors cannot pull you under 35.' }
    ]
  },
  errorEvaluationRules: practiceErrorEvaluation,
  faqs: [
    {
      tag: 'SPEED',
      q: 'What typing speed does CSIR JSA need?',
      a: '35 WPM in English or 30 WPM in Hindi in 10 minutes, under the CSIR rules that adopt SSC methodology.'
    },
    {
      tag: 'NET SPEED',
      q: 'How is net speed calculated for CSIR JSA?',
      a: 'Words are key strokes divided by 5, and speed is words divided by 10 minutes. Mistakes beyond 5% (or 7% for ST/HH/ESM) are then taken off. In CSIR’s example, 320 words with 19 mistakes gives 32 − 3 = 29 WPM.'
    },
    {
      tag: 'MERIT',
      q: 'Do typing marks count in the CSIR JSA merit?',
      a: 'No. The typing test is qualifying. Merit comes from Paper-II.'
    }
  ],
  relatedTests: [
    { title: 'SSC CHSL Test', sub: '35 WPM / LDC, JSA', path: '/ssc-chsl-test' },
    { title: 'KVS / NVS JSA', sub: '35 / 30 WPM / JSA', path: '/kvs-nvs-test' },
    { title: 'EMRS JSA Test', sub: '35 WPM / NESTS', path: '/emrs-jsa-test' },
    { title: 'EPFO SSA Test', sub: '10,500 KDPH / NTA', path: '/epfo-ssa-test' },
    { title: 'CAPF HCM Test', sub: '35 WPM / 5% rule', path: '/capf-hcm-test' },
    { title: '35 WPM Typing Test', sub: '350 words / 10 min', path: '/35-wpm-typing-test' }
  ],
  disclaimer: {
    text: 'Independent practice guidance. Speed and allowance rules were cross-checked against CSIR-IMTECH Advt 02/2025; format/editing differences against NAL October 2025 and CDRI June 2025 instructions on 1 November 2026. Check your own laboratory notice for final rules, category relaxation and accommodations.',
    officialUrl: 'https://www.csir.res.in/sites/default/files/2025-06/advt_02_2025_csir-imtech_jht_jsa_jst.pdf',
    officialLabel: 'CSIR-IMTECH official notice'
  }
};
