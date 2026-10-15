import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const bombayHighCourtData: ExamInfoData = {
  examName: 'Bombay High Court Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'commonMistakes', 'pwdAccommodations'],
  ...examUniqueCopy['bombay-high-court-test'],
  overview: [
    "<strong>Bombay High Court typing practice</strong> on this page uses a 10-minute session on legal text. Clerical and stenographer recruitments for the Bombay High Court and district courts in Maharashtra have included typing or skill tests, but each advertisement sets its own duration, language (English and/or Marathi), keyboard layout and marking.",
    "The 30 WPM and 90% accuracy figures on this tool are TypingHub practice targets, not official qualifying standards. Confirm your post and recruitment year before choosing a practice pattern; TypingHub does not reproduce the official marking system."
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Practice duration', value: '10 minutes', sub: 'Default timer on this page' },
    { icon: '⌨️', label: 'Practice speed', value: '30 WPM', sub: 'Tool target; check your recruitment notice' },
    { icon: '🌐', label: 'Language preparation', value: 'English / Marathi', sub: 'Confirm the required language and keyboard layout' },
    { icon: '🎯', label: 'Practice accuracy', value: '90%', sub: 'TypingHub target, not a universal recruitment cutoff' },
    { icon: '📄', label: 'Report', value: 'Speed and error analysis', sub: 'Does not establish official marks' },
    { icon: '🏛️', label: 'Recruitment scope', value: 'Post-specific', sub: 'Avoid mixing different advertisements' },
    { icon: '⚙️', label: 'Speed measure', value: 'Practice net WPM', sub: 'TypingHub calculation, not the official formula' },
    { icon: '📢', label: 'Latest instructions', value: 'Authority and admit card', sub: 'Later instructions take precedence' }
  ],
  eligiblePosts: {
    title: 'Check the Post Before Practising',
    posts: [
      'Junior Clerk: consult the advertisement for your recruitment year',
      'Stenographer (Higher / Lower Grade): separate skill-test instructions apply',
      'District court clerical posts in Maharashtra: check their own notice'
    ],
    footerNote: 'A shared practice tool does not mean all these recruitments use the same selection or marking rules.'
  },
  qualifyingStandards: {
    title: 'Practice Scores and Official Qualification',
    notes: [
      { text: 'Use this page’s speed and accuracy report to find weaknesses in your typing.' },
      { text: 'Use the High Court’s advertisement for qualifying speed, marks, how the typing score is used in selection, error allowance and accommodation conditions.' },
      { text: 'Do not convert practice error counts into an official examination score.', isWarning: true }
    ]
  },
  testPattern: {
    title: 'How to Use This Practice Page',
    card1: {
      title: 'What to confirm in your advertisement',
      items: [
        { text: 'The duration and approximate length of the typing passage.' },
        { text: 'Whether English, Marathi or both are required, and which Marathi keyboard layout is used.' },
        { text: 'Whether the typing test is qualifying only or carries marks, and how errors are treated.' }
      ]
    },
    card2: {
      title: 'How to use the 10-minute timer here',
      items: [
        { text: 'Treat finishing the passage inside the timer as the first goal, then reduce errors.' },
        { text: 'At the 5-minute mark you should be past the halfway point of your target word count.' },
        { text: 'If you need both languages, practise each separately before combining them.' }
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
      { num: 3, title: 'Touch typing', text: 'Learn home-row positions for English and for the Marathi layout named in your notice.' },
      { num: 4, title: 'Build a margin', text: 'Practise a little above the speed your notice requires so exam-day nerves do not push you below it.' },
      { num: 5, title: 'Mock tests', text: 'Practise full 10-minute timed sessions regularly.' }
    ],
    col2Title: 'Content & Keyboard Tips',
    col2Tips: [
      { num: 1, title: 'Read ahead', text: 'Train your eyes to read 1–2 words ahead while typing.' },
      { num: 2, title: 'Marathi practice', text: 'Practise Marathi matras and compound letters if your notice requires Marathi typing.' },
      { num: 3, title: 'Rhythm', text: 'Maintain a steady typing rhythm — avoid bursts followed by pauses.' },
      { num: 4, title: 'Familiar content', text: 'Practise with court orders, judgments and petitions.' },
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
        { badge: '✗', badgeType: 'warn', text: 'Skipping Marathi matras and special characters during practice' }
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
        { badge: '✗', badgeType: 'warn', text: 'Not practising on court judgment passages before exam day' },
        { badge: '✗', badgeType: 'warn', text: 'Underestimating the importance of posture and hand position' }
      ]
    }
  },
  proTips: {
    title: 'Reading Your 10-Minute Report',
    tips: [
      { num: 1, title: 'Simulate your notice', text: 'Once your advertisement is out, practise the exact duration and language it describes.' },
      { num: 2, title: 'Split the session in two', text: 'Compare the words typed in the first and second five minutes. A large drop means you should train stamina before speed.' },
      { num: 3, title: 'Correction strategy', text: 'Fix obvious large errors as you go and keep the rest of the run steady.' },
      { num: 4, title: 'Know the passage type', text: 'Practise court orders, petitions and judgments, which contain long words, names and section numbers.' },
      { num: 5, title: 'Start slow, finish strong', text: 'Build rhythm in the first 1–2 minutes, then hold a steady pace for the rest of the session.' }
    ]
  },
  errorEvaluationRules: practiceErrorEvaluation,
  faqs: [
    {
      tag: 'MARKS & MERIT',
      q: 'Does the Bombay High Court typing test carry marks?',
      a: 'Whether the typing test is qualifying or marks-bearing, its minimum score and how it is used in selection are set by the advertisement for your post and year. TypingHub reports practice speed and accuracy only.'
    },
    {
      tag: 'SPEED WPM',
      q: 'Which speed should I practise for?',
      a: '30 WPM is the TypingHub practice target on this page. Use the speed stated in your advertisement as the real requirement and practise a little above it.'
    },
    {
      tag: 'MARATHI FONT',
      q: 'Which Marathi font and layout should I practise?',
      a: 'Use the font and keyboard layout named in your advertisement or skill-test instructions. Do not assume a layout from a previous cycle or another website.'
    },
    {
      tag: 'KEYBOARD & KEYS',
      q: 'Is Backspace key allowed during Bombay High Court typing test?',
      a: 'Whether Backspace and Delete may be used is set by your recruitment’s typing-test instructions, so check them. This TypingHub mock allows Backspace by default so you can practise corrections.'
    },
    {
      tag: 'ACCURACY',
      q: 'Is 90% accuracy an official cutoff?',
      a: 'It is the configured TypingHub practice target on this page. Do not treat it as an official court cutoff; check your notification.'
    },
    {
      tag: 'EVALUATION RULES',
      q: 'How are mistakes evaluated in Bombay High Court typing test?',
      a: 'How mistakes are counted is set by your recruitment’s evaluation instructions. The full- and half-weight errors shown here describe the TypingHub practice report only, not an official marking scheme.'
    }
  ],
  relatedTests: [
    { title: 'Supreme Court JCA', sub: '35 WPM / 3% errors', path: '/supreme-court-jca-test' },
    { title: 'Delhi High Court SPA', sub: '40 WPM / Legal', path: '/delhi-high-court-test' },
    { title: 'Patna High Court Test', sub: '40/30 WPM (reported)', path: '/patna-high-court-test' },
    { title: 'Allahabad High Court', sub: 'Legal text practice', path: '/allahabad-high-court-test' },
    { title: 'District Court Clerk', sub: '30 WPM / Judicial', path: '/district-court-test' },
    { title: 'Typing Test Paragraphs', sub: '6 English passages', path: '/typing-test-paragraph' }
  ],
  disclaimer: {
    "text": "Independent preparation guidance. Duration, language, keyboard layout and marks are set by each Bombay High Court or district court advertisement. Confirm current post-specific instructions on the official website before relying on any figure.",
    "officialUrl": "https://bombayhighcourt.nic.in",
    "officialLabel": "bombayhighcourt.nic.in — check the current recruitment notice"
  }
};
