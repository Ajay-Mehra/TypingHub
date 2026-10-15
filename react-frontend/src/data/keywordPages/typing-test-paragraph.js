// Typing test paragraph keyword page: the free English practice passages in
// full, so they can be read, printed or typed, with their length at each
// speed and what makes an exam passage different. The passages are the
// site's own free "Typing Test" category (passages/english-free.json, copied
// from the live set on 15 Oct 2026); exam facts come from the exam pages.
const passages = require('./passages/english-free.json');

module.exports = {
  slug: 'typing-test-paragraph',
  title: 'Typing Test Paragraphs – English Passages for SSC & RRB | TypingHub',
  description: 'Six English typing test paragraphs of 220 to 260 words on the economy, Digital India, the Constitution and AI. Read or print them, then type each one timed.',
  h1: 'Typing Test Paragraphs in English',
  sub: 'The six free practice passages used on this site, shown in full. Each is the length of a 7 to 10 minute run at exam speed, written in the plain, figure-bearing prose that SSC, railway and court passages use.',
  badge: '6 Passages',
  snippet: 'Six English Typing Passages',
  engine: {
    testName: 'Typing Test Paragraph Practice',
    timeLimit: 600,
    fixedDuration: false,
    passageCategory: 'Typing Test',
    hindiMinWpm: 25,
    qualificationCriteria: { minWpm: 30, minAccuracy: 85 },
  },
  sections: [
    {
      type: 'table',
      id: 'para-lengths',
      icon: 'chart',
      title: 'How Long Each Paragraph Takes',
      sub: 'Minutes to finish = words ÷ WPM. A 240-word passage is a complete 10-minute run at 24 WPM and about 7 minutes at 35 WPM, so a faster typist starts a second passage.',
      badge: 'Words ÷ WPM',
      headers: ['Paragraph', 'Words', 'At 25 WPM', 'At 30 WPM', 'At 35 WPM', 'At 40 WPM'],
      rows: passages.map((p) => {
        const w = p.content.trim().split(/\s+/).length;
        const at = (s) => `${Math.round((w / s) * 10) / 10} min`;
        return { cells: [p.title, String(w), at(25), at(30), at(35), at(40)] };
      }),
    },
    {
      type: 'passages',
      id: 'para-list',
      icon: 'pen',
      title: 'Six English Typing Passages',
      sub: 'Read them, print them, or type them in the test above. Use the Passage menu on the test to pick one by name.',
      badge: '220–260 words',
      lang: 'en',
      items: passages,
    },
    {
      type: 'cards',
      id: 'para-exam',
      icon: 'keyboard',
      title: 'What an Exam Passage Looks Like',
      sub: 'Practice paragraphs on this site follow the pattern of SSC, railway and court passages. Knowing the pattern removes the surprise on the day.',
      badge: 'Pattern',
      cards: [
        {
          color: 'blue',
          icon: 'pen',
          pill: 'Register',
          title: 'Plain, formal English',
          text: 'Passages read like a report or an editorial: government schemes, the economy, science, civic life. Short sentences, no slang, few rare words.',
        },
        {
          color: 'green',
          icon: 'chart',
          pill: 'Figures',
          title: 'Numbers, dates and abbreviations',
          text: 'Years, percentages, amounts and acronyms such as GDP, UPI or NITI Aayog appear in most passages. A wrong digit is a full mistake, so slow down on them.',
        },
        {
          color: 'orange',
          icon: 'table',
          pill: 'Punctuation',
          title: 'Commas, full stops and capitals matter',
          text: 'A missed comma or a wrong capital is a half mistake under SSC rules and a full word under court rules. Type punctuation as deliberately as letters.',
        },
        {
          color: 'purple',
          icon: 'clock',
          pill: 'Length',
          title: 'Longer than you can finish',
          text: 'Exam passages are set so that a candidate at the target speed does not run out of text. If you finish early here, the test offers the next passage; in the hall, keep typing until time is called.',
        },
      ],
    },
    {
      type: 'table',
      id: 'para-exams',
      icon: 'table',
      title: 'Which Exams Use Passages Like These',
      sub: 'Each exam page runs its own test with passages from its own category. The free paragraphs above are the general set.',
      badge: '6 Exams',
      headers: ['Exam', 'Time', 'Target', 'Passage style'],
      rows: [
        { cells: ['SSC CHSL LDC / JSA', '10 minutes', '35 WPM English', 'General prose with figures'], link: '/ssc-chsl-test' },
        { cells: ['SSC CGL DEST', '15 minutes', 'About 2,000 key depressions', 'Data entry passage with figures'], link: '/ssc-cgl-test' },
        { cells: ['RRB NTPC', '10 minutes', '30 WPM English, no Backspace', 'General prose'], link: '/rrb-ntpc-test' },
        { cells: ['Supreme Court JCA', '10 minutes', '35 WPM, 3% mistakes', 'Legal passage'], link: '/supreme-court-jca-test' },
        { cells: ['MP CPCT', '15 minutes', '30 NWPM', 'Office and e-governance prose'], link: '/mp-cpct-test' },
        { cells: ['Delhi Police HCM', '10 minutes', '30 WPM, printed passage', 'General prose typed from paper'], link: '/delhi-police-hcm-test' },
      ],
    },
    {
      type: 'note',
      strong: 'Typing from paper is a different skill.',
      text: 'Delhi Police HCM and Punjab and Haryana court tests hand you a printed passage. Print one of these paragraphs, set it beside the keyboard, and type it in the test with Custom passage on the Create Test page. Eye travel between paper and screen costs 2 to 4 WPM until practised.',
    },
    {
      type: 'list',
      id: 'para-howto',
      icon: 'lightbulb',
      title: 'How to Practise With a Paragraph',
      sub: 'Six ways to use the same text more than once.',
      items: [
        'First run: Backspace on, 10 minutes, read a line ahead as you type. Note the net WPM and the words you missed.',
        'Second run: Backspace off. Railway and CAPF tests lock it; the score without corrections is the honest one.',
        'Third run: copy the paragraph into the Create Test page with your own duration, or into a document and type from paper.',
        'Drill the mistakes: the report lists them by word. Type each missed word ten times before the next run.',
        'Change paragraphs daily. Retyping one text inflates the score through memory; six passages give a week of rotation.',
        'Once all six sit above target, move to the exam page for your notification, which uses that exam\'s own passages and rule.',
      ],
    },
  ],
  faqs: [
    {
      topic: 'Free',
      q: 'Can I use these typing test paragraphs for free?',
      a: 'Yes. They are the free practice passages of this site, shown in full here and loaded in the test above. Read them, print them for paper practice, or type them in the timed test without signing in.',
    },
    {
      topic: 'Length',
      q: 'How long should a typing test paragraph be?',
      a: 'Longer than the candidate can finish at the target speed. For a 10-minute test at 35 WPM that is more than 350 words. The six passages here run 220 to 260 words; the test offers the next one when you finish early.',
    },
    {
      topic: 'SSC',
      q: 'Are these the actual SSC typing test passages?',
      a: 'No. SSC does not publish its passages and this site does not claim exam papers. These follow the same register, length and figure density, which is what practice needs.',
    },
    {
      topic: 'Hindi',
      q: 'Are there Hindi typing paragraphs too?',
      a: 'Yes. The Hindi typing paragraph page shows the ten free Devanagari passages in full, and the test above switches to them when you choose Hindi in the Language menu.',
    },
    {
      topic: 'PDF',
      q: 'Can I download the paragraphs as a PDF?',
      a: 'Use your browser\'s Print option on this page and choose Save as PDF. The passages print as plain text with their titles, which is enough for paper practice.',
    },
    {
      topic: 'Own text',
      q: 'Can I type my own paragraph?',
      a: 'Yes. The Create Test page accepts any text you paste, with your own time limit, and scores it with the same report.',
    },
  ],
  related: [
    { path: '/hindi-typing-paragraph', title: 'Hindi Typing Paragraphs', text: 'Ten Devanagari passages in full.' },
    { path: '/typing-test', title: 'Typing Test', text: 'These passages on a 1 to 15 minute clock.' },
    { path: '/create-test', title: 'Create Your Own Test', text: 'Paste any paragraph and set the time.' },
    { path: '/10-minute-typing-test', title: '10 Minute Typing Test', text: 'The length most exams use.' },
    { path: '/number-typing-test', title: 'Number Typing Test', text: 'Figures, dates and amounts only.' },
    { path: '/english-typing-test', title: 'English Typing Test', text: 'Full and half mistakes explained.' },
    { path: '/35-wpm-typing-test', title: '35 WPM Typing Test', text: 'The exams that ask for 35 WPM.' },
    { path: '/wpm-calculator', title: 'WPM Calculator', text: 'Net WPM from words, minutes and mistakes.' },
    { path: '/2000-key-depressions-typing-test', title: '2000 Key Depressions Test', text: 'SSC CGL DEST in words and WPM.' },
    { path: '/15-minute-typing-test', title: '15 Minute Typing Test', text: 'SSC CGL DEST and MP CPCT.' },
  ],
};
