/**
 * Weekly competition rules: ranking, server-side timing, registration
 * preconditions and automatic refunds.
 *
 * Pure unit tests. Mongoose model statics are replaced with in-memory stubs
 * and Razorpay with a fake client, so nothing here opens a database
 * connection or calls the payment gateway.
 */
const crypto = require('crypto');
const Competition = require('../models/Competition');
const CompetitionRegistration = require('../models/CompetitionRegistration');
const CompetitionOrder = require('../models/CompetitionOrder');
const rules = require('../utils/competitionRules');
const { __setRazorpayClientForTests } = require('../utils/razorpayClient');

const STUBBED = [
  [Competition, ['findOne', 'findById', 'findOneAndUpdate', 'updateOne', 'find']],
  [CompetitionRegistration, ['findOne', 'findById', 'findOneAndUpdate', 'updateOne', 'updateMany', 'exists', 'create', 'find']],
  [CompetitionOrder, ['findOne', 'findOneAndUpdate', 'updateOne', 'create']]
];
const clearStubs = () => {
  for (const [model, names] of STUBBED) {
    for (const name of names) delete model[name];
  }
};

const makeRes = () => {
  const res = { statusCode: 0, body: null };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (payload) => { res.body = payload; return res; };
  return res;
};

const PASSAGE = 'The quick brown fox jumps over the lazy dog while the typist keeps a steady rhythm and checks every word.';

const makeCompetition = (overrides = {}) => ({
  _id: 'c1',
  title: 'Test Competition',
  isRegistrationActive: true,
  isCompetitionActive: true,
  entryFee: 0,
  maxSlots: 100,
  minSlots: 2,
  prizes: { first: 100, second: 50, third: 25 },
  passage: PASSAGE,
  durationSeconds: 600,
  totalRegistrations: 5,
  totalParticipants: 0,
  status: 'live',
  results: [],
  refunds: [],
  save: async function save() { this.saved = true; return this; },
  ...overrides
});

const stubCurrent = (doc) => {
  Competition.findOne = () => ({ sort: async () => doc });
};

