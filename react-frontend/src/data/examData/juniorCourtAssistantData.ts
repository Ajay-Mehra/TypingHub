import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const juniorCourtAssistantData: ExamInfoData = {
  examName: 'Junior Court Assistant DEST',
  ...examUniqueCopy['junior-court-assistant-test'],
  overview: [
    'The <strong>Junior Court Assistant DEST</strong> on this page is High Court and District &amp; Sessions Court legal-assistant practice. It is <strong>not</strong> the Supreme Court of India 50-mark JCA merit paper.',
    'Candidates typically type an English judgment-style passage at about <strong>35 WPM</strong> in <strong>10 minutes</strong>. Confirm whether that court’s notice is qualifying only or adds skill-test marks.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Time Duration', value: '10 Minutes', sub: 'Common High Court / district JCA slot — check your notice' },
    { icon: '⌨️', label: 'Typical Speed', value: '35 WPM English', sub: 'Legal passage; some courts also notify Hindi' },
    { icon: '🌐', label: 'Language', value: 'English legal text', sub: 'Cause titles, citations, and order language' },
    { icon: '🏆', label: 'Nature of Test', value: 'Usually qualifying', sub: 'Do not assume SCI’s 50-mark merit rule' },
    { icon: '💻', label: 'Equipment', value: 'Court terminals', sub: 'Court-provided PCs; personal keyboards barred' },
    { icon: '📄', label: 'Passage Format', value: 'Judgments / orders', sub: 'Not SSC DEST prose or police clerk English' },
    { icon: '🖊️', label: 'Typing Mode', value: 'Touch typing', sub: 'Punctuation and case names decide net accuracy' },
    { icon: '⚙️', label: 'Evaluation', value: 'Net speed & errors', sub: 'Follow that High Court or district advertisement' }
  ],
  eligiblePosts: {
    title: 'Posts That Use High Court / District JCA Typing',
    posts: [
      'Junior Court Assistant (High Court)',
      'Junior Judicial Assistant',
      'Court Assistant / Ahlmad assistant cadres',
      'District Court clerical assistants with legal DEST'
    ],
    footerNote: 'Supreme Court JCA recruitment is a separate 50-mark paper. Use /supreme-court-jca-test for that pattern.'
  },
  qualifyingStandards: {
    title: 'How this DEST is usually judged',
    notes: [
      { text: 'Treat 35 WPM English on legal text as the default practice target unless your notice prints another figure', isWarning: false },
      { text: 'Error limits vary by High Court. Do not copy the SCI 3% cap onto every JCA advertisement', isWarning: false },
      { text: 'Most High Court JCA skill tests remain qualifying; only some courts add marks', isWarning: true }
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
      title: 'Do not assume from SCI',
      items: [
        { badge: '✗', badgeType: 'warn', text: '50 marks added to a national merit list' },
        { badge: '✗', badgeType: 'warn', text: 'A universal 25-out-of-50 qualify line' },
        { badge: '✗', badgeType: 'warn', text: 'The same error sheet as Delhi High Court SPA 40 WPM' }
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
    { title: 'Supreme Court JCA', sub: '50 marks / 3% errors', path: '/supreme-court-jca-test' },
    { title: 'District Court Clerk', sub: '30/25 WPM', path: '/district-court-test' },
    { title: 'Delhi High Court SPA', sub: '40 WPM English', path: '/delhi-high-court-test' },
    { title: 'Patna High Court', sub: '95% accuracy', path: '/patna-high-court-test' }
  ],
  disclaimer: {
    text: 'Each High Court and district court prints its own duration, language, and whether typing adds marks. This page is practice guidance, not a substitute for that advertisement.',
    officialUrl: 'https://www.sci.gov.in',
    officialLabel: 'Court recruitment notices'
  }
};
