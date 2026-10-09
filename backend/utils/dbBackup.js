/**
 * Daily database backup.
 *
 * Atlas M0 (the free tier) keeps no snapshots, so one bad delete or a broken
 * migration would be unrecoverable. Once a day this writes every collection as
 * gzipped Extended JSON (one document per line, types preserved) to
 * DB_BACKUP_DIR, default ~/typinghub-backups: outside the web root, never
 * served. The newest DB_BACKUP_KEEP (default 14) backups are kept.
 *
 * Restore one collection:
 *   node scripts/restoreBackup.js <backup-folder> <collection>
 *
 * Off under DISABLE_BACKGROUND_JOBS, NODE_ENV=test or DB_BACKUP=false. A file
 * lock stops two PM2 instances writing the same day's backup.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const zlib = require('zlib');
const { pipeline } = require('stream/promises');
const { Readable } = require('stream');
const { EJSON } = require('mongoose').mongo.BSON;

const DAY_MS = 24 * 60 * 60 * 1000;
let timer = null;

const backupDir = (env = process.env) => env.DB_BACKUP_DIR || path.join(os.homedir(), 'typinghub-backups');
const keepCount = (env = process.env) => {
  const n = Number(env.DB_BACKUP_KEEP);
  return Number.isFinite(n) && n >= 1 && n <= 90 ? Math.floor(n) : 14;
};

/** Folder name for a backup taken at `date`, e.g. 2026-10-09T0200Z. */
const stampFor = (date) => `${date.toISOString().slice(0, 16).replace(/:/g, '')}Z`;

/** Pure: backup folders to delete so only the newest `keep` remain. */
function foldersToPrune(names, keep) {
  return names.filter((n) => /^\d{4}-\d\d-\d\dT\d{4}Z$/.test(n)).sort().reverse().slice(keep);
}

async function writeCollection(collection, file) {
  const cursor = collection.find({}, { batchSize: 500 });
  async function* lines() {
    for await (const doc of cursor) yield EJSON.stringify(doc, { relaxed: false }) + '\n';
  }
  await pipeline(Readable.from(lines()), zlib.createGzip({ level: 9 }), fs.createWriteStream(file));
}

async function runBackup({ db, env = process.env, now = new Date(), logger = console } = {}) {
  const root = backupDir(env);
  fs.mkdirSync(root, { recursive: true, mode: 0o700 });
  const target = path.join(root, stampFor(now));
  const lock = path.join(root, `.lock-${now.toISOString().slice(0, 10)}`);
  let fd;
  try {
    fd = fs.openSync(lock, 'wx');
  } catch {
    return { skipped: 'already running or done today' };
  }
  try {
    const tmp = `${target}.partial`;
    fs.mkdirSync(tmp, { recursive: true, mode: 0o700 });
    const collections = await db.listCollections({}, { nameOnly: true }).toArray();
    const counts = {};
    for (const { name } of collections) {
      if (name.startsWith('system.')) continue;
      const coll = db.collection(name);
      counts[name] = await coll.estimatedDocumentCount();
      await writeCollection(coll, path.join(tmp, `${name}.jsonl.gz`));
    }
    fs.writeFileSync(path.join(tmp, 'manifest.json'), JSON.stringify({ takenAt: now.toISOString(), counts }, null, 2));
    fs.renameSync(tmp, target);
    for (const old of foldersToPrune(fs.readdirSync(root), keepCount(env))) {
      fs.rmSync(path.join(root, old), { recursive: true, force: true });
    }
    for (const name of fs.readdirSync(root)) {
      if (name.startsWith('.lock-') && name !== path.basename(lock)) fs.rmSync(path.join(root, name), { force: true });
    }
    logger.log(`[db-backup] ${Object.keys(counts).length} collections saved to ${target}`);
    return { ok: true, target, counts };
  } catch (err) {
    fs.rmSync(lock, { force: true });
    logger.error('[db-backup] failed:', err.message);
    return { ok: false, error: err.message };
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
  }
}

/** Newest backup time, or 0 when there is none. */
function lastBackupTime(env = process.env) {
  try {
    const names = foldersToPrune(fs.readdirSync(backupDir(env)), 0);
    if (!names.length) return 0;
    const n = names[0];
    return new Date(`${n.slice(0, 10)}T${n.slice(11, 13)}:${n.slice(13, 15)}:00Z`).getTime();
  } catch {
    return 0;
  }
}

function startDbBackupSchedule({ getDb, env = process.env, logger = console } = {}) {
  if (env.DISABLE_BACKGROUND_JOBS === 'true' || env.NODE_ENV === 'test' || env.DB_BACKUP === 'false') return null;
  if (timer) return timer;
  const tick = async () => {
    try {
      if (Date.now() - lastBackupTime(env) < DAY_MS - 5 * 60 * 1000) return;
      const db = getDb();
      if (!db) return;
      await runBackup({ db, env, logger });
    } catch (err) {
      logger.error('[db-backup] tick failed:', err.message);
    }
  };
  // First check a few minutes after boot, so a deploy restart is not slowed.
  setTimeout(tick, 5 * 60 * 1000).unref();
  timer = setInterval(tick, 60 * 60 * 1000);
  timer.unref();
  return timer;
}

module.exports = { runBackup, startDbBackupSchedule, foldersToPrune, stampFor, lastBackupTime };
