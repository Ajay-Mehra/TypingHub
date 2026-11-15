import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const allahabadHighCourtData: ExamInfoData = {
  examName: 'Allahabad High Court Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'commonMistakes', 'pwdAccommodations'],
  ...examUniqueCopy['allahabad-high-court-test'],
  overview: [
    "<strong>Allahabad High Court typing practice</strong> separates the English-only RO/ARO/Computer Assistant 2021 reference from District Clerk 2024–25. Choose Practice post inside the passage library; changing post resets the reference and timer.",
    "RO/ARO 2021 describes 500 English words in 20 minutes, 25 WPM and a minimum 25 out of 50 marks. District Clerk 2024–25 instead specifies about 300 English or 250 Hindi words in 10 minutes per language, English 30/Hindi 25 WPM, Mangal/Inscript and a minimum 10 out of 25 per language. The selected post uses the first 500 English words for RO, or the first 300 English / 250 Hindi words for Clerk. Stored source records remain intact. The diagnostic report does not reproduce either official marking scheme or establish rules for APS."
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
      "value": "RO English / Clerk English and Hindi",
      "sub": "Choose the relevant post inside the passage library"
    },
    {
      "icon": "⌨️",
      "label": "Practice accuracy",
      "value": "95% training benchmark",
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
      "District Clerk: separate 2024–25 bilingual reference",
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
    title: "Practise the 2021 Reference Format",
    card1: {
      title: "What the dated reference describes",
      items: [
        { text: "About 500 words of English text to be typed in 20 minutes." },
        { text: "That is 25 words a minute just to reach the last line, which matches the 25 WPM minimum in the same document." },
        { text: "Marks were out of 50 with 25 as the minimum; this page reports speed and errors, not those marks." }
      ]
    },
    card2: {
      title: "How to use the 20-minute timer here",
      items: [
        { text: "Treat finishing all 500 words inside the timer as the first goal, then reduce errors." },
        { text: "At the 10-minute mark you should be past the halfway point of the passage." },
        { text: "Record where you stopped if time ran out; that line shows how far your pace is short." }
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
    title: "A Four-Week Plan for Long Legal Passages",
    tips: [
      { num: 1, title: "Week 1: steady 10-minute runs", text: "Type legal passages for 10 minutes at a pace that keeps accuracy high. Aim to reach about 250 words without rushing." },
      { num: 2, title: "Week 2: legal vocabulary", text: "Drill words that recur in judgments and orders, such as petitioner, respondent, aforesaid, hereinafter and appellant, until you type them without looking." },
      { num: 3, title: "Week 3: full 20-minute sessions", text: "Move to the full 20 minutes. Note whether errors rise in the last five minutes; that is a stamina gap, not a speed gap." },
      { num: 4, title: "Week 4: numbers and citations", text: "Practise section numbers, dates, case numbers and brackets, which are easy to drop when typing fast." }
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
    title: "Reading Your 20-Minute Report",
    tips: [
      { num: 1, title: "Split the session in two", text: "Compare the words typed in the first and second ten minutes. A large drop means you should train longer sessions before trying to type faster." },
      { num: 2, title: "Count dropped lines", text: "Long legal sentences make it easy to skip a line. If the report shows missing text in blocks, slow your reading, not your fingers." },
      { num: 3, title: "Check the dated scope", text: "The 2021 document covers RO/ARO/Computer Assistant. Confirm the pattern for your own post before copying its timing." }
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
      "a": "The default RO/ARO 2021 choice is English-only and lasts 20 minutes. The separate District Clerk 2024–25 choice lasts 10 minutes and offers English or Hindi practice. These are different recruitment schemes, not interchangeable timers."
    },
    {
      "q": "Is the displayed practice accuracy an official cutoff?",
      "a": "No. The RO/ARO choice uses a training accuracy benchmark. The clerical choice reports diagnostic correct-word speed; the official advertisement separately requires marks in both languages and treats punctuation as full mistakes. This tool does not award those official marks."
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
    { title: 'Supreme Court JCA', sub: '35 WPM / 3% errors', path: '/supreme-court-jca-test' },
    { title: 'Delhi High Court SPA', sub: '40 WPM / Legal', path: '/delhi-high-court-test' },
    { title: 'Patna High Court Test', sub: '40/30 WPM (reported)', path: '/patna-high-court-test' },
    { title: 'UPSSSC JA Test', sub: '25 WPM Hindi / UP', path: '/upsssc-junior-assistant-test' },
    { title: 'District Court Clerk', sub: '30 WPM / Judicial', path: '/district-court-test' },
    { title: 'Hindi Typing Paragraphs', sub: '10 passages in full', path: '/hindi-typing-paragraph' }
  ],
  disclaimer: {
    "text": "Independent preparation guidance. The linked document is a historical 2021 RO/ARO/Computer Assistant FAQ, checked 30 September 2026. Confirm current post-specific instructions in the notice.",
    "officialUrl": "https://recruitment.nta.nic.in/WebInfoAllahbadHC/File/GetFile?FileId=4&LangId=P",
    "officialLabel": "Official historical reference — check the current recruitment notice"
  },
};
