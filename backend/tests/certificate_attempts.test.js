// Offline tests for the server-scored typing certificate: stages must be
// started and finished here, last their 10 minutes, and the certificate takes
// its numbers only from three passed stages. Models are stubbed.

const Passage = require('../models/Passage');
const CertificateAttempt = require('../models/CertificateAttempt');
const attempts = require('../utils/certificateAttempts');

const WORDS = 'the court clerk typed the order in plain english and checked every figure before the hearing began'.split(' ');
const passageText = Array.from({ length: 400 }, (_, i) => WORDS[i % WORDS.length]).join(' ');
const typedWords = (n) => passageText.split(' ').slice(0, n).join(' ');

async function runCertificateAttemptTests(assert) {
  console.log('\n\x1b[33m%s\x1b[0m', '--- Certificate Attempt Tests ---');

  // Scoring alone: WPM counts five characters as a word, over the full 10 minutes.
  const chars250 = typedWords(250).length;
  let score = attempts.scoreStage(passageText, typedWords(250));
  assert(score.passed && score.netSpeed === Math.round(chars250 / 5 / 10) && score.accuracy === 100, 'A clean 250-word stage is scored at 5 characters per word over 10 minutes and passes');
  score = attempts.scoreStage(passageText, typedWords(120));
  assert(!score.passed && /150 words/.test(score.reason), 'Fewer than 150 words fails the stage');

  const store = new Map();
  const passages = [{ _id: 'p1', content: passageText }, { _id: 'p2', content: passageText }, { _id: 'p3', content: passageText }];
  const orig = {
    create: CertificateAttempt.create,
    findOne: CertificateAttempt.findOne,
    find: Passage.find,
    findById: Passage.findById
  };
  const wrap = (doc) => Object.assign(doc, { save: async () => doc, markModified() {} });
  CertificateAttempt.create = async (row) => { const doc = wrap({ stages: [], certificateId: null, ...row }); store.set(row.attemptId, doc); return doc; };
  CertificateAttempt.findOne = async (q) => store.get(q.attemptId) || null;
  Passage.find = () => ({ sort: () => ({ select: () => ({ lean: async () => passages }) }) });
  Passage.findById = (id) => ({ select: () => ({ lean: async () => passages.find((p) => p._id === id) || null }) });

  try {
    const created = await attempts.createAttempt();
    const id = created.body.attemptId;
    // A restored pre-upgrade row has no persisted rule profile. New sittings
    // (including old browser transport) use 30/95 and have separate v2 tests.
    store.get(id).ruleProfile=undefined;
    assert(created.status === 201 && /^[a-f0-9]{32}$/.test(id), 'A test session gets a random id');

    const t0 = new Date('2026-10-10T10:00:00Z');
    const at = (sec) => new Date(t0.getTime() + sec * 1000);

    let r = await attempts.startStage({ attemptId: id, stage: 2, now: t0 });
    assert(r.status === 409, 'Stage 2 cannot start before Stage 1 is passed');

    r = await attempts.finishStage({ attemptId: id, stage: 1, typedText: typedWords(250), now: at(600) });
    assert(r.status === 409, 'A stage that was never started cannot be submitted');

    await attempts.startStage({ attemptId: id, stage: 1, now: t0 });
    r = await attempts.finishStage({ attemptId: id, stage: 1, typedText: typedWords(250), now: at(120) });
    assert(r.status === 400 && /10 minutes/.test(r.body.message), 'Submitting after 2 minutes of a 10-minute stage is refused');

    r = await attempts.finishStage({ attemptId: id, stage: 1, typedText: typedWords(400), now: at(601) });
    const expected1 = attempts.scoreStage(passageText, typedWords(400)).netSpeed;
    assert(r.status === 200 && r.body.passed && r.body.netSpeed === expected1 && expected1 > 40, 'Stage 1 is scored on the server from the typed text');

    r = await attempts.finishStage({ attemptId: id, stage: 1, typedText: typedWords(400), now: at(605) });
    assert(r.status === 409, 'A stage cannot be submitted twice');

    // Stage 2 fails, is retaken and passes; Stage 3 passes.
    await attempts.startStage({ attemptId: id, stage: 2, now: at(700) });
    r = await attempts.finishStage({ attemptId: id, stage: 2, typedText: typedWords(100), now: at(1301) });
    assert(r.status === 200 && !r.body.passed, 'A short stage is recorded as failed');
    await attempts.startStage({ attemptId: id, stage: 2, now: at(1400) });
    await attempts.finishStage({ attemptId: id, stage: 2, typedText: typedWords(300), now: at(2001) });
    await attempts.startStage({ attemptId: id, stage: 3, now: at(2100) });
    await attempts.finishStage({ attemptId: id, stage: 3, typedText: typedWords(260), now: at(2701) });

    const results = await attempts.certificateResults(id);
    const speed = (n) => attempts.scoreStage(passageText, typedWords(n)).netSpeed;
    assert(!results.error && results.typingSpeed === Math.round((speed(400) + speed(300) + speed(260)) / 3) && results.accuracy === 100,
      'The certificate speed is the average of the three server-scored stages');

    const missing = await attempts.certificateResults('nope');
    assert(missing.error && missing.error.status === 400, 'No certificate without a completed test session');

    store.get(id).certificateId = 'CERT-1';
    const again = await attempts.certificateResults(id);
    assert(again.error && again.error.status === 409, 'One test session issues at most one certificate');

    // Numbered titles (19 Oct 2026): the API lists newest first, but the
    // browser shows "1. …" first, so Stage 1 must be scored on "1. …".
    passages.length = 0;
    passages.push(
      { _id: 'n3', title: '3. Third', content: passageText },
      { _id: 'n2', title: '2. Second', content: passageText },
      { _id: 'h1', title: '1. हिंदी', content: 'यह हिंदी अनुच्छेद है।' },
      { _id: 'n1', title: '1. First', content: passageText }
    );
    const ordered = (await attempts.createAttempt()).body.attemptId;
    store.get(ordered).ruleProfile=undefined;
    await attempts.startStage({ attemptId: ordered, stage: 1, now: t0 });
    assert(store.get(ordered).stages[0].passageId === 'n1', 'Stage 1 uses the passage the browser lists first ("1. ", English only)');
    await attempts.finishStage({ attemptId: ordered, stage: 1, typedText: typedWords(400), now: at(601) });
    await attempts.startStage({ attemptId: ordered, stage: 2, now: at(700) });
    assert(store.get(ordered).stages.find((s) => s.stage === 2).passageId === 'n2', 'Stage 2 uses "2. "');
  } finally {
    CertificateAttempt.create = orig.create;
    CertificateAttempt.findOne = orig.findOne;
    Passage.find = orig.find;
    Passage.findById = orig.findById;
  }
}

module.exports = { runCertificateAttemptTests };
