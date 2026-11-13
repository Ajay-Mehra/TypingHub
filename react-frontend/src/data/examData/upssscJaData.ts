import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const upssscJaData: ExamInfoData = {
  examName: 'UPSSSC Junior Assistant Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'pwdAccommodations'],
  ...examUniqueCopy['upsssc-junior-assistant-test'],
  overview: [
    "<strong>UPSSSC Junior Assistant typing practice</strong> offers separate 5-minute English and Hindi drills. The December 2024 candidate instructions required both languages: 30 WPM English and 25 WPM Hindi. Check the instructions for your own advertisement before the examination.",
    "This practice preset ignores the first 5 weighted mistakes, then deducts 5 words per excess mistake. The allowance is a fixed count, not 5%. Complete the timed window in each language; this page does not combine two attempts into an official qualification."
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    {
      "icon": "⌨️",
      "label": "Practice duration",
      "value": "5 minutes",
      "sub": "One timed attempt"
    },
    {
      "icon": "⌨️",
      "label": "Practice speed target",
      "value": "30 WPM",
      "sub": "Configured tool target"
    },
    {
      "icon": "⌨️",
      "label": "Hindi preparation",
      "value": "25 WPM target",
      "sub": "Confirm the required standard in your notice"
    },
    {
      "icon": "⌨️",
      "label": "Practice accuracy",
      "value": "Review every error",
      "sub": "No separate 85% qualifying gate in this preset"
    },
    {
      "icon": "⌨️",
      "label": "Hindi input layout",
      "value": "Inscript / Kruti Dev",
      "sub": "Historical instructions; Unicode practice output"
    },
    {
      "icon": "⌨️",
      "label": "Editing and penalties",
      "value": "5 mistakes ignored",
      "sub": "Then 5 words deducted per excess weighted mistake"
    }
  ],
  eligiblePosts: {
    "title": "Find Your Recruitment Notice",
    "posts": [
      "Junior Assistant / Kanishth Sahayak",
      "Other UPSSSC clerical posts only where the advertisement specifies typing"
    ],
    "footerNote": "Recruitment dates, vacancies and typing instructions must come from the matching UPSSSC advertisement."
  },
  qualifyingStandards: {
    "title": "Practice Targets and Official Standards",
    "notes": [
      {
        "text": "The December 2024 instructions required both languages, with 5 minutes for each: English 30 WPM and Hindi 25 WPM."
      },
      {
        "text": "Those instructions permitted Mangal Inscript or Kruti Dev 010. Hindi starts on Inscript here; choose the layout named in your current instructions."
      },
      {
        "text": "The fixed-count deduction preset uses TypingHub weighted diagnostics. Paragraph handling and physical Hindi keystroke counts are approximations; the report is not an official UPSSSC result.",
        "isWarning": true
      }
    ]
  },
  testPattern: {
    "title": "Plan Your UPSSSC Practice",
    "card1": {
      "title": "Hindi and English sessions",
      "items": [
        {
          "text": "Practise a short Hindi passage and a short English passage separately."
        },
        {
          "text": "Track errors in each language instead of averaging them together."
        },
        {
          "text": "Use the full 5-minute window in each drill. Finishing a short passage early does not satisfy this practice target."
        }
      ]
    },
    "card2": {
      "title": "Check before the official test",
      "items": [
        {
          "text": "Read the advertisement and subsequent typing-test notice."
        },
        {
          "text": "Confirm whether the chosen Hindi font and keyboard layout are permitted."
        },
        {
          "text": "Use the admit card for your test date, reporting time and venue."
        }
      ]
    }
  },
  guidelines: {
    title: 'Important Guidelines',
    card1: {
      title: '✅ What is Allowed',
      items: [
        { badge: '✓', badgeType: 'ok', text: 'Correcting text as the on-screen test instructions permit' },
        { badge: '✓', badgeType: 'ok', text: 'Using the Hindi font and layout your UPSSSC instructions name (Kruti Dev / Mangal are commonly reported — confirm)' },
        { badge: '✓', badgeType: 'ok', text: 'Requesting invigilator help for login or technical issues' },
        { badge: '✓', badgeType: 'ok', text: 'Requesting PwBD accommodations (scribe / extra time) if pre-approved' },
        { badge: '✓', badgeType: 'ok', text: 'Taking a short practice trial session before actual test starts' }
      ]
    },
    card2: {
      title: '❌ What is NOT Allowed',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Using personal laptops, keyboards, or external devices' },
        { badge: '✗', badgeType: 'warn', text: 'Editing in ways the test instructions do not permit' },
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
        "title": "Short timed attempts",
        "text": "Practise complete 5-minute attempts and compare several runs before increasing your target."
      },
      {
        "num": 2,
        "title": "Separate language log",
        "text": "Record Hindi and English speed and errors separately; work on the weaker language."
      },
      {
        "num": 3,
        "title": "Match the input layout",
        "text": "Use the font and keyboard your instructions specify, including the special characters you find difficult."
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
        { badge: '✓', badgeType: 'ok', text: 'Verify the selected Hindi font before starting' },
        { badge: '✗', badgeType: 'warn', text: 'Do not carry mobile phones, smart watches, or electronic gadgets' }
      ]
    },
    card2: {
      title: 'During the Test',
      items: [
        { badge: '✓', badgeType: 'ok', text: 'Verify your personal details on screen carefully before clicking CONFIRM' },
        { badge: '✓', badgeType: 'ok', text: 'Maintain proper posture — feet flat, back straight, wrists relaxed' },
        { badge: '✓', badgeType: 'ok', text: 'Type continuously — fix errors as the test instructions permit' },
        { badge: '✓', badgeType: 'ok', text: 'Do not panic if you make errors — stay focused on rhythm and accuracy' },
        { badge: '✗', badgeType: 'warn', text: 'Do not retype the entire passage — it wastes time unnecessarily' }
      ]
    }
  },
  pwdAccommodations: {
    title: 'PwBD Provisions',
    card1: {
      title: 'Check Your Notice',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Compensatory time, scribes and any exemptions are set by the UPSSSC advertisement and notices' },
        { badge: '✓', badgeType: 'ok', text: 'Follow the certificate and claim process your notice describes' }
      ]
    },
    card2: {
      title: 'Practising Here',
      items: [
        { badge: 'i', badgeType: 'info', text: 'You can lengthen the practice timer to match any extra time your notice allows' },
        { badge: '✓', badgeType: 'ok', text: 'Confirm accommodations with UPSSSC before the test day' }
      ]
    }
  },
  commonMistakes: {
    title: 'Common Mistakes to Avoid',
    card1: {
      title: 'During Practice',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Practicing only English and neglecting Hindi typing practice' },
        { badge: '✗', badgeType: 'warn', text: 'Looking at keyboard instead of screen/passage' },
        { badge: '✗', badgeType: 'warn', text: 'Not practising special characters on the Hindi font your notice names' }
      ]
    },
    card2: {
      title: 'During Test',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Assuming a free-error allowance — read the error rule in your own instructions' },
        { badge: '✗', badgeType: 'warn', text: 'Retyping completed portions unnecessarily' },
        { badge: '✗', badgeType: 'warn', text: 'Not confirming selected Hindi font before test starts' }
      ]
    },
    card3: {
      title: 'Mindset Mistakes',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Panicking after making initial errors — composure is key' },
        { badge: '✗', badgeType: 'warn', text: 'Not reading the test-day editing instructions carefully' },
        { badge: '✗', badgeType: 'warn', text: 'Underestimating the importance of posture and hand position' }
      ]
    }
  },
  proTips: {
    "title": "Before Your Next Attempt",
    "tips": [
      {
        "num": 1,
        "title": "Review repeated errors",
        "text": "Retype your missed words slowly before starting another timed attempt."
      },
      {
        "num": 2,
        "title": "Confirm correction rules",
        "text": "This historical-instruction practice preset limits corrections to the current and immediately preceding word. Earlier committed text stays locked even after repeated deletions. Confirm the instructions for your current recruitment."
      }
    ]
  },
  errorEvaluationRules: practiceErrorEvaluation,
  faqs: [
    {
      "tag": "RULES",
      "q": "Are the targets here official UPSSSC cutoffs?",
      "a": "This preset follows the December 2024 candidate instructions for five-minute language drills, 30/25 WPM and the first-five-mistakes allowance. Current recruitment instructions take precedence; weighted error diagnostics and Hindi keystroke counts are practice estimates."
    },
    {
      "tag": "NOTICE",
      "q": "Where should I check the test date and Hindi font?",
      "a": "Use upsssc.gov.in and your admit card for the matching advertisement number. An earlier instruction sheet establishes the historical practice pattern here; it does not establish your current examination date or font permission."
    }
  ],
  relatedTests: [
    { title: 'MP CPCT Test', sub: '7 Yrs Valid / MAP_IT', path: '/mp-cpct-test' },
    { title: 'RSMSSB LDC Test', sub: 'Hindi + English / Rajasthan', path: '/rsmssb-ldc-test' },
    { title: 'SSC CHSL Test', sub: '35 WPM / LDC, JSA', path: '/ssc-chsl-test' },
    { title: 'Allahabad High Court', sub: 'Legal text practice', path: '/allahabad-high-court-test' },
    { title: 'EPFO SSA Test', sub: '10,500 KDPH / NTA', path: '/epfo-ssa-test' },
    { title: 'Hindi Typing Paragraphs', sub: '10 passages in full', path: '/hindi-typing-paragraph' }
  ],
  disclaimer: {
    "text": "Independent historical-pattern practice, based on the December 2024 candidate instructions. Current recruitment notices take precedence. Separate language drills, weighted mistakes, paragraph handling and Unicode Hindi counts do not reproduce every official input or evaluation rule.",
    "officialUrl": "https://upsssc.gov.in",
    "officialLabel": "UPSSSC official notices"
  }
};
