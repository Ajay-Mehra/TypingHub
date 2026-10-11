#!/usr/bin/env node
/**
 * Adds the default catalog courses (data/defaultCourses.js) that are missing
 * from the courses collection. server.js seeds the catalog only when the
 * collection is completely empty, so a course added to the defaults later
 * never reaches an existing database; this script closes that gap.
 *
 *   node scripts/upsertMissingCourses.js            # dry run: lists what would be added
 *   node scripts/upsertMissingCourses.js --apply    # inserts the missing courses
 *
 * Rules:
 *  - Matching is by `courseId` only. A course that exists (active or not) is
 *    never changed: prices, validity, titles and isActive set by an admin stand.
 *  - Idempotent: a second run finds nothing to add. Inserts use $setOnInsert
 *    upserts keyed on courseId, so two runs at once cannot duplicate a course.
 *  - Reads MONGO_URI from backend/.env (the LIVE database in production).
 *    Take a backup first (scripts/backupDb.js --force) and run the dry run
 *    before --apply. Requiring this file does nothing.
 *  - A running server keeps its course list cached for up to 30 minutes
 *    (courses:active), so new courses appear on the site after that or a restart.
 */
const path = require('path');

/** Pure: default courses whose courseId is not in `existingIds`. */
function missingCourses(existingIds, defaults) {
  const have = new Set((existingIds || []).map(String));
  const seen = new Set();
  return (defaults || []).filter((course) => {
    const id = course && course.courseId ? String(course.courseId) : '';
    if (!id || have.has(id) || seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}

async function main(argv = process.argv.slice(2), { log = console.log } = {}) {
  require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
  const mongoose = require('mongoose');
  const config = require('../config');
  const Course = require('../models/Course');
  const defaults = require('../data/defaultCourses');
  const apply = argv.includes('--apply');

  if (!config.DB_URL) {
    log('[upsert-courses] MONGO_URI is not set; nothing to do.');
    return 1;
  }
  await mongoose.connect(config.DB_URL, { serverSelectionTimeoutMS: 30000 });
  try {
    const existing = await Course.find({}).select('courseId').lean();
    const missing = missingCourses(existing.map((c) => c.courseId), defaults);
    if (!missing.length) {
      log('[upsert-courses] Every default course is already in the database.');
      return 0;
    }
    log(`[upsert-courses] Missing (${missing.length}): ${missing.map((c) => c.courseId).join(', ')}`);
    if (!apply) {
      log('[upsert-courses] Dry run. Re-run with --apply to insert them.');
      return 0;
    }
    let inserted = 0;
    for (const course of missing) {
      const result = await Course.updateOne(
        { courseId: course.courseId },
        { $setOnInsert: course },
        { upsert: true }
      );
      if (result.upsertedCount) inserted += 1;
    }
    log(`[upsert-courses] Inserted ${inserted} course(s). Existing courses were not changed.`);
    return 0;
  } finally {
    await mongoose.disconnect().catch(() => {});
  }
}

if (require.main === module) {
  main().then((code) => process.exit(code), (err) => {
    console.error('[upsert-courses] failed:', err.message);
    process.exit(1);
  });
}

module.exports = { main, missingCourses };
