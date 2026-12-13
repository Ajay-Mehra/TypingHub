require('./testConfigPlaceholders');
const assert = require('assert');
const path = require('path');
const { hashContent } = require('../utils/passageMetadata');

async function runCoursePassageRevisionTests() {
  const modelPath = path.resolve(__dirname, '../models/Passage.js');
  const controllerPath = path.resolve(__dirname, '../controllers/coursePassageRevisionController.js');
  const saved = require.cache[modelPath];
  let rows, writes, failCreate, failAfterCreates, creates;
  const model = {
    find: filter => !Object.keys(filter).length
      ? { lean: () => ({ cursor: () => rows.values() }) }
      : ({ lean: async () => rows.filter(row => filter.title
      ? filter.title.$in.some(pattern => pattern.test(row.title))
      : filter.$or.some(clause => row.testTypes.some(category => clause.testTypes instanceof RegExp
        ? clause.testTypes.test(category) : clause.testTypes.$in.includes(category))))
      .map(row => ({ ...row, testTypes: [...row.testTypes] })) }),
    create: async item => {
      if (failCreate || creates === failAfterCreates) throw new Error('Injected creation failure');
      creates++;
      writes++; rows.push({ ...item, _id: String(rows.length + 1) });
    },
    updateOne: async (filter, update) => {
      const row = rows.find(item => item._id === filter._id && item.title === filter.title && item.content === filter.content && JSON.stringify(item.testTypes) === JSON.stringify(filter.testTypes));
      if (!row) return { modifiedCount: 0 };
      row.testTypes = row.testTypes.filter(category => !update.$pull.testTypes.$in.includes(category));
      writes++; return { modifiedCount: 1 };
    },
  };
  require.cache[modelPath] = { id: modelPath, filename: modelPath, loaded: true, exports: model };
  delete require.cache[controllerPath];
  // Reload category helpers with the same fake; no database is contacted.
  const passageControllerPath = path.resolve(__dirname, '../controllers/passageController.js');
  const savedPassageController = require.cache[passageControllerPath];
  delete require.cache[passageControllerPath];
  try {
    const { coursePassageRevision } = require(controllerPath);
    const content = 'An original legal practice passage with dates 24.03.2025 and a record reference No. 418/25. '.repeat(4).trim();
    const revision = { format: 'typinghub-course-revision-v1', courseId: 'delhi-high-court', courseCategory: 'Delhi High Court Typing Course',
      additions: [{ title: '1. A New Court Record', content, practiceSource: 'original-fictional' }],
      unassign: [{ title: 'Old Court Record', expectedContentHash: hashContent('Original unchanged text.') }] };
    const reset = () => { rows = [{ _id: '1', title: 'Old Court Record', content: 'Original unchanged text.', testTypes: ['Delhi High Court Course', 'Delhi High Court Typing Course', 'SSC CGL Course'] }]; writes = 0; failCreate = false; failAfterCreates = Infinity; creates = 0; };
    const call = async body => { const res = { code: 200, status(value) { this.code = value; return this; }, json(value) { this.body = value; return this; } }; await coursePassageRevision({ body }, res); return res; };
    reset();
    const mp = { ...revision, courseId: 'mp-high-court', courseCategory: 'MP High Court Course',
      requireOriginalSet: true, unassign: [], additions: [{ title: '1. Court filing', content, practiceSource: 'original-fictional' }] };
    const initial = await call({ revision: mp });
    assert.equal(initial.code, 200);
    assert.deepEqual(initial.body.counts, { add: 1, unassign: 0, skipped: 0 });
    const duplicate = { ...mp.additions[0], title: '2. Renamed', content: content.replace(' ', '   ') };
    assert.equal((await call({ revision: { ...mp, additions: [...mp.additions, duplicate] } })).code, 409);
    rows.push({ ...duplicate, testTypes: ['MP High Court'] });
    const applyMp = { revision: mp, dryRun: false, expectedDigest: initial.body.digest };
    assert.equal((await call(applyMp)).code, 409, 'A later collision with a free passage must block apply');
    assert.equal(writes, 0);
    rows.pop();
    assert.equal((await call(applyMp)).code, 200);
    assert.equal((await call(applyMp)).body.data.skipped, 1);
    assert.equal(writes, 1);
    rows[rows.length - 1].testTypes.push('District Court Course');
    assert.equal((await call(applyMp)).code, 409, 'A shared assignment cannot qualify as an exclusive retry');
    assert.equal(writes, 1);
    reset();
    let preview = await call({ revision });
    assert.equal(preview.code, 200, JSON.stringify(preview.body)); assert.equal(writes, 0);
    assert.deepEqual(preview.body.counts, { add: 1, unassign: 1, skipped: 0 });
    assert.equal(preview.body.backup.passages[0].content, 'Original unchanged text.');
    let response = await call({ revision, dryRun: false, expectedDigest: 'wrong' });
    assert.equal(response.code, 400); assert.equal(writes, 0);
    response = await call({ revision, dryRun: false, expectedDigest: preview.body.digest });
    assert.equal(response.code, 200); assert.equal(rows.length, 2);
    assert.deepEqual(rows[0].testTypes, ['SSC CGL Course'], 'only the intended course aliases are removed');
    assert.equal(rows[0].content, 'Original unchanged text.', 'unassignment never deletes or rewrites original content');
    preview = await call({ revision });
    assert.deepEqual(preview.body.counts, { add: 0, unassign: 0, skipped: 2 });
    response = await call({ revision, dryRun: false, expectedDigest: preview.body.digest });
    assert.equal(response.code, 200); assert.equal(rows.length, 2, 'rerun does not duplicate passages');
    reset(); rows[0].content = 'An admin changed this after the export.';
    response = await call({ revision }); assert.equal(response.code, 409); assert.equal(writes, 0);
    reset(); rows.push({ _id: '2', title: revision.additions[0].title, content: 'A conflicting passage.', testTypes: ['Delhi High Court Course'] });
    response = await call({ revision }); assert.equal(response.code, 409); assert.equal(writes, 0);
    reset(); preview = await call({ revision }); failCreate = true;
    response = await call({ revision, dryRun: false, expectedDigest: preview.body.digest });
    assert.equal(response.code, 409); assert.equal(writes, 0); assert(rows[0].testTypes.includes('Delhi High Court Course'), 'failed addition keeps original assigned');
    reset();
    const partialRevision = { ...revision, additions: [...revision.additions, { title: '2. Another Court Record', content }] };
    preview = await call({ revision: partialRevision }); failAfterCreates = 1;
    response = await call({ revision: partialRevision, dryRun: false, expectedDigest: preview.body.digest });
    assert.equal(response.code, 409);
    assert.deepEqual(response.body.data, { added: 1, unassigned: 0, skipped: 0 });
    assert(rows[0].testTypes.includes('Delhi High Court Course'), 'partial additions still leave the original assigned');
    failAfterCreates = Infinity;
    preview = await call({ revision: partialRevision });
    assert.deepEqual(preview.body.counts, { add: 1, unassign: 1, skipped: 1 });
    response = await call({ revision: partialRevision, dryRun: false, expectedDigest: preview.body.digest });
    assert.equal(response.code, 200); assert.equal(rows.length, 3);
    // Existing source records may predate the current content limits. An
    // exact own-course match is read-only; the same invalid text cannot be
    // created under a new title or assigned from another course.
    reset();
    const legacyContent = '  ' + 'Legacy reading material preserved exactly. '.repeat(150) + '\n';
    rows[0].content = legacyContent;
    const preservedRevision = { ...revision, requireOriginalSet: true,
      additions: [{ title: rows[0].title, content: legacyContent }], unassign: [] };
    const originalLegacy = JSON.stringify(rows);
    preview = await call({ revision: preservedRevision });
    assert.equal(preview.code, 200); assert.deepEqual(preview.body.counts, { add: 0, unassign: 0, skipped: 1 });
    response = await call({ revision: preservedRevision, dryRun: false, expectedDigest: preview.body.digest });
    assert.equal(response.code, 200); assert.equal(writes, 0); assert.equal(JSON.stringify(rows), originalLegacy);
    for (const invalid of [legacyContent, 'x'.repeat(5001), ' '+content, '<b>'+content+'</b>', 'short']) {
      response = await call({ revision: { ...preservedRevision, requireOriginalSet: false, additions: [{title:'New Invalid Content Fixture',content:invalid}] } });
      assert.equal(response.code, 400); assert.equal(writes, 0, 'new content still obeys every existing import limit');
    }
    rows[0].testTypes = ['SSC CGL Course'];
    response = await call({ revision: preservedRevision });assert.equal(response.code,409);assert.equal(writes,0,'retention cannot grant access to another course');
    rows[0].testTypes = ['Delhi High Court Course'];rows[0].content += ' changed';
    response = await call({ revision: preservedRevision });assert.equal(response.code,409);assert.equal(writes,0,'retention still requires identical content');
    reset(); response = await call({ revision: { ...revision, courseId: 'ssc-cgl' } }); assert.equal(response.code, 400); assert.equal(writes, 0);
    response = await call({ revision: { ...revision, unassign: [{ title: 'Old Court Record', expectedContentHash: 'invalid' }] } }); assert.equal(response.code, 400);
    // A complete, hash-checked export may consolidate 280 old passages into
    // 200 replacements. Unscoped retirement and oversized batches stay refused.
    const consolidation = { ...revision, requireOriginalSet: true,
      additions: Array.from({ length: 200 }, (_, index) => ({ title: `${index + 1}. Revised Court Matter`, content })),
      unassign: Array.from({ length: 280 }, (_, index) => ({ title: `Original Court Matter ${index + 1}`, expectedContentHash: hashContent(`Original unchanged text ${index + 1}.`) })) };
    const restoreConsolidation = () => {
      rows = consolidation.unassign.map((item, index) => ({ _id: `old-${index}`, title: item.title,
        content: `Original unchanged text ${index + 1}.`, testTypes: ['Delhi High Court Course', 'SSC CGL Course', 'AP Court Typist Course'] }));
      writes = 0; failCreate = false; failAfterCreates = Infinity; creates = 0;
    };
    restoreConsolidation();
    response = await call({ revision: { ...consolidation, requireOriginalSet: false } });
    assert.equal(response.code, 400); assert.equal(writes, 0, 'partial revisions cannot retire more than they add');
    response = await call({ revision: { ...consolidation, unassign: Array(1001).fill(consolidation.unassign[0]) } });
    assert.equal(response.code, 400); assert.equal(writes, 0, 'the unassignment batch cap remains enforced');
    response = await call({ revision: { ...consolidation, additions: Array(1001).fill(consolidation.additions[0]) } });
    assert.equal(response.code, 400); assert.equal(writes, 0, 'the addition batch cap remains enforced');
    rows.push({ _id: 'extra', title: 'An unexported court passage', content, testTypes: ['Delhi High Court Course'] });
    response = await call({ revision: consolidation });
    assert.equal(response.code, 409); assert.equal(writes, 0, 'consolidation still requires the complete current set');
    restoreConsolidation(); rows[279].content = 'Changed after export.';
    response = await call({ revision: consolidation });
    assert.equal(response.code, 409); assert.equal(writes, 0, 'every original hash is checked before writing');
    restoreConsolidation();
    preview = await call({ revision: consolidation });
    assert.equal(preview.code, 200, JSON.stringify(preview.body)); assert.equal(writes, 0);
    assert.deepEqual(preview.body.counts, { add: 200, unassign: 280, skipped: 0 });
    assert.equal(preview.body.backup.passages.length, 280);
    response = await call({ revision: consolidation, dryRun: false, expectedDigest: preview.body.digest });
    assert.equal(response.code, 200); assert.equal(rows.length, 480, 'all 280 originals are retained');
    assert.equal(rows.filter(row => row.testTypes.includes('Delhi High Court Typing Course')).length, 200);
    assert(rows.slice(0, 280).every(row => JSON.stringify(row.testTypes) === JSON.stringify(['SSC CGL Course', 'AP Court Typist Course'])), 'other course assignments survive consolidation');
    preview = await call({ revision: consolidation });
    assert.deepEqual(preview.body.counts, { add: 0, unassign: 0, skipped: 480 });
    // Resume after only part of the originals were unassigned. All additions
    // already exist, so completing the remaining retirement must be safe.
    rows.slice(120, 280).forEach(row => row.testTypes.unshift('Delhi High Court Course'));
    preview = await call({ revision: consolidation });
    assert.deepEqual(preview.body.counts, { add: 0, unassign: 160, skipped: 320 });
    response = await call({ revision: consolidation, dryRun: false, expectedDigest: preview.body.digest });
    assert.equal(response.code, 200); assert.equal(rows.length, 480);
    assert(rows.slice(0, 280).every(row => JSON.stringify(row.testTypes) === JSON.stringify(['SSC CGL Course', 'AP Court Typist Course'])));
    console.log('Complete-export 280-to-200 consolidation, shared assignments, cap and retry checks passed offline.');
    // Baseline counts describe the offering, not a storage ceiling. Appending
    // English must retain Hindi; replacing the whole bilingual set can exceed
    // the old 500-operation limit without silently clipping either language.
    const hindiContent = 'नियमित अभ्यास से टाइपिंग की गति और शुद्धता बढ़ती है। वर्ष 2026 में विद्यार्थी प्रतिदिन अभ्यास करते हैं। '.repeat(5).trim();
    const bilingualOriginals = Array.from({ length: 300 }, (_, index) => ({ _id: `rrb-${index}`,
      title: `RRB Original Matter ${index + 1}`, content: index < 200 ? content : hindiContent,
      testTypes: ['RRB NTPC Course', 'SSC CHSL Course'] }));
    const grownAdditions = [
      ...Array.from({ length: 250 }, (_, index) => ({ title: `RRB New English Matter ${index + 1}`, content })),
      ...Array.from({ length: 120 }, (_, index) => ({ title: `RRB New Hindi Matter ${index + 1}`, content: hindiContent })),
    ];
    const bilingualRevision = { format: revision.format, courseId: 'rrb-ntpc', courseCategory: 'RRB NTPC Course',
      additions: grownAdditions, unassign: bilingualOriginals.map(row => ({ title: row.title, expectedContentHash: hashContent(row.content) })), requireOriginalSet: true };
    const restoreBilingual = () => { rows = bilingualOriginals.map(row => ({ ...row, testTypes: [...row.testTypes] })); writes = 0; failCreate = false; failAfterCreates = Infinity; creates = 0; };
    restoreBilingual();
    const englishOnlyExport = { ...bilingualRevision, additions: grownAdditions.slice(0, 250), unassign: bilingualRevision.unassign.slice(0, 200) };
    response = await call({ revision: englishOnlyExport });
    assert.equal(response.code, 409); assert.equal(writes, 0, 'an English-only full export cannot ignore existing Hindi passages');
    const appended = { ...bilingualRevision, additions: [...grownAdditions.slice(0, 50), ...grownAdditions.slice(250, 270)], unassign: [], requireOriginalSet: false };
    preview = await call({ revision: appended });
    assert.deepEqual(preview.body.counts, { add: 70, unassign: 0, skipped: 0 });
    response = await call({ revision: appended, dryRun: false, expectedDigest: preview.body.digest });
    assert.equal(response.code, 200); assert.equal(rows.length, 370);
    assert.equal(rows.filter(row => !/[\u0900-\u097f]/.test(row.content)).length, 250);
    assert.equal(rows.filter(row => /[\u0900-\u097f]/.test(row.content)).length, 120);
    assert(rows.slice(0, 300).every(row => row.testTypes.includes('SSC CHSL Course') && row.testTypes.includes('RRB NTPC Course')));
    restoreBilingual();
    preview = await call({ revision: bilingualRevision });
    assert.equal(preview.code, 200, JSON.stringify(preview.body));
    assert.deepEqual(preview.body.counts, { add: 370, unassign: 300, skipped: 0 });
    response = await call({ revision: bilingualRevision, dryRun: false, expectedDigest: preview.body.digest });
    assert.equal(response.code, 200); assert.equal(rows.length, 670);
    const grownCourse = rows.filter(row => row.testTypes.includes('RRB NTPC Course'));
    assert.equal(grownCourse.filter(row => !/[\u0900-\u097f]/.test(row.content)).length, 250);
    assert.equal(grownCourse.filter(row => /[\u0900-\u097f]/.test(row.content)).length, 120);
    assert(rows.slice(0, 300).every(row => JSON.stringify(row.testTypes) === JSON.stringify(['SSC CHSL Course'])));
    preview = await call({ revision: bilingualRevision });
    assert.deepEqual(preview.body.counts, { add: 0, unassign: 0, skipped: 670 });
    console.log('Bilingual growth passed: 250 English + 120 Hindi, append and full replacement, with other courses preserved.');
    // Exercise the actual owner export and handover file without a database.
    const fs = require('fs');
    const packageDir = path.resolve(__dirname, '../../docs/reports/delhi-high-court-2026-10-30');
    if (fs.existsSync(path.join(packageDir, 'ORIGINAL-200-BACKUP.json'))) {
      const original = JSON.parse(fs.readFileSync(path.join(packageDir, 'ORIGINAL-200-BACKUP.json'), 'utf8').replace(/^\uFEFF/, ''));
      const realRevision = JSON.parse(fs.readFileSync(path.join(packageDir, 'UPLOAD/DELHI-HC-COURSE-REVISION.json'), 'utf8'));
      rows = original.map((item, index) => ({ ...item, _id: `original-${index}`, testTypes: item.testTypes || item.categories }));
      writes = 0; failCreate = false; failAfterCreates = Infinity; creates = 0;
      const realPreview = await call({ revision: realRevision });
      assert.equal(realPreview.code, 200, JSON.stringify(realPreview.body));
      assert.deepEqual(realPreview.body.counts, { add: 40, unassign: 40, skipped: 0 });
      response = await call({ revision: realRevision, dryRun: false, expectedDigest: realPreview.body.digest });
      assert.equal(response.code, 200, JSON.stringify(response.body));
      assert.equal(rows.length, 240, 'all forty retired originals still exist');
      assert.equal(rows.filter(row => row.testTypes.some(category => /Delhi High Court/.test(category))).length, 200);
      const retry = await call({ revision: realRevision });
      assert.deepEqual(retry.body.counts, { add: 0, unassign: 0, skipped: 80 });
      console.log('Actual Delhi HC 200-passage export + 40/40 revision simulation passed.');
      const v2Path = path.join(packageDir, 'V2-FULL-200/DELHI-HC-REPLACE-200-REVISION.json');
      if (fs.existsSync(v2Path)) {
        const v2 = JSON.parse(fs.readFileSync(v2Path, 'utf8'));
        const restore = () => { rows = original.map((item,index)=>({...item,_id:`original-${index}`,testTypes:item.testTypes||item.categories})); writes=0;failCreate=false;failAfterCreates=Infinity;creates=0; };
        restore(); rows[0].testTypes=[];
        response=await call({revision:v2}); assert.equal(response.code,409);assert.equal(writes,0,'full replacement rejects a changed original inventory');
        restore(); rows.push({_id:'unexported',title:'A newly assigned passage',content:'Another original.',testTypes:['Delhi High Court Course']});
        response=await call({revision:v2});assert.equal(response.code,409);assert.equal(writes,0,'extra assigned passages require a fresh export');
        restore(); const plan=await call({revision:v2});assert.equal(plan.code,200,JSON.stringify(plan.body));
        assert.deepEqual(plan.body.counts,{add:200,unassign:200,skipped:0});
        response=await call({revision:v2,dryRun:false,expectedDigest:plan.body.digest});
        assert.equal(response.code,200,JSON.stringify(response.body));assert.equal(rows.length,400);
        const active=rows.filter(row=>row.testTypes.includes('Delhi High Court Typing Course'));
        assert.equal(active.length,200);assert.equal(active.filter(p=>p.practiceSource==='official-judgment').length,155);
        assert.equal(active.filter(p=>p.practiceSource==='previous-year-typing').length,5);
        assert(active.filter(p=>p.practiceSource!=='original-fictional').every(p=>p.source?.url.startsWith('https://delhihighcourt.nic.in/')));
        const again=await call({revision:v2});assert.deepEqual(again.body.counts,{add:0,unassign:0,skipped:400});
        console.log('Full v2 200/200 import + source attribution + inventory guard + retry passed offline.');
      }
    }
    const currentPath = path.join(packageDir, 'V3-CURRENT-280/CURRENT-280-BACKUP.json');
    const revisionPath = path.join(packageDir, 'V3-CURRENT-280/DELHI-HC-280-TO-200-REVISION.json');
    if (fs.existsSync(currentPath) && fs.existsSync(revisionPath)) {
      const current = JSON.parse(fs.readFileSync(currentPath, 'utf8').replace(/^\uFEFF/, ''));
      const currentRevision = JSON.parse(fs.readFileSync(revisionPath, 'utf8'));
      const { coursePassageCourseId } = require(passageControllerPath);
      rows = current.map(item => ({ ...item, testTypes: [...item.testTypes] }));
      writes = 0; failCreate = false; failAfterCreates = Infinity; creates = 0;
      const otherAssignments = new Map(current.map(item => [item._id,
        item.testTypes.filter(category => coursePassageCourseId(category) !== 'delhi-high-court')]));
      preview = await call({ revision: currentRevision });
      assert.equal(preview.code, 200, JSON.stringify(preview.body)); assert.equal(writes, 0);
      assert.deepEqual(preview.body.counts, { add: 200, unassign: 280, skipped: 0 });
      response = await call({ revision: currentRevision, dryRun: false, expectedDigest: preview.body.digest });
      assert.equal(response.code, 200, JSON.stringify(response.body)); assert.equal(rows.length, 480);
      assert.equal(rows.filter(row => row.testTypes.some(category => coursePassageCourseId(category) === 'delhi-high-court')).length, 200);
      for (const originalRow of current) {
        const retained = rows.find(row => row._id === originalRow._id);
        assert(retained, 'every original record survives');
        assert.equal(retained.content, originalRow.content);
        assert.deepEqual(retained.testTypes, otherAssignments.get(originalRow._id), `preserve other courses on ${originalRow.title}`);
      }
      preview = await call({ revision: currentRevision });
      assert.deepEqual(preview.body.counts, { add: 0, unassign: 0, skipped: 480 });
      console.log('Actual current 280-export replacement passed: 200 assigned, all 280 originals and all other course assignments retained.');
    }
    console.log('Course passage revision tests passed (offline; preview, conflict, retry and assignment preservation).');
  } finally {
    if (saved) require.cache[modelPath] = saved; else delete require.cache[modelPath];
    if (savedPassageController) require.cache[passageControllerPath] = savedPassageController; else delete require.cache[passageControllerPath];
    delete require.cache[controllerPath];
  }
}
if (require.main === module) runCoursePassageRevisionTests().catch(error => { console.error(error); process.exitCode = 1; });
module.exports = { runCoursePassageRevisionTests };
