/**
 * Database backup and restore helpers.
 *
 * Atlas M0 (the free tier) keeps no snapshots, so one bad delete or a broken
 * migration would be unrecoverable. scripts/backupDb.js (run nightly by PM2,
 * see scripts/BACKUP.md) writes every collection as gzipped Extended JSON (one
 * document per line, BSON types preserved) to BACKUP_DIR, default
 * ../backups next to backend/: outside the web root (Nginx serves only
 * react-frontend/build), never served, ignored by git.
 *
 * Retention: the newest backup of each of the last 7 days, plus the newest
 * backup of each of the 4 weeks before those (BACKUP_KEEP_DAILY,
 * BACKUP_KEEP_WEEKLY).
 *
 * startDbBackupSchedule is only a fallback inside the API process: it backs up
 * when the newest backup is older than 36 hours (the PM2 cron job missed).
 * Off under DISABLE_BACKGROUND_JOBS, NODE_ENV=test or DB_BACKUP=false.
 *
 * Restore: scripts/restoreDb.js (needs --confirm and an explicit --uri).
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const readline = require('readline');
const { pipeline } = require('stream/promises');
const { Readable } = require('stream');
const { EJSON } = require('mongoose').mongo.BSON;

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
const STAMP_RE = /^\d{4}-\d\d-\d\dT\d{4}Z$/;
const DEFAULT_DIR = path.resolve(__dirname, '..', '..', 'backups');
const LOCK_NAME = '.backup.lock';
// A lock older than this belongs to a run that died; a backup takes minutes.
const STALE_LOCK_MS = 3 * HOUR_MS;
let timer = null;

const intEnv = (value, fallback, min, max) => {
  if (value === undefined || value === null || value === '') return fallback;
  const n = Number(value);
  return Number.isFinite(n) && n >= min && n <= max ? Math.floor(n) : fallback;
};

const backupDir = (env = process.env) => path.resolve(env.BACKUP_DIR || env.DB_BACKUP_DIR || DEFAULT_DIR);
const retention = (env = process.env) => ({
  daily: intEnv(env.BACKUP_KEEP_DAILY !== undefined ? env.BACKUP_KEEP_DAILY : env.DB_BACKUP_KEEP, 7, 1, 90),
  weekly: intEnv(env.BACKUP_KEEP_WEEKLY, 4, 0, 52)
});

/** Folder name for a backup taken at `date`, e.g. 2026-10-09T0230Z. */
const stampFor = (date) => `${date.toISOString().slice(0, 16).replace(/:/g, '')}Z`;

/** The time a backup folder name stands for, or NaN. */
const stampTime = (name) => (STAMP_RE.test(name)
  ? Date.parse(`${name.slice(0, 10)}T${name.slice(11, 13)}:${name.slice(13, 15)}:00Z`)
  : NaN);

/** ISO-8601 week of a UTC time, e.g. "2026-W41". */
function isoWeek(ms) {
  const d = new Date(ms);
  const day = d.getUTCDay() || 7;
  const thursday = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 4 - day);
  const year = new Date(thursday).getUTCFullYear();
  const week = Math.ceil(((thursday - Date.UTC(year, 0, 1)) / DAY_MS + 1) / 7);
  return `${year}-W${String(week).padStart(2, '0')}`;
}

/**
 * Pure: which backup folders to keep and which to delete.
 *
 * Daily: the newest backup of each UTC day, for the newest `daily` days.
 * Weekly: the newest backup of each ISO week that no daily already covers,
 * for the newest `weekly` such weeks. Everything else (older backups, extra
 * backups on one day) is pruned. Names that are not backup folders are
 * ignored.
 */
function planRetention(names, { daily = 7, weekly = 4 } = {}) {
  const backups = names.filter((n) => STAMP_RE.test(n)).sort().reverse();
  const keep = new Set();
  const days = new Set();
  for (const name of backups) {
    const day = name.slice(0, 10);
    if (days.has(day)) continue;
    if (days.size >= daily) break;
    days.add(day);
    keep.add(name);
  }
  const coveredWeeks = new Set([...keep].map((n) => isoWeek(stampTime(n))));
  const weeks = new Set();
  for (const name of backups) {
    if (weeks.size >= weekly) break;
    if (keep.has(name)) continue;
    const week = isoWeek(stampTime(name));
    if (coveredWeeks.has(week) || weeks.has(week)) continue;
    weeks.add(week);
    keep.add(name);
  }
  return {
    keep: backups.filter((n) => keep.has(n)),
    prune: backups.filter((n) => !keep.has(n))
  };
}

