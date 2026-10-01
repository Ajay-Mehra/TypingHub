import { ExamInfoData } from '../../types/examInfo';

export const bankingExamData: ExamInfoData = {
  "examName": "Banking Typing Practice",
  "overview": [
    "Build comfortable English typing on financial vocabulary, amounts and everyday office passages. This is an <strong>independent banking-themed practice tool</strong>, not an IBPS, SBI or other bank examination.",
    "Bank recruitments have different selection stages. Do not assume that every clerical or officer recruitment requires a separate typing test. Check the named employer’s current advertisement before choosing a preparation target."
  ],
  "basicDetails": [
    {
      "icon": "⌨️",
      "label": "Practice duration",
      "value": "10 minutes",
      "sub": "Default session in this course"
    },
    {
      "icon": "⌨️",
      "label": "Practice speed target",
      "value": "30 WPM",
      "sub": "TypingHub training benchmark"
    },
    {
      "icon": "⌨️",
      "label": "Language",
      "value": "English",
      "sub": "Financial and office vocabulary"
    },
    {
      "icon": "⌨️",
      "label": "Accuracy target",
      "value": "90%",
      "sub": "Practice threshold, not a bank cutoff"
    },
    {
      "icon": "⌨️",
      "label": "Keyboard",
      "value": "Your keyboard",
      "sub": "Use a comfortable, consistent setup"
    },
    {
      "icon": "⌨️",
      "label": "Feedback",
      "value": "Net speed and errors",
      "sub": "Review each attempt"
    },
    {
      "icon": "⌨️",
      "label": "Backspace",
      "value": "Practice setting",
      "sub": "Confirm exam rules separately"
    },
    {
      "icon": "⌨️",
      "label": "Recruitment source",
      "value": "The employer’s notice",
      "sub": "No universal banking typing pattern"
    }
  ],
  "eligiblePosts": {
    "title": "Who Can Use This Practice?",
    "posts": [
      "Learners building office data-entry confidence",
      "Candidates whose specific recruitment notice includes typing",
      "Banking aspirants who want better keyboard fluency"
    ],
    "footerNote": "A practice course is not evidence that a particular employer conducts a typing examination."
  },
  "qualifyingStandards": {
    "title": "Practice Benchmarks",
    "tableHeaders": [
      "Measure",
      "Course setting",
      "Meaning"
    ],
    "tableRows": [
      {
        "category": "Duration",
        "requirement": "10 minutes",
        "statusBadge": {
          "text": "Practice session",
          "type": "blue"
        }
      },
      {
        "category": "Speed",
        "requirement": "30 WPM",
        "statusBadge": {
          "text": "Training target",
          "type": "blue"
        }
      },
      {
        "category": "Accuracy",
        "requirement": "90%",
        "statusBadge": {
          "text": "Training target",
          "type": "blue"
        }
      }
    ],
    "tableFooter": "There are no category-wise bank recruitment cutoffs on this page. Consult the employer’s advertisement for any real qualification standard."
  },
  "testPattern": {
    "title": "Practise Financial Text Carefully",
    "card1": {
      "title": "Set up a session",
      "items": [
        {
          "badge": "i",
          "badgeType": "info",
          "text": "Choose a passage you have not memorised."
        },
        {
          "badge": "i",
          "badgeType": "info",
          "text": "Read amounts, abbreviations and punctuation before rushing ahead."
        },
        {
          "badge": "i",
          "badgeType": "info",
          "text": "Keep the same duration when comparing attempts."
        }
      ]
    },
    "card2": {
      "title": "Review the report",
      "items": [
        {
          "badge": "i",
          "badgeType": "info",
          "text": "Look for swapped digits and missed decimal points."
        },
        {
          "badge": "i",
          "badgeType": "info",
          "text": "Separate unfamiliar vocabulary from keyboard mistakes."
        },
        {
          "badge": "i",
          "badgeType": "info",
          "text": "Repeat the difficult combinations, then test a new passage."
        }
      ]
    }
  },
  "preparationTips": {
    "title": "A Five-Session Practice Plan",
    "tips": [
      {
        "num": 1,
        "title": "Baseline",
        "text": "Complete one timed passage and record speed plus the most frequent errors."
      },
      {
        "num": 2,
        "title": "Numbers",
        "text": "Practise amounts and dates slowly. Check decimal points and digit order against the reference."
      },
      {
        "num": 3,
        "title": "Vocabulary",
        "text": "Type difficult financial words in short phrases instead of repeating a memorised paragraph."
      },
      {
        "num": 4,
        "title": "Reading rhythm",
        "text": "Read a few words ahead while keeping your place in the reference passage."
      },
      {
        "num": 5,
        "title": "Retest",
        "text": "Use a fresh full passage and compare accuracy before increasing your speed target."
      }
    ]
  },
  "faqs": [
    {
      "q": "Is this an official banking typing exam?",
      "a": "No. It is an independent practice course. The recruiting bank or examination body defines the actual selection stages."
    },
    {
      "q": "Do all banking exams require 30 WPM?",
      "a": "No universal 30 WPM rule is claimed here. That number is this course’s practice target, not a requirement for every bank or post."
    },
    {
      "q": "Should I disable backspace?",
      "a": "You may use it as a focused accuracy drill. Whether correction keys are allowed in an examination must be checked in the relevant instructions."
    },
    {
      "q": "What should I practise besides speed?",
      "a": "Check financial abbreviations, decimal points, dates and copied figures. A fast passage with incorrect amounts is not good data entry."
    }
  ],
  "disclaimer": {
    "text": "Independent typing practice. Check the recruiting organisation’s current notice for selection stages and any typing requirement.",
    "officialUrl": "https://www.ibps.in",
    "officialLabel": "IBPS recruitment notices"
  }
};
