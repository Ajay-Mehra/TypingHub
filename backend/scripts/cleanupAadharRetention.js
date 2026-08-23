/* eslint-disable no-console */
/**
 * Deletes Aadhaar images that have passed their retention window.
 *
 * This script deletes irreplaceable identity documents, so it is written to
 * fail closed. Previous failure modes it now guards against:
 *
 *  - `Number(AADHAR_RETENTION_DAYS)` produced NaN for any non-numeric value
 *    (e.g. "30d"), making every `registrationTime >= cutoff` comparison false
 *    and deleting the ID image of EVERY pending admin on the next run.
 *  - If the Admin query returned no rows — an empty database, the wrong
 *    MONGO_URI, a collection rename — the keep-set was empty and the orphan
 *    sweep deleted the entire secure directory.
 *  - The file was removed but `aadharNumber` and `aadharImage` were left on the
 *    Admin document, so the most sensitive field survived the "retention"
 *    process entirely.
 *
 * Usage:
 *   node scripts/cleanupAadharRetention.js --dry-run    # report only
 *   node scripts/cleanupAadharRetention.js              # apply
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Admin = require('../models/Admin');
const { SECURE_AADHAR_DIR, removeAadharFileIfExists } = require('../utils/aadharSecurity');

const DRY_RUN = process.argv.includes('--dry-run');

/** Parses the retention window, refusing to guess when the value is malformed. */
const resolveRetentionDays = () => {
  const raw = process.env.AADHAR_RETENTION_DAYS;
  if (raw === undefined || raw === '') return 30;

  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new Error(
      `AADHAR_RETENTION_DAYS is set to "${raw}", which is not a positive number. ` +
      'Refusing to run: a bad value here deletes identity documents that should be retained.'
    );
  }
  return parsed;
};

const run = async () => {
  try {
    const RETENTION_DAYS = resolveRetentionDays();

    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is not configured. Refusing to run.');
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const now = Date.now();
    const cutoff = now - RETENTION_DAYS * 24 * 60 * 60 * 1000;

    const admins = await Admin.find({}, 'aadharImage isApproved registrationDate').lean();

    // Fail closed: an empty admin collection almost certainly means we are
    // pointed at the wrong database, not that every stored document is an
    // orphan to be deleted.
    if (admins.length === 0) {
      console.error(
        'No admin records found. Refusing to sweep the secure directory — this would ' +
        'delete every stored Aadhaar image. Check MONGO_URI.'
      );
      process.exitCode = 1;
      return;
    }

    const keepSet = new Set();
    const expired = [];

    for (const admin of admins) {
      if (!admin.aadharImage) continue;
      const registrationTime = new Date(admin.registrationDate || 0).getTime();
      const isFreshUnapproved =
        admin.isApproved === false &&
        Number.isFinite(registrationTime) &&
        registrationTime >= cutoff;

      if (admin.isApproved === true || isFreshUnapproved) {
        keepSet.add(path.basename(admin.aadharImage));
      } else {
        expired.push(admin);
      }
    }

    if (!fs.existsSync(SECURE_AADHAR_DIR)) {
      console.log('No secure Aadhar directory found, nothing to clean.');
      return;
    }

    const files = fs.readdirSync(SECURE_AADHAR_DIR).filter((f) => {
      const full = path.join(SECURE_AADHAR_DIR, f);
      try { return fs.statSync(full).isFile(); } catch { return false; }
    });
    const orphans = files.filter((f) => !keepSet.has(f));

    console.log(`Retention window: ${RETENTION_DAYS} days`);
    console.log(`Admin records:    ${admins.length} (keeping ${keepSet.size} referenced image(s))`);
    console.log(`Expired records:  ${expired.length}`);
    console.log(`Orphan files:     ${orphans.length}`);

    if (DRY_RUN) {
      expired.forEach((a) => console.log(`  would purge record ${a._id} -> ${a.aadharImage}`));
      orphans.forEach((f) => console.log(`  would delete orphan ${f}`));
      console.log('\n--dry-run given: nothing was deleted.');
      return;
    }

    // Purge expired records: remove the file AND scrub the identity fields off
    // the document, so no Aadhaar number is retained past the window.
    let purged = 0;
    for (const admin of expired) {
      removeAadharFileIfExists(admin.aadharImage);
      await Admin.updateOne(
        { _id: admin._id },
        { $unset: { aadharImage: '', aadharNumber: '' } }
      );
      purged += 1;
    }

    let removedOrphans = 0;
    for (const file of orphans) {
      if (removeAadharFileIfExists(file)) removedOrphans += 1;
    }

    console.log(
      `Aadhar retention cleanup complete. Purged expired records: ${purged}. ` +
      `Removed orphan files: ${removedOrphans}. Retention days: ${RETENTION_DAYS}`
    );
  } catch (error) {
    console.error('Aadhar retention cleanup failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect().catch(() => {});
  }
};

run();
