import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const sscCglData: ExamInfoData = {
  examName: 'SSC CGL DEST',
  ...examUniqueCopy['ssc-cgl-test'],
  overview: [
    "<strong>SSC CGL DEST practice</strong> prepares you for sustained, accurate data entry. The CGL 2026 notice places DEST in Section IV of Tier II Paper I: about <strong>2000 key depressions in 15 minutes</strong>. It is qualifying and mandatory for all posts, subject to the notice’s specific exemptions. Some posts require higher qualifying standards.",
    "Start a free timed passage above, then compare your speed, character accuracy and highlighted mistakes. TypingHub is an independent practice tool; its score, interface and pass indicator are not an SSC result. Use the linked SSC notice and your regional skill-test instructions for the actual examination."
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    {
      "icon": "⌨️",
      "label": "DEST duration",
      "value": "15 minutes",
      "sub": "Standard duration in the cited notice"
    },
    {
      "icon": "⌨️",
      "label": "Passage size",
      "value": "About 2000 keys",
      "sub": "Space and punctuation handling follows the official evaluation instructions"
    },
    {
      "icon": "⌨️",
      "label": "Practice language",
      "value": "English",
      "sub": "Build accuracy on formal passages"
    },
    {
      "icon": "⌨️",
      "label": "Nature",
      "value": "Qualifying",
      "sub": "Higher standards can apply to specified posts"
    },
    {
      "icon": "⌨️",
      "label": "Timing drill",
      "value": "One complete session",
      "sub": "Compare full sessions, not only short speed bursts"
    },
    {
      "icon": "⌨️",
      "label": "Report",
      "value": "Speed and accuracy",
      "sub": "TypingHub practice analysis"
    },
    {
      "icon": "⌨️",
      "label": "Recruitment instructions",
      "value": "SSC and regional offices",
      "sub": "Confirm your post, cycle and admit-card instructions"
    },
    {
      "icon": "⌨️",
      "label": "Practice setup",
      "value": "Keyboard and browser",
      "sub": "Choose settings before beginning"
    }
  ],
  eligiblePosts: {
    "title": "DEST and Your Post Preference",
    "posts": [
      "DEST is part of the CGL selection process for all posts under the cited notice",
      "Specified computer-proficiency and data-entry posts have higher standards",
      "Any exemption depends on the precise conditions in the notice"
    ],
    "footerNote": "Do not use an old list claiming only Tax Assistants need DEST. Check paragraphs 13.9.9 and 13.9.10 of the linked notice."
  },
  qualifyingStandards: {
    "title": "Official Standard vs Practice Target",
    "tableHeaders": [
      "Measure",
      "What to use",
      "Meaning"
    ],
    "tableRows": [
      {
        "category": "Exam requirement",
        "requirement": "SSC notice and applicable result write-up",
        "statusBadge": {
          "text": "Recruitment-specific",
          "type": "blue"
        }
      },
      {
        "category": "Speed practice",
        "requirement": "Finish the passage within 15 minutes",
        "statusBadge": {
          "text": "Training target",
          "type": "blue"
        }
      },
      {
        "category": "Practice result",
        "requirement": "Whole passage within 15 minutes; 98% character accuracy; at most 2% weighted word errors",
        "statusBadge": {
          "text": "Not official marks",
          "type": "blue"
        }
      }
    ],
    "tableFooter": "The 98% character accuracy and 2% weighted word-error limits are TypingHub training targets, not SSC's error-percentage formula or category/post cutoffs. About 2,000 characters in 15 minutes is roughly 26.7 five-character words per minute; rounded WPM is not a separate qualification rule here.",
    "notes": [
      {
        "text": "A practice pass does not establish eligibility for any SSC post."
      },
      {
        "text": "Check accommodations and exemptions with SSC before relying on additional time.",
        "isWarning": true
      }
    ]
  },
  testPattern: {
    "title": "How to Practise a CGL DEST Passage",
    "card1": {
      "title": "Before starting",
      "items": [
        {
          "badge": "i",
          "badgeType": "info",
          "text": "Choose the SSC CGL practice category and a 15-minute session."
        },
        {
          "badge": "i",
          "badgeType": "info",
          "text": "Place the passage at a comfortable reading size and use the keyboard you normally practise with."
        },
        {
          "badge": "i",
          "badgeType": "info",
          "text": "Read the first line before starting; do not memorise the passage."
        }
      ]
    },
    "card2": {
      "title": "After the timer",
      "items": [
        {
          "badge": "i",
          "badgeType": "info",
          "text": "Review missing words before working on individual letter mistakes."
        },
        {
          "badge": "i",
          "badgeType": "info",
          "text": "Write down the net speed and the three errors that repeated most."
        },
        {
          "badge": "i",
          "badgeType": "info",
          "text": "Repeat a short drill on those errors, then use a fresh passage for the next full attempt."
        }
      ]
    }
  },
  guidelines: {
    "title": "Settings and Exam Instructions",
    "card1": {
      "title": "On TypingHub",
      "items": [
        {
          "badge": "i",
          "badgeType": "info",
          "text": "Practise correcting a mistake without losing your place in the reference text."
        },
        {
          "badge": "i",
          "badgeType": "info",
          "text": "Use the available backspace setting as a training choice."
        },
        {
          "badge": "i",
          "badgeType": "info",
          "text": "Record comparable sessions with the same duration and language."
        }
      ]
    },
    "card2": {
      "title": "At the examination",
      "items": [
        {
          "badge": "i",
          "badgeType": "info",
          "text": "Read the regional skill-test notice for allowed keys and keyboard arrangements."
        },
        {
          "badge": "i",
          "badgeType": "info",
          "text": "Follow the reporting time and document list on your admit card."
        },
        {
          "badge": "i",
          "badgeType": "info",
          "text": "Ask the invigilator about a faulty key or display before continuing."
        }
      ]
    }
  },
  preparationTips: {
    title: 'Preparation Tips & Strategy',
    col1Title: 'Speed & Accuracy Strategy',
    col1Tips: [
      { num: 1, title: 'Accuracy first', text: 'Aim for less than 5% errors before trying to increase speed' },
      { num: 2, title: 'Daily practice', text: '30–45 min daily is more effective than occasional long sessions' },
      { num: 3, title: 'Touch typing', text: 'Learn home row position and avoid looking at the keyboard' },
      { num: 4, title: 'Target speed', text: 'Build towards 35–40 WPM as a personal training buffer while preserving accuracy; this is not an SSC cutoff.' },
      { num: 5, title: 'Mock tests', text: 'Practice full 15-minute timed sessions regularly' }
    ],
    col2Title: 'Content & Keyboard Tips',
    col2Tips: [
      { num: 1, title: 'Read ahead', text: 'Train your eyes to read 1–2 words ahead while typing' },
      { num: 2, title: 'Special characters', text: 'Practice commas, full stops, apostrophes, and capital letters' },
      { num: 3, title: 'Rhythm', text: 'Maintain a steady typing rhythm — avoid bursts followed by pauses' },
      { num: 4, title: 'Varied content', text: 'Use general English and formal reports, then add numeric drills. Difficulty labels estimate typing effort; they do not predict the next examination passage.' },
      { num: 5, title: 'Error correction', text: 'Practice using Backspace efficiently without breaking rhythm' }
    ]
  },
  testDayInstructions: {
    "title": "Before Your Skill Test",
    "card1": {
      "title": "Prepare your documents",
      "items": [
        {
          "badge": "i",
          "badgeType": "info",
          "text": "Read the admit card’s reporting time, identification and photograph requirements."
        },
        {
          "badge": "i",
          "badgeType": "info",
          "text": "Check the relevant regional SSC website for a separate skill-test instruction sheet."
        }
      ]
    },
    "card2": {
      "title": "At your terminal",
      "items": [
        {
          "badge": "i",
          "badgeType": "info",
          "text": "Check the screen, keyboard and assigned language before the test begins."
        },
        {
          "badge": "i",
          "badgeType": "info",
          "text": "Follow the on-screen and invigilator instructions if they differ from your practice setup."
        }
      ]
    }
  },
  pwdAccommodations: {
    "title": "Accommodations: Check the Exact Clause",
    "card1": {
      "title": "Additional time",
      "items": [
        {
          "badge": "i",
          "badgeType": "info",
          "text": "The cited notice provides 5 additional minutes for candidates meeting its scribe-eligibility conditions."
        },
        {
          "badge": "i",
          "badgeType": "info",
          "text": "Eligibility and documentation matter; additional time is not automatic for every disability category."
        }
      ]
    },
    "card2": {
      "title": "Exemption",
      "items": [
        {
          "badge": "i",
          "badgeType": "info",
          "text": "The notice defines a limited PwBD-OH exemption with post-specific exceptions."
        },
        {
          "badge": "i",
          "badgeType": "info",
          "text": "Check paragraph 13.9.10 and the prescribed medical certificate; do not rely on a practice-site pass indicator."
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
    "title": "Use Your Last Three Practice Results",
    "tips": [
      {
        "num": 1,
        "title": "Completion first",
        "text": "Compare whether you reached the end of each passage. An unfinished passage and a completed passage are different problems even at the same WPM."
      },
      {
        "num": 2,
        "title": "Read the error pattern",
        "text": "Repeated omissions usually call for slower reading and better line tracking; repeated letter errors call for a focused key drill."
      },
      {
        "num": 3,
        "title": "Keep a realistic target",
        "text": "Build a comfortable margin over your current pace while preserving accuracy. A personal target is not a published SSC cutoff."
      }
    ]
  },
  errorEvaluationRules: practiceErrorEvaluation,
  faqs: [
    {
      "q": "How long is SSC CGL DEST?",
      "a": "The cited CGL notice specifies about 2000 key depressions in 15 minutes. Check the relevant instructions for any approved compensatory time."
    },
    {
      "q": "Is DEST only for Tax Assistant posts?",
      "a": "No. The cited notice makes it mandatory for all posts, with specific exemption conditions and higher qualifying standards for some posts."
    },
    {
      "q": "What is the SSC CGL DEST error limit?",
      "a": "Use the official evaluation instructions and the result or cutoff notice for your recruitment and post. A single percentage should not be treated as a permanent rule for every category."
    },
    {
      "q": "Does TypingHub use the official SSC marking system?",
      "a": "The report is TypingHub practice feedback. It checks passage completion within 15 minutes, at least 98% character accuracy and at most 2% weighted word errors against the reference word count. The accuracy and error limits are training targets, not SSC's category/post cutoffs. Net WPM remains feedback rather than a separate qualifying threshold."
    },
    {
      "q": "Are these authenticated SSC CGL previous-year passages?",
      "a": "Passages marked Original practice are independently prepared training material. They follow the official approximate length and duration, but are not claimed to be SSC previous-year papers. A genuine past paper needs a verifiable examination source, year and shift before it receives a previous-year label."
    },
    {
      "q": "How should I improve if I finish slowly?",
      "a": "Use one full timed passage to identify the bottleneck. Practise the repeated errors in a short drill, then compare a fresh full passage under the same settings."
    },
    {
      "q": "Is there a separate course for CGL practice?",
      "a": "The SSC CGL course offers additional practice through the course page. You can use this free test before deciding whether to enroll."
    }
  ],
  relatedTests: [
    { title: 'SSC CHSL Test', sub: '35 WPM / LDC, JSA', path: '/ssc-chsl-test' },
    { title: 'RRB NTPC Test', sub: '30 WPM / Railway', path: '/rrb-ntpc-test' },
    { title: 'Delhi Police HCM', sub: '25 Marks / Head Constable', path: '/delhi-police-hcm-test' },
    { title: 'EPFO SSA Test', sub: '10,500 KDPH / NTA', path: '/epfo-ssa-test' },
    { title: 'Supreme Court JCA', sub: '35 WPM / Legal Judgments', path: '/supreme-court-jca-test' },
    { title: '2000 Key Depressions Test', sub: 'DEST standard in WPM', path: '/2000-key-depressions-typing-test' }
  ],
  disclaimer: {
    "text": "Independent preparation guidance. SSC CGL 2026 notice checked 31 October 2026, paragraphs 13.9.9–13.9.10: about 2,000 key depressions in 15 minutes; qualifying, with post-specific higher standards and defined accommodations. Later notices, evaluation guidelines and regional instructions take precedence. Original practice material is not an authenticated previous-year paper.",
    "officialUrl": "https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_adv_cgl_2026.pdf",
    "officialLabel": "SSC CGL notice — DEST provisions"
  },
};
