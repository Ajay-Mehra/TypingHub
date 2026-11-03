// Offline controller + publication regression. Synthetic fixtures, never an import bank.
const assert = require('node:assert/strict');
const Passage = require('../models/Passage');
const Publication = require('../models/GeneralPracticePublication');
const cache = require('../utils/cache');
const { analysePassage, hashContent } = require('../utils/passageMetadata');
const schedule = require('../../react-frontend/src/utils/generalPracticeSchedule');
const { CATEGORY, normalizedHash, loadGeneralPractice, withGeneralPracticeHtml } = require('../utils/generalPractice');
const { generalPracticeRevision, exportGeneralPractice } = require('../controllers/generalPracticeRevisionController');

function syntheticBank() {
  const samples = {
    english: {
      easy: 'We read a short note and type it with care. ',
      medium: 'The group discussed a practical plan for sharing information with local people. Members agreed to review the results after a reasonable period of time. ',
      hard: 'Institutional accountability requires transparent communication, comprehensive documentation and independent verification; administrative responsibilities cannot be discharged through superficial assurances when implementation deficiencies remain unresolved. ',
    },
    hindi: {
      easy: 'हम घर के पास रोज सैर करते हैं। ठंडी हवा से मन को आराम मिलता है। ',
      medium: 'कार्यालय की व्यवस्था में परिवर्तन के बाद लोगों ने अपने काम की सूची बनाई। सभी को समय पर जानकारी दी गई। प्रशिक्षक ने आवश्यक प्रक्रिया समझाई और बाकी लोगों ने अपनी बात रखी। ',
      hard: 'प्रशासनिक उत्तरदायित्व सुनिश्चित करने के लिए प्रत्येक प्रशिक्षण कार्यक्रम का स्वतंत्र मूल्यांकन आवश्यक है। संस्थागत प्रतिबद्धता, व्यापक विश्लेषण तथा स्पष्ट कार्यप्रणाली विश्वसनीय निष्कर्ष प्रस्तुत करते हैं। ',
    },
  };
  return Object.entries(samples).flatMap(([language, levels]) => Object.entries(levels).flatMap(([level, text]) =>
    Array.from({ length: 17 }, (_, i) => {
      const content = text.repeat(12).trim() + ` ${language === 'english' ? 'Fixture' : 'परीक्षण'} ${String.fromCharCode(65 + i)}.`;
      assert.equal(analysePassage(content).difficulty, level, `${language}/${level} fixture`);
      return { title: `${language} ${level} fixture ${String.fromCharCode(65 + i)}`, content, practiceSource: 'original-practice' };
    })));
}

