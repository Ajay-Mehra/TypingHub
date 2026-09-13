import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const mpCpctData: ExamInfoData = {
  examName: 'MP CPCT Test',
  ...examUniqueCopy['mp-cpct-test'],
  overview: [
    'The <strong>MP CPCT (Computer Proficiency Certification Test)</strong> is mandatory for government jobs in Madhya Pradesh, including Assistant Grade-3, Steno-Typist, Data Entry Operator, and Clerical cadres in state departments.',
    'The score card is officially valid for <strong>7 Years</strong> from the exam date. The test evaluates computer proficiency alongside English typing (min <strong>30 WPM</strong>) and Hindi typing (min <strong>20 WPM</strong> on Mangal font with Inscript / Remington layouts) over <strong>15 minutes</strong> each.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Time Duration', value: '15 Min Eng / 15 Min Hin', sub: 'Separate 15-minute test for each language' },
    { icon: '⌨️', label: 'Minimum Speed', value: '30 WPM (Eng) / 20 WPM (Hin)', sub: 'Net WPM requirement to obtain qualifying certificate' },
    { icon: '🌐', label: 'Hindi Layouts', value: 'Inscript & Remington Gail', sub: 'Mangal Unicode font layout options' },
    { icon: '🏆', label: 'Scorecard Validity', value: '7 Years (MP Govt Order)', sub: 'Valid for 7 years for all MP Govt recruitments' },
    { icon: '💻', label: 'Equipment', value: 'MAP_IT Computers', sub: 'State government designated exam centers' },
    { icon: '📄', label: 'Passage Format', value: 'On-Screen Passage', sub: 'Typed into text box below displayed text' },
    { icon: '🖊️', label: 'Typing Mode', value: 'Touch Typing', sub: 'Net speed formula calculation' },
    { icon: '⚙️', label: 'Certificate Slabs', value: 'Speed-based Percentile', sub: 'Higher WPM yields higher certificate grade' }
  ],
  eligiblePosts: {
    title: 'Posts Requiring MP CPCT Score Card',
    posts: [
      'Assistant Grade-3 (MP Govt Departments)',
      'Steno-Typist & Stenographer',
      'Data Entry Operator (DEO)',
      'Court Reader & Junior Assistant',
      'Patwari & Revenue Staff',
      'MP State Secretariat Clerks'
    ],
    footerNote: 'MP CPCT score card is mandatory for all MP state recruitment notifications issued by MPPEB / ESB / High Court.'
  },
  qualifyingStandards: {
    title: 'Eligibility & Qualifying Standards',
    tableHeaders: ['Language / Section', 'Minimum Qualifying Net Speed', 'Status'],
    tableRows: [
      { category: 'English Typing', requirement: 'Minimum 30 Net WPM', statusBadge: { text: 'Qualifying Standard', type: 'green' } },
      { category: 'Hindi Typing (Inscript)', requirement: 'Minimum 20 Net WPM', statusBadge: { text: 'Qualifying Standard', type: 'green' } },
      { category: 'Hindi Typing (Remington)', requirement: 'Minimum 20 Net WPM', statusBadge: { text: 'Qualifying Standard', type: 'green' } },
      { category: 'Computer Proficiency', requirement: 'Minimum 50% Marks (38/75)', statusBadge: { text: 'Qualifying Standard', type: 'blue' } },
      { category: 'Scorecard Validity', requirement: '7 Years from Exam Date', statusBadge: { text: '7-Year Valid', type: 'yellow' } }
    ],
    tableFooter: 'Net speed is calculated after deducting errors. Qualifying both computer theory and typing yields full CPCT Certificate.',
    notes: [
      { text: 'Score card is valid for 7 years from exam date as per MP GAD order dated 17.09.2021', isWarning: false },
      { text: 'Candidates can qualify in English only, Hindi only, or both typing sections', isWarning: false },
      { text: 'Candidates can use remaining time to review and correct mistakes with Backspace', isWarning: false },
      { text: 'Higher net typing speed increases certificate grade for competitive postings', isWarning: false },
      { text: 'Computer theory test requires minimum 38 out of 75 marks (50%) to qualify', isWarning: true },
      { text: 'Failing computer theory invalidates typing score for jobs requiring full certificate', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Test Pattern — How MP CPCT Test is Conducted',
    card1: {
      title: 'Step-by-Step Process',
      items: [
        { badge: '1', badgeType: 'info', text: 'Candidate is seated at a MAP_IT designated computer terminal' },
        { badge: '2', badgeType: 'info', text: 'Login credentials and password are provided by invigilator' },
        { badge: '3', badgeType: 'info', text: 'Computer proficiency theory test (75 MCQ questions) in 75 minutes' },
        { badge: '4', badgeType: 'info', text: 'English typing test (15 minutes) on screen displayed text' },
        { badge: '5', badgeType: 'info', text: 'Hindi typing test (15 minutes) using selected layout (Inscript / Remington)' },
        { badge: '6', badgeType: 'info', text: 'Software evaluates net typing WPM and publishes score card valid for 7 years' }
      ]
    },
    card2: {
      title: 'Software & Error Handling',
      items: [
        { badge: 'i', badgeType: 'info', text: 'MAP_IT uses official online computer-based evaluation software' },
        { badge: '✓', badgeType: 'ok', text: 'Backspace and delete keys are allowed to correct errors during test' },
        { badge: '✓', badgeType: 'ok', text: 'After completing passage, remaining time can be used for proofreading' },
        { badge: '✗', badgeType: 'warn', text: 'Candidates cannot retype completed text once 15-minute timer expires' },
        { badge: 'i', badgeType: 'info', text: 'Both typed text and mistakes are evaluated automatically by algorithm' },
        { badge: 'i', badgeType: 'info', text: 'Score card with WPM breakdown is available for download online' }
      ]
    }
  },
  guidelines: {
    title: 'Important Guidelines',
    card1: {
      title: '✅ What is Allowed',
      items: [
        { badge: '✓', badgeType: 'ok', text: 'Using Backspace / Delete to correct mistakes during the test' },
        { badge: '✓', badgeType: 'ok', text: 'Using remaining time after completing passage for proofreading' },
        { badge: '✓', badgeType: 'ok', text: 'Requesting invigilator help for login or technical issues' },
        { badge: '✓', badgeType: 'ok', text: 'Selecting Hindi layout (Inscript or Remington Gail) during application' },
        { badge: '✓', badgeType: 'ok', text: 'Taking a short practice trial session before actual test starts' }
      ]
    },
    card2: {
      title: '❌ What is NOT Allowed',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Using personal laptops, keyboards, or external devices' },
        { badge: '✗', badgeType: 'warn', text: 'Switching keyboard layout during the test session' },
        { badge: '✗', badgeType: 'warn', text: 'Talking or communicating with other candidates during the test' },
        { badge: '✗', badgeType: 'warn', text: 'Using mobile phones or electronic devices in the test hall' },
        { badge: '✗', badgeType: 'warn', text: 'Leaving the seat without invigilator permission' }
      ]
    }
  },
  preparationTips: {
    title: 'Preparation Tips & Strategy',
    col1Title: 'Speed & Accuracy Strategy',
    col1Tips: [
      { num: 1, title: 'Accuracy first', text: 'Aim for 95%+ accuracy to maximize net WPM calculation' },
      { num: 2, title: 'Daily practice', text: '30–45 min daily is more effective than occasional long sessions' },
      { num: 3, title: 'Touch typing', text: 'Learn home row position for Mangal Hindi and English layouts' },
      { num: 4, title: 'Target speed', text: 'Aim for 40 WPM Eng / 30 WPM Hin for comfortable qualification' },
      { num: 5, title: 'Mock tests', text: 'Practice full 15-minute timed sessions regularly' }
    ],
    col2Title: 'Content & Keyboard Tips',
    col2Tips: [
      { num: 1, title: 'Read ahead', text: 'Train your eyes to read 1–2 words ahead while typing' },
      { num: 2, title: 'Hindi Matras', text: 'Practice Mangal Inscript / Remington Gail matras and half letters' },
      { num: 3, title: 'Rhythm', text: 'Maintain a steady typing rhythm — avoid bursts followed by pauses' },
      { num: 4, title: 'Familiar content', text: 'Practice with government-style passages — similar to actual CPCT content' },
      { num: 5, title: 'Error correction', text: 'Practice using Backspace efficiently without breaking rhythm' }
    ]
  },
  testDayInstructions: {
    title: 'Test Day Instructions',
    card1: {
      title: 'Before the Test',
      items: [
        { badge: '✓', badgeType: 'ok', text: 'Arrive at least 30 minutes early — late entry may not be permitted' },
        { badge: '✓', badgeType: 'ok', text: 'Carry Admit Card, original photo ID (Aadhaar / PAN / Passport), and recent photo' },
        { badge: '✓', badgeType: 'ok', text: 'Carry all relevant disability / category certificates if applicable' },
        { badge: '✓', badgeType: 'ok', text: 'Do light finger warm-up exercises before entering the hall' },
        { badge: '✗', badgeType: 'warn', text: 'Do not carry mobile phones, smart watches, or electronic gadgets' }
      ]
    },
    card2: {
      title: 'During the Test',
      items: [
        { badge: '✓', badgeType: 'ok', text: 'Verify your personal details on screen carefully before clicking CONFIRM' },
        { badge: '✓', badgeType: 'ok', text: 'Maintain proper posture — feet flat, back straight, wrists relaxed' },
        { badge: '✓', badgeType: 'ok', text: 'Type continuously — use remaining time to fix errors after completing passage' },
        { badge: '✓', badgeType: 'ok', text: 'Do not panic if you make errors — stay focused on rhythm and accuracy' },
        { badge: '✗', badgeType: 'warn', text: 'Do not retype the entire passage — it wastes time unnecessarily' }
      ]
    }
  },
  pwdAccommodations: {
    title: 'PWD & Special Accommodations',
    card1: {
      title: 'Orthopedically Handicapped (OH)',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Compensatory time provided for candidates submitting medical incapacity certificate' },
        { badge: '✓', badgeType: 'ok', text: 'Exemption must be claimed during application stage for MAP_IT verification' },
        { badge: 'i', badgeType: 'info', text: 'Error limit: PwBD candidates get relaxed net speed thresholds' }
      ]
    },
    card2: {
      title: 'Other PwBD Categories',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Extra time: PwBD candidates eligible for scribe get 5 additional minutes per test' },
        { badge: 'i', badgeType: 'info', text: 'Passage readers provided for VH candidates during CPCT test' },
        { badge: '✓', badgeType: 'ok', text: 'All PwBD accommodations must be pre-approved during application stage' }
      ]
    }
  },
  commonMistakes: {
    title: 'Common Mistakes to Avoid',
    card1: {
      title: 'During Practice',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Practicing only for speed without focusing on accuracy' },
        { badge: '✗', badgeType: 'warn', text: 'Looking at keyboard instead of screen/passage' },
        { badge: '✗', badgeType: 'warn', text: 'Confusing Remington Gail with Inscript layout during practice' }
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
        { badge: '✗', badgeType: 'warn', text: 'Not practicing on Mangal font before exam day' },
        { badge: '✗', badgeType: 'warn', text: 'Underestimating the importance of posture and hand position' }
      ]
    }
  },
  proTips: {
    title: 'Pro Tips for Success',
    tips: [
      { num: 1, title: 'Simulate exam conditions', text: "Practice with 15-min timed tests on Mangal font — don't just do casual drills" },
      { num: 2, title: 'Know score card validity', text: 'CPCT score card is valid for 7 years — qualifying with high WPM opens 7 years of MP jobs' },
      { num: 3, title: 'Correction strategy', text: 'Fix obvious large errors mid-passage — correct rest at end with remaining time' },
      { num: 4, title: 'Consistent WPM target', text: 'Achieving 40 WPM Eng / 30 WPM Hin earns top CPCT score card grade' },
      { num: 5, title: 'Know the passage type', text: 'CPCT passages consist of general administrative and Hindi official content' },
      { num: 6, title: 'Start slow, finish strong', text: 'Build rhythm in first 2 minutes, then maintain steady pace through remaining 13 minutes' }
    ]
  },
  errorEvaluationRules: {
    title: 'Official MP CPCT Error Evaluation Rules (Full vs Half Mistakes)',
    card1: {
      title: '🔴 Full Mistakes (1.0 Error Penalty)',
      items: [
        { badge: '1.0', badgeType: 'warn', highlight: 'Omission of Word / Figure', text: 'Missing a complete word or number from printed passage.' },
        { badge: '1.0', badgeType: 'warn', highlight: 'Substitution of Word', text: 'Typing an incorrect word or wrong number instead of given text.' },
        { badge: '1.0', badgeType: 'warn', highlight: 'Addition of Word', text: 'Typing an extra word or figure not present in printed passage.' },
        { badge: '1.0', badgeType: 'warn', highlight: 'Repetition of Words', text: 'Typing the same word or group of words twice consecutively.' },
        { badge: '1.0', badgeType: 'warn', highlight: 'Incomplete Paragraph', text: 'Leaving out an entire line or major fragment of text.' }
      ]
    },
    card2: {
      title: '🟡 Half Mistakes (0.5 Error Penalty)',
      items: [
        { badge: '0.5', badgeType: 'info', highlight: 'Spacing Errors', text: 'Missing space between words or adding space inside a word.' },
        { badge: '0.5', badgeType: 'info', highlight: 'Capitalization Errors', text: 'Small letter instead of capital, or capital letter inside a word.' },
        { badge: '0.5', badgeType: 'info', highlight: 'Punctuation Errors', text: 'Missing, wrong, or extra punctuation marks (comma, period, quote).' },
        { badge: '0.5', badgeType: 'info', highlight: 'Spelling Errors', text: 'Typing a wrong letter, missing letter, or extra letter in a word.' },
        { badge: '0.5', badgeType: 'info', highlight: 'Transposition of Words', text: 'Swapping or reversing the sequence/order of two adjacent words.' }
      ]
    }
  },
  faqs: [
    {
      tag: 'VALIDITY 7 YRS',
      q: 'How long is the MP CPCT score card valid?',
      a: 'The MP CPCT score card is valid for 7 Years from the date of the exam as per MP Government GAD Order. It can be used for all state clerk & DEO recruitments.'
    },
    {
      tag: 'SPEED WPM',
      q: 'What is the minimum typing speed required to pass MP CPCT?',
      a: 'The minimum qualifying speed is 30 WPM for English typing and 20 WPM for Hindi typing (conducted for 15 minutes each).'
    },
    {
      tag: 'HINDI LAYOUT',
      q: 'Which Hindi font and keyboard layouts are used in MP CPCT?',
      a: 'MP CPCT uses Mangal Unicode font. Candidates can choose between Inscript layout or Remington Gail layout at the time of application.'
    },
    {
      tag: 'KEYBOARD & KEYS',
      q: 'Is Backspace key allowed in MP CPCT typing test?',
      a: 'Yes, Backspace and Delete keys are fully allowed during both English and Hindi typing sessions.'
    },
    {
      tag: 'THEORY TEST',
      q: 'Is passing the computer theory section compulsory?',
      a: 'Yes, candidates must score minimum 50% (38 out of 75 marks) in the computer proficiency theory test to obtain the full CPCT Certificate.'
    },
    {
      tag: 'EVALUATION RULES',
      q: 'How is net typing speed calculated in MP CPCT?',
      a: 'Net speed is calculated by deducting wrong words from total gross words typed over 15 minutes. Software generates the final certified net WPM.'
    }
  ],
  relatedTests: [
    { title: 'MP High Court Test', sub: '30 WPM / Assistant', path: '/mp-high-court-test' },
    { title: 'SSC CGL DEST', sub: '2000 KDPH / Govt', path: '/ssc-cgl-test' },
    { title: 'RSMSSB LDC Test', sub: '100 Marks / Rajasthan', path: '/rsmssb-ldc-test' },
    { title: 'UPSSSC JA Test', sub: '25 WPM / Kruti Dev', path: '/upsssc-ja-test' },
    { title: 'Supreme Court JCA', sub: '35 WPM / Legal', path: '/supreme-court-jca-test' }
  ],
  disclaimer: {
    text: 'Exam rules, validity terms, and software layouts are subject to change with each cycle. This page provides general guidance based on official MP CPCT rulebooks and GAD notifications.',
    officialUrl: 'https://cpct.mp.gov.in',
    officialLabel: 'cpct.mp.gov.in'
  }
};
