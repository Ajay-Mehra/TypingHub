import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const punjabHaryanaHighCourtData: ExamInfoData = {
  examName: 'Punjab & Haryana High Court Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'commonMistakes', 'pwdAccommodations'],
  ...examUniqueCopy['punjab-haryana-high-court-test'],
  overview: [
    '<strong>Punjab & Haryana High Court typing practice</strong> on this page uses a 10-minute session on English legal text. Clerk and similar posts in the High Court and the subordinate courts of Punjab, Haryana and Chandigarh have included a typing test, but the recruiting body, duration, language, speed, error allowance and whether the test is qualifying are set by each advertisement.',
    'The 30 WPM and 92% accuracy figures on this tool are TypingHub practice targets, not official qualifying standards. Check the recruiting body named in your advertisement and confirm your post and recruitment year before choosing a practice pattern.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Practice duration', value: '10 minutes', sub: 'Default timer on this page' },
    { icon: '⌨️', label: 'Practice speed', value: '30 WPM', sub: 'Tool target; check your recruitment notice' },
    { icon: '🌐', label: 'Language preparation', value: 'English legal text', sub: 'Confirm the required language and keyboard layout' },
    { icon: '🎯', label: 'Practice accuracy', value: '92%', sub: 'TypingHub target, not a universal recruitment cutoff' },
    { icon: '📄', label: 'Report', value: 'Speed and error analysis', sub: 'Does not establish official marks' },
    { icon: '🏛️', label: 'Recruitment scope', value: 'Post-specific', sub: 'Avoid mixing different advertisements' },
    { icon: '⚙️', label: 'Recruiting body', value: 'Named in your advertisement', sub: 'High Court and subordinate-court posts may differ' },
    { icon: '📢', label: 'Latest instructions', value: 'Authority and admit card', sub: 'Later instructions take precedence' }
  ],
  eligiblePosts: {
    title: 'Check the Post Before Practising',
    posts: [
      'Clerk (subordinate courts of Punjab, Haryana or Chandigarh): consult the advertisement for your recruitment year',
      'Clerk or assistant posts in the High Court: check their own notice',
      'Stenographer posts: separate shorthand and transcription rules apply'
    ],
    footerNote: 'A shared practice tool does not mean all these recruitments use the same selection or marking rules.'
  },
  qualifyingStandards: {
    title: 'Practice Scores and Official Qualification',
    notes: [
      { text: 'Use this page’s speed and accuracy report to find weaknesses in your typing.' },
      { text: 'Use the advertisement issued by your recruiting body for qualifying speed, error allowance, whether the test is qualifying or carries marks, and accommodation conditions.' },
      { text: 'Do not convert practice error counts into an official examination score.', isWarning: true }
    ]
  },
  testPattern: {
    title: 'How to Use This Practice Page',
    card1: {
      title: 'What to confirm in your advertisement',
      items: [
        { text: 'Which body is conducting the recruitment and the typing test.' },
        { text: 'The duration, language and approximate length of the typing passage.' },
        { text: 'How errors are counted and whether the typing test is qualifying only.' }
      ]
    },
    card2: {
      title: 'How to use the 10-minute timer here',
      items: [
        { text: 'Treat finishing the passage inside the timer as the first goal, then reduce errors.' },
        { text: 'At the 5-minute mark you should be past the halfway point of your target word count.' },
        { text: 'Record where you stopped if time ran out; that line shows how far your pace is short.' }
      ]
    }
  },
  guidelines: {
    title: 'Practice Guidance',
    card1: {
      title: 'Build control',
      items: [
        { text: 'Keep your eyes on the passage while maintaining a steady pace.' },
        { text: 'Practise dates, names and punctuation carefully.' }
      ]
    },
    card2: {
      title: 'Confirm examination rules',
      items: [
        { text: 'Check permitted keys, hardware and input layout in the official skill-test instructions.' },
        { text: 'Report a hardware fault to the invigilator; do not infer venue rules from this website.' }
      ]
    }
  },
  preparationTips: {
    title: 'Preparation Tips & Strategy',
    col1Title: 'Speed & Accuracy Strategy',
    col1Tips: [
      { num: 1, title: 'Accuracy first', text: 'Hold your accuracy steady before pushing speed.' },
      { num: 2, title: 'Daily practice', text: '30–45 min daily is more effective than occasional long sessions.' },
      { num: 3, title: 'Touch typing', text: 'Learn home row position and avoid looking at the keyboard.' },
      { num: 4, title: 'Build a margin', text: 'Practise a little above the speed your notice requires so exam-day nerves do not push you below it.' },
      { num: 5, title: 'Mock tests', text: 'Practise full 10-minute timed sessions regularly.' }
    ],
    col2Title: 'Content & Keyboard Tips',
    col2Tips: [
      { num: 1, title: 'Read ahead', text: 'Train your eyes to read 1–2 words ahead while typing.' },
      { num: 2, title: 'Legal terminology', text: 'Practise judgments, legal citations and section numbers.' },
      { num: 3, title: 'Rhythm', text: 'Maintain a steady typing rhythm — avoid bursts followed by pauses.' },
      { num: 4, title: 'Familiar content', text: 'Practise with court orders and petitions.' },
      { num: 5, title: 'Error correction', text: 'Practise using Backspace efficiently without breaking rhythm, if your instructions permit it.' }
    ]
  },
  testDayInstructions: {
    title: 'Check Your Examination Instructions',
    card1: {
      title: 'Before leaving',
      items: [
        { text: 'Confirm the reporting time, identification and document requirements printed on your admit card.' },
        { text: 'Check the recruiting authority’s website for a later notice or corrigendum.' }
      ]
    },
    card2: {
      title: 'At the venue',
      items: [
        { text: 'Read the assigned language and on-screen instructions before starting.' },
        { text: 'Ask staff about technical problems or approved accommodations.' }
      ]
    }
  },
  pwdAccommodations: {
    title: 'Accommodation Guidance',
    card1: {
      title: 'Eligibility',
      items: [
        { text: 'Check the applicable notice and prescribed documentation.' },
        { text: 'Do not assume the same exemption or additional time across posts.' }
      ]
    },
    card2: {
      title: 'Practice planning',
      items: [
        { text: 'Practise under the duration actually approved for your recruitment.' },
        { text: 'A practice-site setting does not establish eligibility for an examination accommodation.' }
      ]
    }
  },
  commonMistakes: {
    title: 'Common Mistakes to Avoid',
    card1: {
      title: 'During Practice',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Practising only for speed without focusing on accuracy' },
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
        { badge: '✗', badgeType: 'warn', text: 'Not practising on legal judgment passages before exam day' },
        { badge: '✗', badgeType: 'warn', text: 'Underestimating the importance of posture and hand position' }
      ]
    }
  },
  proTips: {
    title: 'Reading Your 10-Minute Report',
    tips: [
      { num: 1, title: 'Simulate your notice', text: 'Once your advertisement is out, practise the exact duration and error rule it describes.' },
      { num: 2, title: 'Track your own error rate', text: 'Note your error count per session and aim to bring it down steadily, whatever limit your notice sets.' },
      { num: 3, title: 'Correction strategy', text: 'Fix obvious large errors as you go and keep the rest of the run steady.' },
      { num: 4, title: 'Know the passage type', text: 'Practise judgments, statutes and petitions, which contain long words, names and citations.' },
      { num: 5, title: 'Start slow, finish strong', text: 'Build rhythm in the first 1–2 minutes, then hold a steady pace for the rest of the session.' }
    ]
  },
  errorEvaluationRules: practiceErrorEvaluation,
  faqs: [
    {
      tag: 'SPEED WPM',
      q: 'Which speed should I practise for?',
      a: '30 WPM is the TypingHub practice target on this page. Use the speed stated in your advertisement as the real requirement and practise a little above it.'
    },
    {
      tag: 'ERROR LIMIT',
      q: 'What error limit applies in the real test?',
      a: 'The permitted error allowance is set by your recruitment notice. The 92% accuracy figure here is a TypingHub practice target, not an official limit.'
    },
    {
      tag: 'PASSAGE CONTENT',
      q: 'What kind of text should I practise?',
      a: 'Formal legal text such as court orders, judgments and petitions is useful practice because of its long words, names and citations.'
    },
    {
      tag: 'KEYBOARD & KEYS',
      q: 'Is Backspace key allowed during Punjab & Haryana High Court typing test?',
      a: 'Whether Backspace and Delete may be used is set by your recruitment’s typing-test instructions, so check them. This TypingHub mock allows Backspace by default so you can practise corrections.'
    },
    {
      tag: 'MERIT & MARKS',
      q: 'Are typing test marks added to the final merit list?',
      a: 'Whether the typing test is qualifying only or carries marks is set by the advertisement for your post; check your notification.'
    },
    {
      tag: 'EVALUATION RULES',
      q: 'How are mistakes evaluated in the Punjab & Haryana court typing test?',
      a: 'How mistakes are counted is set by your recruitment’s evaluation instructions. The full- and half-weight errors shown here describe the TypingHub practice report only, not an official marking scheme.'
    }
  ],
  relatedTests: [
    { title: 'PSSSB Clerk Test', sub: '30 WPM / Raavi Font', path: '/psssb-clerk-test' },
    { title: 'Supreme Court JCA', sub: '35 WPM / 3% errors', path: '/supreme-court-jca-test' },
    { title: 'Delhi High Court SPA', sub: '40 WPM / Legal', path: '/delhi-high-court-test' },
    { title: 'Patna High Court Test', sub: '40/30 WPM (reported)', path: '/patna-high-court-test' },
    { title: 'Allahabad High Court', sub: 'Legal text practice', path: '/allahabad-high-court-test' },
    { title: 'Typing Test Paragraphs', sub: '6 English passages', path: '/typing-test-paragraph' }
  ],
  disclaimer: {
    text: 'Independent preparation guidance. The recruiting body, duration, language, speed, error allowance and marks are set by each advertisement for High Court or subordinate-court posts. Check the recruiting body named in your advertisement and its current instructions before relying on any figure.',
    officialUrl: 'https://highcourtchd.gov.in',
    officialLabel: 'Punjab & Haryana High Court — also check the recruiting body named in your advertisement'
  }
};
