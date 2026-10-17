import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const bombayHighCourtData: ExamInfoData = {
  examName: 'Bombay High Court Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'commonMistakes', 'pwdAccommodations'],
  ...examUniqueCopy['bombay-high-court-test'],
  overview: [
    "<strong>Bombay High Court Clerk typing practice</strong> on this page uses a 10-minute session on legal text. Under the Clerk advertisement dated 8 December 2025 (1,332 posts across the Principal Seat and the Nagpur and Aurangabad Benches), the typing test is in English on computer only: a 400-word passage in 10 minutes, 20 marks, with a minimum of 10. It comes after a 90-mark screening test and before a 40-mark viva-voce.",
    "Applicants must already hold a 40 w.p.m. English typing certificate, so this page sets a 40 WPM practice target with 90% accuracy. News reports say the 16 August 2026 typing test was cancelled by a notice dated 29 August 2026; no re-test date had been announced by 17 October 2026. Stenographer and district-court posts publish their own skill rules. TypingHub does not reproduce the official marking system."
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Clerk typing test', value: '10 minutes', sub: '400-word passage, typed on computer' },
    { icon: '⌨️', label: 'Practice speed', value: '40 WPM', sub: 'Applicants must already hold a 40 w.p.m. English certificate' },
    { icon: '🌐', label: 'Typing language', value: 'English only', sub: 'Marathi is a screening-test section, not a typing test' },
    { icon: '🏆', label: 'Typing marks', value: '20 (minimum 10)', sub: 'Failing the typing test ends candidature' },
    { icon: '🎯', label: 'Practice accuracy', value: '90%', sub: 'TypingHub target, not an official cutoff' },
    { icon: '🏛️', label: 'Selection stages', value: 'Screening 90 / Typing 20 / Viva 40', sub: 'Clerk advertisement dated 8 December 2025' },
    { icon: '⚙️', label: 'Speed measure', value: 'Practice net WPM', sub: 'TypingHub calculation, not the official formula' },
    { icon: '📢', label: 'Test status', value: 'Re-test date awaited', sub: '16 Aug 2026 test reported cancelled; check bombayhighcourt.nic.in' }
  ],
  eligiblePosts: {
    title: 'Check the Post Before Practising',
    posts: [
      'Clerk (Principal Seat, Nagpur and Aurangabad Benches): English typing test, 400 words in 10 minutes',
      'Stenographer (Higher / Lower Grade): separate skill-test instructions apply',
      'District court clerical posts in Maharashtra: check their own notice'
    ],
    footerNote: 'A shared practice tool does not mean all these recruitments use the same selection or marking rules.'
  },
  qualifyingStandards: {
    title: 'Practice Scores and Official Qualification',
    notes: [
      { text: 'The Clerk typing test is 20 marks with a minimum of 10, counted with the screening test (90 marks, minimum 45) and viva-voce (40 marks).' },
      { text: 'Use this page’s speed and accuracy report to find weaknesses in your typing.' },
      { text: 'Do not convert practice error counts into an official examination score.', isWarning: true }
    ]
  },
  testPattern: {
    title: 'How to Use This Practice Page',
    card1: {
      title: 'What the Clerk advertisement sets',
      items: [
        { text: 'A 400-word English passage typed on computer in 10 minutes.' },
        { text: 'The typing test carries 20 marks with a minimum of 10; failing it ends candidature.' },
        { text: 'Check later notices for the re-test schedule and venue instructions.' }
      ]
    },
    card2: {
      title: 'How to use the 10-minute timer here',
      items: [
        { text: 'Treat finishing the passage inside the timer as the first goal, then reduce errors.' },
        { text: 'At the 5-minute mark you should be past 200 words to finish a 400-word passage.' },
        { text: 'Practise names, dates and section numbers, which slow most candidates down.' }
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
      { num: 3, title: 'Touch typing', text: 'Learn home-row positions so you can read the passage without looking at the keys.' },
      { num: 4, title: 'Build a margin', text: 'Practise a little above 40 WPM so exam-day nerves do not push you below it.' },
      { num: 5, title: 'Mock tests', text: 'Practise full 10-minute timed sessions regularly.' }
    ],
    col2Title: 'Content & Keyboard Tips',
    col2Tips: [
      { num: 1, title: 'Read ahead', text: 'Train your eyes to read 1–2 words ahead while typing.' },
      { num: 2, title: 'Legal punctuation', text: 'Practise commas, brackets, full stops and capital letters as they appear in court orders.' },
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
        { badge: '✗', badgeType: 'warn', text: 'Skipping punctuation and special characters during practice' }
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
      { num: 1, title: 'Simulate the Clerk test', text: 'Practise full 10-minute English sessions and check whether you finish about 400 words.' },
      { num: 2, title: 'Split the session in two', text: 'Compare the words typed in the first and second five minutes. A large drop means you should train stamina before speed.' },
      { num: 3, title: 'Correction strategy', text: 'Fix obvious large errors as you go and keep the rest of the run steady.' },
      { num: 4, title: 'Know the passage type', text: 'Practise court orders, petitions and judgments, which contain long words, names and section numbers.' },
      { num: 5, title: 'Start slow, finish strong', text: 'Build rhythm in the first 1–2 minutes, then hold a steady pace for the rest of the session.' }
    ]
  },
  errorEvaluationRules: practiceErrorEvaluation,
  faqs: [
    {
      tag: 'MARATHI',
      q: 'Is there a Marathi typing test for Bombay High Court Clerk?',
      a: 'No. Under the advertisement dated 8 December 2025 the Clerk typing test is in English on computer only. Marathi is a 10-mark section of the screening test, and candidates must be able to speak, read and write Marathi. Stenographer and district-court posts publish their own skill rules.'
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
    "text": "Independent preparation guidance. Clerk figures follow the High Court of Judicature at Bombay advertisement for the post of Clerk dated 8 December 2025. The cancellation of the 16 August 2026 typing test is from news reports. Stenographer and district court posts publish their own rules. Confirm current instructions on the official website before relying on any figure.",
    "officialUrl": "https://bombayhighcourt.nic.in",
    "officialLabel": "bombayhighcourt.nic.in — check the current recruitment notice"
  }
};
