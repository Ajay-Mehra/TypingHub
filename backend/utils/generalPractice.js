const Passage = require('../models/Passage');
const Publication = require('../models/GeneralPracticePublication');
const cache = require('./cache');
const { decoratePassage, hashContent } = require('./passageMetadata');
const { GENERAL_PRACTICE_CATEGORY: CATEGORY, GENERAL_PRACTICE_BANK: BANK, LEVELS, practiceDay, dailyPassages, millisecondsToNextDay } = require('../../react-frontend/src/utils/generalPracticeSchedule');
const isGeneralCategory = value => String(value || '').trim().toLowerCase().replace(/-/g, ' ') === CATEGORY.toLowerCase();
const isReservedPassage = row => (row.testTypes || []).some(isGeneralCategory);
// Match the engine's displayed reference text before testing uniqueness.
const normalizedHash = text => hashContent(String(text).replace(/[‘’]/g,"'").replace(/[“”]/g,'"').normalize('NFC').replace(/[\u200B-\u200D\u2060\uFEFF\u00AD]/g, '').replace(/\s+/gu, ' ').trim().toLowerCase());

function validateBank(rows) {
  const counts = { english: { easy: 0, medium: 0, hard: 0 }, hindi: { easy: 0, medium: 0, hard: 0 } };
  const hashes = new Set();
  for (const row of rows) {
    if (row.testTypes?.length !== 1 || !isGeneralCategory(row.testTypes[0])) throw new Error('General practice passages must have one exclusive assignment.');
    const p = decoratePassage(row), hash = normalizedHash(p.content);
    if (hashes.has(hash)) throw new Error('General practice contains duplicate text.');
    hashes.add(hash);
    if (!counts[p.language] || !LEVELS.includes(p.difficulty)) throw new Error('Unsupported practice language or difficulty.');
    counts[p.language][p.difficulty]++;
  }
  if (Object.values(counts).some(levels => LEVELS.some(level => levels[level] < 17))) throw new Error('The bank needs at least 17 original passages at each level in both languages.');
  return counts;
}

async function loadGeneralPractice() {
  const cached = cache.get('passages:general-practice:bank');
  if (cached) return cached;
  const publication = await Publication.findById('general').lean();
  if (!publication) {
    // Preserve existing traffic until the owner has reviewed and published the
    // complete new bank. These old records are NOT imported into the new bank.
    const { passageFilterForCategory, isCoursePassage } = require('../controllers/passageController');
    const rows = await Passage.find(passageFilterForCategory('Typing Test')).sort({ _id: -1 }).lean();
    return { published: false, passages: rows.filter(p => !isCoursePassage(p) && !isReservedPassage(p)).map(p => ({ ...decoratePassage(p), legacyGeneralPractice: true })) };
  }
  const rows = await Passage.find({ _id: { $in: publication.manifest.map(p => p.passageId) } }).lean();
  if (rows.length !== publication.manifest.length || rows.some(p => publication.manifest.find(m => String(m.passageId) === String(p._id))?.contentHash !== hashContent(p.content))) {
    throw new Error('Published practice content changed. Review its current export before republishing.');
  }
  const counts = validateBank(rows);
  const result = { published: true, revision: publication.revision, counts,
    passages: rows.map(p => ({ ...decoratePassage(p), practiceBank: BANK })) };
  cache.set('passages:general-practice:bank', result, 600);
  return result;
}

const escapeHtml = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
async function withGeneralPracticeHtml(html, pathname, res) {
  if (pathname.replace(/\/+$/, '') !== '/typing-test') return html;
  const bank = await loadGeneralPractice();
  const day = practiceDay();
  const passages = bank.published
    ? ['english', 'hindi'].flatMap(language => dailyPassages(bank.passages.filter(p => p.language === language), day))
    : bank.passages;
  if (!passages.length) return html;
  // Only public fields. Never put a signed-in response or the full bank into HTML.
  const publicRows = passages.map(p => ({ title: p.title, content: p.content, contentHash: p.contentHash,
    difficulty: p.difficulty, language: p.language, practiceSource: p.practiceSource,
    ...(bank.published ? { practiceBank: BANK } : { legacyGeneralPractice: true }) }));
  const json = JSON.stringify({ route: '/typing-test', categories: [{ category: CATEGORY, passages: publicRows }] })
    .replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
  html = html.replace(/<script\b(?=[^>]*\bid="th-initial-passages")[^>]*>[\s\S]*?<\/script>/g, '');
  html = html.replace('</body>', () => `<script id="th-initial-passages" type="application/json">${json}</script></body>`);
  const english = passages.filter(p => p.language === 'english');
  const first = bank.published ? english[0] : english.sort((a, b) => (Number(a.title.match(/^\d+/)?.[0]) || Infinity) - (Number(b.title.match(/^\d+/)?.[0]) || Infinity))[0];
  if (first) html = html.replace(/(<p\b[^>]*class="sample-text"[^>]*>)[\s\S]*?(<\/p>)/, (_, start, end) => `${start}${escapeHtml(first.content)}${end}`);
  if (res) res.setHeader('Cache-Control', `public, max-age=${Math.max(0, Math.min(60, Math.floor(millisecondsToNextDay() / 1000)))}, must-revalidate`);
  return html;
}

module.exports = { CATEGORY, BANK, isGeneralCategory, isReservedPassage, normalizedHash, validateBank, loadGeneralPractice, withGeneralPracticeHtml };
