import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const aiimsCrcData: ExamInfoData = {
  examName: 'AIIMS CRE Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'commonMistakes', 'pwdAccommodations'],
  ...examUniqueCopy['aiims-crc-test'],
  overview: [
    '<strong>AIIMS typing practice</strong> on this page uses a 10-minute session on administrative and medical-office text. Clerical posts filled through the AIIMS Common Recruitment Examination, such as Junior Administrative Assistant / LDC, have included a typing skill test, but each advertisement sets its own rules.',
    'Recent AIIMS notices have used about 35 WPM in English or 30 WPM in Hindi; marks, accuracy limits and duration vary by advertisement — check your notification. The 35 WPM and 95% accuracy settings on this tool are TypingHub practice targets, and TypingHub does not reproduce the official evaluation method.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Practice duration', value: '10 minutes', sub: 'Default timer on this page' },
    { icon: '⌨️', label: 'Practice speed', value: '35 WPM', sub: 'Tool target; check your recruitment notice' },
    { icon: '🌐', label: 'Language preparation', value: 'English / Hindi', sub: 'Confirm the language option and keyboard layout' },
    { icon: '🎯', label: 'Practice accuracy', value: '95%', sub: 'TypingHub target, not a universal recruitment cutoff' },
    { icon: '📄', label: 'Report', value: 'Speed and error analysis', sub: 'Does not establish official marks' },
    { icon: '🏛️', label: 'Recruitment scope', value: 'Post-specific', sub: 'Avoid mixing different advertisements' },
    { icon: '⚙️', label: 'Conducting body', value: 'Named in your advertisement', sub: 'Check which AIIMS or agency runs the skill test' },
    { icon: '📢', label: 'Latest instructions', value: 'Authority and admit card', sub: 'Later instructions take precedence' }
  ],
  eligiblePosts: {
    title: 'Check the Post Before Practising',
    posts: [
      'Junior Administrative Assistant / LDC: consult the CRE advertisement for your cycle',
      'Data-entry or stenographer posts: separate skill-test instructions apply',
      'Institute-level recruitments: check the individual AIIMS notice'
    ],
    footerNote: 'A shared practice tool does not mean all these recruitments use the same selection or marking rules.'
  },
  qualifyingStandards: {
    title: 'Practice Scores and Official Qualification',
    notes: [
      { text: 'Use this page’s speed and accuracy report to find weaknesses in your typing.' },
      { text: 'Use the AIIMS advertisement for qualifying speed, how speed is measured, error allowance, whether the test is qualifying, and accommodation conditions.' },
      { text: 'Do not convert practice error counts into an official examination score.', isWarning: true }
    ]
  },
  testPattern: {
    title: 'How to Use This Practice Page',
    card1: {
      title: 'What to confirm in your advertisement',
      items: [
        { text: 'The speed required in your chosen language and whether it is stated in WPM or key depressions per hour.' },
        { text: 'The duration of the skill test and how errors are treated.' },
        { text: 'Whether the skill test is qualifying only for your post.' }
      ]
    },
    card2: {
      title: 'How to use the 10-minute timer here',
      items: [
        { text: 'At 35 WPM you need about 350 correct words in 10 minutes.' },
        { text: 'At the 5-minute mark you should be past the halfway point of that target.' },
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
      { num: 2, title: 'Medical terminology', text: 'Practise hospital and administrative vocabulary along with numbers.' },
      { num: 3, title: 'Rhythm', text: 'Maintain a steady typing rhythm — avoid bursts followed by pauses.' },
      { num: 4, title: 'Familiar content', text: 'Practise with office notices, circulars and general text.' },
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
        { badge: '✗', badgeType: 'warn', text: 'Skipping medical terms and special characters during practice' }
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
        { badge: '✗', badgeType: 'warn', text: 'Not practising on administrative passages before exam day' },
        { badge: '✗', badgeType: 'warn', text: 'Underestimating the importance of posture and hand position' }
      ]
    }
  },
  proTips: {
    title: 'Reading Your 10-Minute Report',
    tips: [
      { num: 1, title: 'Simulate your notice', text: 'Once your advertisement is out, practise the exact duration and language it describes.' },
      { num: 2, title: 'Build headroom', text: 'Errors pull your net speed down, so aim to type comfortably above the speed your notice requires.' },
      { num: 3, title: 'Correction strategy', text: 'Fix obvious large errors as you go and keep the rest of the run steady.' },
      { num: 4, title: 'Know the passage type', text: 'Practise administrative notices and office text that include numbers, dates and designations.' },
      { num: 5, title: 'Start slow, finish strong', text: 'Build rhythm in the first 1–2 minutes, then hold a steady pace for the rest of the session.' }
    ]
  },
  errorEvaluationRules: practiceErrorEvaluation,
  faqs: [
    {
      tag: 'SPEED WPM',
      q: 'What typing speed should I prepare for AIIMS clerical posts?',
      a: 'Recent AIIMS notices have used about 35 WPM in English or 30 WPM in Hindi, but the requirement, duration and evaluation can vary by advertisement — check your notification.'
    },
    {
      tag: 'EXAM BODY',
      q: 'Who conducts the AIIMS typing skill test?',
      a: 'The conducting institute or agency is named in your advertisement and admit card. Check those documents rather than relying on a previous cycle.'
    },
    {
      tag: 'KEYBOARD & KEYS',
      q: 'Is Backspace key allowed during AIIMS CRE typing test?',
      a: 'Whether Backspace and Delete may be used is set by your recruitment’s typing-test instructions, so check them. This TypingHub mock allows Backspace by default so you can practise corrections.'
    },
    {
      tag: 'MERIT & MARKS',
      q: 'Are AIIMS typing test marks added to the final merit list?',
      a: 'Whether the skill test is qualifying only is stated in your advertisement; check your notification for your post.'
    },
    {
      tag: 'ACCURACY',
      q: 'Is 95% accuracy an official cutoff?',
      a: 'It is the configured TypingHub practice target on this page. Do not treat it as an official AIIMS cutoff; check your notification.'
    },
    {
      tag: 'EVALUATION RULES',
      q: 'How are mistakes evaluated in AIIMS CRE typing test?',
      a: 'How mistakes are counted is set by your recruitment’s evaluation instructions. The full- and half-weight errors shown here describe the TypingHub practice report only, not an official marking scheme.'
    }
  ],
  relatedTests: [
    { title: 'EPFO SSA Test', sub: '10,500 KDPH / NTA', path: '/epfo-ssa-test' },
    { title: 'KVS JSA Test', sub: '35 WPM / 10 Min', path: '/kvs-nvs-test' },
    { title: 'SSC CHSL Test', sub: '35 WPM / LDC, JSA', path: '/ssc-chsl-test' },
    { title: 'Delhi Police HCM', sub: '25 Marks / Head Constable', path: '/delhi-police-hcm-test' },
    { title: 'Junior Assistant Test', sub: '30 WPM / 10 Min', path: '/junior-assistant-test' },
    { title: 'WPM Calculator', sub: 'Net WPM with mistakes', path: '/wpm-calculator' }
  ],
  disclaimer: {
    text: 'Independent preparation guidance. Speed, duration, evaluation and whether the skill test is qualifying are set by each AIIMS advertisement. Confirm current post-specific instructions before relying on any figure.',
    officialUrl: 'https://aiimsexams.ac.in',
    officialLabel: 'aiimsexams.ac.in — check the current recruitment notice'
  }
};
