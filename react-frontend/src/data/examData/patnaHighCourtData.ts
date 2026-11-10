import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const patnaHighCourtData: ExamInfoData = {
  examName: 'Patna High Court Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'commonMistakes', 'pwdAccommodations'],
  ...examUniqueCopy['patna-high-court-test'],
  overview: [
    '<strong>Patna High Court typing practice</strong> on this page follows the Computer Operator-cum-Typist PHC/02/2026 language targets: 400 English words at 40 WPM and 300 Hindi words at 30 WPM, with 10 minutes per language.',
    'The notice sets minimum accuracy of 90% English and 85% Hindi and names Remington GAIL with Mangal for Hindi. This tool uses those thresholds for practice feedback; its error analysis does not reproduce the official marks. Assistant and Stenographer recruitments require their own instructions.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Practice duration', value: '10 minutes', sub: 'Default timer on this page' },
    { icon: '⌨️', label: 'Practice speed', value: '40 / 30 WPM', sub: 'English / Hindi, COT 2026 reference' },
    { icon: '🌐', label: 'Language preparation', value: 'English / Hindi legal text', sub: 'Confirm the required language and keyboard layout' },
    { icon: '🎯', label: 'Practice accuracy', value: '90% / 85%', sub: 'English / Hindi, COT 2026 reference' },
    { icon: '📄', label: 'Report', value: 'Speed and error analysis', sub: 'Does not establish official marks' },
    { icon: '🏛️', label: 'Recruitment scope', value: 'Post-specific', sub: 'Avoid mixing different advertisements' },
    { icon: '⚙️', label: 'Test nature', value: 'Check your notice', sub: 'Qualifying or marks-bearing varies by advertisement' },
    { icon: '📢', label: 'Latest instructions', value: 'Authority and admit card', sub: 'Later instructions take precedence' }
  ],
  eligiblePosts: {
    title: 'Check the Post Before Practising',
    posts: [
      'Assistant: consult the advertisement for your recruitment year',
      'Computer Operator-cum-Typist: check its own skill-test instructions',
      'Stenographer posts: separate shorthand and transcription rules apply'
    ],
    footerNote: 'A shared practice tool does not mean all these recruitments use the same selection or marking rules.'
  },
  qualifyingStandards: {
    title: 'Practice Scores and Official Qualification',
    notes: [
      { text: 'Use this page’s speed and accuracy report to find weaknesses in your typing.' },
      { text: 'Use the High Court’s advertisement for qualifying speed, accuracy or error allowance, marks and accommodation conditions.' },
      { text: 'Do not convert practice error counts into an official examination score.', isWarning: true }
    ]
  },
  testPattern: {
    title: 'How to Use This Practice Page',
    card1: {
      title: 'What to confirm in your advertisement',
      items: [
        { text: 'The duration, language and approximate length of the typing passage.' },
        { text: 'The speed requirement for each language and how errors or accuracy are assessed.' },
        { text: 'Whether the typing test is qualifying only or carries marks for your post.' }
      ]
    },
    card2: {
      title: 'How to use the 10-minute timer here',
      items: [
        { text: 'Choose English for 40 WPM / 90% accuracy or Hindi for 30 WPM / 85% accuracy practice.' },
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
      { num: 2, title: 'Legal terminology', text: 'Practise judgments, citations and petitions with their section numbers and brackets.' },
      { num: 3, title: 'Rhythm', text: 'Maintain a steady typing rhythm — avoid bursts followed by pauses.' },
      { num: 4, title: 'Familiar content', text: 'Practise with formal court orders and government letters.' },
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
      { num: 1, title: 'Use the correct language', text: 'Practise English and Hindi separately for the COT 2026 ten-minute language targets.' },
      { num: 2, title: 'Build accuracy', text: 'Track the 90% English and 85% Hindi practice thresholds, then improve recurring errors before chasing speed.' },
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
      a: 'The PHC/02/2026 COT scheme uses 40 WPM English and 30 WPM Hindi, with 10 minutes for each language. This page uses those language targets for practice; another post requires its own notice.'
    },
    {
      tag: 'ACCURACY LEVEL',
      q: 'What accuracy does the COT 2026 notice require?',
      a: 'PHC/02/2026 sets 90% English and 85% Hindi minimum accuracy. This page now uses those thresholds for practice feedback. The advertisement does not define the detailed error denominator, so the TypingHub error report is not an official marks calculation.'
    },
    {
      tag: 'PASSAGE CONTENT',
      q: 'What kind of text should I practise?',
      a: 'Formal legal text such as judgments, petitions and administrative orders is useful practice because of its long words, names and citations.'
    },
    {
      tag: 'KEYBOARD & KEYS',
      q: 'Is Backspace key allowed during Patna High Court typing test?',
      a: 'Whether Backspace and Delete may be used is set by your recruitment’s typing-test instructions, so check them. This TypingHub mock allows Backspace by default so you can practise corrections.'
    },
    {
      tag: 'MERIT & MARKS',
      q: 'Are Patna High Court typing test marks added to final merit list?',
      a: 'It depends on the post and advertisement; check whether your notice treats the typing test as qualifying or marks-bearing.'
    },
    {
      tag: 'EVALUATION RULES',
      q: 'How are mistakes evaluated in Patna High Court typing test?',
      a: 'How mistakes are counted is set by your recruitment’s evaluation instructions. The full- and half-weight errors shown here describe the TypingHub practice report only, not an official marking scheme.'
    }
  ],
  relatedTests: [
    { title: 'Supreme Court JCA', sub: '35 WPM / 3% errors', path: '/supreme-court-jca-test' },
    { title: 'Delhi High Court SPA', sub: '40 WPM / Legal', path: '/delhi-high-court-test' },
    { title: 'Allahabad High Court', sub: 'Legal text practice', path: '/allahabad-high-court-test' },
    { title: 'District Court Clerk', sub: '30 WPM / Judicial', path: '/district-court-test' },
    { title: 'SSC CHSL Test', sub: '35 WPM / LDC, JSA', path: '/ssc-chsl-test' },
    { title: '10 Minute Hindi Test', sub: '25 / 30 WPM Hindi', path: '/10-minute-hindi-typing-test' }
  ],
  disclaimer: {
    text: 'Independent preparation guidance. Duration, language, speed, accuracy rules and marks are set by each Patna High Court advertisement. Confirm current post-specific instructions on the official website before relying on any figure.',
    officialUrl: 'https://patnahighcourt.gov.in',
    officialLabel: 'patnahighcourt.gov.in — check the current recruitment notice'
  }
};
