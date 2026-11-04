import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const delhiHighCourtData: ExamInfoData = {
  examName: 'Delhi High Court Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'commonMistakes', 'pwdAccommodations'],
  ...examUniqueCopy['delhi-high-court-test'],
  overview: [
    'The <strong>Delhi High Court English typing test</strong> is a qualifying stage in recruitments such as Junior Judicial Assistant (JJA) / Restorer and Senior Personal Assistant (SPA) / Personal Assistant (PA).',
    'The JJA/Restorer (Open) Exam 2026 notice sets <strong>35 WPM</strong> in <strong>10 minutes</strong>, with speed counted as characters with space and mistakes allowed up to <strong>3%</strong>. The SPA & PA (Open) Exams 2026 circular sets <strong>40 WPM</strong> in <strong>10 minutes</strong>, also counted as characters with space, with up to <strong>3%</strong> mistakes as a qualifying Stage-I; SPA and PA candidates also take a shorthand test.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Time Duration', value: '10 Minutes', sub: 'Fixed 10-minute computer-based court typing test' },
    { icon: '⌨️', label: 'Minimum Speed', value: '40 WPM (SPA/PA) / 35 WPM (JJA)', sub: '40 WPM for SPA/PA; 35 WPM for JJA/Restorer' },
    { icon: '🌐', label: 'Language', value: 'English', sub: 'English typing test in the 2026 notices' },
    { icon: '🏆', label: 'Nature of Test', value: 'Qualifying', sub: 'Qualifying for JJA/Restorer, SPA and PA in the 2026 notices' },
    { icon: '📝', label: 'Shorthand (SPA/PA)', value: 'Separate test', sub: 'SPA 110 WPM; PA 100 WPM, per the 2026 circular' },
    { icon: '🖊️', label: 'Typing Mode', value: 'Touch Typing', sub: 'Strict legal formatting & punctuation accuracy' },
    { icon: '⚙️', label: 'Mistake Allowance', value: 'Up to 3%', sub: 'As stated in the 2026 notices' }
  ],
  eligiblePosts: {
    title: 'Posts Requiring Delhi High Court Skill Test',
    posts: [
      'Senior Personal Assistant (SPA)',
      'Personal Assistant (PA)',
      'Junior Judicial Assistant (JJA)',
      'Restorer'
    ],
    footerNote: 'JJA/Restorer and SPA/PA are recruited through separate notices. Check the notice for the post you are applying for.'
  },
  qualifyingStandards: {
    title: 'Eligibility & Qualifying Standards',
    tableHeaders: ['Post', 'English Typing (10 min)', 'Mistakes Allowed'],
    tableRows: [
      { category: 'Senior Personal Assistant (SPA)', requirement: '40 WPM (characters with space), qualifying (Stage-I)', statusBadge: { text: 'Up to 3%', type: 'green' } },
      { category: 'Personal Assistant (PA)', requirement: '40 WPM (characters with space), qualifying (Stage-I)', statusBadge: { text: 'Up to 3%', type: 'green' } },
      { category: 'Junior Judicial Assistant (JJA) / Restorer', requirement: '35 WPM (characters with space), qualifying (Stage-III)', statusBadge: { text: 'Up to 3%', type: 'yellow' } }
    ],
    tableFooter: 'Sources: JJA/Restorer (Open) Exam 2026 notice (Jan 2026) and SPA & PA (Open) Exams 2026 circular (Sep 2026). Standards can change between cycles.',
    notes: [
      { text: 'The typing test is qualifying in both 2026 notices', isWarning: false },
      { text: 'SPA and PA marks come from the shorthand test (SPA 110 WPM, 120 marks; PA 100 WPM, 110 marks), descriptive test and interview, per the 2026 circular', isWarning: false },
      { text: 'For JJA/Restorer and SPA/PA, speed is counted as characters with space', isWarning: false },
      { text: 'Check your notice for how mistakes are counted and for every later stage', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Test Pattern — What the 2026 Notices Say',
    card1: {
      title: 'JJA / Restorer (Open) Exam 2026',
      items: [
        { badge: '1', badgeType: 'info', text: 'English typing test of 10 minutes' },
        { badge: '2', badgeType: 'info', text: 'Minimum 35 WPM, counted as characters with space' },
        { badge: '3', badgeType: 'info', text: '3% of words typed, with the half-step rounding specified in the notice' },
        { badge: '4', badgeType: 'info', text: 'Qualifying in nature (Stage-III)' }
      ]
    },
    card2: {
      title: 'SPA & PA (Open) Exams 2026',
      items: [
        { badge: '1', badgeType: 'info', text: 'Stage-I: English typing, 10 minutes, 40 WPM (characters with space), up to 3% mistakes — qualifying' },
        { badge: '2', badgeType: 'info', text: 'Shorthand test: SPA 110 WPM (120 marks); PA 100 WPM (110 marks)' },
        { badge: '3', badgeType: 'info', text: 'Descriptive test and interview follow, as set out in the circular' },
        { badge: 'i', badgeType: 'info', text: 'Check the circular for test-day procedure and evaluation details' }
      ]
    }
  },
  guidelines: {
    title: 'Important Guidelines',
    card1: {
      title: '✅ What is Allowed',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Follow your typing-test instructions for Backspace, Delete and editing earlier words' },
        { badge: '✓', badgeType: 'ok', text: 'Requesting invigilator help for login or technical issues' },
        { badge: '✓', badgeType: 'ok', text: 'Any PwBD facility only as permitted by the notice for your post' },
        { badge: '✓', badgeType: 'ok', text: 'Taking a short practice trial session before actual test starts' }
      ]
    },
    card2: {
      title: '❌ What is NOT Allowed',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Using personal laptops, keyboards, or external devices' },
        { badge: '✗', badgeType: 'warn', text: 'Switching keyboard layout or using special software' },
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
      { num: 1, title: 'Accuracy first', text: 'Aim for 98%+ accuracy to safely stay within the strict 3% error limit' },
      { num: 2, title: 'Daily practice', text: '30–45 min daily is more effective than occasional long sessions' },
      { num: 3, title: 'Touch typing', text: 'Learn home row position and avoid looking at the keyboard' },
      { num: 4, title: 'Target speed', text: 'Aim for 50 WPM to comfortably qualify under 40 WPM pressure' },
      { num: 5, title: 'Mock tests', text: 'Practice full 10-minute timed sessions regularly' }
    ],
    col2Title: 'Content & Keyboard Tips',
    col2Tips: [
      { num: 1, title: 'Read ahead', text: 'Train your eyes to read 1–2 words ahead while typing' },
      { num: 2, title: 'Legal Terminology', text: 'Practise legal-style terms, citations and section numbers' },
      { num: 3, title: 'Rhythm', text: 'Maintain a steady typing rhythm — avoid bursts followed by pauses' },
      { num: 4, title: 'Varied content', text: 'Mix formal English passages, including legal-style text, into your practice' },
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
        { badge: 'i', badgeType: 'info', text: 'SPA/PA: the 2026 circular states there is no provision for scribe or compensatory time in any part or stage' },
        { badge: '✓', badgeType: 'ok', text: 'JJA/Restorer: check the 2026 notice for any PwBD facilities' }
      ]
    },
    card2: {
      title: 'Other PwBD Categories',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Do not assume extra time or a scribe for the typing test' },
        { badge: '✓', badgeType: 'ok', text: 'Follow the notice for your post on certificates and any facilities' }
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
        { badge: '✗', badgeType: 'warn', text: 'Practising only easy text before exam day' },
        { badge: '✗', badgeType: 'warn', text: 'Underestimating the importance of posture and hand position' }
      ]
    }
  },
  proTips: {
    title: 'Pro Tips for Success',
    tips: [
      { num: 1, title: 'Build up to timed practice', text: 'Start with plain English to build rhythm, then practise formal and legal passages in the 10-minute format' },
      { num: 2, title: '3% mistake allowance', text: 'The 2026 notices allow up to 3% mistakes, so keep accuracy well above 97% in practice' },
      { num: 3, title: 'Correction strategy', text: 'Practise spotting errors before pressing Space. Follow your exam instructions for editing earlier words' },
      { num: 4, title: 'Consistent WPM target', text: 'Aim for 50 WPM to comfortably qualify under 40 WPM SPA requirement' },
      { num: 5, title: 'Broad practice', text: 'Practise varied formal English with punctuation, numbers and capitalisation' },
      { num: 6, title: 'Start slow, finish strong', text: 'Build rhythm in first 1–2 minutes, then maintain steady pace through remaining 8 minutes' }
    ]
  },
  errorEvaluationRules: practiceErrorEvaluation,
  faqs: [
    {
      tag: 'SPEED WPM',
      q: 'What is the required typing speed for Delhi High Court posts?',
      a: 'Per the 2026 notices: 40 WPM in English for Senior Personal Assistant (SPA) and Personal Assistant (PA), and 35 WPM in English for Junior Judicial Assistant (JJA) / Restorer, each over 10 minutes and counted as characters with space.'
    },
    {
      tag: 'ERROR LIMIT',
      q: 'What is the maximum permissible error limit for Delhi High Court test?',
      a: 'Both 2026 notices allow mistakes up to 3%. Check your notice for how mistakes are counted.'
    },
    {
      tag: 'PASSAGE CONTENT',
      q: 'What type of passages are given in Delhi High Court typing test?',
      a: 'The notices describe an English typing test without detailing the passage. Practising varied formal English, including legal-style text, is a sensible preparation.'
    },
    {
      tag: 'KEYBOARD & KEYS',
      q: 'Is Backspace key allowed during Delhi High Court typing test?',
      a: 'The public 2026 recruitment notices give the typing speed, time and mistake allowance. Check the candidate instructions for your post for the keyboard rules. In this practice test, Backspace is enabled by default and can remove a space or edit the preceding word. You can turn it off before starting.'
    },
    {
      tag: 'MERIT & MARKS',
      q: 'Are Delhi High Court typing test marks added to final merit list?',
      a: 'No. In the 2026 notices the English typing test is qualifying for JJA/Restorer and for SPA/PA. SPA and PA marks come from the shorthand test, descriptive test and interview. Refer to the notice for your post.'
    },
    {
      tag: 'EVALUATION RULES',
      q: 'How are mistakes evaluated in Delhi High Court typing test?',
      a: 'How mistakes are counted is set by your recruitment\u2019s evaluation instructions. The full- and half-weight errors shown here describe the TypingHub practice report only, not an official marking scheme.'
    }
  ],
  relatedTests: [
    { title: 'Supreme Court JCA', sub: '35 WPM / 3% errors', path: '/supreme-court-jca-test' },
    { title: 'Patna High Court Test', sub: '40/30 WPM (reported)', path: '/patna-high-court-test' },
    { title: 'Allahabad High Court', sub: 'Legal text practice', path: '/allahabad-high-court-test' },
    { title: 'District Court Clerk', sub: '30 WPM / Judicial', path: '/district-court-test' },
    { title: 'SSC CHSL Test', sub: '35 WPM / LDC, JSA', path: '/ssc-chsl-test' },
    { title: '35 WPM Typing Test', sub: '350 words / 10 min', path: '/35-wpm-typing-test' }
  ],
  disclaimer: {
    text: 'Based on the Delhi High Court JJA/Restorer (Open) Exam 2026 notice (https://delhihighcourt.nic.in/files/2026-01/recuritment/vacancy_notice_jja_0.pdf) and the SPA & PA (Open) Exams 2026 circular. Patterns can change with each recruitment cycle, so always refer to the official notice for your post.',
    officialUrl: 'https://delhihighcourt.nic.in/files/2026-09/recuritment/vacancy_circular_for_spa.pdf',
    officialLabel: 'DHC SPA & PA circular 2026 (PDF)'
  }
};
