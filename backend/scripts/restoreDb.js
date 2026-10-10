#!/usr/bin/env node
/**
 * Restore a backup written by scripts/backupDb.js (see BACKUP.md).
 *
 *   node scripts/restoreDb.js <backup-folder> --uri=<mongodb-uri> --confirm
 *        [--only=users,blogs] [--drop] [--as-copy]
 *
 * The target database is never taken from .env: pass it with --uri, and pass
 * --confirm to actually write. Without --confirm the script only prints what
 * it would do.
 *
 * By default each collection is restored only into an empty collection (the
 * script refuses before writing anything if a target holds documents).
 * --drop empties the targets first; --as-copy writes
 * "<collection>_restored_<stamp>" next to the live data instead.
 */
const fs = require('fs');
const path = require('path');

const USAGE = 'Usage: node scripts/restoreDb.js <backup-folder> --uri=<mongodb-uri> --confirm [--only=a,b] [--drop] [--as-copy]';

/** Pure: parsed command line, or { error }. */
function parseArgs(argv) {
  const opts = { folder: null, uri: null, confirm: false, drop: false, asCopy: false, only: null };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--confirm') opts.confirm = true;
    else if (arg === '--drop') opts.drop = true;
    else if (arg === '--as-copy') opts.asCopy = true;
    else if (arg.startsWith('--uri=')) opts.uri = arg.slice('--uri='.length);
    else if (arg === '--uri') opts.uri = argv[++i] || null;
    else if (arg.startsWith('--only=')) opts.only = arg.slice('--only='.length).split(',').map((s) => s.trim()).filter(Boolean);
    else if (arg.startsWith('--')) return { error: `Unknown option ${arg}` };
    else if (!opts.folder) opts.folder = arg;
    else return { error: `Unexpected argument ${arg}` };
  }
  if (!opts.folder) return { error: 'Name the backup folder to restore.' };
  if (!opts.uri || !/^mongodb(\+srv)?:\/\//.test(opts.uri)) return { error: 'Pass the target database with --uri=mongodb://... (never read from .env).' };
  if (opts.drop && opts.asCopy) return { error: '--drop and --as-copy cannot be combined.' };
  return opts;
}

/** The URI without its password, for printing. */
const maskUri = (uri) => uri.replace(/\/\/([^:/@]+):([^@]*)@/, '//$1:***@');

async function main(argv = process.argv.slice(2)) {
  const opts = parseArgs(argv);
  if (opts.error) {
    console.error(opts.error);
    console.error(USAGE);
    return 1;
  }
  const { restoreFolder, backupCollections } = require('../utils/dbBackup');
  const folder = path.resolve(opts.folder);
  if (!fs.existsSync(path.join(folder, 'manifest.json'))) {
    console.error(`${folder} is not a backup folder (no manifest.json).`);
    return 1;
  }
  const manifest = JSON.parse(fs.readFileSync(path.join(folder, 'manifest.json'), 'utf8'));
  const names = opts.only || backupCollections(folder);
  console.log(`Backup taken ${manifest.takenAt}`);
  console.log(`Target ${maskUri(opts.uri)}`);
  console.log(`Mode ${opts.drop ? 'replace (empty each target first)' : opts.asCopy ? 'copy (<name>_restored_<stamp>)' : 'into empty collections only'}`);
  for (const name of names) console.log(`  ${name}: ${manifest.counts && manifest.counts[name] !== undefined ? manifest.counts[name] : '?'} documents`);
  if (!opts.confirm) {
    console.log('Nothing written. Add --confirm to restore.');
    return 1;
  }

  const mongoose = require('mongoose');
  const conn = await mongoose.createConnection(opts.uri, { serverSelectionTimeoutMS: 30000 }).asPromise();
  try {
    const restored = await restoreFolder({ db: conn.db, folder, only: opts.only, drop: opts.drop, asCopy: opts.asCopy });
    console.log(`Restored ${Object.keys(restored).length} collections into ${conn.db.databaseName}.`);
    return 0;
  } finally {
    await conn.close().catch(() => {});
  }
}

if (require.main === module) {
  main().then((code) => process.exit(code), (err) => {
    console.error('Restore failed:', err.message);
    process.exit(1);
  });
}

module.exports = { main, parseArgs, maskUri };
