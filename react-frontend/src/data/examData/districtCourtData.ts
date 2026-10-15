import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const districtCourtData: ExamInfoData = {
  examName: 'District Court Typing Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'commonMistakes', 'pwdAccommodations'],
  ...examUniqueCopy['district-court-test'],
  overview: [
    'This is a <strong>generic district court typing practice page</strong>, not the pattern of any one court. District and sessions court recruitments for clerks, typists and stenographers are run state by state, and often district by district, so the duration, language, speed, accuracy rule, keyboard layout and marks differ from one advertisement to the next.',
    'This page uses a 10-minute session on legal text with a 30 WPM and 90% accuracy setting. These are TypingHub practice targets, not official qualifying standards. Check the advertisement for your state and district before choosing a practice pattern. Delhi District Courts Junior Judicial Assistant (DSSSB Advt 04/2026) needs <strong>40 WPM</strong> in English, so use the DSSSB JJA page linked below for that recruitment.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Practice duration', value: '10 minutes', sub: 'Default timer on this page' },
    { icon: '⌨️', label: 'Practice speed', value: '30 WPM', sub: 'Tool target; check your recruitment notice' },
    { icon: '🌐', label: 'Language preparation', value: 'English / Hindi legal text', sub: 'Confirm the required language and keyboard layout' },
    { icon: '🎯', label: 'Practice accuracy', value: '90%', sub: 'TypingHub target, not a universal recruitment cutoff' },
    { icon: '📄', label: 'Report', value: 'Speed and error analysis', sub: 'Does not establish official marks' },
    { icon: '🗺️', label: 'Scope', value: 'Generic, all states', sub: 'Rules differ by state and district' },
    { icon: '🏛️', label: 'Recruitment scope', value: 'Post-specific', sub: 'Avoid mixing different advertisements' },
    { icon: '📢', label: 'Latest instructions', value: 'Authority and admit card', sub: 'Later instructions take precedence' }
  ],
  eligiblePosts: {
    title: 'Check the Post Before Practising',
    posts: [
      'Clerk / Junior Assistant: consult your state or district advertisement',
      'Typist and Stenographer posts: separate skill-test instructions apply',
      'Other court staff: confirm whether a typing test applies at all'
    ],
    footerNote: 'A shared practice tool does not mean all these recruitments use the same selection or marking rules.'
  },
  qualifyingStandards: {
    title: 'Practice Scores and Official Qualification',
    notes: [
      { text: 'Use this page’s speed and accuracy report to find weaknesses in your typing.' },
      { text: 'Use your state or district court advertisement for qualifying speed, error allowance, marks and accommodation conditions.' },
      { text: 'Do not convert practice error counts into an official examination score.', isWarning: true }
    ]
  },
  testPattern: {
    title: 'How to Use This Practice Page',
    card1: {
      title: 'What to confirm in your advertisement',
      items: [
        { text: 'The duration, language and approximate length of the typing passage.' },
        { text: 'The keyboard layout or font to be used for regional-language typing.' },
        { text: 'How errors are treated and whether the typing test is qualifying or carries marks.' }
      ]
    },
    card2: {
      title: 'How to use the 10-minute timer here',
      items: [
        { text: 'At 30 WPM you need about 300 correct words in 10 minutes.' },
        { text: 'At the 5-minute mark you should be past the halfway point of that target.' },
        { text: 'Once your notice is out, adjust the target to the speed and duration it states.' }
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
      { num: 2, title: 'Legal terminology', text: 'Practise section numbers, legal terms and court citations.' },
      { num: 3, title: 'Rhythm', text: 'Maintain a steady typing rhythm — avoid bursts followed by pauses.' },
      { num: 4, title: 'Familiar content', text: 'Practise with judicial orders, judgments and petitions.' },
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
        { badge: '✗', badgeType: 'warn', text: 'Not practising court judgment passages before exam day' },
        { badge: '✗', badgeType: 'warn', text: 'Underestimating the importance of posture and hand position' }
      ]
    }
  },
  proTips: {
    title: 'Reading Your 10-Minute Report',
    tips: [
      { num: 1, title: 'Use your own notice', text: 'A generic page cannot match every district. Once your advertisement is out, practise the exact duration and language it describes.' },
      { num: 2, title: 'Split the session in two', text: 'Compare the words typed in the first and second five minutes. A large drop means you should train stamina before speed.' },
      { num: 3, title: 'Correction strategy', text: 'Fix obvious large errors as you go and keep the rest of the run steady.' },
      { num: 4, title: 'Know the passage type', text: 'Court passages contain legal terms, citations and formal orders; practise them rather than general prose.' },
      { num: 5, title: 'Start slow, finish strong', text: 'Build rhythm in the first 1–2 minutes, then hold a steady pace for the rest of the session.' }
    ]
  },
  errorEvaluationRules: practiceErrorEvaluation,
  faqs: [
    {
      tag: 'SPEED WPM',
      q: 'What typing speed do district court exams require?',
      a: 'There is no single national standard. Each state or district advertisement sets its own speed and duration; 30 WPM is only the TypingHub practice target on this page.'
    },
    {
      tag: 'PASSAGE CONTENT',
      q: 'What kind of text should I practise?',
      a: 'Legal text such as court orders, judgments and petitions is useful practice because of its long words, citations and punctuation.'
    },
    {
      tag: 'ACCURACY',
      q: 'Is 90% accuracy an official cutoff?',
      a: 'It is the configured TypingHub practice target on this page. Error and accuracy rules differ by state and district; check your notification.'
    },
    {
      tag: 'KEYBOARD & KEYS',
      q: 'Is Backspace key allowed in District Court typing test?',
      a: 'Whether Backspace and Delete may be used is set by your recruitment’s typing-test instructions, so check them. This TypingHub mock allows Backspace by default so you can practise corrections.'
    },
    {
      tag: 'MERIT & MARKS',
      q: 'Are District Court typing test marks added to final merit list?',
      a: 'It depends on the state and the post. Check whether your district court advertisement treats the typing test as qualifying or marks-bearing.'
    },
    {
      tag: 'EVALUATION RULES',
      q: 'How are mistakes evaluated in District Court typing test?',
      a: 'How mistakes are counted is set by your recruitment’s evaluation instructions. The full- and half-weight errors shown here describe the TypingHub practice report only, not an official marking scheme.'
    }
  ],
  relatedTests: [
    { title: 'DSSSB JJA (Delhi courts)', sub: '40 WPM / Advt 04/2026', path: '/dsssb-jja-test' },
    { title: 'Supreme Court JCA', sub: '35 WPM / 3% errors', path: '/supreme-court-jca-test' },
    { title: 'Delhi High Court SPA', sub: '40 WPM / Legal', path: '/delhi-high-court-test' },
    { title: 'Patna High Court Test', sub: '40/30 WPM (reported)', path: '/patna-high-court-test' },
    { title: 'Allahabad High Court', sub: 'Legal text practice', path: '/allahabad-high-court-test' },
    { title: 'Hindi Typing Paragraphs', sub: '10 passages in full', path: '/hindi-typing-paragraph' }
  ],
  disclaimer: {
    text: 'Independent, generic preparation guidance. District court typing-test rules differ by state and district. Find your district court’s website and read the current advertisement before relying on any figure.',
    officialUrl: 'https://districts.ecourts.gov.in',
    officialLabel: 'districts.ecourts.gov.in — find your district court’s notice'
  }
};
