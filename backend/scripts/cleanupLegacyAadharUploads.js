/* eslint-disable no-console */
/**
 * Sweeps up Aadhaar images left behind by older upload code paths.
 *
 * Two gaps in the previous version of this script:
 *  - It only scanned backend/uploads/ and only matched names starting with
 *    'aadhar-'. Real files on disk are named 'aadharImage-<ts>-<rand>.png' and
 *    sit in the ROOT of secure-uploads/, so nothing was ever cleaned up.
 *  - It moved files without encrypting them, leaving plaintext national-ID
 *    scans on disk in the quarantine folder.
 *
 * This version scans both directories, recognises both naming conventions, and
 * encrypts anything that is still plaintext before parking it in quarantine.
 *
 * Run with:  node scripts/cleanupLegacyAadharUploads.js
 * Add --dry-run to see what it would touch without changing anything.
 */
const fs = require('fs');
const path = require('path');
const { encryptFileInPlace, SECURE_AADHAR_DIR } = require('../utils/aadharSecurity');

const PUBLIC_UPLOADS_DIR = path.join(__dirname, '..', 'uploads');
const SECURE_ROOT_DIR = path.join(__dirname, '..', 'secure-uploads');
const QUARANTINE_DIR = path.join(SECURE_ROOT_DIR, 'legacy-quarantine');

const DRY_RUN = process.argv.includes('--dry-run');

// Covers 'aadhar-<uuid>.png' (current), 'aadharImage-<ts>-<rand>.png' (legacy
// multer field-name convention) and '<ts>-aadhar...' (legacy server.js prefix).
const looksLikeAadharFile = (filename) => /aadhar/i.test(filename);

/**
 * Files written by utils/aadharSecurity are [12-byte IV][16-byte tag][cipher],
 * so a recognisable image magic number at offset 0 means the file is plaintext.
 */
const IMAGE_MAGIC = [
  Buffer.from([0x89, 0x50, 0x4e, 0x47]),             // PNG
  Buffer.from([0xff, 0xd8, 0xff]),                    // JPEG
  Buffer.from([0x47, 0x49, 0x46, 0x38]),              // GIF
  Buffer.from('RIFF', 'ascii')                        // WEBP container
];

const isPlaintextImage = (filePath) => {
  let fd;
  try {
    fd = fs.openSync(filePath, 'r');
    const head = Buffer.alloc(4);
    fs.readSync(fd, head, 0, 4, 0);
    return IMAGE_MAGIC.some((magic) => head.subarray(0, magic.length).equals(magic));
  } catch {
    return false;
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
  }
};

const collectCandidates = () => {
  const candidates = [];

  // Anything Aadhaar-shaped in the publicly served uploads folder.
  if (fs.existsSync(PUBLIC_UPLOADS_DIR)) {
    for (const file of fs.readdirSync(PUBLIC_UPLOADS_DIR)) {
      if (looksLikeAadharFile(file)) {
        candidates.push({ dir: PUBLIC_UPLOADS_DIR, file, reason: 'publicly-served directory' });
      }
    }
  }

  // Loose files in the root of secure-uploads/. Managed files live in
  // secure-uploads/aadhar/, so anything at the root is a leftover.
  if (fs.existsSync(SECURE_ROOT_DIR)) {
    for (const entry of fs.readdirSync(SECURE_ROOT_DIR, { withFileTypes: true })) {
      if (!entry.isFile()) continue;
      if (looksLikeAadharFile(entry.name)) {
        candidates.push({ dir: SECURE_ROOT_DIR, file: entry.name, reason: 'unmanaged secure-uploads root' });
      }
    }
  }

  return candidates;
};

const run = () => {
  try {
    const candidates = collectCandidates();

    if (candidates.length === 0) {
      console.log('No legacy Aadhaar files found. Nothing to clean.');
      console.log(`Managed files live in: ${SECURE_AADHAR_DIR}`);
      return;
    }

    console.log(`Found ${candidates.length} legacy Aadhaar file(s):`);
    for (const c of candidates) {
      const full = path.join(c.dir, c.file);
      console.log(`  - ${full}  [${c.reason}]  plaintext=${isPlaintextImage(full)}`);
    }

    if (DRY_RUN) {
      console.log('\n--dry-run given: no files were modified.');
      return;
    }

    fs.mkdirSync(QUARANTINE_DIR, { recursive: true });

    let moved = 0;
    let encrypted = 0;
    const stamp = Date.now();

    for (const c of candidates) {
      const src = path.join(c.dir, c.file);
      const dst = path.join(QUARANTINE_DIR, `${stamp}-${c.file}`);

      // Move first so the file stops being reachable from the public directory,
      // then encrypt in place at its new location.
      fs.renameSync(src, dst);
      moved += 1;

      if (isPlaintextImage(dst)) {
        try {
          encryptFileInPlace(dst);
          encrypted += 1;
        } catch (err) {
          console.error(`  ! Failed to encrypt ${dst}: ${err.message}`);
        }
      }
    }

    console.log(`\nQuarantined ${moved} file(s); encrypted ${encrypted} that were stored in plaintext.`);
    console.log(`Quarantine directory: ${QUARANTINE_DIR}`);
    console.log('Review these against your data-retention policy and delete them once they are no longer required.');
  } catch (error) {
    console.error('Legacy Aadhar cleanup failed:', error.message);
    process.exitCode = 1;
  }
};

run();
