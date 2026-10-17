import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const rsmssbLdcData: ExamInfoData = {
  examName: 'RSMSSB LDC Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'commonMistakes', 'pwdAccommodations'],
  ...examUniqueCopy['rsmssb-ldc-test'],
  overview: [
    "<strong>RSSB (formerly RSMSSB) Clerk Grade-II / Junior Assistant typing practice</strong> helps build Hindi and English speed. Under RSSB’s Phase-II instructions of 12 December 2024, there are four 10-minute papers of 25 marks each: Hindi speed, English speed, Hindi efficiency and English efficiency. Each needs a minimum of 9 marks, and the candidate must clear all four.",
    "The speed papers use a 500-word English and a 400-word Hindi passage. Each correct word earns 0.05 marks in English and 0.0625 in Hindi. Hindi is typed in DevLys 010, and Backspace works only until Space or Enter is pressed for the next word. The efficiency papers are in MS Word 2013 and MS Excel 2013. The practice tool here runs one 10-minute typing attempt with a 28 WPM and 85% accuracy target; it does not run or mark a complete Phase-II examination. Published coverage gives the 2026 written result as 28 September 2026; RSSB has not announced the typing test date."
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    {
      "icon": "⌨️",
      "label": "Practice timer",
      "value": "10 minutes",
      "sub": "One typing session"
    },
    {
      "icon": "⌨️",
      "label": "Practice speed target",
      "value": "28 WPM",
      "sub": "Not an official RSSB cutoff"
    },
    {
      "icon": "⌨️",
      "label": "Practice accuracy",
      "value": "85%",
      "sub": "TypingHub feedback target"
    },
    {
      "icon": "⌨️",
      "label": "Preparation areas",
      "value": "Hindi / English typing",
      "sub": "Match required languages to your notice"
    },
    {
      "icon": "⌨️",
      "label": "Efficiency component",
      "value": "MS Word / Excel 2013",
      "sub": "Two 10-minute papers, 15 questions per language"
    },
    {
      "icon": "⌨️",
      "label": "Official marks",
      "value": "25 per paper, minimum 9",
      "sub": "This tool does not award RSSB marks"
    },
    {
      "icon": "⌨️",
      "label": "Speed passages",
      "value": "500 words (Eng) / 400 words (Hin)",
      "sub": "0.05 / 0.0625 marks per correct word"
    },
    {
      "icon": "⌨️",
      "label": "Hindi font and Backspace",
      "value": "DevLys 010",
      "sub": "Backspace stops once Space or Enter is pressed"
    }
  ],
  eligiblePosts: {
    "title": "Recruitment Scope",
    "posts": [
      "RSSB Clerk Grade-II",
      "RSSB Junior Assistant"
    ],
    "footerNote": "This is a different recruitment from Rajasthan High Court JJA / Clerk. Use the correct board’s notice."
  },
  qualifyingStandards: {
    "title": "Practice Scores and Recruitment Marks",
    "notes": [
      {
        "text": "The 2024 instructions require at least 9 of 25 marks in each of the four papers: about 180 correct English words or 144 correct Hindi words in a speed paper. SC/ST candidates get up to 5% relaxation in the minimum."
      },
      {
        "text": "Prepare for any Hindi and English components separately."
      },
      {
        "text": "A practice WPM or pass indicator cannot be converted into RSSB marks.",
        "isWarning": true
      }
    ]
  },
  testPattern: {
    "title": "Speed and Efficiency Preparation",
    "card1": {
      "title": "Typing practice",
      "items": [
        {
          "text": "Complete a 10-minute run on the language you need to improve."
        },
        {
          "text": "Record clean speed and recurring errors across several passages."
        },
        {
          "text": "In the speed paper, correct a word before pressing Space or Enter; Backspace stops working after that."
        }
      ]
    },
    "card2": {
      "title": "Efficiency preparation",
      "items": [
        {
          "text": "The 2024 tasks covered paragraph formatting, paging, header, footer, font, background, table border, spacing and word replace."
        },
        {
          "text": "Practise them in MS Word 2013 and MS Excel 2013; Ctrl+Z works, but copy-paste, right-click and Select All are disabled."
        },
        {
          "text": "Do not assume an ordinary WPM test covers the efficiency component."
        }
      ]
    }
  },
  guidelines: {
    title: 'Important Guidelines',
    card1: {
      title: '✅ What is Allowed',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Correcting only as the RSSB instructions allow — confirm the editing rule in your notice' },
        { badge: '✓', badgeType: 'ok', text: 'Requesting invigilator help for login or technical issues' },
        { badge: '✓', badgeType: 'ok', text: 'Requesting PwBD accommodations (scribe / extra time) if pre-approved' },
        { badge: '✓', badgeType: 'ok', text: 'Taking a short practice trial session before actual test starts' }
      ]
    },
    card2: {
      title: '❌ What is NOT Allowed',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Using personal laptops, keyboards, or external devices' },
        { badge: '✗', badgeType: 'warn', text: 'Switching keyboard layout or using unauthorized shortcut keys' },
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
        "title": "Separate the tasks",
        "text": "Plan time for typing and for the efficiency tasks listed in your scheme."
      },
      {
        "num": 2,
        "title": "Confirm Hindi input",
        "text": "RSSB uses DevLys 010 on the standard typewriter keyboard; practise difficult combinations on the Kruti Dev keys here."
      },
      {
        "num": 3,
        "title": "Review the full attempt",
        "text": "Use the report to identify recurring errors before pushing speed."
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
        { badge: '✓', badgeType: 'ok', text: 'Type continuously and follow the correction rule printed in your instructions' },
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
        { badge: 'i', badgeType: 'info', text: 'Any skill-test exemption and the certificate it needs are set by the RSSB notice' },
        { badge: '✓', badgeType: 'ok', text: 'Claim any exemption the way your notice describes' },
        { badge: 'i', badgeType: 'info', text: 'Check the notice for any relaxed standard that applies to you' }
      ]
    },
    card2: {
      title: 'Other PwBD Categories',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Compensatory time and scribe rules are set by the RSSB notice — confirm them' },
        { badge: 'i', badgeType: 'info', text: 'Arrangements for visually impaired candidates are set by the notice' },
        { badge: '✓', badgeType: 'ok', text: 'Follow the claim process and deadlines in your notice' }
      ]
    }
  },
  commonMistakes: {
    title: 'Common Mistakes to Avoid',
    card1: {
      title: 'During Practice',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Practising typing speed while ignoring the efficiency component in your scheme' },
        { badge: '✗', badgeType: 'warn', text: 'Looking at keyboard instead of screen/passage' },
        { badge: '✗', badgeType: 'warn', text: 'Not practising special characters on the Hindi font your notice names' }
      ]
    },
    card2: {
      title: 'During Test',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Spending too much time correcting minor errors mid-way' },
        { badge: '✗', badgeType: 'warn', text: 'Retyping completed portions unnecessarily' },
        { badge: '✗', badgeType: 'warn', text: 'Leaving efficiency tasks unpractised before the test' }
      ]
    },
    card3: {
      title: 'Mindset Mistakes',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Panicking after making initial errors — composure is key' },
        { badge: '✗', badgeType: 'warn', text: 'Not practicing MS Word/Excel formatting tasks before exam day' },
        { badge: '✗', badgeType: 'warn', text: 'Underestimating the importance of posture and hand position' }
      ]
    }
  },
  proTips: {
    "title": "Before a Full Rehearsal",
    "tips": [
      {
        "num": 1,
        "title": "Read the complete scheme",
        "text": "Match each paper’s duration, order and instructions to your recruitment."
      },
      {
        "num": 2,
        "title": "Use an official mock",
        "text": "If RSSB provides a mock or instructions demo, use it to learn the controls."
      }
    ]
  },
  errorEvaluationRules: practiceErrorEvaluation,
  faqs: [
    {
      "tag": "EFFICIENCY",
      "q": "Does this tool simulate the complete RSSB Phase-II examination?",
      "a": "No. It is a typing-practice tool. Prepare separately for the efficiency tasks specified in your recruitment scheme."
    },
    {
      "tag": "MARKS",
      "q": "Can I convert the WPM report into RSSB marks?",
      "a": "No. Use the official marking and error-evaluation instructions. The practice targets on this page are not official marks."
    },
    {
      "tag": "SOURCE",
      "q": "Where are the RSSB typing instructions?",
      "a": "The official archive lists Clerk Grade-II / Jr Asst 2024 instructions dated 12 December 2024. Find that notice or the equivalent for your cycle, and check later amendments."
    }
  ],
  relatedTests: [
    { title: 'Rajasthan High Court', sub: '8000 KDPH / JJA', path: '/rajasthan-high-court-test' },
    { title: 'MP CPCT Test', sub: '7 Yrs Valid / MAP_IT', path: '/mp-cpct-test' },
    { title: 'UPSSSC JA Test', sub: '25 WPM Hindi / UP', path: '/upsssc-junior-assistant-test' },
    { title: 'SSC CHSL Test', sub: '35 WPM / LDC, JSA', path: '/ssc-chsl-test' },
    { title: 'Delhi Police HCM', sub: '25 Marks / Head Constable', path: '/delhi-police-hcm-test' },
    { title: 'Hindi Typing Paragraphs', sub: '10 passages in full', path: '/hindi-typing-paragraph' }
  ],
  disclaimer: {
    "text": "Independent typing preparation. RSSB's 2024 Phase-II instructions (12 December 2024) set four 10-minute papers of 25 marks each (Hindi and English speed, Hindi and English efficiency in MS Word/Excel 2013), with a minimum of 9 marks in each. Confirm the scheme for your own cycle.",
    "officialUrl": "https://rssb.rajasthan.gov.in",
    "officialLabel": "RSSB official website"
  }
};
