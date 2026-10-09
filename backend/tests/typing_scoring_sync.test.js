// The certificate is scored on the server with a compiled copy of the
// browser's scorer. If src/typing changes, the copy must be regenerated or the
// two would disagree about a candidate's speed.
const path = require('path');
const { spawnSync } = require('child_process');

function runTypingScoringSyncTests(assert) {
  console.log('\n\x1b[33m%s\x1b[0m', '--- Typing Scorer Sync ---');
  const script = path.join(__dirname, '..', '..', 'react-frontend', 'scripts', 'sync-typing-scoring.js');
  const run = spawnSync(process.execPath, [script, '--check'], { encoding: 'utf8' });
  assert(run.status === 0, `backend/utils/typingScoring matches react-frontend/src/typing ${run.status === 0 ? '' : (run.stderr || run.stdout).trim()}`);
}

module.exports = { runTypingScoringSyncTests };
