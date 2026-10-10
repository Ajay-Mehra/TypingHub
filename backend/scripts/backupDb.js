#!/usr/bin/env node
/**
 * Nightly database backup (see BACKUP.md).
 *
 *   node scripts/backupDb.js            # back up, unless one was taken in the last 6 hours
 *   node scripts/backupDb.js --force    # back up now
 *
 * PM2 runs it at 02:30 server time (deploy.sh schedules it once):
 *   pm2 start scripts/backupDb.js --name db-backup --cron "30 2 * * *" --no-autorestart --time
 *
 * Reads MONGO_URI from backend/.env, writes to BACKUP_DIR (default ../backups
 * next to backend/), keeps the last 7 nightly and 4 weekly backups. Exits 1
 * when the backup failed. Requiring this file does nothing.
 */
const path = require('path');

async function main(argv = process.argv.slice(2)) {
  // Load backend/.env whatever directory PM2 started us in.
  require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
  const mongoose = require('mongoose');
  const config = require('../config');
  const { runBackup } = require('../utils/dbBackup');

  if (!config.DB_URL) {
    console.error('[db-backup] MONGO_URI is not set; nothing to back up.');
    return 1;
  }
  const started = Date.now();
  const conn = await mongoose.createConnection(config.DB_URL, { serverSelectionTimeoutMS: 30000 }).asPromise();
  try {
    const result = await runBackup({ db: conn.db, force: argv.includes('--force') });
    if (result.ok) console.log(`[db-backup] done in ${Math.round((Date.now() - started) / 1000)} s`);
    return result.ok || result.skipped ? 0 : 1;
  } finally {
    await conn.close().catch(() => {});
  }
}

if (require.main === module) {
  main().then((code) => process.exit(code), (err) => {
    console.error('[db-backup] failed:', err.message);
    process.exit(1);
  });
}

module.exports = { main };
