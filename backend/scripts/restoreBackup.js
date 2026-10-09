#!/usr/bin/env node
/**
 * Restore one collection from a daily backup written by utils/dbBackup.js.
 *
 *   node scripts/restoreBackup.js ~/typinghub-backups/2026-10-09T0200Z blogs
 *
 * By default the documents go into a NEW collection named
 * "<collection>_restored_<stamp>", so nothing live is overwritten; compare it,
 * then rename or copy what you need. Pass --replace to empty the live
 * collection and load the backup into it instead.
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const readline = require('readline');
const mongoose = require('mongoose');
const { EJSON } = require('mongoose').mongo.BSON;
const config = require('../config');

async function main() {
  const [folder, collection] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
  const replace = process.argv.includes('--replace');
  if (!folder || !collection) {
    console.error('Usage: node scripts/restoreBackup.js <backup-folder> <collection> [--replace]');
    process.exit(1);
  }
  const file = path.join(folder, `${collection}.jsonl.gz`);
  if (!fs.existsSync(file)) {
    console.error(`No backup file ${file}`);
    process.exit(1);
  }

  await mongoose.connect(config.DB_URL);
  const db = mongoose.connection.db;
  const targetName = replace ? collection : `${collection}_restored_${path.basename(folder)}`;
  const target = db.collection(targetName);
  if (replace) await target.deleteMany({});

  const rl = readline.createInterface({ input: fs.createReadStream(file).pipe(zlib.createGunzip()), crlfDelay: Infinity });
  let batch = [];
  let total = 0;
  for await (const line of rl) {
    if (!line.trim()) continue;
    batch.push(EJSON.parse(line, { relaxed: false }));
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
  console.log(`Restored ${total} documents into "${targetName}".`);
  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error('Restore failed:', err.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
