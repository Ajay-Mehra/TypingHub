import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const upPoliceData: ExamInfoData = {
  examName: 'UP Police Typing Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'pwdAccommodations'],
  ...examUniqueCopy['up-police-test'],
  overview: [
    "<strong>UP Police typing practice</strong> should begin with the exact post name. Computer Operator Grade A and ASI Clerk/Accounts have separate recruitment instructions; one timer or accuracy threshold cannot represent every post.",
    "The official procedure dated 23 January 2026 for recruitment 2023 specifies 15 minutes per language for ASI Clerk/SI Confidential: 30 WPM English with 500 given words and 25 WPM Hindi with 400 given words, separated by a 20-minute interval. ASI Accounts instead requires Hindi at 15 WPM with 250 given words. The 85% standard is correct words divided by the entire given passage, including untyped words. Select the relevant Practice post inside the passage library. These dated rules are not a universal Computer Operator or later-recruitment rule."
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
      "label": "Reference word accuracy",
      "value": "85%",
      "sub": "Given-word denominator; diagnostic practice estimate"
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
    title: "Recruitment 2023 ASI / SI Typing Procedure",
    card1: {
      title: "23 January 2026 procedure",
      items: [
        { text: "One 15-minute session in each language: English at 30 WPM and Hindi at 25 WPM." },
        { text: "Clerk / SI Confidential: 500 English and 400 Hindi given words, with a 20-minute interval between languages." },
        { text: "Accounts: Hindi only, 250 given words, 15 WPM and 15 minutes. The 85% denominator is all given words." }
      ]
    },
    card2: {
      title: "How to practise it here",
      items: [
        { text: "For Clerk / SI Confidential, run English, rest for 20 minutes, then run Hindi. Select Accounts for the Hindi-only target." },
        { text: "At 30 WPM English you need about 450 correct words in 15 minutes; at 25 WPM Hindi about 375." },
        { text: "The selected practice reference uses the first 500 English / 400 Hindi words for Clerk, or 250 Hindi words for Accounts; the original stored text is preserved. Hindi uses Inscript." }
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
    title: "Training for Two Back-to-Back Sessions",
    tips: [
      { num: 1, title: "Train each language separately first", text: "Reach a stable 15-minute English score and a stable 15-minute Hindi score before combining them." },
      { num: 2, title: "Then combine with the break", text: "Clerk / SI Confidential uses a 20-minute gap in the 23 January 2026 procedure; Accounts is a separate Hindi-only sitting." },
      { num: 3, title: "Protect the weaker language", text: "Most candidates are slower in Hindi. Give it more practice time, since a low score there cannot be balanced by English." },
      { num: 4, title: "Keep the layout fixed", text: "Use one Hindi layout throughout your preparation; switching layouts resets your muscle memory." }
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
        { badge: '✗', badgeType: 'warn', text: 'Practising a Hindi font or layout other than the one your notice names (the notice sets the font and layout)' },
        { badge: '✗', badgeType: 'warn', text: 'Looking at keyboard instead of screen/passage' },
        { badge: '✗', badgeType: 'warn', text: 'Ignoring repeated errors while chasing a higher practice speed' }
      ]
    },
    card2: {
      title: 'During Test',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Spending too much time correcting minor errors mid-way' },
        { badge: '✗', badgeType: 'warn', text: 'Retyping completed portions unnecessarily' },
        { badge: '✗', badgeType: 'warn', text: 'Not confirming the Hindi font and layout named in the notice before the test' }
      ]
    },
    card3: {
      title: 'Mindset Mistakes',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Panicking after making initial errors — composure is key' },
        { badge: '✗', badgeType: 'warn', text: 'Not practising on the Hindi font and layout your notice names before exam day' },
        { badge: '✗', badgeType: 'warn', text: 'Underestimating the importance of posture and hand position' }
      ]
    }
  },
  proTips: {
    title: "Reading Your Report for Each Language",
    tips: [
      { num: 1, title: "Compare like with like", text: "Judge English against English and Hindi against Hindi; the targets are different (30 and 25 WPM)." },
      { num: 2, title: "Watch the last five minutes", text: "In a 15-minute session, errors that cluster near the end show fatigue. Add longer sessions before pushing speed." },
      { num: 3, title: "Confirm your post", text: "Computer Operator and ASI Clerk / Accounts are separate recruitments. Practise to the pattern in your own advertisement." }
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
      "a": "Both named ASI/SI practice choices use the 15-minute typing window in the 23 January 2026 procedure for recruitment 2023. Clerk/SI Confidential required both languages with a 20-minute interval; Accounts required Hindi only. Check any later cycle or approved accommodation independently."
    },
    {
      "q": "Is 85% accuracy an official cutoff?",
      "a": "The dated January 2026 procedure requires 85% correct words out of all words in the given passage. This differs from the separate character-accuracy statistic. Our aligned correct-word count is diagnostic practice feedback, not a certified official result."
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
    { title: 'UPSSSC JA Test', sub: '25 WPM Hindi / UP', path: '/upsssc-junior-assistant-test' },
    { title: 'Bihar Police Test', sub: '30 WPM Eng / 30 WPM Hin', path: '/bihar-police-test' },
    { title: 'SSC CHSL Test', sub: '35 WPM / LDC, JSA', path: '/ssc-chsl-test' },
    { title: 'Supreme Court JCA', sub: '35 WPM / Legal', path: '/supreme-court-jca-test' },
    { title: 'Hindi Typing Paragraphs', sub: '10 passages in full', path: '/hindi-typing-paragraph' }
  ],
  disclaimer: {
    "text": "Independent practice based on the UPPRPB typing procedure dated 23 January 2026 for recruitment 2023, reviewed 14 November 2026. Backspace/Delete policy was not stated in that notice. Check instructions for your exact cycle.",
    "officialUrl": "https://uppbpb.gov.in/FilesUploaded/Notice/Adobe%20Scan%20Jan%2023,%202026%20(2)46034e8e-ab76-46d9-88e3-d0a8452fb5ca.pdf",
    "officialLabel": "UPPRPB ASI/SI typing procedure — 23 January 2026"
  },
};
