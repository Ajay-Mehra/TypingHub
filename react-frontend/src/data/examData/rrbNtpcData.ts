import { practiceErrorEvaluation } from '../practiceErrorEvaluation';
import { ExamInfoData } from '../../types/examInfo';
import { examUniqueCopy } from '../examUniqueCopy';

export const rrbNtpcData: ExamInfoData = {
  examName: 'RRB NTPC Typing Test',
  sharedSectionsHidden: ['testDayInstructions', 'guidelines', 'pwdAccommodations'],
  ...examUniqueCopy['rrb-ntpc-test'],
  overview: [
    '<strong>2026-notified CEN update:</strong> Railway Board RBE 82/2026, dated 7 October 2026, removes the pre-joining qualifying typing test for the specified NTPC graduate and undergraduate typist posts under notifications issued in 2026. This is not a cancellation of every earlier CEN whose examination happens in 2026. Check your own recruitment notice before choosing a practice course.',
    'The <strong>RRB NTPC Computer Based Typing Skill Test (CBTST)</strong> is a qualifying stage for typist posts in Indian Railways: Junior Accounts Assistant-cum-Typist and Senior Clerk-cum-Typist (graduate posts, CEN 05/2024), and Accounts Clerk-cum-Typist and Junior Clerk-cum-Typist (undergraduate posts, CEN 06/2024).',
    'As described in the CBTST instructions for CEN 06/2024, candidates need <strong>30 WPM in English</strong> or <strong>25 WPM in Hindi</strong> over <strong>10 minutes</strong>, and editing tools such as <strong>Backspace and Delete are not permitted</strong>. Hindi typists are reported to need familiarity with Kruti Dev or Mangal font; the keyboard layout is not confirmed here. Later NTPC CENs (including those notified in 2025) get their own CBTST instructions, and no rule change for them is confirmed on this page — check the instructions for your own CEN.'
  ],
  basicDetailsTitle: 'Basic Details',
  basicDetailsIconColor: '#2563eb',
  basicDetails: [
    { icon: '⏱️', label: 'Time Duration', value: '10 Minutes', sub: 'Computer-based typing skill test' },
    { icon: '⌨️', label: 'Minimum Speed', value: '30 WPM (Eng) / 25 WPM (Hin)', sub: 'At least 300 words (English) or 250 words (Hindi)' },
    { icon: '🌐', label: 'Hindi Font', value: 'Kruti Dev or Mangal', sub: 'Check your CEN instructions' },
    { icon: '🚫', label: 'Editing Keys', value: 'Not Permitted', sub: 'Editing tools such as Backspace / Delete not allowed' },
    { icon: '🏆', label: 'Nature of Test', value: 'Qualifying', sub: 'CBTST is qualifying in nature' },
    { icon: '♿', label: 'PwBD', value: 'Exemption possible', sub: 'Eligible PwBD candidates with the prescribed certificate' },
    { icon: '📄', label: 'Passage Format', value: 'On-Screen Passage', sub: 'Typed on computer' },
    { icon: '⚙️', label: 'Evaluation (CEN 06/2024)', value: '5% of words ignored', sub: 'Then 10 words per remaining mistake — check your CEN' }
  ],
  eligiblePosts: {
    title: 'Posts Requiring Railway Typing Test',
    posts: [
      'Junior Accounts Assistant-cum-Typist (Level 5, CEN 05/2024)',
      'Senior Clerk-cum-Typist (Level 5, CEN 05/2024)',
      'Accounts Clerk-cum-Typist (Level 2, CEN 06/2024)',
      'Junior Clerk-cum-Typist (Level 2, CEN 06/2024)'
    ],
    footerNote: 'As described in the CBTST instructions for CEN 06/2024: mistakes up to 5% of words typed are ignored, then 10 words are deducted for each remaining mistake. Check your CEN’s instructions.'
  },
  qualifyingStandards: {
    title: 'Qualifying Standards',
    tableHeaders: ['Language', 'Minimum Speed', 'Status'],
    tableRows: [
      { category: 'English', requirement: '30 WPM (at least 300 words in 10 minutes)', statusBadge: { text: 'Qualifying', type: 'green' } },
      { category: 'Hindi (Kruti Dev or Mangal)', requirement: '25 WPM (at least 250 words in 10 minutes)', statusBadge: { text: 'Qualifying', type: 'green' } },
      { category: 'PwBD', requirement: 'Eligible candidates may be exempted on submitting the prescribed certificate', statusBadge: { text: 'Check PwBD clause', type: 'blue' } }
    ],
    tableFooter: 'Based on reported CBTST instructions for CEN 06/2024. Check the instructions for your CEN.',
    notes: [
      { text: 'Minimum speed is 30 WPM in English (300 words) or 25 WPM in Hindi (250 words) in 10 minutes', isWarning: false },
      { text: 'As described for CEN 06/2024: mistakes up to 5% of words typed are ignored, then 10 words per mistake are deducted', isWarning: false },
      { text: 'Eligible PwBD candidates may be exempted from CBTST on submitting the prescribed certificate', isWarning: false },
      { text: 'Editing tools such as Backspace and Delete are not permitted', isWarning: true },
      { text: 'CBTST is qualifying — you must clear it for the typist posts', isWarning: true }
    ]
  },
  testPattern: {
    title: 'Test Pattern — How RRB NTPC CBTST is Conducted',
    card1: {
      title: 'What the Instructions Describe',
      items: [
        { badge: '1', badgeType: 'info', text: 'The test is taken on computer' },
        { badge: '2', badgeType: 'info', text: 'Candidates type in English or Hindi (Kruti Dev or Mangal font)' },
        { badge: '3', badgeType: 'info', text: 'Duration is 10 minutes' },
        { badge: '4', badgeType: 'info', text: 'Minimum: 300 words in English or 250 words in Hindi' },
        { badge: '5', badgeType: 'info', text: 'The test is qualifying in nature' }
      ]
    },
    card2: {
      title: 'Error Handling (CEN 06/2024)',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Editing tools such as Backspace and Delete are not permitted' },
        { badge: 'i', badgeType: 'info', text: 'Mistakes up to 5% of words typed are ignored' },
        { badge: 'i', badgeType: 'info', text: 'Each remaining mistake deducts 10 words' },
        { badge: 'i', badgeType: 'info', text: 'Check the CBTST instructions for your own CEN — rules can change' }
      ]
    }
  },
  guidelines: {
    title: 'Important Guidelines',
    card1: {
      title: '✅ What to Do',
      items: [
        { badge: '✓', badgeType: 'ok', text: 'Read the CBTST instructions for your CEN before test day' },
        { badge: '✓', badgeType: 'ok', text: 'Hindi typists: practise on Kruti Dev or Mangal font' },
        { badge: '✓', badgeType: 'ok', text: 'Ask the invigilator for help with login or technical issues' },
        { badge: '✓', badgeType: 'ok', text: 'PwBD candidates: check the exemption clause and certificate needed' }
      ]
    },
    card2: {
      title: '❌ What is NOT Allowed',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Editing tools such as Backspace and Delete' },
        { badge: '✗', badgeType: 'warn', text: 'Bringing personal keyboards or electronic devices' },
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
      { num: 1, title: 'No-Backspace practice', text: 'Practice with Backspace disabled to build steady accuracy without stopping' },
      { num: 2, title: 'Daily practice', text: '30–45 min daily is more effective than occasional long sessions' },
      { num: 3, title: 'Touch typing', text: 'Learn home row position and avoid looking at the keyboard' },
      { num: 4, title: 'Target speed', text: 'Aim for 40 WPM Eng / 35 WPM Hin to comfortably qualify under 10 min' },
      { num: 5, title: 'Mock tests', text: 'Practice full 10-minute timed sessions with Railway passages' }
    ],
    col2Title: 'Content & Keyboard Tips',
    col2Tips: [
      { num: 1, title: 'Read ahead', text: 'Train your eyes to read 1–2 words ahead while typing' },
      { num: 2, title: 'Hindi font', text: 'Practise on the font you will use — Kruti Dev or Mangal' },
      { num: 3, title: 'Rhythm', text: 'Maintain a steady typing rhythm — avoid bursts followed by pauses' },
      { num: 4, title: 'Familiar content', text: 'Practice with official letters, notices and general passages' },
      { num: 5, title: 'Error tolerance', text: 'Stay calm after making an error — move to next word immediately' }
    ]
  },
  testDayInstructions: {
    title: 'Test Day Instructions',
    card1: {
      title: 'Before the Test',
      items: [
        { badge: '✓', badgeType: 'ok', text: 'Arrive early and follow the reporting time on your call letter' },
        { badge: '✓', badgeType: 'ok', text: 'Carry the documents and photo ID your call letter asks for' },
        { badge: '✓', badgeType: 'ok', text: 'Carry any certificates required, such as a PwBD certificate, if applicable' },
        { badge: '✓', badgeType: 'ok', text: 'Do light finger warm-up exercises before entering the hall' },
        { badge: '✗', badgeType: 'warn', text: 'Do not carry mobile phones, smart watches, or electronic gadgets' }
      ]
    },
    card2: {
      title: 'During the Test',
      items: [
        { badge: '✓', badgeType: 'ok', text: 'Check your details on screen carefully if asked to confirm them' },
        { badge: '✓', badgeType: 'ok', text: 'Maintain proper posture — feet flat, back straight, wrists relaxed' },
        { badge: '✓', badgeType: 'ok', text: 'Type continuously — editing tools such as Backspace are not permitted' },
        { badge: '✓', badgeType: 'ok', text: 'Do not panic if you make errors — stay focused on rhythm and accuracy' }
      ]
    }
  },
  pwdAccommodations: {
    title: 'PWD & Special Accommodations',
    card1: {
      title: 'CBTST Exemption',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Eligible PwBD candidates may be exempted from CBTST on submitting the prescribed certificate' },
        { badge: '✓', badgeType: 'ok', text: 'Check your CEN for who is eligible and which certificate is required' }
      ]
    },
    card2: {
      title: 'Check Your CEN',
      items: [
        { badge: 'i', badgeType: 'info', text: 'Any other PwBD provisions are set out in the CEN and CBTST instructions' },
        { badge: '✓', badgeType: 'ok', text: 'Keep the required certificates ready before the test' }
      ]
    }
  },
  commonMistakes: {
    title: 'Common Mistakes to Avoid',
    card1: {
      title: 'During Practice',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Practising with Backspace when the test does not permit editing tools' },
        { badge: '✗', badgeType: 'warn', text: 'Looking at keyboard instead of screen/passage' },
        { badge: '✗', badgeType: 'warn', text: 'Hindi typists not practising on Kruti Dev or Mangal font' }
      ]
    },
    card2: {
      title: 'During Test',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Wasting time reaching for the Backspace key' },
        { badge: '✗', badgeType: 'warn', text: 'Stopping after making an error instead of moving ahead' },
        { badge: '✗', badgeType: 'warn', text: 'Not confirming personal details before test begins' }
      ]
    },
    card3: {
      title: 'Mindset Mistakes',
      items: [
        { badge: '✗', badgeType: 'warn', text: 'Panicking after making initial errors — composure is key' },
        { badge: '✗', badgeType: 'warn', text: 'Not practicing no-backspace mode before exam day' },
        { badge: '✗', badgeType: 'warn', text: 'Underestimating the importance of posture and hand position' }
      ]
    }
  },
  proTips: {
    title: 'Pro Tips for Success',
    tips: [
      { num: 1, title: 'Simulate exam conditions', text: 'Practice 10-min timed tests with Backspace disabled' },
      { num: 2, title: 'Error margin (CEN 06/2024)', text: 'As described for CEN 06/2024, mistakes up to 5% of words typed are ignored — about 15 at 300 words. Check your CEN' },
      { num: 3, title: 'No-correction mindset', text: 'If a word is typed wrong, hit spacebar and move to next word immediately' },
      { num: 4, title: 'Consistent WPM target', text: 'Aim for 35–40 WPM so mistakes do not pull you below the minimum' },
      { num: 5, title: 'Varied passages', text: 'Practise with official letters, notices and general text' },
      { num: 6, title: 'Start slow, finish strong', text: 'Build rhythm in first 1–2 minutes, then maintain steady pace through remaining 8 minutes' }
    ]
  },
  errorEvaluationRules: practiceErrorEvaluation,
  faqs: [
    {
      tag: 'BACKSPACE RULE',
      q: 'Is Backspace key allowed during RRB NTPC typing test?',
      a: 'No. The CBTST instructions for CEN 06/2024 say editing tools such as Backspace and Delete are not permitted. Check the instructions for your CEN.'
    },
    {
      tag: 'SPEED WPM',
      q: 'What is the required typing speed for RRB NTPC posts?',
      a: 'The requirement is 30 WPM in English (at least 300 words) or 25 WPM in Hindi (at least 250 words) over a 10-minute test.'
    },
    {
      tag: 'ERROR MARGIN',
      q: 'What is the error allowance percentage in RRB NTPC typing test?',
      a: 'As described in the CBTST instructions for CEN 06/2024, mistakes up to 5% of words typed are ignored. Check your CEN’s instructions.'
    },
    {
      tag: 'HINDI FONTS',
      q: 'Which Hindi fonts are allowed in RRB NTPC typing test?',
      a: 'The CEN 06/2024 CBTST instructions are reported to name Kruti Dev or Mangal font. The keyboard layout is not confirmed here, so check your CEN’s instructions.'
    },
    {
      tag: 'PWBD',
      q: 'Are PwBD candidates exempted from the RRB NTPC typing test?',
      a: 'Eligible PwBD candidates may be exempted from CBTST on submitting the prescribed certificate. Check your CEN for eligibility and the certificate format.'
    },
    {
      tag: 'MERIT & MARKS',
      q: 'Are RRB NTPC typing test marks added to final merit list?',
      a: 'No. CBTST is qualifying in nature; you must clear it for the typist posts.'
    },
    {
      tag: 'EVALUATION RULES',
      q: 'How is net typing speed calculated in RRB NTPC?',
      a: 'As described in the CBTST instructions for CEN 06/2024: mistakes up to 5% of words typed are ignored, then 10 words are deducted for each remaining mistake. Check your CEN’s instructions, as the method can change.'
    }
  ],
  relatedTests: [
    { title: 'SSC CHSL Test', sub: '35 WPM / LDC, JSA', path: '/ssc-chsl-test' },
    { title: 'EPFO SSA Test', sub: '10,500 KDPH / NTA', path: '/epfo-ssa-test' },
    { title: 'Delhi Police HCM', sub: '25 Marks / Head Constable', path: '/delhi-police-hcm-test' },
    { title: 'UP Police Operator', sub: '30 WPM Eng / 25 WPM Hin', path: '/up-police-test' },
    { title: 'Supreme Court JCA', sub: '35 WPM / Legal', path: '/supreme-court-jca-test' },
    { title: '10 Minute Hindi Test', sub: '25 / 30 WPM Hindi', path: '/10-minute-hindi-typing-test' }
  ],
  disclaimer: {
    text: 'The practice preset follows earlier CBTST instructions, including CEN 05/2024 and 06/2024. RBE 82/2026 removes the pre-joining test for the specified posts under CENs notified in 2026; this does not retroactively apply to every earlier recruitment. TypingHub practice reports are not an official RRB result.',
    officialUrl: 'https://rb.indianrailways.gov.in/uploads/directorate/establishment/ENG-II/2026/typing%20test_English%20and%20Hindi%20version_07_10_2026.pdf',
    officialLabel: 'Railway Board RBE 82/2026 — notification-specific change'
  }
};
