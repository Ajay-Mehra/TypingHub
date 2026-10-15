# Keyword landing pages

One file per page, named `<slug>.js`, exporting one object with
`module.exports = { ... }`. `index.js` collects them; `slugs.js` lists the
routes. Pages render through `src/pages/KeywordTestPage.tsx` with the existing
`th-card`, `tt-req-table` and `tt-info-note` styles, so no page needs its own
CSS.

```js
module.exports = {
  slug: 'kruti-dev-typing-test',            // the URL path without '/'
  title: '… | TypingHub',                    // <title>, about 50–65 characters
  description: '…',                          // meta description, 140–160 characters
  h1: '…',                                   // the page's only h1
  sub: '…',                                  // one line under the h1
  badge: '…',                                // short label on the h1 row
  snippet: '…',                              // exact text that appears on the page (prerender check)
  engine: {                                  // null for a page without the typing test
    testName: '…',
    timeLimit: 600,                          // seconds
    fixedDuration: true,                     // hide the duration menu (a fixed-length test)
    passageCategory: 'Typing Test',          // 'Hindi Typing Test' for Hindi pages
    hindiMinWpm: 25,                         // shows the Language menu
    defaultLanguage: 'hindi',                // optional
    hindiLayout: 'krutidev',                 // optional: 'remington' | 'krutidev' | 'inscript'
    qualificationCriteria: { minWpm: 30, minAccuracy: 85 },
  },
  sections: [
    // icon: keyboard | clock | table | lightbulb | question | font | globe | mobile | list | link | check | chart | language | cog | pen
    { type: 'cards', id: 'x-layouts', icon: 'keyboard', title: '…', sub: '…', badge: '…',
      cards: [{ color: 'orange', icon: 'keyboard', pill: '…', title: '…', text: '…' }] },   // colors: orange | blue | green | purple
    { type: 'table', id: 'x-exams', icon: 'table', title: '…', sub: '…', badge: '…',
      headers: ['Exam', '…'], rows: [{ cells: ['…', '…'], link: '/ssc-chsl-test' }],       // link wraps the first cell
      firstColumnLang: 'hi' },                                                            // optional
    { type: 'note', strong: '…', text: '…' },
    { type: 'list', id: 'x-tips', icon: 'list', title: '…', sub: '…', items: ['…'] },
    { type: 'kdphCalculator', id: 'x-calc', icon: 'chart', title: '…', sub: '…' },
    // Net WPM from words, minutes and full/half mistakes (src/typing/sscFormulas.ts)
    { type: 'netWpmCalculator', id: 'x-net', icon: 'chart', title: '…', sub: '…' },
    // Passages shown in full; items come from passages/*.json (copies of a free category)
    { type: 'passages', id: 'x-list', icon: 'pen', title: '…', sub: '…', lang: 'hi', practiceLabel: '…', items: [{ title: '…', content: '…' }] },
    // Kruti Dev ↔ Unicode converter (src/typing/krutidevConvert.ts), browser only;
    // direction sets which box comes first: 'kruti-to-unicode' | 'unicode-to-kruti'
    { type: 'krutiConverter', id: 'x-conv', icon: 'language', title: '…', sub: '…', direction: 'kruti-to-unicode' },
  ],
  faqs: [{ topic: '…', q: '…?', a: '…' }],
  related: [{ path: '/hindi-typing-test', title: '…', text: '…' }],
};
```

Facts must come from the repo's research and exam data
(`docs/reports/*.md`, `src/data/examData/*`, `src/data/examUniqueCopy.js`,
`src/pages/HindiTypingTest.tsx`). Say "check your notice" where a rule rests
on coaching coverage. No user counts, testimonials or invented statistics.

Keep `related` at 10 cards: the grid is 5 columns on desktop, so 10 fills two
rows. Exam pages link here through the 6th chip of `relatedTests` in
`src/data/examData/*` (two rows of 3).
