import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const biharPoliceData: ExamInfoData = {
  examName: 'Bihar Police Typing Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'pwdAccommodations'],
  ...examUniqueCopy['bihar-police-test'],
  overview: [
    '<strong>Bihar Police typing practice</strong> should begin with the exact post name. Posts such as Steno Assistant Sub-Inspector, data-entry and clerical cadres are recruited through different advertisements (for example by BPSSC or CSBC), and one timer, speed or accuracy threshold cannot represent every post.',
    'For Steno ASI Advt 01/2024, BPSSC required at least 300 words in 10 minutes in each language. The maximum error rates were 5% in Hindi and 10% in English. Hindi shorthand, transcription and the computer knowledge test were assessed separately. TypingHub reports a 10-minute practice session using 30 WPM and 90% accuracy as feedback targets.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Practice duration', value: '10 minutes', sub: 'Default timer on this page' },
    { icon: '⌨️', label: 'Practice speed', value: '30 WPM', sub: 'Tool target; check your recruitment notice' },
    { icon: '🌐', label: 'Language preparation', value: 'English / Hindi', sub: 'Confirm the required language, font and keyboard layout' },
    { icon: '🎯', label: 'Practice accuracy', value: '90%', sub: 'TypingHub target, not a universal recruitment cutoff' },
    { icon: '📄', label: 'Report', value: 'Speed and error analysis', sub: 'Does not establish official marks' },
    { icon: '🏛️', label: 'Recruitment scope', value: 'Post-specific', sub: 'Avoid mixing different advertisements' },
    { icon: '⚙️', label: 'Recruiting body', value: 'Named in your advertisement', sub: 'BPSSC and CSBC posts follow separate notices' },
    { icon: '📢', label: 'Latest instructions', value: 'Authority and admit card', sub: 'Later instructions take precedence' }
  ],
  eligiblePosts: {
    title: 'Check the Post Before Practising',
    posts: [
      'Steno Assistant Sub-Inspector: consult its own skill-test instructions',
      'Data-entry and clerical posts: check the separate recruitment advertisement',
      'Other police cadres: confirm whether a typing test applies at all'
    ],
    footerNote: 'A shared practice tool does not mean all these recruitments use the same selection or marking rules.'
  },
  qualifyingStandards: {
    title: 'Practice Scores and Official Qualification',
    notes: [
      { text: 'Use this page’s speed and accuracy report to find weaknesses in your typing.' },
      { text: 'Use the authority’s notice for qualifying speed in each language, accuracy or error allowance, marks and accommodation conditions.' },
      { text: 'Do not convert practice error counts into an official examination score.', isWarning: true }
    ]
  },
  testPattern: {
    title: 'How to Use This Practice Page',
    card1: {
      title: 'What to confirm in your advertisement',
      items: [
        { text: 'Whether English, Hindi or both are tested, and the duration of each session.' },
        { text: 'Which Hindi font and keyboard layout may be used.' },
        { text: 'The speed and accuracy rule for each language, and whether the test carries marks.' }
      ]
    },
    card2: {
      title: 'How to practise it here',
      items: [
        { text: 'Run a 10-minute session in one language, rest, then a session in the other if your notice requires both.' },
        { text: 'At 30 WPM you need about 300 correct words in 10 minutes.' },
        { text: 'Practise Hindi on the layout named in your notice, not the one you happen to know.' }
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
      { num: 2, title: 'Daily practice', text: '30–45 min daily, covering every language your notice requires.' },
      { num: 3, title: 'Touch typing', text: 'Learn finger placement for the Hindi layout named in your advertisement.' },
      { num: 4, title: 'Build a margin', text: 'Practise a little above the speed your notice requires so exam-day nerves do not push you below it.' },
      { num: 5, title: 'Mock tests', text: 'Practise full 10-minute timed sessions in each language.' }
    ],
    col2Title: 'Content & Keyboard Tips',
    col2Tips: [
      { num: 1, title: 'Read ahead', text: 'Train your eyes to read 1–2 words ahead while typing.' },
      { num: 2, title: 'Hindi matras', text: 'Practise matras and conjunct characters on your chosen layout.' },
      { num: 3, title: 'Rhythm', text: 'Maintain a steady typing rhythm — avoid bursts followed by pauses.' },
      { num: 4, title: 'Familiar content', text: 'Practise with official notices, administrative text and general English.' },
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
        { badge: '✗', badgeType: 'warn', text: 'Practising only English when your notice also requires Hindi' },
        { badge: '✗', badgeType: 'warn', text: 'Looking at keyboard instead of screen/passage' },
        { badge: '✗', badgeType: 'warn', text: 'Switching between Hindi layouts during preparation' }
      ]
    },
    card2: {
      title: 'During Test',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Spending too much time correcting minor errors mid-way' },
        { badge: '✗', badgeType: 'warn', text: 'Retyping completed portions unnecessarily' },
        { badge: '✗', badgeType: 'warn', text: 'Not confirming the selected Hindi input before the test begins' }
      ]
    },
    card3: {
      title: 'Mindset Mistakes',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Panicking after making initial errors — composure is key' },
        { badge: '✗', badgeType: 'warn', text: 'Not practising on your chosen Hindi layout before exam day' },
        { badge: '✗', badgeType: 'warn', text: 'Underestimating the importance of posture and hand position' }
      ]
    }
  },
  proTips: {
    title: 'Reading Your Report for Each Language',
    tips: [
      { num: 1, title: 'Compare like with like', text: 'Judge English against English and Hindi against Hindi; most candidates are slower in Hindi.' },
      { num: 2, title: 'Keep one Hindi layout', text: 'Use the layout named in your notice throughout preparation; switching layouts resets muscle memory.' },
      { num: 3, title: 'Correction strategy', text: 'Fix obvious large errors as you go and keep the rest of the run steady.' },
      { num: 4, title: 'Watch the last minutes', text: 'Errors that cluster near the end of a 10-minute session show fatigue. Add longer sessions before pushing speed.' },
      { num: 5, title: 'Confirm your post', text: 'Different Bihar Police posts are separate recruitments. Practise to the pattern in your own advertisement.' }
    ]
  },
  errorEvaluationRules: practiceErrorEvaluation,
  faqs: [
    {
      tag: 'SPEED WPM',
      q: 'Which speed should I practise for?',
      a: '30 WPM is the TypingHub practice target on this page. The speed required in each language is set by the advertisement for your post; check your notification.'
    },
    {
      tag: 'HINDI FONTS',
      q: 'Which Hindi font and layout should I practise?',
      a: 'Use the font and keyboard layout named in your advertisement or skill-test instructions. Do not assume a layout from a previous cycle or another website.'
    },
    {
      tag: 'ACCURACY',
      q: 'Is 90% accuracy an official cutoff?',
      a: 'It is the configured TypingHub practice target on this page. Do not treat it as an official police cutoff; check your notification.'
    },
    {
      tag: 'KEYBOARD & KEYS',
      q: 'Is Backspace key allowed during Bihar Police typing test?',
      a: 'Whether Backspace and Delete may be used is set by your recruitment’s typing-test instructions, so check them. This TypingHub mock allows Backspace by default so you can practise corrections.'
    },
    {
      tag: 'MERIT & MARKS',
      q: 'Are Bihar Police typing test marks added to final merit list?',
      a: 'It depends on the post and advertisement; check whether your notice treats the typing test as qualifying or marks-bearing.'
    },
    {
      tag: 'EVALUATION RULES',
      q: 'How are mistakes evaluated in Bihar Police typing test?',
      a: 'How mistakes are counted is set by your recruitment’s evaluation instructions. The full- and half-weight errors shown here describe the TypingHub practice report only, not an official marking scheme.'
    }
  ],
  relatedTests: [
    { title: 'UP Police Operator', sub: '30 WPM Eng / 25 WPM Hin', path: '/up-police-test' },
    { title: 'Delhi Police HCM', sub: '25 Marks / Head Constable', path: '/delhi-police-hcm-test' },
    { title: 'UPSSSC JA Test', sub: '25 WPM Hindi / UP', path: '/upsssc-junior-assistant-test' },
    { title: 'Patna High Court Test', sub: '40/30 WPM (reported)', path: '/patna-high-court-test' },
    { title: 'SSC CHSL Test', sub: '35 WPM / LDC, JSA', path: '/ssc-chsl-test' },
    { title: 'Hindi Typing Paragraphs', sub: '10 passages in full', path: '/hindi-typing-paragraph' }
  ],
  disclaimer: {
    text: 'Independent preparation guidance. Duration, languages, Hindi layout, speed, accuracy rules and marks are set by each BPSSC or CSBC advertisement. Confirm current post-specific instructions before relying on any figure.',
    officialUrl: 'https://bpssc.bihar.gov.in',
    officialLabel: 'bpssc.bihar.gov.in — check the current recruitment notice'
  }
};
