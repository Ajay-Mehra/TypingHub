import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

// Sources: MPESB ASI (Ministerial) / Subedar (Stenographer) 2026 notice (PDF
// mirror; dates read 17 Oct 2026: applications 24.09-08.10.2026, exam from
// 03.11.2026). The notice body uses a legacy Hindi font, so the practical-test
// rules below are REPORTED by coaching coverage only and are hedged on the page.
export const mpPoliceAsiData: ExamInfoData = {
  examName: 'MP Police ASI Typing Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'commonMistakes', 'pwdAccommodations'],
  ...examUniqueCopy['mp-police-asi-test'],
  overview: [
    '<strong>MP Police ASI (Ministerial) typing practice</strong> for the MP Employees Selection Board (MPESB) 2026 recruitment of ASI (Ministerial) and Subedar (Stenographer). The notice gives applications from 24 September to 8 October 2026 and the written exam from <strong>3 November 2026</strong>.',
    'The practical-test rules here are <strong>reported, not read from the official notice</strong>: published coverage says a CPCT score card with Hindi typing is needed to apply, and that ASI candidates later take a practical test of two Hindi paragraphs, about 600 words each with 30 minutes each, for 100 marks, with 30% needed to qualify. This page opens in Hindi with a 30-minute timer and a 20 WPM target (600 words in 30 minutes). Confirm every rule in the MPESB rule book or practical-test notice before relying on it.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '📢', label: 'Applications', value: '24 Sep – 8 Oct 2026', sub: 'MPESB notice' },
    { icon: '📅', label: 'Written exam', value: 'From 3 Nov 2026', sub: 'MPESB notice' },
    { icon: '🎓', label: 'To apply', value: 'CPCT with Hindi typing', sub: 'Reported; check the notice' },
    { icon: '⌨️', label: 'ASI practical', value: '2 Hindi paragraphs', sub: 'Reported: about 600 words, 30 min each' },
    { icon: '🏆', label: 'Practical marks', value: '100, 30% to qualify', sub: 'Reported; counted in merit' },
    { icon: '⏱️', label: 'Practice timer', value: '30 minutes', sub: '20 WPM target here' }
  ],
  eligiblePosts: {
    title: 'Posts in the 2026 Recruitment',
    posts: [
      'Assistant Sub Inspector (Ministerial): reported 520 posts',
      'Subedar (Stenographer): reported 135 posts, tested on Hindi shorthand'
    ],
    footerNote: 'The Subedar (Stenographer) practical is reported as Hindi shorthand at 100 WPM with transcription on computer. This page covers typing practice, not shorthand.'
  },
  qualifyingStandards: {
    title: 'What Is Known About the Typing Stage',
    tableHeaders: ['Item', 'What we found', 'Status'],
    tableRows: [
      { category: 'Application and exam dates', requirement: 'Applications 24.09–08.10.2026; exam from 03.11.2026', statusBadge: { text: 'Notice', type: 'green' } },
      { category: 'CPCT with Hindi typing', requirement: 'Needed to apply', statusBadge: { text: 'Reported', type: 'yellow' } },
      { category: 'ASI practical test', requirement: 'Two Hindi paragraphs, about 600 words and 30 minutes each', statusBadge: { text: 'Reported', type: 'yellow' } },
      { category: 'Marks', requirement: '100 marks, 30% to qualify, counted in merit', statusBadge: { text: 'Reported', type: 'yellow' } },
      { category: 'Practical test date', requirement: 'After the written exam and document check', statusBadge: { text: 'Not announced', type: 'yellow' } }
    ],
    tableFooter: 'We could not read the practical-test rules in the official notice because its Hindi text uses a legacy font. Treat every "Reported" row as unconfirmed.',
    notes: [
      { text: 'The CPCT Hindi bar is 20 net WPM over 15 minutes; this page uses the same 20 WPM as a target' },
      { text: 'Practise long, steady sessions: a 30-minute paragraph needs stamina as well as speed' },
      { text: 'Rules reported by coaching sites can change or be wrong. Read the MPESB notice', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Practice Pattern',
    card1: {
      title: 'Reported Practical Test (ASI)',
      items: [
        { badge: '1', badgeType: 'info', text: 'Two Hindi paragraphs, about 600 words each' },
        { badge: '2', badgeType: 'info', text: '30 minutes for each paragraph' },
        { badge: '3', badgeType: 'info', text: '100 marks in all; 30% to qualify' }
      ]
    },
    card2: {
      title: 'On This Page',
      items: [
        { badge: 'i', badgeType: 'info', text: 'One 30-minute Hindi session with a 20 WPM practice target' },
        { badge: 'i', badgeType: 'info', text: 'Remington GAIL by default; switch Layout to Inscript if that is your CPCT layout' },
        { badge: 'i', badgeType: 'info', text: 'No MPESB marks are awarded; the report is practice feedback' }
      ]
    }
  },
  preparationTips: {
    title: 'Preparing for the Practical',
    tips: [
      { num: 1, title: 'Keep your CPCT layout', text: 'CPCT lets you type Hindi on Remington GAIL or Inscript. Practise the layout you already use so the practical feels the same.' },
      { num: 2, title: 'Build 30-minute stamina', text: 'Most typists slow down after 10 minutes. Practise full 30-minute sessions a few times a week and watch your speed in the last ten minutes.' },
      { num: 3, title: 'Accuracy before speed', text: 'Marks for a typed paragraph fall with every mistake. Keep accuracy high and let speed follow.' }
    ]
  },
  proTips: {
    title: 'Before the Practical Test',
    tips: [
      { num: 1, title: 'Keep your CPCT score card ready', text: 'Coverage says it is needed to apply and will be checked at document verification.' },
      { num: 2, title: 'Watch esb.mp.gov.in', text: 'The practical-test notice will give the paragraph length, timing, layout and marking. Follow it over this page.' }
    ]
  },
  errorEvaluationRules: practiceErrorEvaluation,
  faqs: [
    {
      tag: 'CPCT',
      q: 'Do I need CPCT for MP Police ASI (Ministerial)?',
      a: 'Published coverage of the 2026 recruitment says a CPCT score card with Hindi typing is needed to apply. Check the eligibility section of the MPESB notice.'
    },
    {
      tag: 'PATTERN',
      q: 'What is the MP Police ASI typing test pattern?',
      a: 'It is reported as two Hindi paragraphs of about 600 words, 30 minutes each, for 100 marks with 30% to qualify, after the written exam and document check. We could not confirm this in the official notice.'
    },
    {
      tag: 'STENO',
      q: 'Does this page cover the Subedar (Stenographer) test?',
      a: 'No. Subedar (Stenographer) is reported to be Hindi shorthand at 100 WPM with transcription on computer. This page is for typing practice.'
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
    text: 'Independent typing practice, not an MPESB or MP Police product. The application and exam dates come from the MPESB 2026 notice. The CPCT requirement and the practical-test pattern come from published coverage only, because we could not read those rules in the official notice. Confirm them on esb.mp.gov.in.',
    officialUrl: 'https://esb.mp.gov.in',
    officialLabel: 'MPESB official website'
  }
};
