import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const juniorCourtAssistantData: ExamInfoData = {
  examName: 'Junior Court Assistant Typing Test',
  ...examUniqueCopy['junior-court-assistant-test'],
  overview: [
    "Use this independent <strong>Junior Court Assistant typing practice</strong> to work on English legal passages and error control. This page does not claim that every court uses the same recruitment pattern.",
    "The default practice is 10 minutes with a 35 WPM target. Confirm the actual duration, language and selection rules in the court’s current advertisement. Supreme Court recruitment has a separate practice page."
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    {
      "icon": "⌨️",
      "label": "Practice timer",
      "value": "10 minutes",
      "sub": "Tool setting"
    },
    {
      "icon": "⌨️",
      "label": "Practice speed",
      "value": "35 WPM",
      "sub": "Training target"
    },
    {
      "icon": "⌨️",
      "label": "Text",
      "value": "English legal passages",
      "sub": "Names, references and punctuation"
    },
    {
      "icon": "⌨️",
      "label": "Practice accuracy",
      "value": "97%",
      "sub": "Training target, not a court cutoff"
    },
    {
      "icon": "⌨️",
      "label": "Recruitment rules",
      "value": "Court-specific",
      "sub": "Read the current advertisement"
    },
    {
      "icon": "⌨️",
      "label": "Scoring",
      "value": "Practice analysis",
      "sub": "No official marks awarded"
    },
    {
      "icon": "⌨️",
      "label": "Keyboard",
      "value": "Your practice setup",
      "sub": "Check venue instructions separately"
    },
    {
      "icon": "⌨️",
      "label": "Other courts",
      "value": "Separate notices",
      "sub": "Do not mix court requirements"
    }
  ],
  eligiblePosts: {
    "title": "Choose the Correct Court Notice",
    "posts": [
      "High Court recruitment",
      "District or subordinate-court recruitment",
      "Supreme Court recruitment — separate practice page"
    ],
    "footerNote": "Similar post titles can have different skill-test and merit rules."
  },
  qualifyingStandards: {
    "title": "Check Your Own Recruitment Standard",
    "notes": [
      {
        "text": "35 WPM is the default practice target on this page."
      },
      {
        "text": "Duration, language, error limits and whether marks count toward merit depend on the court’s notice."
      }
    ]
  },
  guidelines: {
    title: 'Practice focus for court typing tests',
    card1: {
      title: 'Train on this page',
      items: [
        { badge: '✓', badgeType: 'ok', text: 'Judgment openings, party names, and citation punctuation' },
        { badge: '✓', badgeType: 'ok', text: '10-minute legal English at 35 WPM without racing past accuracy' },
        { badge: '✓', badgeType: 'ok', text: 'The notice PDF for that High Court or district court' }
      ]
    },
    card2: {
      title: 'Do not assume across courts',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'That typing marks count toward merit unless your notice says so' },
        { badge: '✗', badgeType: 'warn', text: 'That one court\u2019s speed or mistake limit applies to another' },
        { badge: '✗', badgeType: 'warn', text: 'The same standard as Delhi High Court SPA/PA (40 WPM)' }
      ]
    }
  },
  preparationTips: {
    title: 'How to Practise Legal Text',
    col1Title: 'Speed and accuracy',
    col1Tips: [
      { num: 1, title: 'Accuracy before speed', text: 'Court passages are dense with names and numbers. Hold 97% accuracy at a comfortable pace first, then raise speed in small steps.' },
      { num: 2, title: 'Full 10-minute runs', text: 'Short bursts hide fatigue. Sit the whole timer at least once a day so your last two minutes stay as clean as the first two.' },
      { num: 3, title: 'Build a margin', text: 'Aim a few WPM above your notice’s requirement. Nerves and an unfamiliar keyboard usually cost some speed on the day.' },
      { num: 4, title: 'Review every attempt', text: 'Read the error report after each run and list the words you missed. Retype that list before your next session.' }
    ],
    col2Title: 'Legal passage habits',
    col2Tips: [
      { num: 1, title: 'Citations exactly as printed', text: 'Case numbers such as W.P.(C) No. 1234/2024 and section references such as Section 482 Cr.P.C. must keep every bracket, slash and full stop.' },
      { num: 2, title: 'Capitals in names and titles', text: 'Party names, “Hon’ble”, “Petitioner” and “Respondent” are often capitalised in the passage. A wrong capital usually counts as a mistake.' },
      { num: 3, title: 'Common legal words', text: 'Drill words like “aforesaid”, “inter alia”, “vide”, “notwithstanding” and “adjournment” until you type them without slowing down.' },
      { num: 4, title: 'Dates and amounts', text: 'Type dates, rupee amounts and figures exactly as shown. Do not change 05.03.2024 to 5/3/2024 or drop a comma in ₹1,25,000.' }
    ]
  },
  commonMistakes: {
    title: 'Where Court Typing Loses Marks',
    card1: {
      title: 'Text mistakes',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Skipping a line while reading a long judgment paragraph' },
        { badge: '✗', badgeType: 'warn', text: 'Misspelling party names or place names' },
        { badge: '✗', badgeType: 'warn', text: 'Dropping punctuation inside case citations' }
      ]
    },
    card2: {
      title: 'Pace mistakes',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Starting too fast and fading after five minutes' },
        { badge: '✗', badgeType: 'warn', text: 'Stopping to fix every small error and losing time' },
        { badge: '✗', badgeType: 'warn', text: 'Practising only short passages instead of the full timer' }
      ]
    },
    card3: {
      title: 'Preparation mistakes',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Assuming another court’s speed or error limit applies to yours' },
        { badge: '✗', badgeType: 'warn', text: 'Never practising on a full-size keyboard' },
        { badge: '✗', badgeType: 'warn', text: 'Not reading how your notice counts full and half mistakes' }
      ]
    }
  },
  faqs: [
    {
      tag: 'COURT',
      q: 'Which courts does this Junior Court Assistant page cover?',
      a: 'High Court and subordinate-court Junior Court Assistant typing practice. SCI has its own URL.'
    },
    {
      tag: 'SPEED',
      q: 'Is 35 WPM the official speed for every court?',
      a: 'No. 35 WPM is this page’s default practice target. Each High Court and district court sets its own speed, duration and mistake limit in its advertisement, so confirm the figure for your post.'
    },
    {
      tag: 'TEXT',
      q: 'Why are the passages legal text?',
      a: 'Court typing tests usually use passages from judgments, orders or legal correspondence. Practising on that vocabulary, with its citations and formal phrasing, prepares you better than general news text.'
    },
    {
      tag: 'LANGUAGE',
      q: 'Do court typing tests include Hindi?',
      a: 'Some courts test Hindi as well as, or instead of, English. If your notice names Hindi, practise in the font and layout it specifies, such as Kruti Dev or Mangal with the stated keyboard.'
    },
    {
      tag: 'PRACTICE',
      q: 'How much should I practise each day?',
      a: 'Most candidates do well with 30 to 45 minutes daily: one full 10-minute test, a review of the error report, and short drills on the words and citations they missed.'
    }
  ],
  relatedTests: [
    { title: 'Supreme Court JCA', sub: '35 WPM / 3% errors', path: '/supreme-court-jca-test' },
    { title: 'District Court Clerk', sub: '30/25 WPM', path: '/district-court-test' },
    { title: 'Delhi High Court SPA', sub: '40 WPM English', path: '/delhi-high-court-test' },
    { title: 'Patna High Court', sub: '95% accuracy', path: '/patna-high-court-test' },
    { title: 'Typing Test Paragraphs', sub: '6 English passages', path: '/typing-test-paragraph' },
    { title: 'WPM Calculator', sub: 'Net WPM with mistakes', path: '/wpm-calculator' }
  ],
  disclaimer: {
    "text": "Independent court-assistant practice. Use the recruiting court’s own advertisement and subsequent instructions for eligibility, timing, language, scoring and accommodations."
  },
};
