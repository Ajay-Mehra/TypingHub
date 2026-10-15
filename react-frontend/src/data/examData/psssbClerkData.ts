import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const psssbClerkData: ExamInfoData = {
  examName: 'PSSSB Clerk Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'pwdAccommodations'],
  ...examUniqueCopy['psssb-clerk-test'],
  overview: [
    "<strong>PSSSB Clerk typing practice</strong> supports preparation for Punjab clerical recruitment. Identify your advertisement and the languages it requires before choosing a typing routine.",
    "This page uses a 10-minute timer, 30 WPM and 92% accuracy as TypingHub practice targets. SSSB Punjab’s 2022 typing-test instructions are reported to use 10 minutes per language, 30 WPM gross and up to 8% mistakes, with Punjabi in Unicode Raavi on an Inscript keyboard — confirm in your notice, including whether any category gets a different allowance. Confirm the Punjabi font, keyboard layout, language order and qualifying rules in your PSSSB skill-test notice."
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    {
      "icon": "⌨️",
      "label": "Practice timer",
      "value": "10 minutes",
      "sub": "One practice attempt"
    },
    {
      "icon": "⌨️",
      "label": "Practice speed target",
      "value": "30 WPM",
      "sub": "TypingHub target"
    },
    {
      "icon": "⌨️",
      "label": "Practice accuracy target",
      "value": "92%",
      "sub": "Not a verified recruitment cutoff"
    },
    {
      "icon": "⌨️",
      "label": "Language preparation",
      "value": "English / Punjabi",
      "sub": "Use the languages required by your advertisement"
    },
    {
      "icon": "⌨️",
      "label": "Punjabi font and layout",
      "value": "Check the skill-test notice",
      "sub": "Font and keyboard layout are separate choices"
    },
    {
      "icon": "⌨️",
      "label": "Editing and evaluation",
      "value": "Notice-specific",
      "sub": "Practice error weights are not official marks"
    }
  ],
  eligiblePosts: {
    "title": "Check the Clerk Advertisement",
    "posts": [
      "Clerk",
      "Clerk IT",
      "Clerk Accounts"
    ],
    "footerNote": "Confirm the language tests and qualifying conditions for the particular advertisement; do not assume every cadre has identical rules."
  },
  qualifyingStandards: {
    "title": "Practice Targets and Official Standards",
    "notes": [
      {
        "text": "Use 30 WPM and 92% accuracy to track improvement in this tool."
      },
      {
        "text": "Read the notice for mandatory languages, official speeds and the permitted mistake calculation."
      },
      {
        "text": "A character-accuracy percentage in the practice report is not automatically the official mistake percentage.",
        "isWarning": true
      }
    ]
  },
  testPattern: {
    "title": "Prepare for the Correct Punjab Clerk Test",
    "card1": {
      "title": "Language preparation",
      "items": [
        {
          "text": "Keep separate progress records for English and Punjabi where both are required."
        },
        {
          "text": "Confirm the Punjabi input layout before spending time on keyboard drills."
        },
        {
          "text": "Practise names, dates and punctuation alongside ordinary passages."
        }
      ]
    },
    "card2": {
      "title": "Official instructions to confirm",
      "items": [
        {
          "text": "Duration, order and any break between language tests."
        },
        {
          "text": "Use of Backspace and Delete, and whether retyping is permitted."
        },
        {
          "text": "The official error calculation and the role of the typing score in selection."
        }
      ]
    }
  },
  guidelines: {
    title: 'Important Guidelines',
    card1: {
      title: '✅ What is Allowed',
      items: [
        { badge: '✓', badgeType: 'ok', text: 'Using Backspace / Delete to correct mistakes during the test' },
        { badge: '✓', badgeType: 'ok', text: 'Using remaining time after completing passage for proofreading' },
        { badge: '✓', badgeType: 'ok', text: 'Requesting invigilator help for login or technical issues' },
        { badge: '✓', badgeType: 'ok', text: 'Requesting PwBD accommodations (scribe / extra time) if pre-approved' },
        { badge: '✓', badgeType: 'ok', text: 'Taking a short practice trial session before actual test starts' }
      ]
    },
    card2: {
      title: '❌ What is NOT Allowed',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Using personal laptops, keyboards, or external devices' },
        { badge: '✗', badgeType: 'warn', text: 'Switching keyboard layout during Punjabi typing session' },
        { badge: '✗', badgeType: 'warn', text: 'Talking or communicating with other candidates during the test' },
        { badge: '✗', badgeType: 'warn', text: 'Using mobile phones or electronic devices in the test hall' },
        { badge: '✗', badgeType: 'warn', text: 'Leaving the seat without invigilator permission' }
      ]
    }
  },
  preparationTips: {
    "title": "Focused Preparation",
    "tips": [
      {
        "num": 1,
        "title": "Practise each required language",
        "text": "Do not let a strong English result hide gaps in Punjabi preparation."
      },
      {
        "num": 2,
        "title": "Keep the layout consistent",
        "text": "Once the official layout is confirmed, use it consistently for practice."
      },
      {
        "num": 3,
        "title": "Read the error report",
        "text": "Review repeated character and word errors before increasing speed."
      }
    ]
  },
  testDayInstructions: {
    title: 'Test Day Instructions',
    card1: {
      title: 'Before the Test',
      items: [
        { badge: '✓', badgeType: 'ok', text: 'Arrive at least 30 minutes early — late entry may not be permitted' },
        { badge: '✓', badgeType: 'ok', text: 'Carry Admit Card, original photo ID (Aadhaar / PAN / Passport), and recent photo' },
        { badge: '✓', badgeType: 'ok', text: 'Carry all relevant disability / category certificates if applicable' },
        { badge: '✓', badgeType: 'ok', text: 'Do light finger warm-up exercises before entering the hall' },
        { badge: '✗', badgeType: 'warn', text: 'Do not carry mobile phones, smart watches, or electronic gadgets' }
      ]
    },
    card2: {
      title: 'During the Test',
      items: [
        { badge: '✓', badgeType: 'ok', text: 'Verify your personal details on screen carefully before clicking CONFIRM' },
        { badge: '✓', badgeType: 'ok', text: 'Maintain proper posture — feet flat, back straight, wrists relaxed' },
        { badge: '✓', badgeType: 'ok', text: 'Type continuously — use remaining time to fix errors after completing passage' },
        { badge: '✓', badgeType: 'ok', text: 'Do not panic if you make errors — stay focused on rhythm and accuracy' },
        { badge: '✗', badgeType: 'warn', text: 'Do not retype the entire passage — it wastes time unnecessarily' }
      ]
    }
  },
  pwdAccommodations: {
    title: 'PWD & Special Accommodations',
    card1: {
      title: 'Orthopedically Handicapped (OH)',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Any skill-test exemption and the certificate it needs are set by the PSSSB notice' },
        { badge: '✓', badgeType: 'ok', text: 'Claim any exemption the way your notice describes' },
        { badge: 'i', badgeType: 'info', text: 'Check the notice for any relaxed standard that applies to you' }
      ]
    },
    card2: {
      title: 'Other PwBD Categories',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Compensatory time and scribe rules are set by the PSSSB notice — confirm them' },
        { badge: 'i', badgeType: 'info', text: 'Arrangements for visually impaired candidates are set by the notice' },
        { badge: '✓', badgeType: 'ok', text: 'Follow the claim process and deadlines in your notice' }
      ]
    }
  },
  commonMistakes: {
    "title": "Common Preparation Mistakes",
    "card1": {
      "title": "Wrong recruitment",
      "items": [
        {
          "text": "Confusing PSSSB Clerk with SSSC subordinate-court Clerk."
        }
      ]
    },
    "card2": {
      "title": "Wrong input layout",
      "items": [
        {
          "text": "Assuming a font name alone specifies every keyboard setting."
        }
      ]
    },
    "card3": {
      "title": "Wrong score comparison",
      "items": [
        {
          "text": "Treating practice character accuracy as an official recruitment result."
        }
      ]
    }
  },
  proTips: {
    "title": "Improve the Next Attempt",
    "tips": [
      {
        "num": 1,
        "title": "Repeat difficult words",
        "text": "Build a short list from the practice report and retype it slowly."
      },
      {
        "num": 2,
        "title": "Compare like with like",
        "text": "Compare attempts using the same language, duration and correction settings."
      }
    ]
  },
  errorEvaluationRules: practiceErrorEvaluation,
  faqs: [
    {
      "tag": "ACCURACY",
      "q": "Is 92% the official PSSSB accuracy requirement?",
      "a": "It is the configured practice target here. SSSB Punjab’s 2022 instructions are reported to allow up to 8% mistakes (about 92% accuracy) at 30 WPM gross, but your current skill-test notice must establish the cutoff and its error calculation."
    },
    {
      "tag": "PUNJABI",
      "q": "Which Punjabi font and keyboard should I practise?",
      "a": "Use the font and layout specified for your advertisement. Confirm both in the PSSSB typing-test instructions."
    },
    {
      "tag": "RECRUITER",
      "q": "Is PSSSB Clerk the Punjab and Haryana High Court test?",
      "a": "No. PSSSB state recruitment and High Court or SSSC court recruitment have separate advertisements and skill-test rules."
    }
  ],
  relatedTests: [
    { title: 'Punjab High Court', sub: '30 WPM / Clerk', path: '/punjab-haryana-high-court-test' },
    { title: 'SSC CHSL Test', sub: '35 WPM / LDC, JSA', path: '/ssc-chsl-test' },
    { title: 'EPFO SSA Test', sub: '10,500 KDPH / NTA', path: '/epfo-ssa-test' },
    { title: 'Delhi Police HCM', sub: '25 Marks / Head Constable', path: '/delhi-police-hcm-test' },
    { title: 'Junior Assistant Test', sub: '30 WPM / 10 Min', path: '/junior-assistant-test' },
    { title: 'WPM Calculator', sub: 'Net WPM with mistakes', path: '/wpm-calculator' }
  ],
  disclaimer: {
    "text": "Independent preparation guidance. Current PSSSB notice text could not be independently retrieved during this update. The timer, speed and accuracy in this tool are practice targets; confirm official rules with Punjab SSSB.",
    "officialUrl": "https://sssb.punjab.gov.in",
    "officialLabel": "Punjab SSSB notices"
  }
};
