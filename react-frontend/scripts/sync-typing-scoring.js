#!/usr/bin/env node
/**
 * Compiles the browser's typing scorer (src/typing/*.ts) into CommonJS for the
 * backend (backend/utils/typingScoring/), so a certificate stage is scored on
 * the server with exactly the formula the candidate saw on screen.
 *
 *   node scripts/sync-typing-scoring.js          # write the backend copy
 *   node scripts/sync-typing-scoring.js --check  # exit 1 if it is out of date
 *
 * backend/tests/typing_scoring_sync.test.js runs the --check form.
 */
const fs = require('fs');
const path = require('path');
const ts = require('typescript');

const SRC = path.join(__dirname, '..', 'src', 'typing');
const OUT = path.join(__dirname, '..', '..', 'backend', 'utils', 'typingScoring');
const FILES = ['sscFormulas', 'alignmentTypes', 'alignText', 'examProfiles', 'buildForensicReport', 'passageAnalysis'];
const HEADER = '// GENERATED from react-frontend/src/typing by scripts/sync-typing-scoring.js.\n// Do not edit; change the .ts source and run the script.\n';

const compile = (name) => HEADER + ts.transpileModule(
  fs.readFileSync(path.join(SRC, `${name}.ts`), 'utf8'),
  { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2019, removeComments: false } }
).outputText.replace(/\r\n/g, '\n');

const check = process.argv.includes('--check');
let stale = [];
for (const name of FILES) {
  const target = path.join(OUT, `${name}.js`);
  const next = compile(name);
  const current = fs.existsSync(target) ? fs.readFileSync(target, 'utf8').replace(/\r\n/g, '\n') : null;
  if (current !== next) {
    stale.push(name);
    if (!check) {
      fs.mkdirSync(OUT, { recursive: true });
      fs.writeFileSync(target, next);
    }
  }
}
if (check) {
  if (stale.length) {
    console.error(`Backend typing scorer is out of date: ${stale.join(', ')}. Run node react-frontend/scripts/sync-typing-scoring.js`);
    process.exit(1);
  }
  console.log('Backend typing scorer matches src/typing.');
} else {
  console.log(stale.length ? `Updated: ${stale.join(', ')}` : 'Already up to date.');
}
