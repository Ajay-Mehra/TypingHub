import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const upPoliceData: ExamInfoData = {
  examName: 'UP Police Typing Test',
  ...examUniqueCopy['up-police-test'],
  overview: [
    "<strong>UP Police typing practice</strong> should begin with the exact post name. Computer Operator Grade A and ASI Clerk/Accounts have separate recruitment instructions; one timer or accuracy threshold cannot represent every post.",
    "For context, the linked historical UPPRPB Computer Operator technical document describes 15-minute sessions in each language, 30 WPM English and 25 WPM Hindi, with a 10-minute interval. Confirm the current recruitment instructions before treating that format as applicable to your examination. The 85% accuracy target on this tool is a practice benchmark."
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    {
      "icon": "⌨️",
      "label": "Practice duration",
      "value": "15 minutes",
      "sub": "Default timer on this page"
    },
    {
      "icon": "⌨️",
      "label": "Practice speed",
      "value": "30 WPM",
      "sub": "Tool target; check your recruitment notice"
    },
    {
      "icon": "⌨️",
      "label": "Language preparation",
      "value": "English / Hindi",
      "sub": "Confirm the required language and keyboard layout"
    },
    {
      "icon": "⌨️",
      "label": "Practice accuracy",
      "value": "85%",
      "sub": "TypingHub target, not a universal recruitment cutoff"
    },
    {
      "icon": "⌨️",
      "label": "Report",
      "value": "Speed and error analysis",
      "sub": "Does not establish official marks"
    },
    {
      "icon": "⌨️",
      "label": "Recruitment scope",
      "value": "Post-specific",
      "sub": "Avoid mixing different advertisements"
    },
    {
      "icon": "⌨️",
      "label": "Reference",
      "value": "Historical official document",
      "sub": "Read its date and post names"
    },
    {
      "icon": "⌨️",
      "label": "Latest instructions",
      "value": "Authority and admit card",
      "sub": "Later instructions take precedence"
    }
  ],
  eligiblePosts: {
    "title": "Check the Post Before Practising",
    "posts": [
      "Computer Operator Grade A: consult its own typing instructions",
      "ASI Clerk / Accounts: check the separate recruitment advertisement"
    ],
    "footerNote": "A shared practice tool does not mean all these recruitments use the same selection or marking rules."
  },
  qualifyingStandards: {
    "title": "Practice Scores and Official Qualification",
    "notes": [
      {
        "text": "Use this page’s speed and accuracy report to find weaknesses in your typing."
      },
      {
        "text": "Use the authority’s notice for qualifying speed, marks, error allowance and accommodation conditions."
      },
      {
        "text": "Do not convert practice error counts into an official examination score.",
        "isWarning": true
      }
    ]
  },
  testPattern: {
    "title": "Run a Useful Practice Session",
    "card1": {
      "title": "Before typing",
      "items": [
        {
          "text": "Choose the language and duration you need to practise."
        },
        {
          "text": "Check the required keyboard layout against your recruitment instructions."
        },
        {
          "text": "Use a fresh passage so you test reading and typing together."
        }
      ]
    },
    "card2": {
      "title": "After typing",
      "items": [
        {
          "text": "Compare completion, net speed and accuracy."
        },
        {
          "text": "Review missed text before doing faster attempts."
        },
        {
          "text": "Repeat difficult words in a short drill, then move to another passage."
        }
      ]
    }
  },
  guidelines: {
    "title": "Practice Guidance",
    "card1": {
      "title": "Build control",
      "items": [
        {
          "text": "Keep your eyes on the passage while maintaining a steady pace."
        },
        {
          "text": "Practise dates, names and punctuation carefully."
        }
      ]
    },
    "card2": {
      "title": "Confirm examination rules",
      "items": [
        {
          "text": "Check permitted keys, hardware and input layout in the official skill-test instructions."
        },
        {
          "text": "Report a hardware fault to the invigilator; do not infer venue rules from this website."
        }
      ]
    }
  },
  preparationTips: {
    "title": "A Practical Training Routine",
    "tips": [
      {
        "num": 1,
        "title": "Record a baseline",
        "text": "Complete one fresh timed passage and note your frequent mistakes."
      },
      {
        "num": 2,
        "title": "Train the weak keys",
        "text": "Use a short drill for the combinations you repeatedly mistype."
      },
      {
        "num": 3,
        "title": "Review reading accuracy",
        "text": "Check names, numbers and punctuation against the reference before pushing speed."
      },
      {
        "num": 4,
        "title": "Repeat and compare",
        "text": "Compare full sessions at the same duration and language. Progress is personal and does not predict an official score."
      }
    ]
  },
  testDayInstructions: {
    "title": "Check Your Examination Instructions",
    "card1": {
      "title": "Before leaving",
      "items": [
        {
          "text": "Confirm the reporting time, identification and document requirements printed on your admit card."
        },
        {
          "text": "Check the recruiting authority’s website for a later notice or corrigendum."
        }
      ]
    },
    "card2": {
      "title": "At the venue",
      "items": [
        {
          "text": "Read the assigned language and on-screen instructions before starting."
        },
        {
          "text": "Ask staff about technical problems or approved accommodations."
        }
      ]
    }
  },
  pwdAccommodations: {
    "title": "Accommodation Guidance",
    "card1": {
      "title": "Eligibility",
      "items": [
        {
          "text": "Check the applicable notice and prescribed documentation."
        },
        {
          "text": "Do not assume the same exemption or additional time across posts."
        }
      ]
    },
    "card2": {
      "title": "Practice planning",
      "items": [
        {
          "text": "Practise under the duration actually approved for your recruitment."
        },
        {
          "text": "A practice-site setting does not establish eligibility for an examination accommodation."
        }
      ]
    }
  },
  commonMistakes: {
    title: 'Common Mistakes to Avoid',
    card1: {
      title: 'During Practice',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Practicing Kruti Dev font (UP Police strictly uses Mangal Inscript)' },
        { badge: '✗', badgeType: 'warn', text: 'Looking at keyboard instead of screen/passage' },
        { badge: '✗', badgeType: 'warn', text: 'Ignoring repeated errors while chasing a higher practice speed' }
      ]
    },
    card2: {
      title: 'During Test',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Spending too much time correcting minor errors mid-way' },
        { badge: '✗', badgeType: 'warn', text: 'Retyping completed portions unnecessarily' },
        { badge: '✗', badgeType: 'warn', text: 'Not confirming Mangal Inscript font selection before test' }
      ]
    },
    card3: {
      title: 'Mindset Mistakes',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Panicking after making initial errors — composure is key' },
        { badge: '✗', badgeType: 'warn', text: 'Not practicing on Mangal Inscript font before exam day' },
        { badge: '✗', badgeType: 'warn', text: 'Underestimating the importance of posture and hand position' }
      ]
    }
  },
  proTips: {
    "title": "Improve from Your Own Report",
    "tips": [
      {
        "num": 1,
        "title": "Use full sessions",
        "text": "Short bursts do not show whether accuracy lasts for the complete timer."
      },
      {
        "num": 2,
        "title": "Track omissions",
        "text": "If you skip words or a line, slow down the reading step before increasing typing speed."
      },
      {
        "num": 3,
        "title": "Use comparable attempts",
        "text": "Record the same language and duration over three fresh passages before judging improvement."
      }
    ]
  },
  errorEvaluationRules: practiceErrorEvaluation,
  faqs: [
    {
      "q": "Does this practice page guarantee qualification?",
      "a": "No. It reports practice speed and accuracy. The recruiting authority makes the qualification decision under its own rules."
    },
    {
      "q": "Which duration should I use?",
      "a": "15 minutes is the default practice timer here. Confirm the required duration for your exact post, year and approved accommodations."
    },
    {
      "q": "Is 85% accuracy an official cutoff?",
      "a": "It is the configured TypingHub practice target on this page. Do not treat it as a universal police or court cutoff."
    },
    {
      "q": "How should I interpret error penalties?",
      "a": "Review the highlighted errors to improve your typing. The practice analysis must not be converted into an official mark deduction."
    },
    {
      "q": "Where should I check the actual rules?",
      "a": "Start with your recruitment advertisement, then check subsequent skill-test instructions, corrigenda and your admit card. The historical reference below is provided with its scope identified."
    }
  ],
  relatedTests: [
    { title: 'Delhi Police HCM', sub: '25 Marks / Head Constable', path: '/delhi-police-hcm-test' },
    { title: 'UPSSSC JA Test', sub: '25 WPM / Kruti Dev', path: '/upsssc-junior-assistant-test' },
    { title: 'Bihar Police Test', sub: '30 WPM Eng / 30 WPM Hin', path: '/bihar-police-test' },
    { title: 'SSC CHSL Test', sub: '35 WPM / LDC DEO', path: '/ssc-chsl-test' },
    { title: 'Supreme Court JCA', sub: '35 WPM / Legal', path: '/supreme-court-jca-test' }
  ],
  disclaimer: {
    "text": "Independent preparation guidance. The linked document is a historical Computer Operator technical reference, checked 30 September 2026. Confirm current post-specific instructions before relying on any historical requirement.",
    "officialUrl": "https://uppbpb.gov.in/FilesUploaded/Notice/UPPRPB_044563de35fc-2499-419d-8928-245bf874f2f3.pdf",
    "officialLabel": "Official historical reference — check the current recruitment notice"
  },
};
