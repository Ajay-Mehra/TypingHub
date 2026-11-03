const crypto = require('crypto');
const Passage = require('../models/Passage');
const Publication = require('../models/CertificatePassagePublication');
const cache = require('./cache');
const { decoratePassage, hashContent } = require('./passageMetadata');
const { normalizedHash } = require('./generalPractice');
const { normalizePassage } = require('./typingScore');
const CATEGORY = 'Certificate Assessment Bank';
const LEGACY_CATEGORIES = ['Certificate Test', 'certificate-test', 'Typing Certificate Test'];
const isReservedPassage = p => (p.testTypes || []).includes(CATEGORY);

function validateBank(rows) {
  if (rows.length < 30 || rows.length > 1000) throw new Error('Certificate assessment needs 30–1000 dedicated English texts.');
  const seen = new Set(); let minScore = 100, maxScore = 0;
  for (const row of rows) {
    const p = decoratePassage(row), text = normalizePassage(p.content), hash = normalizedHash(text);
    if (row.testTypes?.length !== 1 || !isReservedPassage(row)) throw new Error('Certificate texts need one exclusive bank assignment.');
    if (p.language !== 'english' || p.difficulty !== 'medium') throw new Error(`Use comparable Medium English prose: ${p.title}`);
    if (text.length < 4000 || text.length > 5500) throw new Error(`Each source text needs 4,000–5,500 normalized characters: ${p.title}`);
    if (seen.has(hash)) throw new Error('Certificate bank contains duplicate text.');
    seen.add(hash); minScore = Math.min(minScore, p.analysis.score); maxScore = Math.max(maxScore, p.analysis.score);
  }
  return { english: rows.length, difficulty: 'medium', scoreRange: [minScore, maxScore] };
}

async function loadCertificateBank() {
  const cached = cache.get('passages:certificate:bank'); if (cached) return cached;
  const publication = await Publication.findById('certificate').lean();
  if (!publication) return null; // Unpublished rollout keeps the three legacy stages.
  const rows = await Passage.find({ _id: { $in: publication.manifest.map(p => p.passageId) } }).lean();
  if (rows.length !== publication.manifest.length || rows.some(p => hashContent(p.content) !== publication.manifest.find(m => String(m.passageId) === String(p._id))?.contentHash)) {
    throw new Error('Published certificate text changed; review its export before republishing.');
  }
  validateBank(rows);
  const bank = { revision: publication.revision, passages: rows.map(decoratePassage) };
  cache.set('passages:certificate:bank', bank, 600); return bank;
}

async function selectSittingPassages() {
  const bank = await loadCertificateBank();
  if (!bank) {
    const { inBrowserOrder } = require('./certificateAttempts');
    const rows = inBrowserOrder(await Passage.find({testTypes:{$in:LEGACY_CATEGORIES}}).sort({_id:-1}).select('_id title content').lean());
    if (rows.length < 3) throw new Error('Three certificate passages are required before an assessment can begin.');
    return rows.slice(0,3).map((p,i) => ({stage:i+1,sourceIds:[p._id],content:normalizePassage(p.content),contentHash:hashContent(normalizePassage(p.content)),bankRevision:'legacy-reference'}));
  }
  const pool = [...bank.passages];
  for (let i = pool.length-1; i > 0; i--) {const j=crypto.randomInt(i+1); [pool[i],pool[j]]=[pool[j],pool[i]];}
  const result = [];
  for (let stage = 1; stage <= 3; stage++) {
    const selected = []; let content = '';
    while (content.length < 8000) {
      const p = pool.pop(); if (!p) throw new Error('Not enough distinct certificate text for this sitting.');
      selected.push(p); content = selected.map(p => normalizePassage(p.content)).join(' ');
    }
    result.push({stage,sourceIds:selected.map(p=>p._id),content,contentHash:hashContent(content),bankRevision:bank.revision});
  }
  return result;
}
module.exports = {CATEGORY, LEGACY_CATEGORIES, isReservedPassage, validateBank, loadCertificateBank, selectSittingPassages};
