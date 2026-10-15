import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

// Source: High Court of Andhra Pradesh (Recruitment Cell), Typist Notification
// 3/2025-RC and Copyist Notification 6/2025-RC dated 6 May 2025, and the
// typing-test instructions on aphc.gov.in. No WPM figure is published.
// Researched 9 Oct 2026.
export const apCourtTypistData: ExamInfoData = {
  examName: 'AP Court Typist Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'commonMistakes', 'pwdAccommodations'],
  ...examUniqueCopy['ap-court-typist-test'],
  overview: [
    'The <strong>AP District Court Typist / Copyist skill test</strong> is held by the High Court of Andhra Pradesh for the AP District Judiciary (Typist Notification 3/2025-RC and Copyist Notification 6/2025-RC, dated 6 May 2025). It is an <strong>English typing test on computer</strong> lasting <strong>10 minutes</strong>, typed from a printed passage. The instructions say the <strong>Backspace key will not work</strong>, Ctrl and arrow keys are disabled, and you may type <strong>up to 450 words only</strong>.',
    'The skill test carries <strong>50 marks</strong> and the merit list is drawn on skill-test marks; the computer-based test of 80 questions is for shortlisting only. Minimum marks are 40% for OC/EWS, 35% for BC and 30% for SC/ST/PwBD. <strong>No WPM figure is published</strong> and the notices do not say how mistakes are counted, so this page sets no speed target. It locks Backspace off and uses a 10-minute timer with a 95% accuracy target.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Duration', value: '10 minutes', sub: 'After a mock session and instructions' },
    { icon: '⌫', label: 'Backspace', value: 'Disabled', sub: 'Ctrl and arrow keys also disabled' },
    { icon: '📄', label: 'Word limit', value: 'Up to 450 words', sub: 'Typed from a printed passage' },
    { icon: '🏆', label: 'Marks', value: '50', sub: 'Merit list on skill-test marks' },
    { icon: '🎯', label: 'Minimum marks', value: '40% / 35% / 30%', sub: 'OC/EWS / BC / SC, ST, PwBD' },
    { icon: '⌨️', label: 'Speed', value: 'No WPM published', sub: 'Eligibility: English Typewriting Higher Grade' }
  ],
  eligiblePosts: {
    title: 'Posts Covered on This Page',
    posts: [
      'Typist — Notification 3/2025-RC, AP District Judiciary',
      'Copyist — Notification 6/2025-RC, AP District Judiciary'
    ],
    footerNote: 'Eligibility includes the AP Government Technical Examination in English Typewriting (Higher Grade). Check the notification for the exact eligibility for your post.'
  },
  qualifyingStandards: {
    title: 'What the 2025 Notices State',
    tableHeaders: ['Item', 'Official rule', 'Status'],
    tableRows: [
      { category: 'Duration', requirement: '10 minutes, English, on computer', statusBadge: { text: 'Stated', type: 'green' } },
      { category: 'Editing keys', requirement: 'Backspace will not work; Ctrl and arrow keys disabled', statusBadge: { text: 'Stated', type: 'green' } },
      { category: 'Word limit', requirement: 'Up to 450 words only', statusBadge: { text: 'Stated', type: 'green' } },
      { category: 'Marks', requirement: '50; minimum 40% / 35% / 30% by category', statusBadge: { text: 'Stated', type: 'green' } },
      { category: 'Speed and error rule', requirement: 'No WPM figure; error counting not stated', statusBadge: { text: 'Not published', type: 'yellow' } }
    ],
    tableFooter: 'The 2025-cycle test of 13 February 2026 was cancelled for technical issues and held again on 15 March 2026. No new notification had been issued on 9 October 2026.',
    notes: [
      { text: 'Without Backspace, every wrong key stays in your answer, so accuracy matters more than speed' },
      { text: 'You cannot type more than 450 words, so above 45 WPM you reach the cap before the 10 minutes end' },
      { text: 'How mistakes are converted into marks is not published', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Test Pattern — What the Instructions Say',
    card1: {
      title: 'Stated in the Typing Instructions',
      items: [
        { badge: '1', badgeType: 'info', text: 'Actual typing test: ten (10) minutes' },
        { badge: '2', badgeType: 'info', text: 'Backspace key will not work' },
        { badge: '3', badgeType: 'info', text: 'Ctrl and arrow keys are disabled' },
        { badge: '4', badgeType: 'info', text: 'You may type up to 450 words only' },
        { badge: '5', badgeType: 'info', text: 'A mock session and instructions come before the test' }
      ]
    },
    card2: {
      title: 'Not Published — Practise Safely',
      items: [
        { badge: 'i', badgeType: 'info', text: 'No WPM figure: this page reports speed without a pass mark' },
        { badge: 'i', badgeType: 'info', text: 'Error counting: not stated, so aim for clean words' },
        { badge: 'i', badgeType: 'info', text: 'Next notification: not announced on 9 October 2026' }
      ]
    }
  },
  preparationTips: {
    title: 'Practising Without Backspace',
    tips: [
      { num: 1, title: 'Slow down to stay clean', text: 'A wrong key cannot be removed. Find the steady pace at which you rarely mistype, then build from there.' },
      { num: 2, title: 'Keep going after an error', text: 'You cannot fix a mistake, so do not pause on it. Move to the next word and keep your place.' },
      { num: 3, title: 'Know the 450-word ceiling', text: '450 words in 10 minutes is 45 WPM. Above that pace you reach the cap before time runs out, so spend effort on accuracy.' }
    ]
  },
  proTips: {
    title: 'Before the Next Cycle',
    tips: [
      { num: 1, title: 'Practise from print', text: 'The real passage is printed on paper. Practise reading from a sheet beside the keyboard as well as from the screen.' },
      { num: 2, title: 'Use the mock session', text: 'The instructions schedule a mock session before the test. Use it to settle on the keyboard.' }
    ]
  },
  errorEvaluationRules: practiceErrorEvaluation,
  faqs: [
    {
      tag: 'MARKS',
      q: 'How is the AP court typist test marked?',
      a: 'Out of 50 marks, with the merit list drawn on skill-test marks. Minimum marks are 40% (OC/EWS), 35% (BC) and 30% (SC/ST/PwBD). The notices do not explain how mistakes are converted into marks.'
    },
    {
      tag: 'WORD LIMIT',
      q: 'Why is there a 450-word limit?',
      a: 'The typing instructions permit up to 450 words only. The practice passages for this page stay within that limit.'
    },
    {
      tag: 'CBT',
      q: 'Does the CBT count in the final merit?',
      a: 'No. The 80-question computer-based test is for shortlisting only. The merit list is drawn on skill-test marks.'
    },
    {
      tag: 'VS TELANGANA',
      q: 'Is the AP test the same as the Telangana court typist test?',
      a: 'No. Telangana publishes 45 WPM for 100 marks. AP publishes no WPM figure, disables Backspace, caps typing at 450 words and marks out of 50.'
    }
  ],
  relatedTests: [
    { title: 'Telangana Court Typist', sub: '45 WPM / 100 marks', path: '/telangana-court-typist-test' },
    { title: 'RRB NTPC Test', sub: '30 WPM / Railway', path: '/rrb-ntpc-test' },
    { title: 'District Court Clerk', sub: '30 WPM / Judicial', path: '/district-court-test' },
    { title: 'Supreme Court JCA', sub: '35 WPM / 50 marks', path: '/supreme-court-jca-test' },
    { title: 'Bombay High Court', sub: 'Legal text practice', path: '/bombay-high-court-test' },
    { title: 'Number Typing Test', sub: 'Figures and amounts', path: '/number-typing-test' }
  ],
  disclaimer: {
    text: 'Independent preparation guidance based on AP High Court Notifications 3/2025-RC and 6/2025-RC (6 May 2025) and the High Court’s typing-test instructions, checked 9 October 2026. No WPM figure is published; confirm the rules in the notice for your cycle.',
    officialUrl: 'https://aphc.gov.in/recruitments.php',
    officialLabel: 'AP High Court recruitments'
  }
};
