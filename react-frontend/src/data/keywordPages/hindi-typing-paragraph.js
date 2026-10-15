// Hindi typing paragraph keyword page: the ten free Devanagari practice
// passages in full, their length at each Hindi speed, and the exams whose
// Hindi papers they prepare for. Passages are the site's own "Hindi Typing
// Test" category (passages/hindi-free.json, from backend/data/
// hindiTypingPassages.js); exam rules come from src/pages/HindiTypingTest.tsx
// and src/data/examUniqueCopy.js.
const passages = require('./passages/hindi-free.json');

module.exports = {
  slug: 'hindi-typing-paragraph',
  title: 'Hindi Typing Paragraph – हिंदी टाइपिंग पैराग्राफ | TypingHub',
  description: 'Ten Hindi typing paragraphs of 240 to 270 words in Unicode. Read or print them, then type each on Remington GAIL, Kruti Dev or Inscript in a timed test.',
  h1: 'Hindi Typing Paragraph – हिंदी टाइपिंग पैराग्राफ',
  sub: 'दस निःशुल्क हिंदी अभ्यास अनुच्छेद, पूरे पाठ के साथ। Each is the length of a 10-minute run at 25 WPM, in the plain official Hindi that SSC, railway and court passages use. The test above opens in Hindi.',
  badge: '10 Passages',
  snippet: 'Ten Hindi Typing Passages',
  engine: {
    testName: 'Hindi Typing Paragraph Practice',
    timeLimit: 600,
    fixedDuration: false,
    passageCategory: 'Hindi Typing Test',
    hindiMinWpm: 25,
    defaultLanguage: 'hindi',
    qualificationCriteria: { minWpm: 30, minAccuracy: 85 },
  },
  sections: [
    {
      type: 'table',
      id: 'hpara-lengths',
      icon: 'chart',
      title: 'How Long Each Paragraph Takes',
      sub: 'Minutes to finish = words ÷ WPM. Hindi targets are lower than English because matras and the halant are extra characters; at 25 WPM a 260-word passage is a complete 10-minute run.',
      badge: 'Words ÷ WPM',
      headers: ['Paragraph', 'Words', 'At 20 WPM', 'At 25 WPM', 'At 30 WPM'],
      firstColumnLang: 'hi',
      rows: passages.map((p) => {
        const w = p.content.trim().split(/\s+/).length;
        const at = (s) => `${Math.round((w / s) * 10) / 10} min`;
        return { cells: [p.title, String(w), at(20), at(25), at(30)] };
      }),
    },
    {
      type: 'passages',
      id: 'hpara-list',
      icon: 'pen',
      title: 'Ten Hindi Typing Passages',
      sub: 'Unicode text, so it reads in any browser without a font. Type them in the test above on Remington GAIL (the Kruti Dev keys), Kruti Dev 010 or Inscript with your keyboard left on English.',
      badge: 'Unicode',
      lang: 'hi',
      practiceLabel: 'ऊपर टेस्ट में टाइप करें',
      items: passages,
    },
    {
      type: 'table',
      id: 'hpara-exams',
      icon: 'table',
      title: 'Hindi Papers These Paragraphs Prepare For',
      sub: 'From the notices read for this site. Each exam page has three Hindi passages of its own on top of these ten.',
      badge: '8 Exams',
      headers: ['Exam', 'Hindi target', 'Layout the notice names', 'Time'],
      rows: [
        { cells: ['SSC CHSL LDC / JSA', '30 WPM', 'Mangal only from the 2026 notice', '10 minutes'], link: '/ssc-chsl-test' },
        { cells: ['RRB NTPC', '25 WPM, at least 250 words', 'Kruti Dev or Mangal', '10 minutes'], link: '/rrb-ntpc-test' },
        { cells: ['CAPF HC (Ministerial)', '30 WPM', 'Mangal with Remington GAIL', '10 minutes'], link: '/capf-hcm-test' },
        { cells: ['MP CPCT', '20 net WPM, compulsory', 'Unicode, Remington GAIL or Inscript', '15 minutes'], link: '/mp-cpct-test' },
        { cells: ['MP High Court Assistant Gr III', 'About 350 words', 'Remington GAIL', '10 minutes'], link: '/mp-high-court-test' },
        { cells: ['Patna High Court', '30 WPM, 85% accuracy', 'Mangal with Remington GAIL', '10 minutes'], link: '/patna-high-court-test' },
        { cells: ['RSSB LDC / Junior Assistant', 'Marks per correct word', 'DevLys 010', 'Speed and efficiency papers'], link: '/rsmssb-ldc-test' },
        { cells: ['UPSSSC Junior Assistant', '25 WPM (as reported)', 'Kruti Dev 010 or Mangal Inscript (claim)', '5 minutes each language'], link: '/upsssc-junior-assistant-test' },
      ],
    },
    {
      type: 'cards',
      id: 'hpara-pattern',
      icon: 'language',
      title: 'What Makes a Hindi Exam Passage',
      sub: 'The ten paragraphs follow the register of official Hindi so that nothing in the hall reads unfamiliar.',
      badge: 'Pattern',
      cards: [
        {
          color: 'blue',
          icon: 'pen',
          pill: 'Register',
          title: 'Official, not literary',
          text: 'Passages read like a government circular or a newspaper editorial: schemes, institutions, civic duties. Few Sanskritised rare words, no dialect, no poetry.',
        },
        {
          color: 'green',
          icon: 'keyboard',
          pill: 'Conjuncts',
          title: 'Conjuncts and matras everywhere',
          text: 'Words such as संविधान, प्रशासन and स्वास्थ्य carry conjuncts that take two or three keys. These are where speed drops; drill them from the mistake list after each run.',
        },
        {
          color: 'orange',
          icon: 'table',
          pill: 'Punctuation',
          title: 'The danda is a character',
          text: 'A missed danda (।) is half a mistake. On Remington GAIL and Kruti Dev it has its own key; on Inscript it is on the full-stop key. Type it as deliberately as a letter.',
        },
        {
          color: 'purple',
          icon: 'font',
          pill: 'Unicode',
          title: 'Mangal and Kruti Dev show the same text',
          text: 'These paragraphs are Unicode, which a Mangal console records. A Kruti Dev exam displays the same words in a legacy font; the keys you press on the Kruti Dev layout here are the same ones.',
        },
      ],
    },
    {
      type: 'note',
      strong: 'ि comes before its consonant on the typewriter layouts.',
      text: 'On Remington GAIL and Kruti Dev the test types ि in typewriter order: press the ि key first, then the consonant, as किसान = ि + क + सा + न. Inscript is phonetic: consonant first, then the matra. Choose the layout your notice names and stay with it.',
    },
    {
      type: 'list',
      id: 'hpara-howto',
      icon: 'lightbulb',
      title: 'How to Practise a Hindi Paragraph',
      sub: 'The same six-step rotation as the English paragraphs, with Hindi-specific drills.',
      items: [
        'First run on the layout your exam names, Backspace on, 10 minutes. Note the net WPM and the mistake list.',
        'Drill the conjuncts you missed: type each word ten times before the next run.',
        'Second run with Backspace off if your exam is RRB NTPC or CAPF, where correction is locked.',
        'Print a paragraph and type from paper once a week; most Hindi papers hand you the passage printed.',
        'Rotate the ten passages daily so memory does not inflate the score.',
        'Once all ten sit above target, move to your exam page, which adds that exam\'s own three Hindi passages and judges by its rule.',
      ],
    },
  ],
  faqs: [
    {
      topic: 'Free',
      q: 'Are these Hindi typing paragraphs free?',
      a: 'Yes. They are the ten free Hindi passages of this site, shown in full here and loaded in the test above. No sign-in is needed to read, print or type them.',
    },
    {
      topic: 'Font',
      q: 'Do I need Kruti Dev or Mangal installed to read them?',
      a: 'No. The text is Unicode, which every browser and phone displays. To type them, the test above emulates the Remington GAIL, Kruti Dev 010 or Inscript layout from your English keyboard, so nothing is installed.',
    },
    {
      topic: 'Length',
      q: 'How many words should a Hindi typing paragraph have?',
      a: 'More than the candidate can finish at the target speed. At 25 WPM over 10 minutes that is 250 words, which is why these run 240 to 270 words. RRB NTPC states at least 250 words; MP High Court about 350.',
    },
    {
      topic: 'Exam',
      q: 'Are these the SSC or RRB Hindi passages?',
      a: 'No. Boards do not publish their passages and this site does not claim exam papers. The paragraphs follow the same official register, length and conjunct density.',
    },
    {
      topic: 'Layout',
      q: 'Which Hindi layout should I practise on?',
      a: 'The one your notice names. SSC CHSL accepts Mangal only from 2026 (Remington GAIL or Inscript keys both produce it); RRB names Kruti Dev or Mangal; CAPF and Patna High Court name Mangal with Remington GAIL; RSSB names DevLys 010, which shares the Kruti Dev keys.',
    },
    {
      topic: 'PDF',
      q: 'Can I get the Hindi paragraphs as a PDF?',
      a: 'Use Print in your browser and choose Save as PDF. The Devanagari prints as it displays, with each passage titled, which is enough for paper practice.',
    },
  ],
  related: [
    { path: '/hindi-typing-test', title: 'Hindi Typing Test', text: 'All Hindi layouts on one test card.' },
    { path: '/10-minute-hindi-typing-test', title: '10 Minute Hindi Typing Test', text: 'The fixed exam length in Hindi.' },
    { path: '/kruti-dev-typing-test', title: 'Kruti Dev Typing Test', text: 'Kruti Dev 010 keys with the chart.' },
    { path: '/mangal-typing-test', title: 'Mangal Typing Test', text: 'Inscript keys for Mangal exams.' },
    { path: '/remington-gail-typing-test', title: 'Remington GAIL Typing Test', text: 'The typewriter layout CPCT and courts name.' },
    { path: '/typing-test-paragraph', title: 'English Typing Paragraphs', text: 'Six English passages in full.' },
    { path: '/rrb-ntpc-test', title: 'RRB NTPC Typing Test', text: '30 WPM English, 25 Hindi, no Backspace.' },
    { path: '/ssc-chsl-test', title: 'SSC CHSL Typing Test', text: '35 WPM English, 30 WPM Hindi.' },
    { path: '/kruti-dev-to-unicode-converter', title: 'Kruti Dev to Unicode Converter', text: 'Turn Kruti Dev text into Unicode Hindi.' },
    { path: '/5-minute-typing-test', title: '5 Minute Typing Test', text: 'Rajasthan High Court paper length.' },
  ],
};
