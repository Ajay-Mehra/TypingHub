// The nightly backup writes every collection as gzipped Extended JSON, keeps
// 7 nightly + 4 weekly backups, and the restore script loads them back. A fake
// db stands in for Mongo; files go to a temp folder. No network.
const fs = require('fs');
const os = require('os');
const path = require('path');
const zlib = require('zlib');
const { ObjectId, EJSON, Decimal128, Long } = require('mongoose').mongo.BSON;
const { runBackup, restoreFolder, readBackupFile, planRetention, isoWeek, stampFor, backupDir, DEFAULT_DIR } = require('../utils/dbBackup');
const { parseArgs, maskUri } = require('../scripts/restoreDb');

const fakeDb = (data) => ({
  listCollections: () => ({ toArray: async () => Object.keys(data).map((name) => ({ name })) }),
  collection: (name) => {
    if (!data[name]) data[name] = [];
    return {
      find: () => ({ async *[Symbol.asyncIterator]() { for (const d of data[name]) yield d; } }),
      countDocuments: async () => data[name].length,
      deleteMany: async () => { data[name] = []; },
      insertMany: async (docs) => { data[name].push(...docs); }
    };
  }
});

// One backup per day at 02:30 UTC from `from` for `days` days.
const nightly = (from, days) => Array.from({ length: days }, (_, i) => stampFor(new Date(Date.parse(from) + i * 86400000)));

