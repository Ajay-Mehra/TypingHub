// Offline tests for POST /api/passages/bulk-rename: titles change, content
// never does, clashes and duplicates are refused, swaps within a batch work.
// The Passage model is an in-memory fake; nothing touches a database.

require('./testConfigPlaceholders');
const path = require('path');
const mongoose = require('mongoose');

const makeFakePassage = (rows) => {
  const matches = (row, filter) => {
    const id = String(row._id);
    if (filter._id && filter._id.$in) return filter._id.$in.map(String).includes(id);
    if (filter._id && filter._id.$nin) return !filter._id.$nin.map(String).includes(id);
    if (filter._id) return String(filter._id) === id;
    return true;
  };
  const chain = (list) => ({ select: () => chain(list), lean: async () => list.map(r => ({ ...r })) });
  return {
    updateMany: async (filter, update) => {
      const drop = update.$pull.testTypes.$in;
      let modifiedCount = 0;
      for (const row of rows.filter(r => matches(r, filter))) {
        const next = (row.testTypes || []).filter(c => !drop.includes(c));
        if (next.length !== (row.testTypes || []).length) { row.testTypes = next; modifiedCount++; }
      }
      return { modifiedCount };
    },
    find: (filter) => chain(rows.filter(r => matches(r, filter))),
    bulkWrite: async (ops) => {
      let modifiedCount = 0;
      for (const { updateOne } of ops) {
        const row = rows.find(r => matches(r, updateOne.filter));
        const title = updateOne.update.$set.title;
        if (rows.some(r => r !== row && r.title === title)) throw new Error('E11000 duplicate key');
        if (row && row.title !== title) { row.title = title; modifiedCount++; }
      }
      return { modifiedCount };
    }
  };
};

const fakeRes = () => {
  const res = { statusCode: 200, body: null };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (body) => { res.body = body; return res; };
  return res;
};

async function runPassageBulkRenameTests() {
  const assert = require('assert');
  const rows = [];
  const modelPath = path.resolve(__dirname, '../models/Passage.js');
  const controllerPath = path.resolve(__dirname, '../controllers/passageController.js');
  const savedModel = require.cache[modelPath];
  require.cache[modelPath] = { id: modelPath, filename: modelPath, loaded: true, exports: makeFakePassage(rows) };
  delete require.cache[controllerPath];
  try {
    const { bulkRenamePassages } = require('../controllers/passageController');
    const id = () => String(new mongoose.Types.ObjectId());
    const a = { _id: id(), title: 'SSC CGL Digital India', content: 'Line one.\nLine two.' };
    const b = { _id: id(), title: 'Rural Roads', content: 'Text b' };
    const c = { _id: id(), title: 'Taken Title', content: 'Text c' };
    rows.push(a, b, c);
    const call = async (renames) => { const res = fakeRes(); await bulkRenamePassages({ body: { renames } }, res); return res; };

    let res = await call([{ id: a._id, title: '1. Digital India' }, { id: b._id, title: '2. Rural Roads' }]);
    assert.strictEqual(res.statusCode, 200);
    assert.strictEqual(res.body.renamed, 2);
    assert.strictEqual(a.title, '1. Digital India');
    assert.strictEqual(a.content, 'Line one.\nLine two.', 'content is untouched');

    res = await call([{ id: a._id, title: 'taken title' }]);
    assert.strictEqual(res.statusCode, 409, 'a title held by another passage is refused (case-insensitive)');
    assert.strictEqual(a.title, '1. Digital India');

    res = await call([{ id: a._id, title: 'Same' }, { id: b._id, title: 'same' }]);
    assert.strictEqual(res.statusCode, 400, 'duplicate titles inside a batch are refused');

    res = await call([{ id: a._id, title: '2. Rural Roads' }, { id: b._id, title: '1. Digital India' }]);
    assert.strictEqual(res.statusCode, 200, 'two passages can swap titles');
    assert.strictEqual(a.title, '2. Rural Roads');
    assert.strictEqual(b.title, '1. Digital India');

    // Hand-over: a takes b's title while b moves on, a listed first.
    res = await call([{ id: a._id, title: '1. Digital India' }, { id: b._id, title: '1. Digital India II' }]);
    assert.strictEqual(res.statusCode, 200, 'a title can pass from one batch item to another');
    assert.strictEqual(a.title, '1. Digital India');
    assert.strictEqual(b.title, '1. Digital India II');

    res = await call([{ id: id(), title: 'Ghost' }]);
    assert.strictEqual(res.statusCode, 404);
    res = await call([]);
    assert.strictEqual(res.statusCode, 400);
    res = await call([{ id: 'nope', title: 'Valid title' }]);
    assert.strictEqual(res.statusCode, 400);
    const { bulkUnassignPassages } = require('../controllers/passageController');
    a.testTypes = ['SSC CGL Course', 'SSC CHSL Course'];
    b.testTypes = ['SSC CGL Course'];
    const unassign = async (body) => { const r = fakeRes(); await bulkUnassignPassages({ body }, r); return r; };
    res = await unassign({ passageIds: [a._id, b._id], categories: ['SSC CGL Course'] });
    assert.strictEqual(res.statusCode, 200);
    assert.deepStrictEqual(a.testTypes, ['SSC CHSL Course'], 'only the named category is taken off');
    assert.deepStrictEqual(b.testTypes, []);
    assert.ok(rows.includes(b), 'the passage itself is kept');
    res = await unassign({ passageIds: [a._id], categories: ['Not A Category'] });
    assert.strictEqual(res.statusCode, 400);
    res = await unassign({ passageIds: ['bad'], categories: ['SSC CGL Course'] });
    assert.strictEqual(res.statusCode, 400);
    // Renaming seeded passages must not make the server seed them again.
    const { seedHindiPassages } = require('../data/hindiTypingPassages');
    const seeded = [];
    const SeedModel = {
      countDocuments: async () => 1,
      find: () => ({ select: () => ({ lean: async () => [] }) }),
      exists: async (q) => (q.title
        ? seeded.some(r => q.title.$in.includes(r.title))
        : seeded.some(r => q.content.$in.includes(r.content))),
      insertMany: async (docs) => { seeded.push(...docs); },
      updateMany: async () => ({ modifiedCount: 0 })
    };
    await seedHindiPassages(SeedModel);
    const firstSeed = seeded.length;
    assert.ok(firstSeed > 0);
    seeded.forEach((r, i) => { r.title = `${i + 1}. Renamed`; });
    await seedHindiPassages(SeedModel);
    assert.strictEqual(seeded.length, firstSeed, 'renamed seed passages are not inserted again');
    console.log('Passage bulk rename tests passed.');
  } finally {
    if (savedModel) require.cache[modelPath] = savedModel; else delete require.cache[modelPath];
    delete require.cache[controllerPath];
  }
}

module.exports = { runPassageBulkRenameTests };

if (require.main === module) {
  runPassageBulkRenameTests(require('assert')).catch((error) => { console.error(error); process.exit(1); });
}
