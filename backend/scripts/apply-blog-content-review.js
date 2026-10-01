/* Apply a reviewed article revision once. Default is a read-only check.
 * Exact content hashes prevent overwriting subsequent editorial changes.
 * Backups contain only public article fields and are saved outside Git.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
require('dotenv').config({ path: path.join(__dirname, '../.env'), quiet: true });
const mongoose = require('mongoose');
const Blog = require('../models/Blog');
const revisionFlag = process.argv.indexOf('--revision');
const revision = revisionFlag < 0 ? '2026-09-30-indexing-review.json' : process.argv[revisionFlag + 1];
if (!revision || !/^\d{4}-\d{2}-\d{2}-[a-z0-9-]+\.json$/.test(revision)) throw new Error('Invalid revision filename');
const jobs = require(path.join(__dirname, '../content-revisions', revision));
const hash = value => crypto.createHash('sha256').update(value).digest('hex');

async function main() {
  if (!process.env.MONGO_URI) throw new Error('Missing database configuration');
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 15000 });
  try {
    const pending = [];
    for (const job of jobs) {
      const doc = await Blog.findOne({ slug: job.slug, status: 'published', trashed: { $ne: true } })
        .select('_id slug content readTime metaDescription updatedAt').lean();
      if (!doc) throw new Error(`Published article missing: ${job.slug}`);
      const descriptionMatches = job.metaDescription === undefined || doc.metaDescription === job.metaDescription;
      if (hash(doc.content) === hash(job.content) && descriptionMatches) {
        console.log(`Already corrected: ${job.slug}`);
        continue;
      }
      if (hash(doc.content) !== job.expectedContentSha256) throw new Error(`Article changed since review: ${job.slug}`);
      if (job.metaDescription !== undefined && (doc.metaDescription || '') !== job.expectedMetaDescription) {
        throw new Error(`Article changed since review: ${job.slug} metadata`);
      }
      pending.push({ job, doc });
    }
    console.log(`Verified ${jobs.length} articles; ${pending.length} exact content matches need correction.`);
    if (!process.argv.includes('--apply') || !pending.length) return;
    const backupDir = path.resolve(__dirname, '../../tmp/blog-content-backups');
    fs.mkdirSync(backupDir, { recursive: true });
    const backup = path.join(backupDir, `${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
    fs.writeFileSync(backup, JSON.stringify(pending.map(({ doc }) => doc), null, 2), { flag: 'wx' });
    console.log(`Public content backup saved: ${backup}`);
    for (const { job, doc } of pending) {
      const filter = { _id: doc._id, content: doc.content };
      const update = { content: job.content, readTime: job.readTime };
      if (job.metaDescription !== undefined) {
        filter.metaDescription = doc.metaDescription;
        update.metaDescription = job.metaDescription;
      }
      const result = await Blog.updateOne(filter, { $set: update });
      if (result.modifiedCount !== 1) throw new Error(`Concurrent edit; stopped at ${job.slug}`);
      console.log(`Corrected: ${job.slug}`);
    }
  } finally { await mongoose.disconnect(); }
}
main().catch(error => {
  // Connection errors can include sensitive server details. Print only an
  // editorial conflict, or a generic connection/validation error class.
  const safe = /^(Published article missing|Article changed since review|Concurrent edit|Missing database)/.test(error.message);
  console.error(safe ? error.message : `Content review failed (${error.name}); no connection details logged.`);
  process.exitCode = 1;
});
