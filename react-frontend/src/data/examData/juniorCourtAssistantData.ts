import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const juniorCourtAssistantData: ExamInfoData = {
  examName: 'Junior Court Assistant DEST',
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
    title: 'Practice focus for court DEST',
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
  faqs: [
    {
      tag: 'COURT',
      q: 'Which courts does this Junior Court Assistant page cover?',
      a: 'High Court and subordinate-court Junior Court Assistant DEST practice. SCI has its own URL.'
    }
  ],
  relatedTests: [
    { title: 'Supreme Court JCA', sub: '35 WPM / 3% errors', path: '/supreme-court-jca-test' },
    { title: 'District Court Clerk', sub: '30/25 WPM', path: '/district-court-test' },
    { title: 'Delhi High Court SPA', sub: '40 WPM English', path: '/delhi-high-court-test' },
    { title: 'Patna High Court', sub: '95% accuracy', path: '/patna-high-court-test' }
  ],
  disclaimer: {
    "text": "Independent court-assistant practice. Use the recruiting court’s own advertisement and subsequent instructions for eligibility, timing, language, scoring and accommodations."
  },
};