async function runCompetitionTests(assert) {
  console.log('\n\x1b[33m%s\x1b[0m', '--- Weekly Competition Unit Tests ---');

  // ---------------------------------------------------------------- ranking
  const t0 = new Date('2026-10-04T10:00:00Z').getTime();
  const rows = [
    { secretId: 'D', name: 'd', finalScore: 80, netSpeed: 40, accuracy: 95, submittedAt: new Date(t0 + 4000) },
    { secretId: 'A', name: 'a', finalScore: 90, netSpeed: 30, accuracy: 90, submittedAt: new Date(t0 + 1000) },
    { secretId: 'C', name: 'c', finalScore: 80, netSpeed: 40, accuracy: 95, submittedAt: new Date(t0 + 2000) },
    { secretId: 'B', name: 'b', finalScore: 80, netSpeed: 45, accuracy: 90, submittedAt: new Date(t0 + 3000) },
    { secretId: 'E', name: 'e', finalScore: 80, netSpeed: 40, accuracy: 97, submittedAt: new Date(t0 + 9000) }
  ];
  const ranked = rules.rankResults(rows);
  assert(ranked.map(r => r.secretId).join('') === 'ABECD', 'Ranking orders by final score, then net speed, accuracy, earlier submission');
  assert(ranked.map(r => r.rank).join(',') === '1,2,3,4,5', 'Every entrant gets a unique sequential rank (no shared prize places)');
  assert(rules.rankResults([...rows].reverse()).map(r => r.secretId).join('') === 'ABECD', 'Ranking is deterministic regardless of input order');
  assert(rows[0].rank === undefined, 'rankResults does not mutate the stored rows');

  const eligible = makeCompetition({ totalRegistrations: 2, minSlots: 2 });
  const notEligible = makeCompetition({ totalRegistrations: 1, minSlots: 2 });
  assert(rules.prizeForRank(1, eligible) === 100 && rules.prizeForRank(3, eligible) === 25, 'Top three ranks receive the configured prizes');
  assert(rules.prizeForRank(4, eligible) === 0, 'Rank four and below receive no prize');
  assert(rules.prizeForRank(1, notEligible) === 0, 'No prizes when minimum registrations were not reached');
  assert(rules.prizeForRank(1, makeCompetition({ status: 'cancelled' })) === 0, 'No prizes for a cancelled competition');

  // ---------------------------------------------------------------- timing
  const start = new Date(t0);
  const notStarted = rules.evaluateAttemptTiming({ startedAt: null, durationSeconds: 600, now: t0 });
  assert(!notStarted.ok && notStarted.reason === 'not-started', 'Submission without a recorded start is refused');
  const midway = rules.evaluateAttemptTiming({ startedAt: start, durationSeconds: 600, now: t0 + 125000 });
  assert(midway.ok && midway.scoringSeconds === 125 && midway.remainingSeconds === 475, 'Scoring time is the server-measured elapsed time');
  const inGrace = rules.evaluateAttemptTiming({ startedAt: start, durationSeconds: 600, now: t0 + 620000 });
  assert(inGrace.ok && inGrace.scoringSeconds === 600, 'A late arrival inside the grace window is scored at the full duration, not longer');
  const expired = rules.evaluateAttemptTiming({ startedAt: start, durationSeconds: 600, now: t0 + (600 + rules.SUBMIT_GRACE_SECONDS + 1) * 1000 });
  assert(!expired.ok && expired.reason === 'expired', 'Submission after duration + grace is refused');
  const instant = rules.evaluateAttemptTiming({ startedAt: start, durationSeconds: 600, now: t0 + 100 });
  assert(instant.ok && instant.scoringSeconds === 1, 'Scoring time never drops below one second');

  assert(rules.isImplausibleInput({ charsTyped: 900, scoringSeconds: 5 }), 'Pasting a whole passage in seconds is implausible');
  assert(!rules.isImplausibleInput({ charsTyped: 400, scoringSeconds: 60 }), '80 WPM over a minute is plausible');

  assert(!rules.isUsablePassage(''), 'Empty passage is not usable');
  assert(!rules.isUsablePassage(rules.LEGACY_PLACEHOLDER_PASSAGE), 'The old placeholder passage does not count as admin-set');
  assert(rules.isUsablePassage(PASSAGE), 'A real passage is usable');

  assert(rules.deriveStatus(makeCompetition({ isCompetitionActive: false, isRegistrationActive: false, status: 'registration' })) === 'upcoming',
    'Status is derived from the switches, not the stale stored value');
  assert(rules.deriveStatus(makeCompetition({ isCompetitionActive: false, isRegistrationActive: true })) === 'registration', 'Open registration reads as registration');

  assert(rules.registrationBlocker({ competition: makeCompetition({ isRegistrationActive: false }) }) !== null, 'Closed registration blocks');
  assert(rules.registrationBlocker({ competition: makeCompetition({ totalRegistrations: 100 }) }) !== null, 'Full slots block');
  assert(rules.registrationBlocker({ competition: makeCompetition(), alreadyRegistered: true }) !== null, 'Duplicate mobile blocks');
  assert(rules.registrationBlocker({ competition: makeCompetition() }) === null, 'Open, not full, new mobile passes');

  // ------------------------------------------------------- controller paths
  const controller = require('../controllers/competitionController');
  const payment = require('../controllers/paymentController');
  const savedSecret = process.env.RAZORPAY_KEY_SECRET;
  const savedKeyId = process.env.RAZORPAY_KEY_ID;
  process.env.RAZORPAY_KEY_SECRET = 'unit_test_secret';
  process.env.RAZORPAY_KEY_ID = 'rzp_test_unit';

  try {
    // Status: no document yet → closed defaults, nothing written, no passage.
    {
      clearStubs();
      stubCurrent(null);
      let wrote = false;
      const originalSave = Competition.prototype.save;
      Competition.prototype.save = async function save() { wrote = true; return this; };
      const res = makeRes();
      await controller.getCompetitionStatus({}, res);
      Competition.prototype.save = originalSave;
      assert(res.statusCode === 200 && res.body.data.isRegistrationActive === false && res.body.data.isCompetitionActive === false,
        'Status with no competition reports registration and test closed');
      assert(!wrote, 'A public status GET never creates a competition document');
      assert(res.body.data.passage === undefined, 'Public status never includes the passage');
      assert(res.body.data.status === 'upcoming', 'Public status for no competition is upcoming');
    }

    // Join validates without starting the clock or revealing the passage.
    {
      clearStubs();
      const comp = makeCompetition();
      const reg = { _id: 'r1', secretId: 'TH2026-ABCDEFGHJK', name: 'Asha', hasAttempted: false, startedAt: null };
      stubCurrent(comp);
      CompetitionRegistration.findOne = async () => reg;
      let startWrites = 0;
      CompetitionRegistration.findOneAndUpdate = async (q, update) => {
        startWrites += 1;
        Object.assign(reg, update.$set);
        return reg;
      };
      const joinRes = makeRes();
      await controller.joinCompetition({ body: { name: 'asha', secretId: reg.secretId } }, joinRes);
      assert(joinRes.statusCode === 200 && joinRes.body.data.passage === undefined && startWrites === 0,
        'Join validates the entrant without returning the passage or starting the clock');

      const startRes = makeRes();
      await controller.startCompetitionAttempt({ body: { name: 'Asha', secretId: reg.secretId } }, startRes);
      assert(startRes.statusCode === 200 && startRes.body.data.passage === PASSAGE, 'Start returns the passage');
      assert(reg.startedAt instanceof Date && reg.attemptDurationSeconds === 600, 'Start records startedAt and the duration on the registration');
      assert(/^[a-f0-9]{48}$/.test(String(reg.attemptToken)) && startRes.body.data.attemptToken === reg.attemptToken,
        'Start issues a random attempt token, stores it and returns it');
      const firstToken = reg.attemptToken;
      const firstStart = reg.startedAt.getTime();

      const resumeRes = makeRes();
      await controller.startCompetitionAttempt({ body: { name: 'Asha', secretId: reg.secretId } }, resumeRes);
      assert(resumeRes.statusCode === 200 && startWrites === 1 && reg.startedAt.getTime() === firstStart,
        'Starting again resumes the same clock instead of resetting it');
      assert(resumeRes.body.data.attemptToken === firstToken, 'Resuming returns the same attempt token');

      // An attempt started before tokens existed is given one on resume.
      delete reg.attemptToken;
      const legacyResume = makeRes();
      await controller.startCompetitionAttempt({ body: { name: 'Asha', secretId: reg.secretId } }, legacyResume);
      assert(legacyResume.statusCode === 200 && /^[a-f0-9]{48}$/.test(String(legacyResume.body.data.attemptToken))
        && reg.startedAt.getTime() === firstStart, 'A started attempt without a token gets one on resume; the clock is unchanged');

      reg.startedAt = new Date(Date.now() - 700 * 1000);
      const lateRes = makeRes();
      await controller.startCompetitionAttempt({ body: { name: 'Asha', secretId: reg.secretId } }, lateRes);
      assert(lateRes.statusCode === 410, 'Resuming after the time is up is refused');
    }

    // Start refuses when no admin passage is set.
    {
      clearStubs();
      stubCurrent(makeCompetition({ passage: rules.LEGACY_PLACEHOLDER_PASSAGE }));
      CompetitionRegistration.findOne = async () => ({ _id: 'r1', secretId: 'X', name: 'Asha', hasAttempted: false });
      const res = makeRes();
      await controller.startCompetitionAttempt({ body: { name: 'Asha', secretId: 'X' } }, res);
      assert(res.statusCode === 503, 'A competition without an admin-set passage cannot start');
    }

    // Submit: server timing, expiry, duplicates, plausibility.
    {
      const submitWith = async ({ reg, body, comp = makeCompetition() }) => {
        clearStubs();
        stubCurrent(comp);
        CompetitionRegistration.findOne = async () => reg;
        let claimedUpdate = null;
        CompetitionRegistration.findOneAndUpdate = async (q, update) => {
          if (reg.hasAttempted) return null;
          claimedUpdate = update.$set;
          reg.hasAttempted = true;
          return reg;
        };
        const pushed = [];
        Competition.updateOne = async (q, update) => {
          if (update.$push) pushed.push(update.$push.results);
          return {};
        };
        Competition.findById = async () => ({ results: pushed, totalParticipants: pushed.length });
        const reviews = [];
        CompetitionRegistration.updateOne = async (q, update) => {
          if (update.$push && update.$push.reviewLog) reviews.push(update.$push.reviewLog.$each[0].code);
          return {};
        };
        const res = makeRes();
        const origWarn = console.warn; console.warn = () => {};
        try {
          await controller.submitCompetitionResult({ body: { name: reg.name, secretId: reg.secretId, ...body } }, res);
        } finally { console.warn = origWarn; }
        return { res, claimedUpdate, pushed, reviews };
      };

      const notStartedRun = await submitWith({
        reg: { _id: 'r', secretId: 'S1', name: 'Ravi', hasAttempted: false },
        body: { typedText: 'The quick', timeTaken: 5 }
      });
      assert(notStartedRun.res.statusCode === 400, 'Submit before start is refused');

      const okRun = await submitWith({
        reg: { _id: 'r', secretId: 'S2', name: 'Ravi', mobile: '9876543210', hasAttempted: false, startedAt: new Date(Date.now() - 120 * 1000), attemptDurationSeconds: 600 },
        body: { typedText: PASSAGE.slice(0, 60), timeTaken: 1 }
      });
      const scored = okRun.res.body && okRun.res.body.data;
      assert(okRun.res.statusCode === 200 && scored.timeTaken >= 119 && scored.timeTaken <= 122,
        'Time taken comes from the server clock; the client-reported 1 second is ignored');
      assert(okRun.pushed.length === 1 && okRun.pushed[0].timeTaken === scored.timeTaken, 'The stored result uses the server time');

      const lateRun = await submitWith({
        reg: { _id: 'r', secretId: 'S3', name: 'Ravi', hasAttempted: false, startedAt: new Date(Date.now() - (600 + rules.SUBMIT_GRACE_SECONDS + 5) * 1000), attemptDurationSeconds: 600 },
        body: { typedText: PASSAGE }
      });
      assert(lateRun.res.statusCode === 410 && lateRun.pushed.length === 0, 'Submission after duration + grace is refused and not recorded');

      const dupRun = await submitWith({
        reg: { _id: 'r', secretId: 'S4', name: 'Ravi', hasAttempted: true, startedAt: new Date() },
        body: { typedText: PASSAGE }
      });
      assert(dupRun.res.statusCode === 400 && dupRun.pushed.length === 0, 'A second submission is refused');

      const pasteRun = await submitWith({
        reg: { _id: 'r', secretId: 'S5', name: 'Ravi', hasAttempted: false, startedAt: new Date(Date.now() - 2000), attemptDurationSeconds: 600 },
        body: { typedText: PASSAGE.repeat(2) }
      });
      assert(pasteRun.res.statusCode === 400 && pasteRun.pushed.length === 0, 'Implausibly fast input (pasted passage) is refused');
      assert(pasteRun.reviews.includes('implausible-speed'), 'A refused implausible submission is logged for admin review');
      assert(lateRun.reviews.includes('expired-submission') && notStartedRun.reviews.includes('submit-without-start'),
        'Expired and never-started submissions are logged for admin review');

      // Attempt token: required when the attempt was started with one.
      const tokenReg = (id) => ({
        _id: 'r', secretId: id, name: 'Ravi', mobile: '9876543210', hasAttempted: false,
        startedAt: new Date(Date.now() - 120 * 1000), attemptDurationSeconds: 600, attemptToken: 'a'.repeat(48)
      });
      const noToken = await submitWith({ reg: tokenReg('T1'), body: { typedText: PASSAGE.slice(0, 60) } });
      assert(noToken.res.statusCode === 403 && noToken.pushed.length === 0 && noToken.reviews.includes('bad-attempt-token'),
        'A submission without the attempt token is refused and logged');
      const wrongToken = await submitWith({ reg: tokenReg('T2'), body: { typedText: PASSAGE.slice(0, 60), attemptToken: 'b'.repeat(48) } });
      assert(wrongToken.res.statusCode === 403 && wrongToken.pushed.length === 0, 'A submission with a different attempt token (replay) is refused');
      const rightToken = await submitWith({ reg: tokenReg('T3'), body: { typedText: PASSAGE.slice(0, 60), attemptToken: 'a'.repeat(48) } });
      assert(rightToken.res.statusCode === 200 && rightToken.pushed.length === 1 && rightToken.pushed[0].flags.length === 0,
        'The matching attempt token is accepted with no review flags');
      assert(rightToken.pushed[0].scoringVersion === rules.SCORING_VERSION && rightToken.pushed[0].passageFinished === false
        && rightToken.pushed[0].rankingSeconds === 600, 'Stored rows carry the v2 fields; an unfinished run is ranked over the full duration');
      assert(rightToken.res.body.data.flags === undefined, 'Review flags are not sent back to the entrant');
      assert(okRun.pushed[0].flags.includes('no-attempt-token'), 'A legacy attempt without a stored token is accepted but flagged');

      // Over 120 WPM but under the 150 cap: accepted and flagged, not blocked.
      const longPassage = Array(10).fill(PASSAGE).join(' ');
      const fastText = longPassage.slice(0, 640); // 128 WPM over 60 s
      const fastRun = await submitWith({
        comp: makeCompetition({ passage: longPassage }),
        reg: { ...tokenReg('T4'), startedAt: new Date(Date.now() - 60 * 1000) },
        body: { typedText: fastText, attemptToken: 'a'.repeat(48) }
      });
      assert(fastRun.res.statusCode === 200 && fastRun.pushed[0].flags.includes('speed-above-120-wpm'),
        'A very fast but possible result is accepted and flagged for review');
    }

    // Admin reset clears the attempt token with the clock.
    {
      clearStubs();
      const comp = makeCompetition({ results: [{ secretId: 'X' }] });
      stubCurrent(comp);
      let unset = null;
      CompetitionRegistration.updateMany = async (q, update) => { unset = update.$unset; return {}; };
      Competition.findById = async () => ({ results: [] });
      const res = makeRes();
      await controller.deleteAllResults({}, res);
      assert(unset && unset.attemptToken === 1 && unset.startedAt === 1, 'Resetting results clears each attempt token along with its clock');
    }

    // create-order preconditions: nothing is charged for a seat that cannot be given.
    {
      let ordersCreated = 0;
      const pendingOrders = [];
      const fakeRazorpay = {
        orders: { create: async (opts) => { ordersCreated += 1; return { id: 'order_1', amount: opts.amount, currency: 'INR', receipt: opts.receipt }; } }
      };
      __setRazorpayClientForTests(fakeRazorpay);
      const tryOrder = async (comp, { registered = false, mobile = '9876543210' } = {}) => {
        clearStubs();
        stubCurrent(comp);
        CompetitionRegistration.exists = async () => registered;
        CompetitionOrder.create = async (doc) => { pendingOrders.push(doc); return doc; };
        const res = makeRes();
        await payment.createPaymentOrder({ body: { receipt: 'competition_x', mobile, name: 'Meera' } }, res);
        return res;
      };
      const paidComp = (o = {}) => makeCompetition({ entryFee: 10, isCompetitionActive: false, ...o });

      let res = await tryOrder(paidComp({ isRegistrationActive: false }));
      assert(res.statusCode === 400 && ordersCreated === 0, 'No order while registration is closed');
      res = await tryOrder(paidComp({ totalRegistrations: 100, maxSlots: 100 }));
      assert(res.statusCode === 400 && ordersCreated === 0, 'No order when all slots are filled');
      res = await tryOrder(paidComp(), { registered: true });
      assert(res.statusCode === 400 && ordersCreated === 0, 'No order when the mobile is already registered');
      res = await tryOrder(paidComp(), { mobile: '12345' });
      assert(res.statusCode === 400 && ordersCreated === 0, 'No order without a valid mobile number');
      res = await tryOrder(paidComp());
      assert(res.statusCode === 200 && ordersCreated === 1 && res.body.data.amount === 1000 && res.body.data.keyId === 'rzp_test_unit',
        'Order is created for the DB entry fee when every precondition holds');
      assert(pendingOrders.length === 1 && pendingOrders[0].orderId === 'order_1' && pendingOrders[0].status === 'pending'
        && pendingOrders[0].amountPaise === 1000 && pendingOrders[0].mobile === '9876543210' && pendingOrders[0].name === 'Meera',
        'create-order records a pending CompetitionOrder (order id, amount, mobile, name)');
      CompetitionOrder.create = async () => { throw new Error('db down'); };
      const failRes = makeRes();
      const origError = console.error; console.error = () => {};
      try {
        await payment.createPaymentOrder({ body: { receipt: 'competition_y', mobile: '9876543210' } }, failRes);
      } finally { console.error = origError; }
      assert(failRes.statusCode === 500, 'If the pending order cannot be recorded, the buyer is not sent to checkout');
    }

    // Refund when a captured payment cannot be turned into a seat.
    {
      const refunds = [];
      const fakeRazorpay = {
        payments: {
          fetch: async (id) => ({ id, order_id: 'order_9', status: 'captured', amount: 1000 }),
          refund: async (id, opts) => { refunds.push({ id, opts }); return { id: `rfnd_${refunds.length}`, status: 'processed' }; }
        },
        orders: { fetch: async () => ({ id: 'order_9', notes: { competitionId: 'c1' } }) }
      };
      __setRazorpayClientForTests(fakeRazorpay);
      const sign = (orderId, paymentId) => crypto.createHmac('sha256', 'unit_test_secret').update(`${orderId}|${paymentId}`).digest('hex');

      const registerPaid = async (comp, { signature, seatAvailable = true, registered = false, orderNotes, orderRecord = null } = {}) => {
        clearStubs();
        stubCurrent(comp);
        // orderRecord: the CompetitionOrder for order_9 (null = untracked legacy order).
        const settled = [];
        CompetitionOrder.findOneAndUpdate = async (q, update) => {
          if (!orderRecord || orderRecord.status !== 'pending') return null;
          Object.assign(orderRecord, update.$set);
          return orderRecord;
        };
        CompetitionOrder.findOne = async () => orderRecord;
        CompetitionOrder.updateOne = async (q, update) => {
          if (orderRecord && q.status === orderRecord.status) { Object.assign(orderRecord, update.$set); settled.push(update.$set.status); }
          return {};
        };
        if (orderNotes) fakeRazorpay.orders.fetch = async () => ({ id: 'order_9', notes: orderNotes });
        else fakeRazorpay.orders.fetch = async () => ({ id: 'order_9', notes: { competitionId: 'c1' } });
        CompetitionRegistration.findOne = async () => null;
        CompetitionRegistration.exists = async () => registered;
        const recorded = [];
        Competition.updateOne = async (q, update) => { if (update.$push && update.$push.refunds) recorded.push(update.$push.refunds); return {}; };
        Competition.findOneAndUpdate = async () => (seatAvailable ? comp : null);
        CompetitionRegistration.create = async (doc) => ({ ...doc, secretId: 'TH2026-NEWSEATXYZ' });
        const res = makeRes();
        await controller.registerForCompetition({
          body: {
            name: 'Meera', mobile: '9876543210', paymentId: 'pay_1',
            razorpay_order_id: 'order_9', razorpay_signature: signature === undefined ? sign('order_9', 'pay_1') : signature
          }
        }, res);
        return { res, recorded, settled, orderRecord };
      };
      const paidComp = (o = {}) => makeCompetition({ entryFee: 10, ...o });

      let run = await registerPaid(paidComp(), { signature: 'forged' });
      assert(run.res.statusCode === 400 && refunds.length === 0, 'A payment without a valid checkout signature is neither honoured nor refunded');

      run = await registerPaid(paidComp(), { orderNotes: { purpose: 'course' } });
      assert(run.res.statusCode === 400 && refunds.length === 0, 'A non-competition order is never refunded through this path');

      run = await registerPaid(paidComp(), { seatAvailable: false });
      assert(run.res.statusCode === 409 && refunds.length === 1 && refunds[0].opts.amount === 1000,
        'Slots filled after capture → automatic full refund');
      assert(run.res.body.refunded === true && /refunded automatically/.test(run.res.body.message), 'User is told the fee was refunded');
      assert(run.recorded.length === 1 && run.recorded[0].refundId === 'rfnd_1', 'The refund is recorded on the competition');

      run = await registerPaid(paidComp({ isRegistrationActive: false }));
      assert(run.res.statusCode === 409 && refunds.length === 2, 'Registration closed after capture → automatic refund');

      run = await registerPaid(paidComp(), { registered: true });
      assert(run.res.statusCode === 409 && refunds.length === 3, 'Mobile already registered after capture → automatic refund');

      run = await registerPaid(paidComp({ entryFee: 20 }));
      assert(run.res.statusCode === 409 && refunds.length === 4, 'Fee changed after payment → automatic refund');

      run = await registerPaid(paidComp());
      assert(run.res.statusCode === 201 && refunds.length === 4 && run.res.body.data.secretId === 'TH2026-NEWSEATXYZ',
        'A valid captured payment with a free seat registers without any refund');

      // Tracked orders: /register claims the record so the reconciler skips it.
      run = await registerPaid(paidComp(), { orderRecord: { orderId: 'order_9', status: 'pending', paymentId: null } });
      assert(run.res.statusCode === 201 && run.orderRecord.status === 'registered' && run.orderRecord.paymentId === 'pay_1',
        'A successful registration marks the order registered');
      run = await registerPaid(paidComp(), { seatAvailable: false, orderRecord: { orderId: 'order_9', status: 'pending', paymentId: 'pay_1' } });
      assert(run.res.statusCode === 409 && run.orderRecord.status === 'refunded' && run.orderRecord.refundId,
        'A registration-time auto-refund marks the order refunded');
      const refundsBefore = refunds.length;
      run = await registerPaid(paidComp(), { orderRecord: { orderId: 'order_9', status: 'processing', paymentId: 'pay_1' } });
      assert(run.res.statusCode === 409 && refunds.length === refundsBefore && /10 minutes/.test(run.res.body.message),
        'A payment the reconciler is refunding is neither registered nor refunded again');
      run = await registerPaid(paidComp(), { orderRecord: { orderId: 'order_9', status: 'registered', paymentId: 'pay_1' } });
      assert(run.res.statusCode === 400 && refunds.length === refundsBefore, 'An order already registered is not reused');
      {
        clearStubs();
        stubCurrent(paidComp());
        const rec = { orderId: 'order_9', status: 'pending', paymentId: null };
        CompetitionOrder.findOneAndUpdate = async (q, u) => { Object.assign(rec, u.$set); return rec; };
        CompetitionOrder.findOne = async () => rec;
        CompetitionOrder.updateOne = async (q, u) => { if (q.status === rec.status || q.capturedAt === null) Object.assign(rec, u.$set); return {}; };
        CompetitionRegistration.findOne = async () => null;
        CompetitionRegistration.exists = async () => false;
        Competition.findOneAndUpdate = async () => { throw new Error('db blip'); };
        const res = makeRes();
        const origError = console.error; console.error = () => {};
        try {
          await controller.registerForCompetition({
            body: { name: 'Meera', mobile: '9876543210', paymentId: 'pay_1', razorpay_order_id: 'order_9', razorpay_signature: sign('order_9', 'pay_1') }
          }, res);
        } finally { console.error = origError; }
        assert(res.statusCode === 500 && rec.status === 'pending' && rec.capturedAt instanceof Date,
          'An unexpected registration error hands the order back to the reconciler (pending, capture clock started)');
      }

      fakeRazorpay.payments.refund = async () => { throw new Error('gateway down'); };
      run = await registerPaid(paidComp(), { seatAvailable: false });
      assert(run.res.statusCode === 409 && run.res.body.refunded === false && run.recorded[0].status === 'failed',
        'A failed refund is recorded and the user is told to contact support');
    }
  } finally {
    clearStubs();
    __setRazorpayClientForTests(null);
    if (savedSecret === undefined) delete process.env.RAZORPAY_KEY_SECRET; else process.env.RAZORPAY_KEY_SECRET = savedSecret;
    if (savedKeyId === undefined) delete process.env.RAZORPAY_KEY_ID; else process.env.RAZORPAY_KEY_ID = savedKeyId;
  }
}

module.exports = { runCompetitionTests };