/** Newest backup time in the backup folder, or 0 when there is none. */
function lastBackupTime(env = process.env) {
  try {
    const names = fs.readdirSync(backupDir(env)).filter((n) => STAMP_RE.test(n)).sort();
    return names.length ? stampTime(names[names.length - 1]) : 0;
  } catch {
    return 0;
  }
}

async function writeCollection(collection, file) {
  let count = 0;
  const cursor = collection.find({}, { batchSize: 500 });
  async function* lines() {
    for await (const doc of cursor) {
      count += 1;
      yield EJSON.stringify(doc, { relaxed: false }) + '\n';
    }
  }
  await pipeline(Readable.from(lines()), zlib.createGzip({ level: 9 }), fs.createWriteStream(file, { mode: 0o600 }));
  return count;
}

/** Reads one collection file back, one document at a time. */
async function* readBackupFile(file) {
  const rl = readline.createInterface({ input: fs.createReadStream(file).pipe(zlib.createGunzip()), crlfDelay: Infinity });
  for await (const line of rl) {
    if (line.trim()) yield EJSON.parse(line, { relaxed: false });
  }
}

function takeLock(root, now) {
  const lock = path.join(root, LOCK_NAME);
  for (let tries = 0; tries < 2; tries += 1) {
    try {
      const fd = fs.openSync(lock, 'wx', 0o600);
      fs.writeSync(fd, `${process.pid} ${now.toISOString()}\n`);
      fs.closeSync(fd);
      return lock;
    } catch (err) {
      if (err.code !== 'EEXIST') throw err;
      const age = Date.now() - fs.statSync(lock).mtimeMs;
      if (age < STALE_LOCK_MS) return null;
      fs.rmSync(lock, { force: true });
    }
  }
  return null;
}

