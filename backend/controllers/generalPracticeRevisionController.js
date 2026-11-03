const Passage = require('../models/Passage');
const Publication = require('../models/GeneralPracticePublication');
const cache = require('../utils/cache');
const { hashContent } = require('../utils/passageMetadata');
const { CATEGORY, isReservedPassage, normalizedHash, validateBank } = require('../utils/generalPractice');

// Private review/import only. No seed, startup import, deletion, payment or mail.
function createBankRevisionController({ Publication, CATEGORY, isReservedPassage, validateBank, format = 'typinghub-general-practice-revision-v1', minPassages = 102, publicationId = 'general', bankId = 'general-practice', mapSource, maxContentLength=10000 }) {
async function generalPracticeRevision(req, res) {
  const progress = { added: 0, unassigned: 0, skipped: 0 };
  try {
    const revision = req.body?.revision;
    if (revision?.format !== format || revision.category !== CATEGORY ||
      !Array.isArray(revision.passages) || revision.passages.length < minPassages || revision.passages.length > 1000 ||
      !Array.isArray(revision.originals) || revision.originals.length > 1000) throw new Error(`Choose a complete ${bankId} revision with ${minPassages}–1000 passages and its original manifest.`);
    const originalIds = new Set();
    for (const item of revision.originals) {
      if (!item || typeof item.passageId !== 'string' || !/^[a-f0-9]{24}$/i.test(item.passageId) ||
          typeof item.contentHash !== 'string' || !/^[a-f0-9]{64}$/.test(item.contentHash) || originalIds.has(item.passageId.toLowerCase())) {
        throw new Error('Original manifest needs unique passage IDs and unchanged SHA-256 content hashes.');
      }
      originalIds.add(item.passageId.toLowerCase());
    }
    const titles = new Set(), hashes = new Set();
    const desired = revision.passages.map(item => {
      if (!item || typeof item.title !== 'string' || item.title.trim() !== item.title || item.title.length < 3 || item.title.length > 200 || /[<>{}[\]\\|`~@#$%^*+=]/.test(item.title)) throw new Error('Passage titles must be plain text, unique and 3–200 characters.');
      if (typeof item.content !== 'string' || item.content.trim() !== item.content || item.content.length < 500 || item.content.length > maxContentLength || /<\/?[a-z][^>]*>/i.test(item.content)) throw new Error(`Invalid practice text: ${item.title}`);
      if (item.testTypes || item.categories || (!mapSource&&(item.practiceSource !== 'original-practice'||item.source))) throw new Error('Bank revisions need approved source text; assignments are fixed by this importer.');
      const source=mapSource?mapSource(item):{practiceSource:'original-practice'};
      const key = item.title.toLowerCase(), hash = normalizedHash(item.content);
      if (titles.has(key) || hashes.has(hash)) throw new Error('Duplicate title or content in the revision.');
      titles.add(key); hashes.add(hash);
      return { title: item.title, content: item.content, ...source, testTypes: [CATEGORY] };
    });
    const counts = validateBank(desired);
    const digest = hashContent(JSON.stringify({ category: CATEGORY, passages: desired, originals: revision.originals }));
    if (req.body.dryRun === false && req.body.expectedDigest !== digest) throw new Error('Preview this exact revision before applying it.');
    const publication = await Publication.findById(publicationId).lean();
    const resume = publication?.revision === digest;
    const oldManifest = resume ? publication.previousManifest || [] : publication?.manifest || [];
    const comparable = list => list.map(p => `${String(p.passageId).toLowerCase()}:${p.contentHash}`).sort().join('|');
    if (comparable(oldManifest) !== comparable(revision.originals)) throw new Error('The active bank changed after this export. Export its current manifest and preview again.');
    const rows = await Passage.find({}).select('title content testTypes practiceSource source contentHash analysis difficulty language wordCount contentCreatedAt contentUpdatedAt createdAt updatedAt').lean();
    const byTitle = new Map(), titleCounts = new Map();
    const byHash = new Map();
    for (const p of rows) {
      const title = p.title.toLowerCase();
      byTitle.set(title, p); titleCounts.set(title, (titleCounts.get(title) || 0) + 1);
      const key = normalizedHash(p.content);
      if (!byHash.has(key)) byHash.set(key, []);
      byHash.get(key).push(p);
    }
    const conflicts = [], additions = [], kept = [];
    for (const p of desired) {
      const existing = byTitle.get(p.title.toLowerCase());
      if (titleCounts.get(p.title.toLowerCase()) > 1) conflicts.push(`Ambiguous existing title: ${p.title}`);
      const duplicates = byHash.get(normalizedHash(p.content)) || [];
      if (existing && (existing.content !== p.content || existing.testTypes?.length !== 1 || !isReservedPassage(existing) || existing.practiceSource !== p.practiceSource || (mapSource&&JSON.stringify(mapSource(existing))!==JSON.stringify(mapSource(p))))) conflicts.push(`Title belongs to other/changed content: ${p.title}`);
      if (duplicates.some(other => !existing || String(other._id) !== String(existing._id))) conflicts.push(`Actual text already exists elsewhere: ${p.title}`);
      if (!existing) additions.push(p);
      else kept.push(existing);
    }
    const oldIds = new Set(oldManifest.map(p => String(p.passageId)));
    const keepIds = new Set(kept.map(p => String(p._id)));
    const unknown = rows.filter(p => isReservedPassage(p) && !oldIds.has(String(p._id)) && !keepIds.has(String(p._id)));
    if (unknown.length) conflicts.push('There are unreviewed passages in the reserved bank; export/reconcile them first.');
    const retiring = rows.filter(p => oldIds.has(String(p._id)) && !keepIds.has(String(p._id)));
    if (!resume && oldManifest.some(m => !rows.some(p => String(p._id) === String(m.passageId)))) conflicts.push('An original passage is missing; reconcile the current bank before publishing.');
    for (const p of retiring) {
      if (resume && !isReservedPassage(p)) continue;
      const expected = oldManifest.find(m => String(m.passageId) === String(p._id));
      if (hashContent(p.content) !== expected.contentHash || p.testTypes?.length !== 1 || !isReservedPassage(p)) conflicts.push(`Original changed: ${p.title}`);
    }
    if (conflicts.length) return res.status(409).json({ message: 'Nothing was changed. Resolve the revision conflicts.', conflicts });
    progress.skipped = kept.length;
    if (req.body.dryRun !== false) return res.json({ success: true, digest, courseId: bankId, counts: { add: additions.length, unassign: retiring.filter(isReservedPassage).length, skipped: kept.length },
      additions: additions.map(p => p.title), unassign: retiring.filter(isReservedPassage).map(p => p.title), balance: counts,
      backup: { format: `${bankId}-backup-v1`, publication, passages: rows.filter(p => isReservedPassage(p)), exportedAt: new Date().toISOString() } });
    const created = [];
    for (const p of additions) { created.push(await Passage.create(p)); progress.added++; }
    const final = [...kept, ...created];
    const manifest = final.map(p => ({ passageId: p._id, contentHash: hashContent(p.content) }));
    if (!resume) {
      const value = { revision: digest, manifest, previousManifest: oldManifest, publishedAt: new Date() };
      if (!publication) await Publication.create({ _id: publicationId, ...value });
      else {
        const updated = await Publication.updateOne({ _id: publicationId, revision: publication.revision }, { $set: value });
        if (updated.modifiedCount !== 1) throw new Error('Concurrent publication; preview again.');
      }
    }
    // Only obsolete records of THIS bank are unassigned. They are never deleted.
    for (const p of retiring) {
      if (!isReservedPassage(p)) continue; // safe resume after cleanup
      const updated = await Passage.updateOne({ _id: p._id, content: p.content, testTypes: p.testTypes }, { $pull: { testTypes: CATEGORY } });
      if (updated.modifiedCount !== 1) throw new Error(`Concurrent change while retiring ${p.title}; preview again.`);
      progress.unassigned++;
    }
    return res.json({ success: true, data: progress, message: `${bankId} bank published. Other tests and courses were not reassigned.` });
  } catch (error) {
    return res.status(409).json({ success: false, message: error.message, data: progress });
  } finally {
    if (progress.added || progress.unassigned || req.body?.dryRun === false) cache.invalidatePattern(/^passages:/);
  }
}

async function exportGeneralPractice(req, res) {
  try {
    const publication = await Publication.findById(publicationId).lean();
    const rows = publication ? await Passage.find({ _id: { $in: publication.manifest.map(p => p.passageId) } }).lean() : [];
    if (publication && (rows.length !== publication.manifest.length || rows.some(p => !isReservedPassage(p) || p.testTypes.length !== 1 ||
        hashContent(p.content) !== publication.manifest.find(m => String(m.passageId) === String(p._id))?.contentHash))) {
      return res.status(409).json({ message: 'The published bank changed; reconcile the stored manifest before exporting a replacement.' });
    }
    res.set('Cache-Control', 'no-store');
    return res.json({ format, category: CATEGORY,
      originals: (publication?.manifest || []).map(p => ({ passageId: String(p.passageId), contentHash: p.contentHash })),
      passages: rows.map(p => ({ title: p.title, content: p.content, practiceSource: p.practiceSource,...(p.source?.url?{source:p.source}:{}) })) });
  } catch (error) { return res.status(503).json({ message: 'Practice export unavailable. Try again without changing the current bank.' }); }
}
return { applyRevision: generalPracticeRevision, exportRevision: exportGeneralPractice };
}
const general = createBankRevisionController({Publication, CATEGORY, isReservedPassage, validateBank});
module.exports = { generalPracticeRevision: general.applyRevision, exportGeneralPractice: general.exportRevision, createBankRevisionController };
