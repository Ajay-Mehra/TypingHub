import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const rajasthanHighCourtData: ExamInfoData = {
  examName: 'Rajasthan High Court Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'commonMistakes', 'pwdAccommodations'],
  ...examUniqueCopy['rajasthan-high-court-test'],
  overview: [
    "<strong>Rajasthan High Court typing practice</strong> on this page uses short 5-minute sessions on legal text. Clerical recruitments such as Junior Judicial Assistant / Clerk Grade-II have included a computer-based typing component, but the duration, languages, Hindi font and keyboard layout, marks and any computer-efficiency component are set by each advertisement.",
    "The 2022 joint JJA, JA and Clerk Grade-II recruitment used five minutes of Hindi speed and five minutes of English speed at a minimum of 8,000 key depressions per hour. It specified Kruti Dev 010 for Hindi and Calibri for English. Its January 2026 follow-up instructions allowed retyping from the beginning if time remained and limited Backspace to the current word. The 10-minute word-processing efficiency paper was separate. This tool reports one practice attempt at a time."
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Practice duration', value: '5 minutes', sub: 'Default timer on this page' },
    { icon: '⌨️', label: 'Practice speed', value: '25 WPM', sub: 'Tool target; check your recruitment notice' },
    { icon: '🌐', label: 'Language preparation', value: 'Hindi / English', sub: 'Confirm the required language, font and keyboard layout' },
    { icon: '🎯', label: 'Practice accuracy', value: '85%', sub: 'TypingHub target, not a universal recruitment cutoff' },
    { icon: '📄', label: 'Report', value: 'Speed and error analysis', sub: 'Does not establish official marks' },
    { icon: '🏛️', label: 'Recruitment scope', value: 'Post-specific', sub: 'Avoid mixing different advertisements' },
    { icon: '⚙️', label: 'Computer component', value: 'Check your notice', sub: 'Some advertisements add a computer-efficiency task' },
    { icon: '📢', label: 'Latest instructions', value: 'Authority and admit card', sub: 'Later instructions take precedence' }
  ],
  eligiblePosts: {
    title: 'Check the Post Before Practising',
    posts: [
      'Junior Judicial Assistant / Clerk Grade-II: consult the High Court advertisement',
      'District court clerical posts in Rajasthan: check their own recruitment notice',
      'Stenographer or other posts: separate skill-test instructions apply'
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
        { text: 'The duration and language of each typing passage.' },
        { text: 'The Hindi font and keyboard layout to be used, if Hindi typing is required.' },
        { text: 'Whether a separate computer-efficiency or formatting task is part of the test, and how it is evaluated.' }
      ]
    },
    card2: {
      title: 'How to use the 5-minute timer here',
      items: [
        { text: 'Treat each 5-minute run as one attempt and note your speed and error count.' },
        { text: 'If your notice requires both Hindi and English, practise each language separately at first.' },
        { text: 'Once your notice is out, match the session length and language order it describes.' }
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
      { num: 1, title: 'Accuracy first', text: 'Hold your accuracy steady before pushing speed in either language.' },
      { num: 2, title: 'Daily practice', text: '30–45 minutes a day, split between typing and any computer tasks your notice lists.' },
      { num: 3, title: 'Touch typing', text: 'Learn the Hindi layout named in your advertisement thoroughly and do not switch layouts.' },
      { num: 4, title: 'Build a margin', text: 'Practise a little above the speed your notice requires so exam-day nerves do not push you below it.' },
      { num: 5, title: 'Mock tests', text: 'Practise full 5-minute timed sessions regularly.' }
    ],
    col2Title: 'Content & Keyboard Tips',
    col2Tips: [
      { num: 1, title: 'Read ahead', text: 'Train your eyes to read 1–2 words ahead while typing.' },
      { num: 2, title: 'Special characters', text: 'If your Hindi layout uses special key combinations, practise them until they are automatic.' },
      { num: 3, title: 'Rhythm', text: 'Maintain a steady typing rhythm — avoid bursts followed by pauses.' },
      { num: 4, title: 'Word processing', text: 'If your notice includes a computer task, practise paragraph formatting, tables, font styles and margins.' },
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
        { badge: '✗', badgeType: 'warn', text: 'Practising typing speed while ignoring any computer task your notice lists' },
        { badge: '✗', badgeType: 'warn', text: 'Looking at keyboard instead of screen/passage' },
        { badge: '✗', badgeType: 'warn', text: 'Practising on a different Hindi layout from the one your notice names' }
      ]
    },
    card2: {
      title: 'During Test',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Spending too much time correcting minor errors mid-way' },
        { badge: '✗', badgeType: 'warn', text: 'Retyping completed portions unnecessarily' },
        { badge: '✗', badgeType: 'warn', text: 'Not reading the on-screen instructions before starting' }
      ]
    },
    card3: {
      title: 'Mindset Mistakes',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Panicking after making initial errors — composure is key' },
        { badge: '✗', badgeType: 'warn', text: 'Not practising timed sessions before exam day' },
        { badge: '✗', badgeType: 'warn', text: 'Underestimating the importance of posture and hand position' }
      ]
    }
  },
  proTips: {
    title: 'Reading Your 5-Minute Report',
    tips: [
      { num: 1, title: 'Simulate your notice', text: 'Once your advertisement is out, practise the exact session lengths and language order it describes.' },
      { num: 2, title: 'Correction strategy', text: 'Fix obvious large errors as you go and keep the rest of the run steady.' },
      { num: 3, title: 'Compare like with like', text: 'Judge Hindi runs against Hindi and English runs against English; the two rarely move together.' },
      { num: 4, title: 'Know the passage type', text: 'Practise legal text such as orders and judgments, which contain long words, names and section numbers.' },
      { num: 5, title: 'Start slow, finish strong', text: 'Build rhythm in the first 30 seconds, then hold a steady pace for the rest of the session.' }
    ]
  },
  errorEvaluationRules: practiceErrorEvaluation,
  faqs: [
    {
      tag: 'MARKS & MERIT',
      q: 'How is the Rajasthan High Court typing test scored?',
      a: 'The marks, qualifying standard and the way the typing score is used in selection are set by the advertisement for your post and year. TypingHub reports practice speed and accuracy only and does not reproduce the official marks.'
    },
    {
      tag: 'HINDI FONT',
      q: 'Which Hindi font and layout should I practise?',
      a: 'Use the font and keyboard layout named in your advertisement or skill-test instructions. Do not assume a layout from a previous cycle or another website.'
    },
    {
      tag: 'COMPUTER TASK',
      q: 'Is there a computer-efficiency or formatting test?',
      a: 'Some advertisements have included a computer-knowledge or formatting component. Check your notice for whether it applies and how it is evaluated.'
    },
    {
      tag: 'KEYBOARD & KEYS',
      q: 'Is Backspace key allowed during Rajasthan High Court typing test?',
      a: 'The January 2026 instructions for the 2022 joint recruitment allowed Backspace only within the current word; pressing Space locked the preceding word. This practice applies that limit, disables Delete and Enter, and allows retyping from the beginning if time remains. Confirm the instructions for your own recruitment.'
    },
    {
      tag: 'EXAM DURATION',
      q: 'Which duration should I use?',
      a: '5 minutes is the default practice timer here. The 2022 JJA / JA / Clerk Grade-II advertisement set a 5-minute Hindi and a 5-minute English speed paper (25 marks each) and a separate 10-minute efficiency paper (50 marks), with a minimum speed of 8,000 key depressions per hour. Confirm the scheme in your own advertisement.'
    },
    {
      tag: 'EVALUATION RULES',
      q: 'How are marks awarded for typing speed in Rajasthan High Court?',
      a: 'How mistakes are counted is set by your recruitment’s evaluation instructions. The full- and half-weight errors shown here describe the TypingHub practice report only, not an official marking scheme.'
    }
  ],
  relatedTests: [
    { title: 'RSMSSB LDC Test', sub: 'Hindi + English / Rajasthan', path: '/rsmssb-ldc-test' },
    { title: 'Supreme Court JCA', sub: '35 WPM / 3% errors', path: '/supreme-court-jca-test' },
    { title: 'Delhi High Court SPA', sub: '40 WPM / Legal', path: '/delhi-high-court-test' },
    { title: 'Patna High Court Test', sub: '40/30 WPM (reported)', path: '/patna-high-court-test' },
    { title: 'Allahabad High Court', sub: 'Legal text practice', path: '/allahabad-high-court-test' },
    { title: 'Hindi Typing Paragraphs', sub: '10 passages in full', path: '/hindi-typing-paragraph' }
  ],
  disclaimer: {
    "text": "Independent preparation guidance. Duration, languages, marks and any computer-efficiency component are set by each Rajasthan High Court advertisement. Confirm current post-specific instructions on the official website before relying on any figure.",
    "officialUrl": "https://hcraj.nic.in",
    "officialLabel": "hcraj.nic.in — check the current recruitment notice"
  }
};