const formatBytes = (n) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${(n / 1024).toFixed(1)} KB`);

/**
 * Writes one backup of every collection and applies the retention plan.
 * Skips (without error) when another backup is running, or when the newest
 * backup is younger than `minIntervalMs` (PM2 starting the job on a deploy or
 * a reboot), unless `force`.
 */
async function runBackup({ db, env = process.env, now = new Date(), logger = console, force = false, minIntervalMs } = {}) {
  const root = backupDir(env);
  fs.mkdirSync(root, { recursive: true, mode: 0o700 });
  const interval = minIntervalMs !== undefined ? minIntervalMs : intEnv(env.BACKUP_MIN_INTERVAL_HOURS, 6, 0, 48) * HOUR_MS;
  if (!force && now.getTime() - lastBackupTime(env) < interval) {
    logger.log(`[db-backup] skipped: the newest backup is less than ${interval / HOUR_MS} hours old`);
    return { skipped: 'recent backup exists' };
  }
  const lock = takeLock(root, now);
  if (!lock) {
    logger.log('[db-backup] skipped: another backup is running');
    return { skipped: 'already running' };
  }
  const target = path.join(root, stampFor(now));
  const tmp = `${target}.partial`;
  try {
    fs.rmSync(tmp, { recursive: true, force: true });
    fs.mkdirSync(tmp, { recursive: true, mode: 0o700 });
    const collections = await db.listCollections({}, { nameOnly: true }).toArray();
    const counts = {};
    const bytes = {};
    for (const { name } of collections.sort((a, b) => a.name.localeCompare(b.name))) {
      if (name.startsWith('system.')) continue;
      const file = path.join(tmp, `${name}.jsonl.gz`);
      counts[name] = await writeCollection(db.collection(name), file);
      bytes[name] = fs.statSync(file).size;
    }
    const totalBytes = Object.values(bytes).reduce((a, b) => a + b, 0);
    const totalDocs = Object.values(counts).reduce((a, b) => a + b, 0);
    fs.writeFileSync(path.join(tmp, 'manifest.json'), JSON.stringify({ takenAt: now.toISOString(), totalDocs, totalBytes, counts, bytes }, null, 2));
    fs.rmSync(target, { recursive: true, force: true });
    fs.renameSync(tmp, target);

    const plan = planRetention(fs.readdirSync(root), retention(env));
    for (const old of plan.prune) fs.rmSync(path.join(root, old), { recursive: true, force: true });
    // Leftovers of runs that died half-way.
    for (const name of fs.readdirSync(root)) {
      if (name.endsWith('.partial')) fs.rmSync(path.join(root, name), { recursive: true, force: true });
    }

    logger.log(`[db-backup] ${Object.keys(counts).length} collections, ${totalDocs} documents, ${formatBytes(totalBytes)} saved to ${target}`);
    for (const name of Object.keys(counts)) logger.log(`[db-backup]   ${name}: ${counts[name]} documents, ${formatBytes(bytes[name])}`);
    logger.log(`[db-backup] keeping ${plan.keep.length} backups, removed ${plan.prune.length}`);
    return { ok: true, target, counts, bytes, totalBytes, totalDocs, kept: plan.keep, pruned: plan.prune };
  } catch (err) {
    fs.rmSync(tmp, { recursive: true, force: true });
    logger.error('[db-backup] failed:', err.message);
    return { ok: false, error: err.message };
  } finally {
    fs.rmSync(lock, { force: true });
  }
}

/** The collections a backup folder holds, from its file names. */
const backupCollections = (folder) => fs.readdirSync(folder)
  .filter((n) => n.endsWith('.jsonl.gz'))
  .map((n) => n.slice(0, -'.jsonl.gz'.length))
  .sort();

/**
 * Loads a backup folder into `db`.
 *
 * By default a collection is restored only into an EMPTY collection of the
 * same name, and nothing is written if any target already holds documents.
 * `drop` empties each target first; `asCopy` writes "<name>_restored_<stamp>"
 * instead, next to the live data.
 */
async function restoreFolder({ db, folder, only = null, drop = false, asCopy = false, logger = console }) {
  const available = backupCollections(folder);
  const names = only && only.length ? only : available;
  const missing = names.filter((n) => !available.includes(n));
  if (missing.length) throw new Error(`Not in this backup: ${missing.join(', ')}`);
  const stamp = path.basename(path.resolve(folder));
  const targetName = (name) => (asCopy ? `${name}_restored_${stamp}` : name);

  if (!drop) {
    const busy = [];
    for (const name of names) {
      if (await db.collection(targetName(name)).countDocuments({}, { limit: 1 })) busy.push(targetName(name));
    }
    if (busy.length) {
      throw new Error(`These collections already hold documents: ${busy.join(', ')}. Pass --drop to replace them, or --as-copy to restore next to them.`);
    }
  }

  const restored = {};
  for (const name of names) {
    const target = db.collection(targetName(name));
    if (drop) await target.deleteMany({});
    let batch = [];
    let total = 0;
    for await (const doc of readBackupFile(path.join(folder, `${name}.jsonl.gz`))) {
      batch.push(doc);
      if (batch.length === 500) {
        await target.insertMany(batch, { ordered: false });
        total += batch.length;
        batch = [];
      }
    }
    if (batch.length) {
      await target.insertMany(batch, { ordered: false });
      total += batch.length;
    }
    restored[targetName(name)] = total;
    logger.log(`[db-restore] ${targetName(name)}: ${total} documents`);
  }
  return restored;
}

function startDbBackupSchedule({ getDb, env = process.env, logger = console } = {}) {
  if (env.DISABLE_BACKGROUND_JOBS === 'true' || env.NODE_ENV === 'test' || env.DB_BACKUP === 'false') return null;
  if (timer) return timer;
  const fallbackMs = intEnv(env.BACKUP_FALLBACK_HOURS, 36, 1, 24 * 14) * HOUR_MS;
  const tick = async () => {
    try {
      if (Date.now() - lastBackupTime(env) < fallbackMs) return;
      const db = getDb();
      if (!db) return;
      logger.log('[db-backup] the nightly job has not run; backing up from the API process');
      await runBackup({ db, env, logger });
    } catch (err) {
      logger.error('[db-backup] tick failed:', err.message);
    }
  };
  // First check a few minutes after boot, so a deploy restart is not slowed.
  setTimeout(tick, 5 * 60 * 1000).unref();
  timer = setInterval(tick, HOUR_MS);
  timer.unref();
  return timer;
}

module.exports = {
  DEFAULT_DIR,
  backupDir,
  retention,
  runBackup,
  restoreFolder,
  readBackupFile,
  backupCollections,
  startDbBackupSchedule,
  planRetention,
  isoWeek,
  stampFor,
  stampTime,
  lastBackupTime
};
