/**
 * Keyword landing pages, in slugs.js order. Each page's content is in its own
 * file (see README.md); KeywordTestPage.tsx renders them, and the prerender
 * script and the backend crawler route list read the same data.
 */
const { keywordPageSlugs } = require('./slugs');

const PAGES = {
  'kruti-dev-typing-test': require('./kruti-dev-typing-test'),
  'mangal-typing-test': require('./mangal-typing-test'),
  'remington-gail-typing-test': require('./remington-gail-typing-test'),
  'english-typing-test': require('./english-typing-test'),
  '1-minute-typing-test': require('./1-minute-typing-test'),
  '5-minute-typing-test': require('./5-minute-typing-test'),
  '10-minute-typing-test': require('./10-minute-typing-test'),
  '15-minute-typing-test': require('./15-minute-typing-test'),
  'kdph-to-wpm-calculator': require('./kdph-to-wpm-calculator'),
  'kruti-dev-to-unicode-converter': require('./kruti-dev-to-unicode-converter'),
  'unicode-to-kruti-dev-converter': require('./unicode-to-kruti-dev-converter'),
  '2-minute-typing-test': require('./2-minute-typing-test'),
  '35-wpm-typing-test': require('./35-wpm-typing-test'),
  '2000-key-depressions-typing-test': require('./2000-key-depressions-typing-test'),
  'wpm-calculator': require('./wpm-calculator'),
  'typing-test-paragraph': require('./typing-test-paragraph'),
  'hindi-typing-paragraph': require('./hindi-typing-paragraph'),
  '10-minute-hindi-typing-test': require('./10-minute-hindi-typing-test'),
  'number-typing-test': require('./number-typing-test'),
};

const keywordPages = keywordPageSlugs.map((slug) => PAGES[slug]);

module.exports = { keywordPages, keywordPageSlugs };
