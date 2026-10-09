// The daily backup writes every collection as gzipped Extended JSON and keeps
// only the newest N. A fake db stands in for Mongo; files go to a temp folder.
const fs = require('fs');
const os = require('os');
const path = require('path');
const zlib = require('zlib');
const { ObjectId, EJSON } = require('mongoose').mongo.BSON;
const { runBackup, foldersToPrune } = require('../utils/dbBackup');

const fakeDb = (data) => ({
  listCollections: () => ({ toArray: async () => Object.keys(data).map((name) => ({ name })) }),
  collection: (name) => ({
    estimatedDocumentCount: async () => data[name].length,
    find: () => ({ async *[Symbol.asyncIterator]() { for (const d of data[name]) yield d; } })
  })
});

async function runDbBackupTests(assert) {
  console.log('\n\x1b[33m%s\x1b[0m', '--- Database Backup Tests ---');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'th-backup-test-'));
  const env = { DB_BACKUP_DIR: dir, DB_BACKUP_KEEP: '2' };
  const quiet = { log() {}, error() {} };
  try {
    const id = new ObjectId();
    const when = new Date('2026-10-01T00:00:00Z');
    const data = { users: [{ _id: id, name: 'A', createdAt: when }], blogs: [], 'system.views': [] };
    const first = await runBackup({ db: fakeDb(data), env, now: new Date('2026-10-01T02:00:00Z'), logger: quiet });
    assert(first.ok && fs.existsSync(path.join(first.target, 'users.jsonl.gz')), 'Backup writes one gzipped file per collection');
    assert(!fs.existsSync(path.join(first.target, 'system.views.jsonl.gz')), 'System collections are skipped');
    const line = zlib.gunzipSync(fs.readFileSync(path.join(first.target, 'users.jsonl.gz'))).toString().trim();
    const back = EJSON.parse(line, { relaxed: false });
    assert(String(back._id) === String(id) && back.createdAt instanceof Date, 'ObjectIds and dates survive the round trip');

    const again = await runBackup({ db: fakeDb(data), env, now: new Date('2026-10-01T05:00:00Z'), logger: quiet });
    assert(again.skipped, 'A second run on the same day is skipped');

    await runBackup({ db: fakeDb(data), env, now: new Date('2026-10-02T02:00:00Z'), logger: quiet });
    await runBackup({ db: fakeDb(data), env, now: new Date('2026-10-03T02:00:00Z'), logger: quiet });
    const kept = foldersToPrune(fs.readdirSync(dir), 0);
    assert(kept.length === 2 && kept[0] === '2026-10-03T0200Z', 'Only the newest backups are kept');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

module.exports = { runDbBackupTests };
