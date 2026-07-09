/* eslint-disable no-console */
const fs = require('fs');
const path = require('path');

const PUBLIC_UPLOADS_DIR = path.join(__dirname, '..', 'uploads');
const QUARANTINE_DIR = path.join(__dirname, '..', 'secure-uploads', 'legacy-quarantine');

const looksLikeAadharFile = (filename) => /^aadhar-/i.test(filename);

const run = () => {
  try {
    if (!fs.existsSync(PUBLIC_UPLOADS_DIR)) {
      console.log('Public uploads directory does not exist, nothing to clean.');
      return;
    }

    fs.mkdirSync(QUARANTINE_DIR, { recursive: true });
    const files = fs.readdirSync(PUBLIC_UPLOADS_DIR);
    let moved = 0;

    for (const file of files) {
      if (!looksLikeAadharFile(file)) continue;
      const src = path.join(PUBLIC_UPLOADS_DIR, file);
      const dst = path.join(QUARANTINE_DIR, `${Date.now()}-${file}`);
      fs.renameSync(src, dst);
      moved += 1;
    }

    console.log(`Legacy Aadhar cleanup complete. Moved files to quarantine: ${moved}`);
  } catch (error) {
    console.error('Legacy Aadhar cleanup failed:', error);
    process.exitCode = 1;
  }
};

run();
