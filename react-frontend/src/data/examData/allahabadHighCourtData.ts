import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const allahabadHighCourtData: ExamInfoData = {
  examName: 'Allahabad High Court Test',
  ...examUniqueCopy['allahabad-high-court-test'],
  overview: [
    "<strong>Allahabad High Court typing practice</strong> on this page uses a 20-minute session to build sustained accuracy on legal text. Confirm your post and recruitment year before choosing a practice pattern.",
    "The linked 2021 NTA RO/ARO/Computer Assistant FAQ describes a 500-word English task in 20 minutes, a minimum speed of 25 WPM and a minimum 25 marks out of 50. This dated reference does not establish the pattern for APS, every court post or later recruitment cycles. TypingHub does not reproduce the official marking system."
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    {
      "icon": "⌨️",
      "label": "Practice duration",
      "value": "20 minutes",
      "sub": "Default timer on this page"
    },
    {
      "icon": "⌨️",
      "label": "Practice speed",
      "value": "25 WPM",
      "sub": "Tool target; check your recruitment notice"
    },
    {
      "icon": "⌨️",
      "label": "Language preparation",
      "value": "English legal text",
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
      "RO / ARO / Computer Assistant: dated 2021 reference linked below",
      "APS and other posts: consult their separate notices"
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
        { badge: '✗', badgeType: 'warn', text: 'Practicing only for speed without focusing on accuracy' },
        { badge: '✗', badgeType: 'warn', text: 'Looking at keyboard instead of screen/passage' },
        { badge: '✗', badgeType: 'warn', text: 'Skipping legal punctuation and numbers during practice' }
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
        { badge: '✗', badgeType: 'warn', text: 'Not practicing on 20-minute 500-word legal passages before exam day' },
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
      "a": "20 minutes is the default practice timer here. Confirm the required duration for your exact post, year and approved accommodations."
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
    { title: 'Supreme Court JCA', sub: '35 WPM / 50 Marks', path: '/supreme-court-jca-test' },
    { title: 'Delhi High Court SPA', sub: '40 WPM / Legal', path: '/delhi-high-court-test' },
    { title: 'Patna High Court Test', sub: '30 WPM / Court', path: '/patna-high-court-test' },
    { title: 'UPSSSC JA Test', sub: '25 WPM / Kruti Dev', path: '/upsssc-junior-assistant-test' },
    { title: 'District Court Clerk', sub: '30 WPM / Judicial', path: '/district-court-test' }
  ],
  disclaimer: {
    "text": "Independent preparation guidance. The linked document is a historical 2021 RO/ARO/Computer Assistant FAQ, checked 30 September 2026. Confirm current post-specific instructions before relying on any historical requirement.",
    "officialUrl": "https://recruitment.nta.nic.in/WebInfoAllahbadHC/File/GetFile?FileId=4&LangId=P",
    "officialLabel": "Official historical reference — check the current recruitment notice"
  },
};
