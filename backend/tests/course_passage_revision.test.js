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
    find: filter => ({ lean: async () => rows.filter(row => filter.title ? filter.title.$in.some(pattern => pattern.test(row.title)) : row.testTypes.some(category=>/Delhi High Court/.test(category))).map(row => ({ ...row, testTypes: [...row.testTypes] })) }),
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
    reset(); response = await call({ revision: { ...revision, courseId: 'ssc-cgl' } }); assert.equal(response.code, 400); assert.equal(writes, 0);
    response = await call({ revision: { ...revision, unassign: [{ title: 'Old Court Record', expectedContentHash: 'invalid' }] } }); assert.equal(response.code, 400);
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
    console.log('Course passage revision tests passed (offline; preview, conflict, retry and assignment preservation).');
  } finally {
    if (saved) require.cache[modelPath] = saved; else delete require.cache[modelPath];
    if (savedPassageController) require.cache[passageControllerPath] = savedPassageController; else delete require.cache[passageControllerPath];
    delete require.cache[controllerPath];
  }
}
if (require.main === module) runCoursePassageRevisionTests().catch(error => { console.error(error); process.exitCode = 1; });
module.exports = { runCoursePassageRevisionTests };
