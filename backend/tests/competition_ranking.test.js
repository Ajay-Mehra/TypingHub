/**
 * Competition ranking monotonicity (scoring version 2).
 *
 * Prize money follows this order, so these properties must hold for every
 * speed, accuracy and stopping time, not just for a few hand-picked rows:
 *   1. the same typist doing more of the passage at the same speed and
 *      accuracy never ranks lower;
 *   2. a 60-second sprint never beats a full run at the same speed;
 *   3. more mistakes never rank higher.
 * The numeric grid uses computeCompetitionScore directly; the text cases run
 * the real aligner through scoreCompetitionAttempt. Pure functions only: no
 * database, no server.
 */
const rules = require('../utils/competitionRules');

const DURATION = 600;
const SUBMITTED = new Date('2026-10-10T10:00:00Z');

// Puts `better` first only if the ranking does; the secret IDs are chosen so
// a fall-through to the final alphabetical tie-break would favour `worse`.
const ranksAbove = (better, worse) => rules.compareResults(
  { ...better, secretId: 'Z', submittedAt: SUBMITTED },
  { ...worse, secretId: 'A', submittedAt: SUBMITTED }
) < 0;
const ranksNotBelow = (better, worse) => rules.compareResults(
  { ...better, secretId: 'Z', submittedAt: SUBMITTED },
  { ...worse, secretId: 'A', submittedAt: SUBMITTED }
) <= 0 || (better.finalScore === worse.finalScore && better.netSpeed === worse.netSpeed
  && better.accuracy === worse.accuracy && better.mistakesPer100 === worse.mistakesPer100);

/** One attempt at `wpm` gross (actual), stopping after `seconds` unless the
 *  passage (`passageChars`) runs out first. Mistakes scale with what was typed
 *  (`per100` mistakes per 100 standard words), as for a real typist. */
const attempt = ({ wpm, seconds, per100, accuracy, passageChars }) => {
  const charsPerSecond = (wpm * 5) / 60;
  const finishSeconds = passageChars / charsPerSecond;
  const finished = finishSeconds <= seconds && finishSeconds <= DURATION;
  const elapsed = finished ? finishSeconds : Math.min(seconds, DURATION);
  const chars = finished ? passageChars : charsPerSecond * elapsed;
  const row = rules.computeCompetitionScore({
    charsTyped: chars,
    mistakes: (chars / 5) * (per100 / 100),
    accuracy,
    elapsedSeconds: elapsed,
    durationSeconds: DURATION,
    passageFinished: finished
  });
  return { ...row, accuracy, chars, elapsed };
};

// Deterministic long passage (about 700 words) for the real-text cases.
const VOCAB = ('clerk court office notice record file order public service exam board typing speed '
  + 'accuracy letter report state city river market school village farmer railway station ticket '
  + 'budget policy health water power road bridge library garden morning evening winter summer '
  + 'number paper pencil window table chair doctor teacher student officer judge lawyer witness '
  + 'statement evidence hearing appeal petition branch account deposit loan interest rate bank '
  + 'national district council member meeting minutes agenda careful steady rhythm practice daily').split(' ');
const makePassage = (words) => {
  let seed = 7;
  const next = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed; };
  const out = [];
  for (let i = 0; i < words; i++) out.push(VOCAB[next() % VOCAB.length]);
  return `${out.join(' ')}.`;
};
const LONG_PASSAGE = makePassage(700);
const LONG_WORDS = LONG_PASSAGE.split(' ');

/** Types the passage from the top at `wpm` for `seconds`, misspelling every
 *  `errorEvery`-th word (0 = no mistakes). */
const typeFor = ({ wpm, seconds, errorEvery = 0, passageWords = LONG_WORDS }) => {
  const budget = (wpm * 5 * seconds) / 60;
  const typed = [];
  let used = 0;
  for (let i = 0; i < passageWords.length; i++) {
    const word = errorEvery > 0 && (i + 1) % errorEvery === 0 ? `${passageWords[i]}q` : passageWords[i];
    const cost = word.length + (typed.length ? 1 : 0);
    if (used + cost > budget) break;
    typed.push(word);
    used += cost;
  }
  return typed.join(' ');
};
const scoreText = (typedText, elapsedSeconds, passage = LONG_PASSAGE) => rules.scoreCompetitionAttempt({
  typedText, passage, elapsedSeconds, durationSeconds: DURATION
});

