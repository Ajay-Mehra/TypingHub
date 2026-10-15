/**
 * Routes of the keyword landing pages: one URL per search intent (a Hindi
 * layout, an English test, a test length, a speed conversion, the Kruti Dev
 * ↔ Unicode converter). The content
 * of each page lives in its own file in this folder and is loaded only by the
 * page itself, so the app shell stays small. The prerender script, the
 * crawler route list and the sitemap read the same list.
 */
const keywordPageSlugs = [
  'kruti-dev-typing-test',
  'mangal-typing-test',
  'remington-gail-typing-test',
  'english-typing-test',
  '1-minute-typing-test',
  '5-minute-typing-test',
  '10-minute-typing-test',
  '15-minute-typing-test',
  'kdph-to-wpm-calculator',
  'kruti-dev-to-unicode-converter',
  'unicode-to-kruti-dev-converter',
  '2-minute-typing-test',
  '35-wpm-typing-test',
  '2000-key-depressions-typing-test',
  'wpm-calculator',
  'typing-test-paragraph',
  'hindi-typing-paragraph',
  '10-minute-hindi-typing-test',
  'number-typing-test',
];

module.exports = { keywordPageSlugs };
