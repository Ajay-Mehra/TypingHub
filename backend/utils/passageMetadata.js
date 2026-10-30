const crypto = require('crypto');

const ALGORITHM_VERSION = 1;
const hashContent = content => crypto.createHash('sha256').update(String(content)).digest('hex');
const clamp = (value, low, high) => Math.max(0, Math.min(1, (value - low) / (high - low)));
const round = value => Math.round(value * 10000) / 10000;

/** A typing-effort estimate, not a reading grade or an official exam rating.
 * Hindi avoids English word-length thresholds: matras change word length
 * without reliably identifying the keyboard effort of a particular layout.
 */
function analysePassage(content) {
  const text = String(content || '');
  const words = text.trim().split(/\s+/u).filter(Boolean);
  const letters = text.match(/[A-Za-z]+(?:['-][A-Za-z]+)*/g) || [];
  const chars = Math.max(1, text.replace(/\s/gu, '').length);
  const devanagari = (text.match(/[\u0900-\u097f]/gu) || []).length;
  const latin = (text.match(/[A-Za-z]/g) || []).length;
  const language = devanagari > latin ? 'hindi' : 'english';
  const digitRatio = (text.match(/[0-9०-९]/gu) || []).length / chars;
  const punctuationRatio = (text.match(/[.,;:!?()[\]"'\/\-।]/gu) || []).length / chars;
  const shiftedRatio = (text.match(/[A-Z:"?!()@#$%&*+_{}<>]/g) || []).length / chars;
  const avgWordLength = letters.reduce((sum, word) => sum + word.replace(/[^A-Za-z]/g, '').length, 0) / Math.max(1, letters.length);
  const longWordRatio = letters.filter(word => word.length >= 9).length / Math.max(1, letters.length);
  const mechanical = .30 * clamp(digitRatio, 0, .025) + .25 * clamp(punctuationRatio, .015, .05);
  const lexical = language === 'english'
    ? .20 * clamp(avgWordLength, 4, 6.5) + .15 * clamp(longWordRatio, .04, .25) + .10 * clamp(shiftedRatio, .02, .08)
    : .45 * clamp((text.match(/[्]/gu) || []).length / chars, .005, .07);
  const score = Math.round(100 * (mechanical + lexical));
  return {
    algorithmVersion: ALGORITHM_VERSION, language, wordCount: words.length,
    characterCount: text.length, avgWordLength: round(avgWordLength),
    longWordRatio: round(longWordRatio), digitRatio: round(digitRatio),
    punctuationRatio: round(punctuationRatio), shiftedRatio: round(shiftedRatio),
    score, difficulty: score < 30 ? 'easy' : score < 55 ? 'medium' : 'hard',
  };
}

function decoratePassage(passage) {
  const row = typeof passage.toObject === 'function' ? passage.toObject() : { ...passage };
  // Older records work without a migration. Do not write to the DB or stamp
  // old material as NEW just because it was first analysed after deployment.
  const contentHash = hashContent(row.content || '');
  const analysis = row.analysis?.algorithmVersion === ALGORITHM_VERSION && row.contentHash === contentHash
    ? row.analysis : analysePassage(row.content);
  return { ...row, contentHash, analysis, difficulty: analysis.difficulty,
    language: analysis.language, wordCount: analysis.wordCount };
}

module.exports = { ALGORITHM_VERSION, hashContent, analysePassage, decoratePassage };