async function runGeneralPracticeTests() {
  const previous = { find: Passage.find, create: Passage.create, updateOne: Passage.updateOne, pubFind: Publication.findById, pubCreate: Publication.create, pubUpdate: Publication.updateOne };
  let rows, publication, writes, creations, failAt, failCleanup, failPublish;
  const clone = obj => obj == null ? obj : JSON.parse(JSON.stringify(obj));
  const reset = () => { rows = [{ _id: '000000000000000000000001', title: 'Legacy general', content: 'Legacy free text.', testTypes: ['General Typing Test'] },
    { _id: '000000000000000000000002', title: 'Paid course', content: 'Private course text.', testTypes: ['SSC CGL Course'] }]; publication = null; writes = 0; creations = 0; failAt = Infinity; failCleanup = false; failPublish = false; cache.clear(); };
  Passage.find = filter => {
    let result = filter._id ? rows.filter(p => filter._id.$in.map(String).includes(String(p._id))) : rows;
    if (filter.$or) result = rows.filter(p => p.title === 'Legacy general');
    const query = { select() { return this; }, sort() { return this; }, lean: async () => clone(result) }; return query;
  };
  Passage.create = async row => { if (creations === failAt) throw Error('Injected insert failure'); creations++; writes++; const p = { ...clone(row), _id: (100 + rows.length).toString(16).padStart(24, '0') }; rows.push(p); return clone(p); };
  Passage.updateOne = async (filter, update) => {
    if (failCleanup) throw Error('Injected cleanup failure');
    const row = rows.find(p => p._id === filter._id && p.content === filter.content && JSON.stringify(p.testTypes) === JSON.stringify(filter.testTypes));
    if (!row) return { modifiedCount: 0 };
    row.testTypes = row.testTypes.filter(c => c !== update.$pull.testTypes); writes++; return { modifiedCount: 1 };
  };
  Publication.findById = () => ({ lean: async () => clone(publication) });
  Publication.create = async value => { if (failPublish || publication) throw Error('Concurrent publication'); publication = clone(value); writes++; };
  Publication.updateOne = async (filter, update) => { if (failPublish || filter.revision !== publication.revision) return { modifiedCount: 0 }; publication = { ...publication, ...clone(update.$set) }; writes++; return { modifiedCount: 1 }; };
  const response = () => ({ code: 200, headers: {}, set(k, v) { this.headers[k] = v; return this; }, setHeader(k, v) { this.headers[k] = v; }, status(c) { this.code = c; return this; }, json(b) { this.body = b; return this; } });
  const call = async body => { const res = response(); await generalPracticeRevision({ body }, res); return res; };
  const revision = { format: 'typinghub-general-practice-revision-v1', category: CATEGORY, originals: [], passages: syntheticBank() };
  try {
    assert.equal(schedule.practiceDay(Date.parse('2026-11-03T18:29:59Z')), '2026-11-03');
    assert.equal(schedule.practiceDay(Date.parse('2026-11-03T18:30:00Z')), '2026-11-04');
    assert.equal(schedule.millisecondsToNextDay(Date.parse('2026-11-03T18:29:59Z')), 1000);
    assert.throws(() => schedule.dayNumber('2026-02-30'));
    const english = revision.passages.slice(0, 51).map(p => ({ ...p, ...analysePassage(p.content), contentHash: hashContent(p.content) }));
    const seen = new Set();
    for (let i = 0; i < 17; i++) {
      const day = new Date(Date.UTC(2026, 10, 3 + i)).toISOString().slice(0, 10);
      const daily = schedule.dailyPassages(english, day);
      assert.deepEqual(daily.map(p => p.difficulty), ['easy', 'medium', 'hard']);
      assert.deepEqual(schedule.dailyPassages([...english].reverse(), day), daily);
      for (const p of daily) { assert(!seen.has(p.contentHash)); seen.add(p.contentHash); }
    }
    assert.equal(seen.size, 51);
    assert.equal(normalizedHash(' A\nB '), normalizedHash('a b'));
    assert.equal(normalizedHash('“A” isn’t\u2060 new\u00ad text.'), normalizedHash('"a" isn\'t new text.'));
    reset();
    let result = await call({ revision });
    assert.equal(result.code, 200, JSON.stringify(result.body)); assert.equal(writes, 0);
    assert.deepEqual(result.body.counts, { add: 102, unassign: 0, skipped: 0 });
    const digest = result.body.digest;
    result = await call({ revision, dryRun: false, expectedDigest: 'wrong' }); assert.equal(result.code, 409); assert.equal(writes, 0);
    result = await call({ revision: { ...revision, originals: [{ passageId: 'bad', contentHash: 'bad' }] } }); assert.equal(result.code, 409); assert.equal(writes, 0);
    rows.push({ _id: '000000000000000000000003', title: 'Same text in another exam', content: revision.passages[0].content.toUpperCase(), testTypes: ['Another Exam'] });
    result = await call({ revision }); assert.equal(result.code, 409); assert.equal(writes, 0);
    reset(); failAt = 12;
    result = await call({ revision, dryRun: false, expectedDigest: digest }); assert.equal(result.code, 409); assert.equal(result.body.data.added, 12); assert.equal(publication, null, 'partial inserts cannot publish');
    assert(rows[0].testTypes.includes('General Typing Test'));
    failAt = Infinity;
    result = await call({ revision }); assert.deepEqual(result.body.counts, { add: 90, unassign: 0, skipped: 12 });
    result = await call({ revision, dryRun: false, expectedDigest: digest }); assert.equal(result.code, 200); assert.equal(publication.manifest.length, 102);
    assert.deepEqual(rows.slice(0, 2).map(p => p.testTypes), [['General Typing Test'], ['SSC CGL Course']], 'legacy and paid assignments preserved');
    const writeCount = writes;
    result = await call({ revision, dryRun: false, expectedDigest: digest }); assert.equal(result.code, 200); assert.equal(writes, writeCount, 'lost response can be retried without duplicate writes');
    const bank = await loadGeneralPractice(); assert.equal(bank.published, true); assert.equal(bank.passages.length, 102);
    const headers = response();
    const html = await withGeneralPracticeHtml('<html><body><p class="sample-text">Old</p><script id="th-initial-passages" type="application/json">{}</script></body></html>', '/typing-test', headers);
    const bootstrap = JSON.parse(/<script id="th-initial-passages" type="application\/json">([^<]*)<\/script>/.exec(html)[1]);
    assert.equal(bootstrap.categories[0].passages.length, 6); assert(!html.includes('Legacy free text')); assert(!html.includes('Private course text')); assert(!html.includes('passageId'));
    assert.match(headers.headers['Cache-Control'], /must-revalidate/);
    const readWrites = writes; const exported = response(); await exportGeneralPractice({}, exported); assert.equal(writes, readWrites); assert.equal(exported.body.originals.length, 102);
    assert.equal(exported.headers['Cache-Control'], 'no-store');
    const updated = clone(exported.body); updated.passages[0].title += ' revised'; updated.passages[0].content += ' A new ending.';
    result = await call({ revision: updated }); assert.deepEqual(result.body.counts, { add: 1, unassign: 1, skipped: 101 });
    failCleanup = true;
    result = await call({ revision: updated, dryRun: false, expectedDigest: result.body.digest }); assert.equal(result.code, 409); assert.equal(publication.manifest.length, 102);
    failCleanup = false;
    result = await call({ revision: updated }); assert.equal(result.body.counts.unassign, 1);
    result = await call({ revision: updated, dryRun: false, expectedDigest: result.body.digest }); assert.equal(result.code, 200);
    result = await call({ revision: updated }); assert.equal(result.body.counts.unassign, 0, 'completed cleanup preview agrees with its title list');
    cache.clear(); const activeId = publication.manifest[0].passageId; rows.find(p => p._id === activeId).testTypes.push('SSC CHSL Course');
    await assert.rejects(loadGeneralPractice, /exclusive assignment/);
    rows.find(p => p._id === activeId).testTypes.pop(); rows.find(p => p._id === activeId).content += ' Unreviewed';
    await assert.rejects(loadGeneralPractice, /content changed/);
    reset(); failPublish = true;
    result = await call({ revision, dryRun: false, expectedDigest: digest }); assert.equal(result.code, 409); assert.equal(publication, null);
    assert(rows[0].testTypes.includes('General Typing Test'));
    const routeText = require('node:fs').readFileSync(require.resolve('../routes/passages'), 'utf8');
    assert.match(routeText, /router\.post\('\/general-practice-revision', requireDepartment\(passagesDept\), generalPracticeRevision\)/);
    assert.match(routeText, /router\.get\('\/general-practice-revision', requireDepartment\(passagesDept\), exportGeneralPractice\)/);
    console.log('General daily practice: IST rotation, unique texts, atomic publication, partial-failure retry, read-only export and isolation passed offline.');
  } finally {
    Passage.find = previous.find; Passage.create = previous.create; Passage.updateOne = previous.updateOne;
    Publication.findById = previous.pubFind; Publication.create = previous.pubCreate; Publication.updateOne = previous.pubUpdate; cache.clear();
  }
}
if (require.main === module) runGeneralPracticeTests().catch(e => { console.error(e); process.exitCode = 1; });
module.exports = { runGeneralPracticeTests, syntheticBank };