async function runDbBackupTests(assert) {
  console.log('\n\x1b[33m%s\x1b[0m', '--- Database Backup Tests ---');

  // Rotation, pure.
  const sixty = nightly('2026-08-01T02:30:00Z', 60); // 1 Aug .. 29 Sep
  const plan = planRetention([...sixty, 'manifest.json', '2026-09-29T0230Z.partial'], { daily: 7, weekly: 4 });
  const dailies = plan.keep.slice(0, 7);
  assert(dailies[0] === '2026-09-29T0230Z' && dailies[6] === '2026-09-23T0230Z', 'The newest backup of each of the last 7 days is kept');
  const weeklies = plan.keep.slice(7);
  const dailyWeeks = new Set(dailies.map((n) => isoWeek(Date.parse(`${n.slice(0, 10)}T00:00:00Z`))));
  assert(weeklies.length === 4 && new Set(weeklies.map((n) => isoWeek(Date.parse(`${n.slice(0, 10)}T00:00:00Z`)))).size === 4
    && weeklies.every((n) => !dailyWeeks.has(isoWeek(Date.parse(`${n.slice(0, 10)}T00:00:00Z`)))),
    'Plus one backup from each of the 4 weeks before the dailies');
  assert(plan.keep.length === 11 && plan.prune.length === 49 && !plan.prune.includes('manifest.json'), 'Everything older is pruned; other files are left alone');
  const twice = planRetention(['2026-10-01T0230Z', '2026-10-01T1500Z', '2026-09-30T0230Z'], { daily: 7, weekly: 4 });
  assert(twice.keep.join() === '2026-10-01T1500Z,2026-09-30T0230Z' && twice.prune.join() === '2026-10-01T0230Z', 'Two backups on one day keep only the newest');
  assert(isoWeek(Date.parse('2026-01-01T00:00:00Z')) === '2026-W01' && isoWeek(Date.parse('2027-01-01T00:00:00Z')) === '2026-W53', 'ISO weeks follow the calendar rules');
  assert(backupDir({}) === DEFAULT_DIR && path.basename(DEFAULT_DIR) === 'backups' && path.dirname(DEFAULT_DIR) === path.resolve(__dirname, '..', '..'),
    'The default backup folder is ../backups next to backend/');

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'th-backup-test-'));
  const env = { BACKUP_DIR: dir, BACKUP_KEEP_DAILY: '2', BACKUP_KEEP_WEEKLY: '1' };
  const quiet = { log() {}, error() {} };
  try {
    const id = new ObjectId();
    const when = new Date('2026-10-01T00:00:00Z');
    const data = {
      users: [{ _id: id, name: 'A', createdAt: when, price: Decimal128.fromString('79.00'), views: Long.fromNumber(2 ** 40), tags: ['x'], nested: { at: when } }],
      blogs: [],
      'system.views': []
    };
    const first = await runBackup({ db: fakeDb(data), env, now: new Date('2026-10-01T02:30:00Z'), logger: quiet });
    assert(first.ok && fs.existsSync(path.join(first.target, 'users.jsonl.gz')) && first.counts.users === 1, 'Backup writes one gzipped file per collection');
    assert(!fs.existsSync(path.join(first.target, 'system.views.jsonl.gz')), 'System collections are skipped');
    const manifest = JSON.parse(fs.readFileSync(path.join(first.target, 'manifest.json'), 'utf8'));
    assert(manifest.totalDocs === 1 && manifest.totalBytes > 0 && manifest.counts.blogs === 0, 'The manifest logs document counts and sizes');
    const line = zlib.gunzipSync(fs.readFileSync(path.join(first.target, 'users.jsonl.gz'))).toString().trim();
    const back = EJSON.parse(line, { relaxed: false });
    assert(String(back._id) === String(id) && back.createdAt instanceof Date && back.nested.at.getTime() === when.getTime(), 'ObjectIds and dates survive the round trip');
    assert(back.price instanceof Decimal128 && back.price.toString() === '79.00' && Long.isLong(back.views) && back.views.toNumber() === 2 ** 40,
      'Decimals and 64-bit integers keep their BSON types');

    const again = await runBackup({ db: fakeDb(data), env, now: new Date('2026-10-01T05:00:00Z'), logger: quiet });
    assert(again.skipped, 'A second run within 6 hours is skipped (PM2 starting the job on a deploy)');
    const forced = await runBackup({ db: fakeDb(data), env, now: new Date('2026-10-01T05:00:00Z'), logger: quiet, force: true });
    assert(forced.ok, '--force backs up anyway');

    fs.writeFileSync(path.join(dir, '.backup.lock'), 'busy');
    const locked = await runBackup({ db: fakeDb(data), env, now: new Date('2026-10-02T02:30:00Z'), logger: quiet });
    assert(locked.skipped === 'already running', 'A running backup is not started twice');
    fs.rmSync(path.join(dir, '.backup.lock'));

    for (const day of ['2026-10-02', '2026-10-03', '2026-10-12', '2026-10-13']) {
      await runBackup({ db: fakeDb(data), env, now: new Date(`${day}T02:30:00Z`), logger: quiet });
    }
    const kept = fs.readdirSync(dir).filter((n) => /Z$/.test(n)).sort();
    assert(kept.join() === '2026-10-03T0230Z,2026-10-12T0230Z,2026-10-13T0230Z', 'Old backups are rotated out (2 daily + 1 weekly here)');
    assert(!fs.existsSync(path.join(dir, '.backup.lock')), 'The lock is released after a run');

    // Restore: refuses to overwrite, then loads into an empty database.
    const folder = path.join(dir, '2026-10-13T0230Z');
    const rows = [];
    for await (const doc of readBackupFile(path.join(folder, 'users.jsonl.gz'))) rows.push(doc);
    assert(rows.length === 1 && String(rows[0]._id) === String(id), 'A backup file reads back document by document');
    let refused = false;
    try {
      await restoreFolder({ db: fakeDb({ users: [{ _id: 1 }] }), folder, logger: quiet });
    } catch (err) {
      refused = /already hold documents/.test(err.message);
    }
    assert(refused, 'Restore refuses to write into collections that hold documents');
    const target = {};
    const restored = await restoreFolder({ db: fakeDb(target), folder, logger: quiet });
    assert(restored.users === 1 && target.users[0].price.toString() === '79.00' && String(target.users[0]._id) === String(id), 'Restore loads every collection back with its types');
    const copy = {};
    await restoreFolder({ db: fakeDb(copy), folder, only: ['users'], asCopy: true, logger: quiet });
    assert(copy['users_restored_2026-10-13T0230Z'].length === 1 && !copy.blogs, '--as-copy restores next to the live collection');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }

  // The restore command line needs an explicit target and --confirm.
  assert(parseArgs(['backups/x']).error && /--uri/.test(parseArgs(['backups/x']).error), 'Restore needs an explicit --uri');
  const args = parseArgs(['backups/x', '--uri=mongodb://localhost:27017/th', '--only=users,blogs']);
  assert(!args.error && args.confirm === false && args.only.join() === 'users,blogs', 'Without --confirm the restore only prints its plan');
  assert(parseArgs(['x', '--uri=mongodb://h/db', '--drop', '--as-copy']).error, '--drop and --as-copy cannot be combined');
  assert(maskUri('mongodb+srv://admin:s3cret@cluster0.x.net/th') === 'mongodb+srv://admin:***@cluster0.x.net/th', 'The printed target hides the password');
  const backupScript = require('../scripts/backupDb');
  assert(typeof backupScript.main === 'function', 'Requiring the backup script does not run it');
}

module.exports = { runDbBackupTests };
