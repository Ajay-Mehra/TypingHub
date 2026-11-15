const crypto = require('crypto');

const hashContent = content => crypto.createHash('sha256').update(String(content)).digest('hex');
const { ALGORITHM_VERSION, analysePassage } = require('./typingScoring/passageAnalysis');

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
