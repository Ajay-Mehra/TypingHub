import { ExamInfoData } from '../../types/examInfo';

export const bankingExamData: ExamInfoData = {
  examName: 'Banking Exams Typing Test',
  overview: [
    'The <strong>Banking Exams Typing Skill Test</strong> is a mandatory qualifying evaluation stage conducted for clerical, data entry, and office assistant positions in State Cooperative Apex Banks, Regional Rural Banks (RRB), Central Bank DEO, NABARD/SIDBI Assistant, and public sector banking financial organizations.',
    'Candidates must achieve a minimum typing speed of <strong>30 WPM in English</strong> within a duration of <strong>10 minutes</strong> (equivalent to approximately 1,500 key depressions) adhering strictly to standard banking net accuracy and error deduction rules.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Time Duration', value: '10 Minutes', sub: 'Standard 10-minute computer-based typing test' },
    { icon: '⌨️', label: 'Minimum Speed', value: '30 WPM (English)', sub: '1,500 key depressions / 300+ words minimum' },
    { icon: '🌐', label: 'Language Options', value: 'English', sub: 'Banking financial passages & terminology' },
    { icon: '🏆', label: 'Nature of Test', value: 'Qualifying in Nature', sub: 'Must meet minimum benchmark to qualify for final selection' },
    { icon: '💻', label: 'Equipment', value: 'Standard QWERTY Keyboard', sub: 'Provided at bank-designated examination centers' },
    { icon: '📄', label: 'Passage Format', value: 'Screen-to-Screen', sub: 'Passage displayed on top; text typed in box below' },
    { icon: '🖊️', label: 'Backspace Rule', value: 'Restricted / Disabled', sub: 'Practice in strict mode without backspace dependency' },
    { icon: '⚙️', label: 'Exam Conducting Bodies', value: 'IBPS / State Apex Banks', sub: 'Institute of Banking Personnel Selection & State Banks' }
  ],
  eligiblePosts: {
    title: 'Banking Posts Requiring Typing Test',
    posts: [
      'State Cooperative Bank Clerk / Office Assistant',
      'Regional Rural Bank (RRB) Office Attendant / DEO',
      'Central Bank of India Data Entry Operator',
      'NABARD / SIDBI Assistant Grade-A / Office Clerk',
      'State Apex Cooperative Bank Assistant Manager / Clerk',
      'Banking Financial Institution Ministerial Staff'
    ],
    footerNote: 'Speed is calculated based on 5 keystrokes per standard word (30 WPM = 1,500 keystrokes in 10 minutes).'
  },
  qualifyingStandards: {
    title: 'Eligibility & Qualifying Standards',
    tableHeaders: ['Category', 'Minimum Speed', 'Max Allowed Error', 'Status'],
    tableRows: [
      { category: 'General / Unreserved', requirement: '30 WPM (English)', statusBadge: { text: 'Max 5% Errors', type: 'green' } },
      { category: 'EWS', requirement: '30 WPM (English)', statusBadge: { text: 'Max 5% Errors', type: 'green' } },
      { category: 'OBC (Non-Creamy)', requirement: '30 WPM (English)', statusBadge: { text: 'Max 7% Errors', type: 'yellow' } },
      { category: 'SC / ST', requirement: '30 WPM (English)', statusBadge: { text: 'Max 7% Errors', type: 'red' } },
      { category: 'PwBD / Ex-Servicemen', requirement: '30 WPM (English)', statusBadge: { text: 'Max 10% Errors', type: 'blue' } }
    ],
    tableFooter: 'Error percentage is calculated on total keystrokes typed. Excessive mistakes drastically penalize net WPM.',
    notes: [
      { text: 'Speed benchmark of 30 WPM must be achieved with minimum 90-95% net accuracy', isWarning: false },
      { text: 'Banking typing software often disables or strictly penalizes backspace usage', isWarning: true },
      { text: 'Passages contain authentic financial, macroeconomic, and commercial banking terms', isWarning: false },
      { text: 'Speed calculation formula: Net WPM = (Total Correct Keystrokes / 5) / 10 Minutes', isWarning: false },
      { text: 'Failing to qualify the typing skill test disqualifies the candidate from final merit', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Banking Exams Typing Test Pattern & Environment',
    card1: {
      title: 'Step-by-Step Test Procedure',
      items: [
        { badge: '1', badgeType: 'info', text: 'Candidate reports to the examination center and logs into the dedicated terminal' },
        { badge: '2', badgeType: 'info', text: 'A short 2-minute mock trial passage is provided to test keyboard responsiveness' },
        { badge: '3', badgeType: 'info', text: 'A 5-minute break follows before the actual 10-minute test begins automatically' },
        { badge: '4', badgeType: 'info', text: 'A banking financial passage (380-420 words) is displayed in the upper screen window' },
        { badge: '5', badgeType: 'info', text: 'Candidate types the passage continuously into the lower response box' },
        { badge: '6', badgeType: 'info', text: 'When 10 minutes elapse, typing locks and performance metrics are computed' }
      ]
    },
    card2: {
      title: 'Important Exam Instructions',
      items: [
        { badge: '⚠️', badgeType: 'warn', text: 'Avoid looking down at the keyboard; practice touch-typing on financial numbers and terms' },
        { badge: '⚠️', badgeType: 'warn', text: 'Pay special attention to punctuation (commas, periods, parentheses, percentages)' },
        { badge: '⚠️', badgeType: 'warn', text: 'Do not rush early in the test; focus on rhythm and rhythm consistency' },
        { badge: '⚠️', badgeType: 'warn', text: 'Ensure every paragraph is typed in sequence without skipping entire sentences' }
      ]
    }
  },
  preparationTips: {
    title: 'Preparation Tips & Strategy',
    col1Title: 'Speed & Accuracy Strategy',
    col1Tips: [
      { num: 1, title: 'Practice Financial Vocabulary', text: 'Banking passages frequently contain terms like Repo Rate, Inflation, Fiscal Deficit, Debentures, and Liquidity. Practice typing financial terminology without hesitations.' },
      { num: 2, title: 'Tackle the Backspace Habit', text: 'Because several banking exams restrict backspace, train yourself on TypingHub with Backspace Disabled to build rock-solid accuracy on the first keystroke.' },
      { num: 3, title: 'Maintain Consistent Pace', text: 'Target 35 WPM in daily practice so that exam-day anxiety and new keyboard hardware do not pull you below the 30 WPM passing mark.' }
    ],
    col2Title: 'Content & Keyboard Tips',
    col2Tips: [
      { num: 1, title: 'Simulate 10-Minute Timers', text: 'Always practice with full 10-minute countdown timers to develop finger endurance and avoid mental fatigue towards the final minutes.' },
      { num: 2, title: 'Read 2 Words Ahead', text: 'Train your eyes to scan ahead of what your fingers are striking to prevent sudden pauses on unfamiliar financial terms.' },
      { num: 3, title: 'Punctuation & Capitalization', text: 'Maintain strict accuracy on banking abbreviations (RBI, SBI, CRR, GDP) and decimal points in interest rate figures.' }
    ]
  },
  faqs: [
    {
      tag: 'REQUIREMENT',
      q: 'Is typing test required for all banking exams?',
      a: 'Central national IBPS PO and SBI Clerk do not have a separate typing test, but State Cooperative Apex Banks, Regional Rural Banks (RRB), Central Bank DEO, NABARD/SIDBI, and specialized banking clerical recruitments mandate a 30 WPM English typing test.'
    },
    {
      tag: 'SPEED BENCHMARK',
      q: 'What is the required speed for banking typing test?',
      a: 'The standard requirement is 30 words per minute (WPM) in English, which translates to 1,500 key depressions in 10 minutes.'
    },
    {
      tag: 'BACKSPACE RULE',
      q: 'Is backspace allowed in banking typing tests?',
      a: 'In many banking exam interfaces, backspace is either restricted to the current word or completely disabled. It is highly recommended to practice with backspace disabled.'
    },
    {
      tag: 'PASSAGE CONTENT',
      q: 'What type of passages are given in banking typing tests?',
      a: 'Passages typically cover banking reforms, monetary policies, economic development, digital payment architectures, and financial inclusion.'
    }
  ]
};
