import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const sscChslData: ExamInfoData = {
  examName: 'SSC CHSL Typing Test',
  // testDayInstructions repeated the guidelines block word for word.
  sharedSectionsHidden: ['testDayInstructions'],
  ...examUniqueCopy['ssc-chsl-test'],
  overview: [
    "<strong>SSC CHSL typing practice</strong> needs to match your post. The cited CHSL 2026 notice separates the LDC/JSA typing test from the DEO skill test. LDC/JSA uses a 10-minute test at 35 WPM in English or 30 WPM in Hindi; DEO uses a separate 15-minute data-entry task.",
    "Use this page for timed practice and error review. TypingHub is independent of SSC. Its practice result does not replace the Commission’s evaluation, cutoff or selection decision."
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    {
      "icon": "⌨️",
      "label": "LDC / JSA duration",
      "value": "10 minutes",
      "sub": "Standard duration in the cited notice"
    },
    {
      "icon": "⌨️",
      "label": "English speed",
      "value": "35 WPM",
      "sub": "10,500 KDPH equivalent"
    },
    {
      "icon": "⌨️",
      "label": "Hindi speed",
      "value": "30 WPM",
      "sub": "9,000 KDPH equivalent"
    },
    {
      "icon": "⌨️",
      "label": "DEO duration",
      "value": "15 minutes",
      "sub": "A separate skill-test pattern"
    },
    {
      "icon": "⌨️",
      "label": "DEO speed",
      "value": "8,000 or 15,000 KDPH",
      "sub": "Depends on the department/post specified in the notice"
    },
    {
      "icon": "⌨️",
      "label": "Language choice",
      "value": "Check your application",
      "sub": "LDC/JSA medium follows the selected option"
    },
    {
      "icon": "⌨️",
      "label": "Practice report",
      "value": "Speed and accuracy",
      "sub": "Feedback, not official marks"
    },
    {
      "icon": "⌨️",
      "label": "Exam instructions",
      "value": "SSC notice and regional instructions",
      "sub": "Check your recruitment cycle"
    }
  ],
  eligiblePosts: {
    "title": "Choose the Correct CHSL Practice Pattern",
    "posts": [
      "LDC / JSA: English or Hindi typing",
      "DEO / DEO Grade A: the applicable data-entry skill test"
    ],
    "footerNote": "Do not apply the 35 WPM LDC/JSA requirement to every DEO post. Match the duration, language and speed to your notice."
  },
  qualifyingStandards: {
    "title": "Which Requirement Applies?",
    "tableHeaders": [
      "Post / medium",
      "Standard duration and speed",
      "Source scope"
    ],
    "tableRows": [
      {
        "category": "LDC/JSA — English",
        "requirement": "10 minutes; 35 WPM",
        "statusBadge": {
          "text": "CHSL 2026 notice",
          "type": "blue"
        }
      },
      {
        "category": "LDC/JSA — Hindi",
        "requirement": "10 minutes; 30 WPM",
        "statusBadge": {
          "text": "CHSL 2026 notice",
          "type": "blue"
        }
      },
      {
        "category": "DEO / DEO Grade A",
        "requirement": "15 minutes; post-specific KDPH",
        "statusBadge": {
          "text": "Check Part A or B",
          "type": "blue"
        }
      }
    ],
    "tableFooter": "Category-wise error cutoffs are not a permanent universal percentage. Read the applicable SSC result write-up and evaluation guidelines.",
    "notes": [
      {
        "text": "Use the post-specific notification for compensatory time and exemption conditions."
      },
      {
        "text": "This practice page does not issue a recruitment qualification.",
        "isWarning": true
      }
    ]
  },
  testPattern: {
    "title": "Plan a CHSL Practice Attempt",
    "card1": {
      "title": "LDC/JSA preparation",
      "items": [
        {
          "badge": "i",
          "badgeType": "info",
          "text": "Choose English or Hindi to match your application and available practice setup."
        },
        {
          "badge": "i",
          "badgeType": "info",
          "text": "Practise a complete 10-minute passage with steady reading and accurate spacing."
        },
        {
          "badge": "i",
          "badgeType": "info",
          "text": "Review your slowest combinations before repeating a new passage."
        }
      ]
    },
    "card2": {
      "title": "DEO preparation",
      "items": [
        {
          "badge": "i",
          "badgeType": "info",
          "text": "Check whether your post falls under the 8,000 or 15,000 KDPH requirement."
        },
        {
          "badge": "i",
          "badgeType": "info",
          "text": "Use a full 15-minute session when practising the DEO pattern."
        },
        {
          "badge": "i",
          "badgeType": "info",
          "text": "Practise numbers and punctuation as well as ordinary words; WPM alone does not describe every data-entry mistake."
        }
      ]
    }
  },
  guidelines: {
    "title": "Practice and Recruitment Instructions",
    "card1": {
      "title": "Prepare accurately",
      "items": [
        {
          "badge": "i",
          "badgeType": "info",
          "text": "Use the duration and language appropriate to your post."
        },
        {
          "badge": "i",
          "badgeType": "info",
          "text": "Review the latest regional skill-test instructions before the examination."
        }
      ]
    },
    "card2": {
      "title": "Avoid assumptions",
      "items": [
        {
          "badge": "i",
          "badgeType": "info",
          "text": "Software, allowed keys and accommodation conditions must be confirmed from the official instructions."
        },
        {
          "badge": "i",
          "badgeType": "info",
          "text": "The TypingHub report is practice feedback and does not establish an SSC cutoff."
        }
      ]
    }
  },
  preparationTips: {
    title: 'Preparation Tips & Strategy',
    col1Title: 'Speed & Accuracy Strategy',
    col1Tips: [
      { num: 1, title: 'Accuracy first', text: 'Aim for less than 3% errors before trying to increase speed' },
      { num: 2, title: 'Daily practice', text: '30–45 min daily is more effective than occasional long sessions' },
      { num: 3, title: 'Touch typing', text: 'Learn home row position and avoid looking at the keyboard' },
      { num: 4, title: 'Target speed', text: 'Aim for 40–45 WPM to build a safe safety margin for exam day' },
      { num: 5, title: 'Mock tests', text: 'Practice full 10-minute timed sessions regularly' }
    ],
    col2Title: 'Content & Keyboard Tips',
    col2Tips: [
      { num: 1, title: 'Read ahead', text: 'Train your eyes to read 1–2 words ahead while typing' },
      { num: 2, title: 'Special characters', text: 'Practice commas, full stops, apostrophes, and capital letters' },
      { num: 3, title: 'Rhythm', text: 'Maintain a steady typing rhythm — avoid bursts followed by pauses' },
      { num: 4, title: 'Familiar content', text: 'Practice with government-style passages — similar to actual CHSL content' },
      { num: 5, title: 'Error correction', text: 'Practice using Backspace efficiently without breaking rhythm' }
    ]
  },
  testDayInstructions: {
    "title": "Practice and Recruitment Instructions",
    "card1": {
      "title": "Prepare accurately",
      "items": [
        {
          "badge": "i",
          "badgeType": "info",
          "text": "Use the duration and language appropriate to your post."
        },
        {
          "badge": "i",
          "badgeType": "info",
          "text": "Review the latest regional skill-test instructions before the examination."
        }
      ]
    },
    "card2": {
      "title": "Avoid assumptions",
      "items": [
        {
          "badge": "i",
          "badgeType": "info",
          "text": "Software, allowed keys and accommodation conditions must be confirmed from the official instructions."
        },
        {
          "badge": "i",
          "badgeType": "info",
          "text": "The TypingHub report is practice feedback and does not establish an SSC cutoff."
        }
      ]
    }
  },
  pwdAccommodations: {
    "title": "PwBD Provisions in the CHSL 2026 Notice",
    "card1": {
      "title": "LDC / JSA typing test",
      "items": [
        {
          "badge": "i",
          "badgeType": "info",
          "text": "Scribe-eligible candidates get 15 minutes instead of 10."
        },
        {
          "badge": "i",
          "badgeType": "info",
          "text": "VH candidates with a scribe get a passage dictator. Candidates certified as unable to type may be exempted."
        }
      ]
    },
    "card2": {
      "title": "DEO skill test",
      "items": [
        {
          "badge": "i",
          "badgeType": "info",
          "text": "Scribe-eligible candidates get 20 minutes instead of 15."
        },
        {
          "badge": "i",
          "badgeType": "info",
          "text": "No DEO candidate is exempted from the skill test (notice para 13.9.13.6)."
        }
      ]
    }
  },
  commonMistakes: {
    title: 'Common Mistakes to Avoid',
    card1: {
      title: 'During Practice',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Practicing only for speed without focusing on accuracy' },
        { badge: '✗', badgeType: 'warn', text: 'Looking at keyboard instead of screen/passage' },
        { badge: '✗', badgeType: 'warn', text: 'Skipping special characters (commas, apostrophes) during practice' }
      ]
    },
    card2: {
      title: 'During Test',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Spending too much time correcting minor errors mid-way' },
        { badge: '✗', badgeType: 'warn', text: 'Retyping completed portions unnecessarily' },
        { badge: '✗', badgeType: 'warn', text: 'Not confirming personal details before test begins' }
      ]
    },
    card3: {
      title: 'Mindset Mistakes',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Panicking after making initial errors — composure is key' },
        { badge: '✗', badgeType: 'warn', text: 'Not practicing on similar software before exam day' },
        { badge: '✗', badgeType: 'warn', text: 'Underestimating the importance of posture and hand position' }
      ]
    }
  },
  proTips: {
    "title": "A Repeatable CHSL Practice Routine",
    "tips": [
      {
        "num": 1,
        "title": "Fix one weakness",
        "text": "Choose spacing, letter order or numbers from your latest report. Practise that weakness for five minutes before another full test."
      },
      {
        "num": 2,
        "title": "Compare like with like",
        "text": "Compare the same language and duration across three attempts. Avoid treating a one-minute peak as your full-test speed."
      }
    ]
  },
  errorEvaluationRules: practiceErrorEvaluation,
  faqs: [
    {
      "q": "What speed is required for SSC CHSL LDC/JSA?",
      "a": "The cited CHSL 2026 notice specifies 35 WPM English or 30 WPM Hindi over 10 minutes. These correspond to 10,500 and 9,000 KDPH."
    },
    {
      "q": "Is the DEO test the same as LDC/JSA typing?",
      "a": "No. DEO has a separate 15-minute skill test, with 8,000 or 15,000 KDPH depending on the specified post/department."
    },
    {
      "q": "Is a practice pass the official CHSL result?",
      "a": "No. TypingHub reports practice speed and accuracy. SSC applies its own evaluation instructions and recruitment-specific cutoffs."
    },
    {
      "q": "Can I change my typing language at the examination?",
      "a": "The cited notice treats the LDC/JSA medium chosen in the application as final. Confirm your submitted choice before planning practice."
    },
    {
      "q": "How can I improve accuracy without losing speed?",
      "a": "Use a fresh timed passage, identify repeated omissions and letter errors, then practise those combinations slowly. Compare complete sessions with the same settings."
    }
  ],
  relatedTests: [
    { title: 'SSC CGL Test', sub: '2000 keys / 15 min', path: '/ssc-cgl-test' },
    { title: 'RRB NTPC Test', sub: '30 WPM / Railway', path: '/rrb-ntpc-test' },
    { title: 'Delhi Police HCM', sub: '25 Marks / Head Constable', path: '/delhi-police-hcm-test' },
    { title: 'EPFO SSA Test', sub: '10,500 KDPH / NTA', path: '/epfo-ssa-test' },
    { title: 'Supreme Court JCA', sub: '35 WPM / Legal Judgments', path: '/supreme-court-jca-test' },
    { title: '35 WPM Typing Test', sub: '350 words / 10 min', path: '/35-wpm-typing-test' }
  ],
  disclaimer: {
    "text": "Independent preparation guidance based on the CHSL 2026 notice (published 07-09-2026), para 13.9.13, checked 2 October 2026. This is a dated source, not a claim about every future recruitment. Check subsequent SSC instructions and corrigenda.",
    "officialUrl": "https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_adv_chsle_2026.pdf",
    "officialLabel": "SSC CHSL 2026 — typing and skill-test notice"
  },
};
