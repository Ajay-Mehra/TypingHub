const Passage = require('../models/Passage');
const { coursePassageCourseId, passageFilterForCategory } = require('./passageController');
const { hashContent } = require('../utils/passageMetadata');
const cache = require('../utils/cache');
const { publicError } = require('../utils/safeError');
const { passageSourceFields } = require('../utils/passageSource');

const escape = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const validTitle = title => typeof title === 'string' && title.trim() === title && title.length >= 3 && title.length <= 200 && !/[<>{}[\]\\|`~@#$%^*+=]/.test(title);
const belongs = (row, courseId) => (row.testTypes || []).some(category => coursePassageCourseId(category) === courseId);
// A request is bounded, but a course is not capped at 200 English / 100 Hindi.
// Match the normal bulk-import batch size; larger libraries can grow in batches.
const MAX_REVISION_BATCH = 1000;

/** Authenticated, course-scoped replacement of a passage set. No deletion or
 * cross-course reassignment. Preview first; originals are returned as backup.
 * Adds precede unassignment. Per-row compare-and-set protects concurrent edits.
 * Repeating a partially completed batch is safe; matching additions are skipped.
 */
async function coursePassageRevision(req, res) {
  const progress = { added: 0, unassigned: 0, skipped: 0 };
  try {
    const revision = req.body?.revision;
    if (!revision || revision.format !== 'typinghub-course-revision-v1' ||
        typeof revision.courseCategory !== 'string' || !Array.isArray(revision.additions) || !Array.isArray(revision.unassign)) {
      return res.status(400).json({ message: 'Expected a TypingHub course revision JSON file.' });
    }
    const courseId = coursePassageCourseId(revision.courseCategory);
    if (!courseId || courseId === 'unknown-course' || revision.courseId !== courseId) {
      return res.status(400).json({ message: 'The revision must name one recognised paid course.' });
    }
    const additions = revision.additions;
    const removals = revision.unassign;
    // A reviewed full replacement can consolidate a larger old set. It still
    // has to account for every current course passage and each content hash.
    if (!additions.length || additions.length > MAX_REVISION_BATCH || removals.length > MAX_REVISION_BATCH ||
        (removals.length > additions.length && revision.requireOriginalSet !== true)) {
      return res.status(400).json({ message: 'A revision needs 1–1000 additions and at most 1000 unassignments per batch. Retiring more passages than it adds requires a full replacement from the current course export.' });
    }
    const titles = new Set();
    for (const item of [...additions, ...removals]) {
      if (!item || !validTitle(item.title) || titles.has(item.title.toLowerCase())) {
        return res.status(400).json({ message: 'Titles must be valid and unique across the revision.' });
      }
      titles.add(item.title.toLowerCase());
    }
    for (const item of additions) {
      if (typeof item.content !== 'string') {
        return res.status(400).json({ message: `Invalid plain-text content for ${item.title}.` });
      }
      try { passageSourceFields(item); } catch (error) { return res.status(400).json({ message: `${item.title}: ${error.message}` }); }
    }
    if (removals.some(item => !/^[a-f0-9]{64}$/.test(item.expectedContentHash || ''))) {
      return res.status(400).json({ message: 'Every unassignment requires the original SHA-256 content hash.' });
    }
    // This new Hindi bank must never start with copied free or paid text.
    // Legacy records may lack contentHash. Stream only the comparison fields
    // and repeat on apply, allowing an exact, exclusively owned retry.
    if (courseId === 'mp-high-court') {
      const fingerprint = text => hashContent(String(text || '').normalize('NFC')
        .replace(/[\u200b-\u200d\ufeff]/g, '').replace(/\s+/gu, ' ').trim());
      const proposed = new Map(additions.map(item => [fingerprint(item.content), item]));
      if (proposed.size !== additions.length) {
        return res.status(409).json({ message: 'The MPHC revision contains duplicate passage text.' });
      }
      const inventory = Passage.find({}, 'title content testTypes').lean().cursor();
      for await (const stored of inventory) {
        const match = proposed.get(fingerprint(stored.content));
        if (!match) continue;
        if (stored.title !== match.title || stored.content !== match.content ||
            stored.testTypes?.length !== 1 || !belongs(stored, courseId)) {
          return res.status(409).json({ message: 'MPHC text already exists outside its exclusive course record.' });
        }
      }
    }
    const digest = hashContent(JSON.stringify({ courseId, courseCategory: revision.courseCategory, additions, unassign: removals, requireOriginalSet: revision.requireOriginalSet === true }));
    if (req.body.dryRun === false && req.body.expectedDigest !== digest) {
      return res.status(400).json({ message: 'Preview this exact revision before applying it.' });
    }
    const requestedTitles = [...additions, ...removals].map(item => new RegExp(`^${escape(item.title)}$`, 'i'));
    const rows = await Passage.find({ title: { $in: requestedTitles } }).lean();
    if (revision.requireOriginalSet === true) {
      const assigned = await Passage.find(passageFilterForCategory(revision.courseCategory)).lean();
      const extra = assigned.filter(row => belongs(row, courseId) && !titles.has(row.title.toLowerCase()));
      if (extra.length) return res.status(409).json({ message: 'The course has additional passages absent from this export. Export the current course before applying a full replacement.', conflicts: extra.map(row => row.title) });
    }
    const byTitle = new Map();
    for (const row of rows) {
      const key = row.title.toLowerCase();
      if (byTitle.has(key)) return res.status(409).json({ message: `Ambiguous existing title: ${row.title}. Resolve it before applying a revision.` });
      byTitle.set(key, row);
    }
    const toAdd = [];
    const toUnassign = [];
    const conflicts = [];
    for (const item of additions) {
      const old = byTitle.get(item.title.toLowerCase());
      if (!old) {
        // Current import limits apply to new content. An identical retained
        // legacy row is skipped, never rewritten: historical spacing/length
        // must not force deletion or mutation during a full scoped revision.
        if (item.content.trim() !== item.content || item.content.length < 100 || item.content.length > 5000 || /<\/?[a-z][^>]*>/i.test(item.content)) {
          return res.status(400).json({ message: `Invalid plain-text content for ${item.title}.` });
        }
        toAdd.push(item);
      }
      else if (old.content === item.content && belongs(old, courseId)) progress.skipped++;
      else conflicts.push(`Existing title has different content or course: ${item.title}`);
    }
    for (const item of removals) {
      const old = byTitle.get(item.title.toLowerCase());
      if (!old) conflicts.push(`Original passage was not found: ${item.title}`);
      else if (!belongs(old, courseId)) {
        // A full replacement must match its source inventory. It can resume
        // after removals only when all additions are already present (all
        // additions precede the first removal). Catches an applied v1 file.
        if (revision.requireOriginalSet === true && toAdd.length) conflicts.push(`Original course assignment differs from the export: ${item.title}. Export the current course before a full replacement.`);
        else progress.skipped++;
      }
      else if (hashContent(old.content) !== item.expectedContentHash) conflicts.push(`Original content changed after export: ${item.title}`);
      else toUnassign.push(old);
    }
    if (conflicts.length) return res.status(409).json({ message: 'Revision conflicts found; nothing was changed.', conflicts });
    if (req.body.dryRun !== false) {
      return res.json({ success: true, digest, courseId,
        counts: { add: toAdd.length, unassign: toUnassign.length, skipped: progress.skipped },
        additions: toAdd.map(item => item.title), unassign: toUnassign.map(item => item.title),
        backup: { format: 'typinghub-course-revision-backup-v1', courseId, exportedAt: new Date().toISOString(), passages: toUnassign },
      });
    }
    try {
      for (const item of toAdd) {
        await Passage.create({ title: item.title, content: item.content, testTypes: [revision.courseCategory],
          ...passageSourceFields(item) });
        progress.added++;
      }
      // A failure during additions leaves all originals assigned. A later
      // conflict may leave a partial unassignment; report it, never hide it.
      for (const old of toUnassign) {
        const aliases = old.testTypes.filter(category => coursePassageCourseId(category) === courseId);
        const result = await Passage.updateOne({ _id: old._id, title: old.title, content: old.content, testTypes: old.testTypes },
          { $pull: { testTypes: { $in: aliases } } });
        if (result.modifiedCount !== 1) throw new Error(`Concurrent change while unassigning ${old.title}. Preview and retry the batch.`);
        progress.unassigned++;
      }
    } finally {
      if (progress.added || progress.unassigned) cache.invalidatePattern(/^passages:/);
    }
    return res.json({ success: true, message: 'Course revision applied. Retired passages remain in the database.', data: progress });
  } catch (error) {
    console.error('Course passage revision:', error.message);
    return res.status(409).json({ success: false,
      message: `Revision stopped: ${progress.added} added and ${progress.unassigned} unassigned. Preview the same file to resume safely.`,
      data: progress, error: publicError(error) });
  }
}

module.exports = { coursePassageRevision };