async function runCompetitionRankingTests(assert) {
  console.log('\n\x1b[33m%s\x1b[0m', '--- Competition Ranking Monotonicity (v2) ---');

  const speeds = [];
  for (let wpm = 15; wpm <= 145; wpm += 10) speeds.push(wpm);
  const quality = [
    { per100: 0, accuracy: 100 },
    { per100: 1, accuracy: 99 },
    { per100: 3, accuracy: 96 },
    { per100: 6, accuracy: 92 },
    { per100: 12, accuracy: 85 },
    { per100: 30, accuracy: 60 }
  ];
  // A long passage nobody finishes, and a short one fast typists finish early.
  const passages = [{ name: 'long', chars: 9000 }, { name: 'short', chars: 1500 }];

  // 1. More of the passage at the same speed and accuracy never ranks lower.
  {
    let checked = 0;
    const failures = [];
    for (const { chars: passageChars } of passages) {
      for (const wpm of speeds) {
        for (const q of quality) {
          let previous = null;
          for (let seconds = 30; seconds <= DURATION; seconds += 30) {
            const row = attempt({ wpm, seconds, passageChars, ...q });
            if (previous && row.chars > previous.chars + 1e-9) {
              checked += 1;
              if (!ranksAbove(row, previous)) failures.push(`${wpm}wpm ${q.per100}/100 ${previous.elapsed}s->${row.elapsed}s`);
            }
            previous = row;
          }
        }
      }
    }
    assert(checked > 1000 && failures.length === 0,
      `Typing more of the passage at the same speed and accuracy always ranks higher (${checked} pairs${failures.length ? `; failed: ${failures.slice(0, 3).join(', ')}` : ''})`);
  }

  // 2. A 60 s sprint never beats a full run at the same speed.
  {
    let checked = 0;
    const failures = [];
    for (const { chars: passageChars } of passages) {
      for (const wpm of speeds) {
        for (const q of quality) {
          const sprint = attempt({ wpm, seconds: 60, passageChars, ...q });
          const full = attempt({ wpm, seconds: DURATION, passageChars, ...q });
          if (sprint.passageFinished) continue; // finished the passage: it was a full run
          checked += 1;
          if (!ranksAbove(full, sprint)) failures.push(`${wpm}wpm ${q.per100}/100`);
          // Even a flawless sprint loses to a full run at the same speed with mistakes.
          const flawless = attempt({ wpm, seconds: 60, passageChars, per100: 0, accuracy: 100 });
          const sloppyFull = attempt({ wpm, seconds: DURATION, passageChars, per100: 3, accuracy: 96 });
          checked += 1;
          if (!ranksAbove(sloppyFull, flawless)) failures.push(`flawless sprint ${wpm}wpm`);
        }
      }
    }
    assert(checked > 100 && failures.length === 0,
      `A 60-second sprint never outranks a full run at the same speed (${checked} pairs${failures.length ? `; failed: ${failures.slice(0, 3).join(', ')}` : ''})`);
  }

  // 3. More mistakes never rank higher (same text length and time).
  {
    let checked = 0;
    const failures = [];
    for (const wpm of speeds) {
      for (const seconds of [60, 300, DURATION]) {
        for (const finished of [false, true]) {
          let previous = null;
          for (let mistakes = 0; mistakes <= 200; mistakes += 5) {
            const chars = (wpm * 5 * seconds) / 60;
            const accuracy = Math.max(0, 100 - (mistakes / Math.max(1, chars / 5)) * 100);
            const row = {
              ...rules.computeCompetitionScore({
                charsTyped: chars, mistakes, accuracy, elapsedSeconds: seconds, durationSeconds: DURATION, passageFinished: finished
              }),
              accuracy
            };
            if (previous) {
              checked += 1;
              if (!ranksAbove(previous, row)) failures.push(`${wpm}wpm ${seconds}s ${mistakes}m`);
              if (row.finalScore > previous.finalScore) failures.push(`score rose ${wpm}wpm ${seconds}s ${mistakes}m`);
            }
            previous = row;
          }
        }
      }
    }
    assert(checked > 1000 && failures.length === 0,
      `More mistakes never rank higher (${checked} pairs${failures.length ? `; failed: ${failures.slice(0, 3).join(', ')}` : ''})`);
  }

  // A faster typist at the same accuracy and duration never ranks lower.
  {
    const failures = [];
    for (const { chars: passageChars } of passages) {
      for (const q of quality) {
        for (let i = 1; i < speeds.length; i++) {
          const slow = attempt({ wpm: speeds[i - 1], seconds: DURATION, passageChars, ...q });
          const fast = attempt({ wpm: speeds[i], seconds: DURATION, passageChars, ...q });
          if (!ranksNotBelow(fast, slow)) failures.push(`${speeds[i - 1]}->${speeds[i]}`);
        }
      }
    }
    assert(failures.length === 0, 'A faster full run at the same accuracy never ranks below a slower one');
  }

  // Components stay within 0-100 and the weights sum to one.
  {
    const w = rules.SCORE_WEIGHTS;
    assert(Math.abs(w.speed + w.accuracy + w.efficiency + w.completion - 1) < 1e-9, 'Score weights sum to 1');
    const top = attempt({ wpm: 150, seconds: DURATION, passageChars: 1500, per100: 0, accuracy: 100 });
    const keys = ['speedScore', 'accuracyScore', 'efficiencyScore', 'completionScore', 'finalScore'];
    assert(keys.every((k) => top[k] >= 0 && top[k] <= 100), 'Every score component stays between 0 and 100');
    const nothing = rules.computeCompetitionScore({ charsTyped: 0, mistakes: 0, accuracy: 0, elapsedSeconds: 5, durationSeconds: DURATION, passageFinished: false });
    assert(nothing.finalScore === 0 && nothing.netSpeed === 0, 'An empty attempt scores zero');
  }

  // Completion and time bonuses only for a finished passage.
  {
    const unfinished = attempt({ wpm: 60, seconds: 120, passageChars: 9000, per100: 0, accuracy: 100 });
    const finished = attempt({ wpm: 60, seconds: DURATION, passageChars: 1500, per100: 0, accuracy: 100 });
    assert(unfinished.completionScore === 0 && unfinished.rankingSeconds === DURATION,
      'An unfinished attempt gets no completion or time bonus and is measured over the full duration');
    assert(finished.passageFinished && finished.completionScore > 50 && finished.rankingSeconds === 300 && finished.grossSpeed === 60,
      'A finished passage earns completion plus a time bonus and is measured over the time taken');
  }

  // ---------------------------------------------------------------- real text
  {
    const full = scoreText(typeFor({ wpm: 60, seconds: DURATION, errorEvery: 40 }), DURATION);
    const half = scoreText(typeFor({ wpm: 60, seconds: 300, errorEvery: 40 }), 300);
    const sprint = scoreText(typeFor({ wpm: 60, seconds: 60, errorEvery: 40 }), 60);
    assert(!full.passageFinished && full.rankingSeconds === DURATION, 'Real text: an unfinished 10-minute run is measured over 10 minutes');
    assert(ranksAbove(full, half) && ranksAbove(half, sprint), 'Real text: 10 minutes ranks above 5 minutes ranks above 60 seconds at the same speed and error rate');
    assert(Math.abs(full.mistakesPer100 - half.mistakesPer100) < 1.5, 'Real text: the mistake rate (per 100 words) is the same however long the run was');

    // The v1 exploit: a short perfect sprint beat a long accurate run.
    const v1Sprint = scoreText(typeFor({ wpm: 75, seconds: 45 }), 45);
    const honest = scoreText(typeFor({ wpm: 55, seconds: DURATION, errorEvery: 50 }), DURATION);
    assert(ranksAbove(honest, v1Sprint) && v1Sprint.finalScore < honest.finalScore / 2,
      'Real text: a 45-second perfect sprint at 75 WPM ranks far below an honest 10-minute run at 55 WPM');

    const clean = scoreText(typeFor({ wpm: 50, seconds: DURATION, errorEvery: 0 }), DURATION);
    const some = scoreText(typeFor({ wpm: 50, seconds: DURATION, errorEvery: 30 }), DURATION);
    const many = scoreText(typeFor({ wpm: 50, seconds: DURATION, errorEvery: 8 }), DURATION);
    assert(clean.mistakes === 0 && some.mistakes > 0 && many.mistakes > some.mistakes, 'Real text: the aligner counts the injected mistakes');
    assert(ranksAbove(clean, some) && ranksAbove(some, many), 'Real text: more mistakes rank lower at the same speed and time');

    // Finishing the passage switches the window to the time taken.
    const shortPassage = makePassage(120);
    const shortWords = shortPassage.split(' ');
    const finishText = typeFor({ wpm: 60, seconds: DURATION, passageWords: shortWords });
    const finishedRun = scoreText(finishText, 150, shortPassage);
    const almost = scoreText(typeFor({ wpm: 60, seconds: 120, passageWords: shortWords }), 120, shortPassage);
    assert(finishedRun.passageFinished && finishedRun.rankingSeconds === 150 && finishedRun.completionScore > 0,
      'Real text: typing the whole passage counts as finished and is timed over the time taken');
    assert(!almost.passageFinished && almost.completionScore === 0 && ranksAbove(finishedRun, almost),
      'Real text: stopping short of the end is unfinished and ranks below finishing');

    // Jumping to the last word without typing the middle is not a finish.
    const skipper = `${shortWords.slice(0, 10).join(' ')} ${shortWords.slice(-2).join(' ')}`;
    const skipped = scoreText(skipper, 20, shortPassage);
    assert(!skipped.passageFinished && skipped.rankingSeconds === DURATION, 'Real text: skipping to the last word is not counted as finishing the passage');
  }

  // ------------------------------------------------- finish rule and caps
  assert(!rules.isPassageFinished({ reachedEnd: true, missingWords: 20, passageWords: 100 }), 'Reaching the end with 20% of words skipped is not a finish');
  assert(rules.isPassageFinished({ reachedEnd: true, missingWords: 5, passageWords: 100 }), 'Reaching the end with 5% skipped is a finish');
  assert(!rules.isPassageFinished({ reachedEnd: false, missingWords: 0, passageWords: 100 }), 'Not reaching the end is never a finish');

  assert(rules.MAX_PLAUSIBLE_GROSS_WPM === 150, 'The plausibility cap is 150 gross WPM, as on the certificate test');
  assert(rules.isImplausibleInput({ charsTyped: Math.ceil(151 * 5 * 10), scoringSeconds: 600 }), '151 WPM sustained for 10 minutes is refused');
  assert(!rules.isImplausibleInput({ charsTyped: 149 * 5 * 10, scoringSeconds: 600 }), '149 WPM for 10 minutes is accepted');
  assert(rules.isImplausibleInput({ charsTyped: 2000, scoringSeconds: 60 }), '2000 characters in one minute (400 WPM) is refused');

  const flags = rules.reviewFlagsFor({ actualGrossSpeed: 130, accuracy: 100, totalWords: 300, elapsedSeconds: 610, durationSeconds: 600, hadAttemptToken: false });
  assert(['speed-above-120-wpm', 'perfect-accuracy-at-100-wpm', 'submitted-in-grace-period', 'no-attempt-token'].every((f) => flags.includes(f)),
    'Suspicious but possible results collect review flags');
  assert(rules.reviewFlagsFor({ actualGrossSpeed: 70, accuracy: 97, totalWords: 400, elapsedSeconds: 600, durationSeconds: 600 }).length === 0,
    'An ordinary result has no review flags');

  // ------------------------------------------------- tie-breaks and old rows
  {
    const base = { finalScore: 50, netSpeed: 40, accuracy: 95, mistakesPer100: 2, submittedAt: new Date('2026-10-10T10:00:00Z') };
    const rows = [
      { ...base, secretId: 'E', submittedAt: new Date('2026-10-10T10:05:00Z') },
      { ...base, secretId: 'D', mistakesPer100: 3 },
      { ...base, secretId: 'C', accuracy: 94 },
      { ...base, secretId: 'B', netSpeed: 39 },
      { ...base, secretId: 'A', finalScore: 49.99 },
      { ...base, secretId: 'F' }
    ];
    assert(rules.rankResults(rows).map((r) => r.secretId).join('') === 'FEDCBA',
      'Ties break by net speed, then accuracy, then fewer mistakes per 100 words, then earlier submission');

    const legacy = [
      { secretId: 'OLD1', finalScore: 70, netSpeed: 50, accuracy: 96, mistakes: 4, totalWords: 200, timeTaken: 600 },
      { secretId: 'OLD2', finalScore: 70, netSpeed: 50, accuracy: 96, mistakes: 2, totalWords: 200, timeTaken: 600 }
    ];
    const rankedLegacy = rules.rankResults(legacy);
    assert(rankedLegacy[0].secretId === 'OLD2' && rankedLegacy[0].finalScore === 70,
      'Rows stored before v2 stay readable: their stored scores are kept and their mistake rate is derived');
  }
}

module.exports = { runCompetitionRankingTests };
