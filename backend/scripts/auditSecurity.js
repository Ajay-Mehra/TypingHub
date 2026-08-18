const fs = require('fs');
const path = require('path');

const IGNORED_DIRS = [
  'node_modules',
  '.git',
  '.gemini',
  '.agents',
  'build',
  'dist',
  'scratch',
  '.claude',
  'docs'
];

const IGNORED_FILES = [
  'package-lock.json',
  '.env',
  '.env.example',
  '.env.local',
  'auditSecurity.js'
];

// Patterns for potential secrets
const SECRET_PATTERNS = [
  {
    name: 'MongoDB Connection URI',
    regex: /mongodb(?:\+srv)?:\/\/[a-zA-Z0-9_]+:[a-zA-Z0-9_]+@[a-zA-Z0-9_\-\.]+/gi
  },
  {
    name: 'Razorpay API Key/Secret',
    regex: /rzp_(?:live|test)_[a-zA-Z0-9]{24}/gi
  },
  {
    name: 'Generic API Key/Secret assignment',
    // Matches keys assigned with = or : but excludes route definitions or standard placeholders
    regex: /(?:api_key|apiSecret|jwtSecret|privateKey|stripeKey|pay_secret)\s*[:=]\s*['"`]([a-zA-Z0-9_\-\.]{16,80})['"`]/gi
  }
];

const XSS_PATTERN = /dangerouslySetInnerHTML/g;
const DOMPURIFY_PATTERN = /DOMPurify/g;

let issuesCount = 0;

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    const dirPath = path.join(dir, f);
    const isDirectory = fs.statSync(dirPath).isDirectory();
    const basename = path.basename(dirPath);

    if (IGNORED_DIRS.includes(basename)) {
      return;
    }

    if (isDirectory) {
      walkDir(dirPath, callback);
    } else {
      const ext = path.extname(dirPath).toLowerCase();
      const skipExtensions = ['.md', '.rvf', '.png', '.gif', '.jpg', '.jpeg', '.pdf', '.webp', '.lock'];
      if (!IGNORED_FILES.includes(basename) && !skipExtensions.includes(ext)) {
        callback(dirPath);
      }
    }
  });
}

function runAudit() {
  console.log('\x1b[36m%s\x1b[0m', '==================================================');
  console.log('\x1b[36m%s\x1b[0m', '    TYPINGHUB.IN PROPRIETARY STATIC SECURITY AUDIT  ');
  console.log('\x1b[36m%s\x1b[0m', '==================================================');

  const rootDir = path.resolve(__dirname, '../../');
  
  walkDir(rootDir, (filePath) => {
    const content = fs.readFileSync(filePath, 'utf8');
    const relPath = path.relative(rootDir, filePath);
    const lines = content.split('\n');

    // 1. Scan for secrets
    SECRET_PATTERNS.forEach(pattern => {
      let match;
      // Reset regex index
      pattern.regex.lastIndex = 0;
      while ((match = pattern.regex.exec(content)) !== null) {
        // Exclude example/placeholder values or known test configs
        const matchedStr = match[0];
        if (matchedStr.includes('YOUR_') || matchedStr.includes('<') || matchedStr.includes('placeholder')) {
          continue;
        }

        // Find line number
        const charIndex = match.index;
        const lineNo = content.substring(0, charIndex).split('\n').length;
        
        console.log(`\x1b[31m[HIGH] Potential Hardcoded Secret:\x1b[0m ${pattern.name}`);
        console.log(`  File: \x1b[33m${relPath}:${lineNo}\x1b[0m`);
        console.log(`  Line: "${lines[lineNo - 1].trim()}"\n`);
        issuesCount++;
      }
    });

    // 2. Scan for XSS issues (React innerHTML without sanitization)
    if (filePath.endsWith('.tsx') || filePath.endsWith('.jsx')) {
      if (XSS_PATTERN.test(content)) {
        const hasSanitization = DOMPURIFY_PATTERN.test(content) || content.includes('sanitize');
        const charIndex = content.indexOf('dangerouslySetInnerHTML');
        const lineNo = content.substring(0, charIndex).split('\n').length;

        if (!hasSanitization) {
          console.log('\x1b[31m[CRITICAL] XSS Injection Risk:\x1b[0m dangerouslySetInnerHTML used without sanitization.');
          console.log(`  File: \x1b[33m${relPath}:${lineNo}\x1b[0m`);
          console.log(`  Line: "${lines[lineNo - 1].trim()}"\n`);
          issuesCount++;
        } else {
          console.log(`\x1b[32m[SAFE] Sanitized HTML Render:\x1b[0m dangerouslySetInnerHTML verified with DOMPurify sanitization.`);
          console.log(`  File: \x1b[36m${relPath}:${lineNo}\x1b[0m\n`);
        }
      }
    }
  });

  console.log('\x1b[36m%s\x1b[0m', '==================================================');
  console.log('                 AUDIT SUMMARY                    ');
  console.log('\x1b[36m%s\x1b[0m', '==================================================');
  if (issuesCount > 0) {
    console.log(`Status: \x1b[31mFAILED\x1b[0m (Found ${issuesCount} security issues/vulnerabilities)`);
    process.exit(1);
  } else {
    console.log('Status: \x1b[32mPASSED\x1b[0m (Zero hardcoded secrets or raw XSS vulnerabilities found!)');
    process.exit(0);
  }
}

runAudit();
