const Competition = require('../models/Competition');
const CompetitionRegistration = require('../models/CompetitionRegistration');
// Temporary fix for http-status-codes import issue
const StatusCodes = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  GONE: 410,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503
};
const PDFDocument = require('pdfkit');
const crypto = require('crypto');
const { normalizePassage } = require('../utils/typingScore');
const { timingSafeCompare } = require('../utils/secureCompare');
const { getRazorpayClient } = require('../utils/razorpayClient');
const { isValidCheckoutSignature, refundEntryFee } = require('../utils/competitionPayments');
const { claimForRegistration, settleOrder, releaseOrder } = require('../utils/competitionOrders');
const {
  SUBMIT_GRACE_SECONDS,
  MOBILE_PATTERN,
  isUsablePassage,
  durationOf,
  deriveStatus,
  rankResults,
  prizesEligible,
  prizeForRank,
  evaluateAttemptTiming,
  isImplausibleInput,
  scoreCompetitionAttempt,
  reviewFlagsFor,
  registrationBlocker
} = require('../utils/competitionRules');

/** Renders a mobile number as XXXXXX1234 for public-facing leaderboards. */
const maskMobile = (mobile) => {
  const digits = String(mobile || '').replace(/\D/g, '');
  if (digits.length < 4) return '';
  return `${'X'.repeat(Math.max(0, digits.length - 4))}${digits.slice(-4)}`;
};
const { publicError } = require('../utils/safeError');

/** The competition every public endpoint acts on: the most recently created. */
const currentCompetition = () => Competition.findOne({}).sort({ createdAt: -1 });

/** Admin views may look at an archived competition by id; default is current. */
const competitionForAdmin = (req) => {
  const id = req.query && req.query.competitionId;
  if (id && /^[a-f0-9]{24}$/i.test(String(id))) return Competition.findById(String(id));
  return currentCompetition();
};

const sameName = (a, b) => String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase();

// Scoring lives in utils/competitionRules.js (scoreCompetitionAttempt), so the
// submit path and the tests apply one formula.

/** Public, passage-free view of a competition document. */
const publicCompetitionView = (competition) => ({
  title: competition.title,
  isRegistrationActive: Boolean(competition.isRegistrationActive) && !competition.archivedAt && competition.status !== 'cancelled',
  isCompetitionActive: Boolean(competition.isCompetitionActive) && !competition.archivedAt && competition.status !== 'cancelled',
  entryFee: competition.entryFee,
  maxSlots: competition.maxSlots,
  minSlots: competition.minSlots,
  prizes: competition.prizes,
  durationSeconds: durationOf(competition),
  startDate: competition.startDate || null,
  endDate: competition.endDate || null,
  totalRegistrations: competition.totalRegistrations || 0,
  totalParticipants: competition.totalParticipants || 0,
  status: deriveStatus(competition),
  resultsPublished: competition.resultsPublished || false
});

// Get current competition status
const getCompetitionStatus = async (req, res) => {
  try {
    let competition = await currentCompetition();

    // A public GET must never create (or open) a competition. When none exists
    // yet, describe an unsaved, closed default instead.
    const exists = Boolean(competition);
    if (!competition) competition = new Competition({});

    const responseData = { ...publicCompetitionView(competition), exists };

    // The passage is returned ONLY to an administrator (who needs it to edit
    // the competition). Entrants receive it from /start once their own
    // attempt's clock is running.
    if (req.admin) {
      responseData.passage = competition.passage || '';
      responseData.hasUsablePassage = isUsablePassage(competition.passage);
      responseData.storedStatus = competition.status;
      responseData.competitionId = exists ? String(competition._id) : null;
    }

    res.status(StatusCodes.OK).json({
      success: true,
      data: responseData
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error fetching competition status',
      error: publicError(error)
    });
  }
};

const recordRefund = async (competitionId, record) => {
  try {
    await Competition.updateOne({ _id: competitionId }, { $push: { refunds: record } });
  } catch (err) {
    console.error('Could not record competition refund:', err.message);
  }
};

const refundMessage = (reason, record) => {
  if (record.status === 'failed') {
    return `${reason} Your payment could not be refunded automatically. Please contact TypingHub support with payment ID ${record.paymentId} and we will refund it.`;
  }
  return `${reason} Your entry fee of ₹${record.amount} has been refunded automatically to your original payment method (refund ID ${record.refundId || 'pending'}). Banks usually take a few working days to show it.`;
};

// Register for competition
const registerForCompetition = async (req, res) => {
  // orderId of a CompetitionOrder this request holds (status 'registering');
  // every exit path settles or releases it.
  let claimedOrderId = null;
  try {
    const { paymentId } = req.body;
    const name = String(req.body.name || '').trim();
    const mobile = String(req.body.mobile || '').trim();
    const orderId = req.body.razorpay_order_id || req.body.orderId;
    const signature = req.body.razorpay_signature || req.body.signature;

    if (!name || !mobile) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Please provide name and mobile number'
      });
    }
    if (name.length < 2 || name.length > 50) {
      return res.status(StatusCodes.BAD_REQUEST).json({ success: false, message: 'Name must be 2 to 50 characters.' });
    }
    if (!MOBILE_PATTERN.test(mobile)) {
      return res.status(StatusCodes.BAD_REQUEST).json({ success: false, message: 'Please enter a valid 10-digit mobile number.' });
    }

    const competition = await currentCompetition();
    const isPaid = Boolean(competition) && Number(competition.entryFee) > 0;

    // ---- Free entry: plain precondition checks, nothing to refund. ----
    if (!isPaid) {
      const alreadyRegistered = competition
        ? await CompetitionRegistration.exists({ mobile, competitionId: competition._id })
        : false;
      const blocker = registrationBlocker({ competition, alreadyRegistered });
      if (blocker) {
        return res.status(StatusCodes.BAD_REQUEST).json({ success: false, message: blocker });
      }
    }

    // ---- Paid entry: verify the payment BEFORE deciding anything else, so
    // that a payment we cannot honour is refunded instead of kept. ----
    let verifiedPaymentId = null;
    let verifiedAmount = 0;
    let razorpay = null;

    // Refund a payment we cannot honour, record it, settle the order record
    // and tell the buyer. Used by every post-capture refusal below.
    const refundAndReply = async (reason, refundPaymentId, amountPaise) => {
      const record = await refundEntryFee({
        razorpay, paymentId: refundPaymentId, amountPaise, reason, name, mobile
      });
      await recordRefund(competition._id, record);
      if (claimedOrderId) {
        await settleOrder({
          orderId: claimedOrderId,
          from: 'registering',
          status: record.status === 'failed' ? 'refund_failed' : 'refunded',
          record
        });
        claimedOrderId = null;
      }
      return res.status(StatusCodes.CONFLICT).json({
        success: false,
        refunded: record.status !== 'failed',
        refundStatus: record.status,
        message: refundMessage(reason, record)
      });
    };

    if (isPaid) {
      if (!paymentId) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: 'Payment details required for paid competition'
        });
      }
      if (!isValidCheckoutSignature({ orderId, paymentId, signature })) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: 'Could not verify this payment.'
        });
      }

      const alreadyUsed = await CompetitionRegistration.findOne({ paymentId });
      if (alreadyUsed) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: 'This payment has already been used for a registration.'
        });
      }
      const alreadyRefunded = (competition.refunds || []).some((r) => r.paymentId === paymentId && r.status !== 'failed');
      if (alreadyRefunded) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: 'This payment has already been refunded.'
        });
      }

      let payment;
      let order;
      try {
        razorpay = getRazorpayClient();
        payment = await razorpay.payments.fetch(paymentId);
        if (payment && payment.order_id === orderId) {
          order = await razorpay.orders.fetch(orderId);
        }
      } catch (err) {
        console.error('Competition payment verification failed:', err.message);
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: 'Could not verify this payment.'
        });
      }

      // Only a captured payment for a competition-entry order is ours to
      // honour or refund. Anything else (a course order, an uncaptured
      // payment) is rejected without touching the money.
      const orderNotes = (order && order.notes) || {};
      if (!payment || payment.order_id !== orderId || !orderNotes.competitionId) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: 'Could not verify this payment.'
        });
      }
      if (payment.status !== 'captured') {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: 'Payment has not been completed.'
        });
      }

      // Take the pending order record so the stale-payment reconciler cannot
      // refund this payment while we decide. Orders created before the
      // record existed ('untracked') follow the original path.
      const claim = await claimForRegistration({ orderId, paymentId });
      if (claim.state === 'claimed') {
        claimedOrderId = orderId;
      } else if (claim.state === 'registered') {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: 'This payment has already been used for a registration.'
        });
      } else if (claim.state === 'registering') {
        return res.status(StatusCodes.CONFLICT).json({
          success: false,
          message: 'This payment is already being registered. Please wait a moment before trying again.'
        });
      } else if (claim.state !== 'untracked') {
        // processing / refunded / refund_failed: the reconciler took it.
        return res.status(StatusCodes.CONFLICT).json({
          success: false,
          refunded: claim.state === 'refunded',
          message: claim.state === 'refund_failed'
            ? `Registration was not completed within 10 minutes of payment and the automatic refund could not be completed. Please contact TypingHub support with payment ID ${paymentId}.`
            : 'Registration was not completed within 10 minutes of payment, so your entry fee is being refunded automatically to your original payment method. You can register again with a new payment.'
        });
      }

      const expectedPaise = Math.round(Number(competition.entryFee) * 100);
      const alreadyRegistered = await CompetitionRegistration.exists({ mobile, competitionId: competition._id });
      let blocker = registrationBlocker({ competition, alreadyRegistered });
      if (!blocker && String(orderNotes.competitionId) !== String(competition._id)) {
        blocker = 'This payment was made for a competition that is no longer open.';
      }
      if (!blocker && payment.amount !== expectedPaise) {
        blocker = 'The entry fee changed after this payment was made.';
      }

      if (blocker) {
        return refundAndReply(blocker, paymentId, payment.amount);
      }

      verifiedPaymentId = payment.id || paymentId;
      verifiedAmount = payment.amount / 100;
    }

    // Claim the seat atomically so concurrent requests cannot oversell maxSlots.
    const seatClaim = await Competition.findOneAndUpdate(
      {
        _id: competition._id,
        isRegistrationActive: true,
        $expr: { $lt: ['$totalRegistrations', '$maxSlots'] }
      },
      { $inc: { totalRegistrations: 1 } },
      { new: true }
    );

    if (!seatClaim) {
      const reason = 'All slots were filled or registration closed while you were paying.';
      if (isPaid) {
        return refundAndReply(reason, verifiedPaymentId, Math.round(verifiedAmount * 100));
      }
      return res.status(StatusCodes.BAD_REQUEST).json({ success: false, message: 'All slots are filled' });
    }

    let registration;
    try {
      registration = await CompetitionRegistration.create({
        name,
        mobile,
        competitionId: competition._id,
        paymentId: verifiedPaymentId,
        paymentAmount: verifiedAmount,
        paymentStatus: isPaid ? 'completed' : 'free'
      });
    } catch (err) {
      // Give the seat back if the insert lost a race on a unique index.
      await Competition.updateOne({ _id: competition._id }, { $inc: { totalRegistrations: -1 } });
      const duplicateMobile = err.code === 11000 && !(err.keyPattern && err.keyPattern.paymentId);
      if (isPaid && duplicateMobile) {
        const reason = 'This mobile number is already registered for this competition.';
        return refundAndReply(reason, verifiedPaymentId, Math.round(verifiedAmount * 100));
      }
      if (err.code === 11000) {
        // The payment id is already on a registration: it bought a seat.
        if (claimedOrderId && !duplicateMobile) {
          await settleOrder({ orderId: claimedOrderId, from: 'registering', status: 'registered' });
          claimedOrderId = null;
        }
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: duplicateMobile
            ? 'You are already registered for this competition'
            : 'This payment has already been used for a registration.'
        });
      }
      throw err;
    }

    if (claimedOrderId) {
      await settleOrder({ orderId: claimedOrderId, from: 'registering', status: 'registered' });
      claimedOrderId = null;
    }

    res.status(StatusCodes.CREATED).json({
      success: true,
      message: isPaid ? 'Registration successful' : 'Free registration successful',
      data: {
        secretId: registration.secretId,
        name: registration.name,
        isFree: !isPaid
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    // Hand the order back so the reconciler refunds it if no seat was given.
    if (claimedOrderId) await releaseOrder({ orderId: claimedOrderId, from: 'registering' });
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error registering for competition'
    });
  }
};

/**
 * Looks up the caller's registration in the current competition. Returns
 * { competition, registration } or sends the error response and returns null.
 * A bad secret ID and a mismatched name get the same message, so these
 * endpoints cannot be used to confirm which secret IDs exist.
 */
const loadEntrant = async (req, res) => {
  const name = req.body && req.body.name;
  const secretId = String((req.body && req.body.secretId) || '').trim().toUpperCase();

  if (!name || !secretId) {
    res.status(StatusCodes.BAD_REQUEST).json({ success: false, message: 'Please provide name and secret ID' });
    return null;
  }

  const competition = await currentCompetition();
  if (!competition) {
    res.status(StatusCodes.BAD_REQUEST).json({ success: false, message: 'No active competition found' });
    return null;
  }

  const registration = await CompetitionRegistration.findOne({ secretId, competitionId: competition._id });
  if (!registration || !sameName(registration.name, name)) {
    res.status(StatusCodes.BAD_REQUEST).json({ success: false, message: 'Invalid secret ID or name' });
    return null;
  }

  if (competition.status === 'cancelled' || competition.archivedAt) {
    res.status(StatusCodes.BAD_REQUEST).json({ success: false, message: 'This competition is closed.' });
    return null;
  }

  if (registration.hasAttempted) {
    res.status(StatusCodes.BAD_REQUEST).json({ success: false, message: 'You have already attempted this competition' });
    return null;
  }

  return { competition, registration };
};

const attemptDuration = (registration, competition) => (
  Number(registration.attemptDurationSeconds) > 0
    ? Number(registration.attemptDurationSeconds)
    : durationOf(competition)
);

const newAttemptToken = () => crypto.randomBytes(24).toString('hex');

/**
 * Keeps a refused or suspicious submission on the registration for an
 * administrator to review (last 20 entries). Best effort: a failed write never
 * changes the response the entrant receives. Typed text is never stored here.
 */
const recordReview = async (registration, code, detail = '') => {
  try {
    await CompetitionRegistration.updateOne(
      { _id: registration._id },
      { $push: { reviewLog: { $each: [{ code, detail: String(detail).slice(0, 200), at: new Date() }], $slice: -20 } } }
    );
  } catch (error) {
    console.error('Could not record competition review entry:', error && error.message);
  }
  console.warn(`[competition review] ${code} secretId=${registration.secretId}${detail ? ` ${detail}` : ''}`);
};

// Join live competition: validates the entrant and reports whether their
// attempt is running. It deliberately does NOT start the clock or return the
// passage — that happens on /start, when the entrant presses "Start Test".
const joinCompetition = async (req, res) => {
  try {
    const loaded = await loadEntrant(req, res);
    if (!loaded) return;
    const { competition, registration } = loaded;
    const duration = attemptDuration(registration, competition);

    if (registration.startedAt) {
      const timing = evaluateAttemptTiming({ startedAt: registration.startedAt, durationSeconds: duration, graceSeconds: 0 });
      if (!timing.ok || timing.remainingSeconds <= 0) {
        return res.status(StatusCodes.GONE).json({
          success: false,
          message: 'Your time for this competition has ended.'
        });
      }
      return res.status(StatusCodes.OK).json({
        success: true,
        message: 'Your attempt is in progress',
        data: {
          secretId: registration.secretId,
          name: registration.name,
          competitionId: competition._id,
          durationSeconds: duration,
          started: true,
          remainingSeconds: timing.remainingSeconds
        }
      });
    }

    if (!competition.isCompetitionActive) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Competition is not active yet'
      });
    }

    res.status(StatusCodes.OK).json({
      success: true,
      message: 'Competition joined successfully',
      data: {
        secretId: registration.secretId,
        name: registration.name,
        competitionId: competition._id,
        durationSeconds: durationOf(competition),
        started: false
      }
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error joining competition',
      error: publicError(error)
    });
  }
};

// Start (or resume) the single attempt. The first call records startedAt on
// the server; later calls return the same startedAt and the time remaining,
// so reloading the page never resets the clock.
const startCompetitionAttempt = async (req, res) => {
  try {
    const loaded = await loadEntrant(req, res);
    if (!loaded) return;
    const { competition } = loaded;
    let { registration } = loaded;

    if (!isUsablePassage(competition.passage)) {
      return res.status(StatusCodes.SERVICE_UNAVAILABLE).json({
        success: false,
        message: 'The competition passage has not been set yet. Please try again shortly.'
      });
    }

    if (!registration.startedAt) {
      if (!competition.isCompetitionActive) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: 'Competition is not active yet'
        });
      }
      const duration = durationOf(competition);
      const claimed = await CompetitionRegistration.findOneAndUpdate(
        { _id: registration._id, startedAt: null, hasAttempted: { $ne: true } },
        { $set: { startedAt: new Date(), attemptDurationSeconds: duration, attemptToken: newAttemptToken() } },
        { new: true }
      );
      // A concurrent start may have won; either way read the stored clock.
      registration = claimed || await CompetitionRegistration.findById(registration._id);
      if (!registration || !registration.startedAt) {
        return res.status(StatusCodes.BAD_REQUEST).json({ success: false, message: 'Could not start your attempt. Please try again.' });
      }
    } else if (!registration.attemptToken) {
      // An attempt started before attempt tokens existed: issue one now (only
      // if still missing, so two resumes agree on the same token).
      const issued = await CompetitionRegistration.findOneAndUpdate(
        { _id: registration._id, attemptToken: null, hasAttempted: { $ne: true } },
        { $set: { attemptToken: newAttemptToken() } },
        { new: true }
      );
      registration = issued || await CompetitionRegistration.findById(registration._id) || registration;
    }

    const duration = attemptDuration(registration, competition);
    const now = Date.now();
    const timing = evaluateAttemptTiming({ startedAt: registration.startedAt, durationSeconds: duration, now, graceSeconds: 0 });
    if (!timing.ok || timing.remainingSeconds <= 0) {
      return res.status(StatusCodes.GONE).json({
        success: false,
        message: 'Your time for this competition has ended.'
      });
    }

    res.status(StatusCodes.OK).json({
      success: true,
      data: {
        secretId: registration.secretId,
        name: registration.name,
        competitionId: competition._id,
        passage: competition.passage,
        durationSeconds: duration,
        startedAt: registration.startedAt,
        // Must be sent back with the result; it ties the submission to this
        // server-started attempt.
        attemptToken: registration.attemptToken || null,
        serverNow: new Date(now).toISOString(),
        remainingSeconds: timing.remainingSeconds
      }
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error starting competition',
      error: publicError(error)
    });
  }
};

// Submit competition result
const submitCompetitionResult = async (req, res) => {
  try {
    // Deliberately not logging req.body here: it carries the participant's
    // secret ID, name and full typed text.
    const { typedText, backspaces, attemptToken } = req.body;

    if (typeof typedText !== 'string') {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Your typed text was not received. Please retake the test.'
      });
    }

    const loaded = await loadEntrant(req, res);
    if (!loaded) return;
    const { competition, registration } = loaded;

    if (!registration.startedAt) {
      await recordReview(registration, 'submit-without-start');
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Start the test before submitting a result.'
      });
    }

    // The submission must carry the token /start issued for THIS attempt. An
    // attempt started before tokens existed has none stored; it is accepted
    // and flagged so an administrator can check it.
    const hadAttemptToken = Boolean(registration.attemptToken);
    if (hadAttemptToken && !timingSafeCompare(registration.attemptToken, typeof attemptToken === 'string' ? attemptToken : '')) {
      await recordReview(registration, 'bad-attempt-token', attemptToken ? 'token did not match' : 'token missing');
      return res.status(StatusCodes.FORBIDDEN).json({
        success: false,
        message: 'This result does not belong to your current attempt. Reload the competition page and submit again.'
      });
    }

    // The server's own clock decides the time taken. The browser's reported
    // timeTaken is ignored entirely. An attempt that started while the
    // competition was live may finish within its window even if an
    // administrator switches the test off meanwhile; nothing else is accepted.
    const duration = attemptDuration(registration, competition);
    const timing = evaluateAttemptTiming({
      startedAt: registration.startedAt,
      durationSeconds: duration,
      graceSeconds: SUBMIT_GRACE_SECONDS
    });
    if (!timing.ok) {
      await recordReview(registration, 'expired-submission', `elapsed ${Math.round(timing.elapsedSeconds || 0)}s of ${duration}s`);
      return res.status(StatusCodes.GONE).json({
        success: false,
        message: 'Your time for this competition ended before the result arrived, so it could not be accepted.'
      });
    }
    const scoringSeconds = timing.scoringSeconds;

    const passage = competition.passage || '';
    if (typedText.length > passage.length * 2 + 200) {
      await recordReview(registration, 'text-too-long', `${typedText.length} chars, passage ${passage.length}`);
      return res.status(StatusCodes.BAD_REQUEST).json({ success: false, message: 'The submitted text is too long.' });
    }
    // Hard cap: more characters than MAX_PLAUSIBLE_GROSS_WPM allows in the
    // server-measured time means pasted or scripted input.
    if (isImplausibleInput({ charsTyped: typedText.length, scoringSeconds })) {
      await recordReview(registration, 'implausible-speed', `${typedText.length} chars in ${scoringSeconds}s`);
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'This result could not be accepted: more text was received than can be typed in the time taken.'
      });
    }

    // Recompute every metric server-side from the text the participant typed,
    // measured against the passage stored in the database, and score it with
    // the version 2 rules (utils/competitionRules.js).
    const scored = scoreCompetitionAttempt({
      typedText,
      passage,
      elapsedSeconds: scoringSeconds,
      durationSeconds: duration,
      backspaces
    });
    const flags = reviewFlagsFor({
      actualGrossSpeed: scored.actualGrossSpeed,
      accuracy: scored.accuracy,
      totalWords: scored.totalWords,
      elapsedSeconds: timing.elapsedSeconds,
      durationSeconds: duration,
      hadAttemptToken
    });
    const submittedAt = new Date();

    const stored = {
      grossSpeed: scored.grossSpeed,
      netSpeed: scored.netSpeed,
      accuracy: scored.accuracy,
      wordAccuracy: scored.wordAccuracy,
      mistakes: scored.mistakes,
      backspaces: scored.backspaces,
      totalWords: scored.totalWords,
      correctWords: scored.correctWords,
      incorrectWords: scored.incorrectWords,
      timeTaken: scored.timeTaken,
      speedScore: scored.speedScore,
      accuracyScore: scored.accuracyScore,
      efficiencyScore: scored.efficiencyScore,
      completionScore: scored.completionScore,
      finalScore: scored.finalScore,
      scoringVersion: scored.scoringVersion,
      passageFinished: scored.passageFinished,
      rankingSeconds: scored.rankingSeconds,
      mistakesPer100: scored.mistakesPer100,
      actualGrossSpeed: scored.actualGrossSpeed,
      actualNetSpeed: scored.actualNetSpeed,
      flags,
      speed: scored.netSpeed, // Legacy field retained for older clients
      submittedAt
    };

    // Claim the attempt atomically so two simultaneous submissions cannot
    // both be recorded.
    const claimed = await CompetitionRegistration.findOneAndUpdate(
      { _id: registration._id, hasAttempted: { $ne: true } },
      {
        $set: {
          hasAttempted: true,
          attemptedAt: submittedAt,
          testResult: stored
        }
      },
      { new: true }
    );

    if (!claimed) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'You have already submitted your result'
      });
    }

    if (flags.length > 0) {
      console.warn(`[competition review] accepted with flags ${flags.join(',')} secretId=${registration.secretId}`);
    }

    const resultRow = {
      secretId: registration.secretId,
      name: registration.name,
      mobile: registration.mobile,
      ...stored
    };

    // Append atomically with $push + $inc rather than re-saving the document,
    // so concurrent submissions cannot overwrite each other.
    await Competition.updateOne(
      { _id: competition._id },
      {
        $push: { results: resultRow },
        $inc: { totalParticipants: 1 }
      }
    );

    // Re-read and recompute ranks from the authoritative post-write state,
    // using the same ordering as every other view.
    const fresh = await Competition.findById(competition._id);
    const ranked = rankResults(fresh.results || []);

    await Promise.all(ranked.map((row) => Competition.updateOne(
      { _id: competition._id, 'results.secretId': row.secretId },
      { $set: { 'results.$.rank': row.rank } }
    )));

    const userResult = ranked.find(r => r.secretId === registration.secretId);

    // Review flags stay with the stored result for administrators; they are
    // not sent back to the entrant.
    res.status(StatusCodes.OK).json({
      success: true,
      message: 'Result submitted successfully',
      data: {
        grossSpeed: stored.grossSpeed,
        netSpeed: stored.netSpeed,
        accuracy: stored.accuracy,
        wordAccuracy: stored.wordAccuracy,
        mistakes: stored.mistakes,
        mistakesPer100: stored.mistakesPer100,
        backspaces: stored.backspaces,
        totalWords: stored.totalWords,
        correctWords: stored.correctWords,
        incorrectWords: stored.incorrectWords,
        timeTaken: stored.timeTaken,
        rankingSeconds: stored.rankingSeconds,
        passageFinished: stored.passageFinished,
        speedScore: stored.speedScore,
        accuracyScore: stored.accuracyScore,
        efficiencyScore: stored.efficiencyScore,
        completionScore: stored.completionScore,
        finalScore: stored.finalScore,
        scoringVersion: stored.scoringVersion,
        // Provisional: later submissions can move it until results are published.
        provisionalRank: userResult ? userResult.rank : null,
        totalParticipants: fresh.totalParticipants
      }
    });
  } catch (error) {
    console.error('Error in submitCompetitionResult:', error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error submitting result'
    });
  }
};

// Admin: Get all registrations (current competition, or ?competitionId=)
const getAllRegistrations = async (req, res) => {
  try {
    const competition = await competitionForAdmin(req);
    if (!competition) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'No competition found'
      });
    }

    const registrations = await CompetitionRegistration.find({
      competitionId: competition._id
    }).sort({ registeredAt: -1 });

    res.status(StatusCodes.OK).json({
      success: true,
      data: {
        competition: {
          _id: competition._id,
          title: competition.title,
          entryFee: competition.entryFee,
          maxSlots: competition.maxSlots,
          minSlots: competition.minSlots,
          prizes: competition.prizes,
          totalRegistrations: competition.totalRegistrations,
          totalParticipants: competition.totalParticipants,
          status: deriveStatus(competition),
          refunds: competition.refunds || []
        },
        registrations
      }
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error fetching registrations',
      error: publicError(error)
    });
  }
};

/** Ranked rows with prizes, shared by the public page, admin view and PDF. */
const rankedWithPrizes = (competition) => rankResults(competition.results || []).map((row) => ({
  ...row,
  prize: prizeForRank(row.rank, competition)
}));

// Public: the most recent competition whose results have been published.
const getPublicResults = async (req, res) => {
  try {
    const competition = await Competition.findOne({ resultsPublished: true }).sort({ createdAt: -1 });
    if (!competition) {
      return res.status(StatusCodes.FORBIDDEN).json({
        success: false,
        message: 'Results are not yet published'
      });
    }

    const resultsWithRanks = rankedWithPrizes(competition).map((result) => ({
      rank: result.rank,
      name: result.name,
      // Masked, not omitted: entrants can recognise their own row by the last
      // four digits without exposing anyone's number publicly.
      mobile: maskMobile(result.mobile),
      grossSpeed: result.grossSpeed,
      netSpeed: result.netSpeed,
      accuracy: result.accuracy,
      wordAccuracy: result.wordAccuracy || result.accuracy,
      mistakes: result.mistakes || 0,
      backspaces: result.backspaces || 0,
      totalWords: result.totalWords || 0,
      correctWords: result.correctWords || 0,
      incorrectWords: result.incorrectWords || 0,
      speedScore: result.speedScore || 0,
      accuracyScore: result.accuracyScore || 0,
      efficiencyScore: result.efficiencyScore || 0,
      completionScore: result.completionScore || 0,
      finalScore: result.finalScore,
      timeTaken: result.timeTaken,
      // Scoring version 2 only (undefined on older rows). Review flags are
      // for administrators and are never published.
      scoringVersion: result.scoringVersion,
      passageFinished: result.passageFinished,
      rankingSeconds: result.rankingSeconds,
      mistakesPer100: result.mistakesPer100,
      prize: result.prize,
      submittedAt: result.submittedAt
    }));

    res.status(StatusCodes.OK).json({
      success: true,
      data: {
        competition: {
          title: competition.title || 'Weekly Competition',
          prizes: competition.prizes || { first: 0, second: 0, third: 0 },
          prizesAwarded: prizesEligible(competition),
          totalParticipants: competition.totalParticipants
        },
        results: resultsWithRanks
      }
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error fetching results',
      error: publicError(error)
    });
  }
};

// Admin: Get competition results (current competition, or ?competitionId=)
const getCompetitionResults = async (req, res) => {
  try {
    const competition = await competitionForAdmin(req);
    if (!competition) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'No competition found'
      });
    }

    res.status(StatusCodes.OK).json({
      success: true,
      data: {
        competition: {
          _id: competition._id,
          title: competition.title,
          prizes: competition.prizes,
          minSlots: competition.minSlots,
          totalRegistrations: competition.totalRegistrations,
          prizesAwarded: prizesEligible(competition),
          totalParticipants: competition.totalParticipants
        },
        results: rankedWithPrizes(competition)
      }
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error fetching results',
      error: publicError(error)
    });
  }
};

const parseOptionalDate = (value) => {
  if (value === null || value === '') return { ok: true, value: null };
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? { ok: true, value: date } : { ok: false };
};

// Admin: Update competition settings
const updateCompetitionSettings = async (req, res) => {
  try {
    // Not logging req.headers here — it contains the administrator's Bearer token.
    const {
      isRegistrationActive,
      isCompetitionActive,
      entryFee,
      maxSlots,
      minSlots,
      prizes,
      passage,
      title,
      durationSeconds,
      startDate,
      endDate,
      forceActivate,
      resultsPublished
    } = req.body;
    const bad = (message) => res.status(StatusCodes.BAD_REQUEST).json({ success: false, message });

    let competition = await currentCompetition();
    // Settings saved before any competition exists create a CLOSED one; the
    // switches below then apply with the same validation as any update.
    if (!competition) competition = new Competition({});

    if (competition.archivedAt || competition.status === 'cancelled') {
      return bad('This competition is closed. Start a new competition to make changes.');
    }

    if (entryFee !== undefined) {
      const fee = Number(entryFee);
      if (!Number.isFinite(fee) || fee < 0) return bad('Entry fee must be a non-negative number');
      if (fee > 0 && fee < 1) return bad('A paid entry fee must be at least ₹1');
      competition.entryFee = fee;
    }
    if (maxSlots !== undefined) {
      const slots = Number(maxSlots);
      if (!Number.isInteger(slots) || slots < 1) return bad('Max slots must be a positive whole number');
      competition.maxSlots = slots;
    }
    if (minSlots !== undefined) {
      const slots = Number(minSlots);
      if (!Number.isInteger(slots) || slots < 1) return bad('Min slots must be a positive whole number');
      competition.minSlots = slots;
    }

    // prizes was assigned straight from the body, so posting
    // { prizes: null } or { prizes: {} } silently voided every prize amount.
    if (prizes !== undefined) {
      if (!prizes || typeof prizes !== 'object' || Array.isArray(prizes)) {
        return bad('Prizes must be an object with first, second and third amounts');
      }
      const next = { ...(competition.prizes ? competition.prizes.toObject?.() ?? competition.prizes : {}) };
      for (const place of ['first', 'second', 'third']) {
        if (prizes[place] === undefined) continue;
        const amount = Number(prizes[place]);
        if (!Number.isFinite(amount) || amount < 0) return bad(`Prize for ${place} place must be a non-negative number`);
        next[place] = amount;
      }
      competition.prizes = next;
    }

    if (title !== undefined) {
      const text = String(title || '').trim();
      if (text.length < 3 || text.length > 120) return bad('Title must be 3 to 120 characters');
      competition.title = text;
    }

    if (durationSeconds !== undefined) {
      const seconds = Number(durationSeconds);
      if (!Number.isInteger(seconds) || seconds < 60 || seconds > 7200) {
        return bad('Duration must be between 1 and 120 whole minutes');
      }
      competition.durationSeconds = seconds;
    }

    if (startDate !== undefined) {
      const parsed = parseOptionalDate(startDate);
      if (!parsed.ok) return bad('Start date is not a valid date');
      competition.startDate = parsed.value || undefined;
    }
    if (endDate !== undefined) {
      const parsed = parseOptionalDate(endDate);
      if (!parsed.ok) return bad('End date is not a valid date');
      competition.endDate = parsed.value || undefined;
    }
    if (competition.startDate && competition.endDate && competition.endDate < competition.startDate) {
      return bad('End date must be after the start date');
    }

    // Only overwrite the passage with real content. An admin screen that
    // loaded before its token was available would post passage:'' and wipe
    // the live competition text.
    if (typeof passage === 'string' && passage.trim().length > 0) {
      // Results are scored against the stored passage when they arrive, so a
      // new text while attempts are running would score entrants against words
      // they never saw. A resave that scores the same is fine: the admin
      // screen posts the passage with every switch, including Stop.
      if (!competition.isNew && normalizePassage(passage) !== normalizePassage(competition.passage)) {
        const started = await CompetitionRegistration.find({
          competitionId: competition._id,
          startedAt: { $ne: null },
          hasAttempted: { $ne: true }
        }).select('startedAt attemptDurationSeconds').lean();
        const running = started.filter((row) => evaluateAttemptTiming({
          startedAt: row.startedAt,
          durationSeconds: attemptDuration(row, competition),
          graceSeconds: SUBMIT_GRACE_SECONDS
        }).ok).length;
        if (running > 0) {
          return res.status(StatusCodes.CONFLICT).json({
            success: false,
            message: `${running} entrant${running === 1 ? ' is' : 's are'} typing the current passage. Change it after their attempts end, or reload this page to drop the edit.`
          });
        }
      }
      competition.passage = passage;
    }

    if (isRegistrationActive !== undefined) competition.isRegistrationActive = Boolean(isRegistrationActive);

    if (isCompetitionActive !== undefined) {
      const activate = Boolean(isCompetitionActive);
      if (activate && !competition.isCompetitionActive) {
        if (!isUsablePassage(competition.passage)) {
          return bad('Set the competition passage (at least 50 characters) before starting the test.');
        }
        if (!forceActivate && (competition.totalRegistrations || 0) < competition.minSlots) {
          return bad(`Cannot activate competition. Minimum ${competition.minSlots} registrations required. Current registrations: ${competition.totalRegistrations || 0}. Force start bypasses this, but prizes are only awarded once the minimum is reached.`);
        }
      }
      competition.isCompetitionActive = activate;
    }

    if (resultsPublished !== undefined) competition.resultsPublished = Boolean(resultsPublished);
    // The stored status is kept in step with the switches; it is no longer
    // set directly from the request.
    competition.status = deriveStatus(competition);

    await competition.save();

    res.status(StatusCodes.OK).json({
      success: true,
      message: 'Competition settings updated successfully',
      data: competition
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error updating competition settings',
      error: publicError(error)
    });
  }
};

// Admin: archive the current competition (its registrations and results stay
// readable) and create a fresh, closed one with the same fee/prize settings.
const startNewCompetition = async (req, res) => {
  try {
    const current = await currentCompetition();
    if (current && current.isCompetitionActive && !current.archivedAt && current.status !== 'cancelled') {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Switch off the live test before starting a new competition.'
      });
    }

    if (current && !current.archivedAt) {
      current.archivedAt = new Date();
      current.isRegistrationActive = false;
      current.isCompetitionActive = false;
      if (current.status !== 'cancelled') current.status = 'completed';
      await current.save();
    }

    const fresh = new Competition({
      isRegistrationActive: false,
      isCompetitionActive: false,
      resultsPublished: false,
      passage: '',
      ...(current ? {
        title: current.title,
        entryFee: current.entryFee,
        maxSlots: current.maxSlots,
        minSlots: current.minSlots,
        prizes: current.prizes,
        durationSeconds: current.durationSeconds
      } : {}),
      status: 'upcoming'
    });
    await fresh.save();

    res.status(StatusCodes.CREATED).json({
      success: true,
      message: 'A new competition was created. It is closed until you set a passage and open registration.',
      data: { competitionId: fresh._id, archivedCompetitionId: current ? current._id : null }
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error starting a new competition',
      error: publicError(error)
    });
  }
};

// Admin (super admin): cancel the current competition and refund every paid
// entry. Safe to call again: only entries still marked as paid are retried.
const cancelCompetition = async (req, res) => {
  try {
    const competition = await currentCompetition();
    if (!competition || competition.archivedAt) {
      return res.status(StatusCodes.NOT_FOUND).json({ success: false, message: 'No open competition to cancel' });
    }

    competition.status = 'cancelled';
    competition.cancelledAt = competition.cancelledAt || new Date();
    competition.isRegistrationActive = false;
    competition.isCompetitionActive = false;
    await competition.save();

    const paid = await CompetitionRegistration.find({
      competitionId: competition._id,
      paymentStatus: 'completed',
      paymentId: { $type: 'string' }
    });

    let refunded = 0;
    let failed = 0;
    let razorpay = null;
    if (paid.length > 0) {
      try {
        razorpay = getRazorpayClient();
      } catch (err) {
        return res.status(StatusCodes.SERVICE_UNAVAILABLE).json({
          success: false,
          message: 'Competition cancelled, but refunds could not start because the payment gateway is not configured.'
        });
      }
    }

    for (const registration of paid) {
      const record = await refundEntryFee({
        razorpay,
        paymentId: registration.paymentId,
        amountPaise: Math.round(Number(registration.paymentAmount || 0) * 100),
        reason: 'Competition cancelled',
        name: registration.name,
        mobile: registration.mobile
      });
      await recordRefund(competition._id, record);
      if (record.status === 'failed') {
        failed += 1;
        await CompetitionRegistration.updateOne({ _id: registration._id }, { $set: { refundError: record.error } });
      } else {
        refunded += 1;
        await CompetitionRegistration.updateOne(
          { _id: registration._id },
          { $set: { paymentStatus: 'refunded', refundId: record.refundId }, $unset: { refundError: 1 } }
        );
      }
    }

    res.status(StatusCodes.OK).json({
      success: true,
      message: failed > 0
        ? `Competition cancelled. ${refunded} refund(s) started, ${failed} failed — run cancel again or refund those by hand.`
        : `Competition cancelled. ${refunded} refund(s) started.`,
      data: { refunded, failed }
    });
  } catch (error) {
    console.error('Cancel competition error:', error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error cancelling competition',
      error: publicError(error)
    });
  }
};

// Admin: list of competitions, newest first, for the archive view.
const getCompetitionHistory = async (req, res) => {
  try {
    const rows = await Competition.find({})
      .sort({ createdAt: -1 })
      .limit(50)
      .select('title createdAt archivedAt cancelledAt status entryFee prizes minSlots maxSlots totalRegistrations totalParticipants resultsPublished isRegistrationActive isCompetitionActive startDate endDate');

    res.status(StatusCodes.OK).json({
      success: true,
      data: rows.map((c) => ({
        _id: c._id,
        title: c.title,
        createdAt: c.createdAt,
        archivedAt: c.archivedAt || null,
        cancelledAt: c.cancelledAt || null,
        startDate: c.startDate || null,
        endDate: c.endDate || null,
        status: deriveStatus(c),
        entryFee: c.entryFee,
        prizes: c.prizes,
        minSlots: c.minSlots,
        maxSlots: c.maxSlots,
        totalRegistrations: c.totalRegistrations || 0,
        totalParticipants: c.totalParticipants || 0,
        resultsPublished: Boolean(c.resultsPublished)
      }))
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error fetching competition history',
      error: publicError(error)
    });
  }
};

// Admin: Delete all registrations
const deleteAllRegistrations = async (req, res) => {
  try {
    const competition = await Competition.findOne({}).sort({ createdAt: -1 });
    if (!competition) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'No competition found'
      });
    }

    // Delete all registrations for this competition
    const result = await CompetitionRegistration.deleteMany({
      competitionId: competition._id
    });

    // Clear all results and reset competition counters
    competition.results = [];
    competition.totalRegistrations = 0;
    competition.totalParticipants = 0;
    competition.resultsPublished = false;
    
    
    await competition.save();
    

    // Verify deletion was successful
    const verification = await Competition.findById(competition._id);
    
    if (verification.results.length > 0) {
      console.error('Results deletion verification failed. Results still exist:', verification.results.length);
      return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: 'Results deletion verification failed'
      });
    }

    res.status(StatusCodes.OK).json({
      success: true,
      message: 'All registrations and results deleted successfully',
      data: {
        deletedRegistrationsCount: result.deletedCount,
        deletedResultsCount: competition.results.length,
        verification: 'Results array cleared successfully'
      }
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error deleting registrations',
      error: publicError(error)
    });
  }
};

// Admin: Delete all results
const deleteAllResults = async (req, res) => {
  try {
    const competition = await Competition.findOne({}).sort({ createdAt: -1 });
    if (!competition) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'No competition found'
      });
    }

    // Update all registrations to remove test results
    await CompetitionRegistration.updateMany(
      { competitionId: competition._id },
      { 
        $unset: { 
          testResult: 1,
          rank: 1,
          prize: 1,
          attemptedAt: 1,
          // Clear the server clock too, otherwise a re-attempt would be
          // refused as already expired.
          startedAt: 1,
          attemptDurationSeconds: 1,
          // A new attempt gets a new token, so a request captured from the
          // old attempt cannot be replayed into it.
          attemptToken: 1
        },
        $set: { hasAttempted: false }
      }
    );

    // Clear all results from competition and reset counters
    competition.results = [];
    competition.totalParticipants = 0;
    competition.resultsPublished = false;
    
    
    await competition.save();
    
    
    // Verify deletion was successful
    const verification = await Competition.findById(competition._id);
    
    if (verification.results.length > 0) {
      console.error('Results deletion verification failed. Results still exist:', verification.results.length);
      return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: 'Results deletion verification failed'
      });
    }

    res.status(StatusCodes.OK).json({
      success: true,
      message: 'All results deleted successfully',
      data: {
        deletedResultsCount: competition.results.length,
        verification: 'Results array cleared successfully'
      }
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error deleting results',
      error: publicError(error)
    });
  }
};

// Admin: Publish results
const publishResults = async (req, res) => {
  try {
    const competition = await Competition.findOne({}).sort({ createdAt: -1 });
    if (!competition) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'No competition found'
      });
    }

    // Check if there are any results to publish
    const participants = await CompetitionRegistration.find({
      competitionId: competition._id,
      hasAttempted: true
    });

    if (participants.length === 0) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'No results to publish'
      });
    }

    // Mark results as published
    competition.resultsPublished = true;
    await competition.save();

    res.status(StatusCodes.OK).json({
      success: true,
      message: 'Results published successfully',
      data: {
        participantsCount: participants.length
      }
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error publishing results',
      error: publicError(error)
    });
  }
};

// Admin: Unpublish results
const unpublishResults = async (req, res) => {
  try {
    
    const competition = await Competition.findOne({}).sort({ createdAt: -1 });
    if (!competition) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'No competition found'
      });
    }


    // Check if results are currently published
    if (!competition.resultsPublished) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Results are not currently published'
      });
    }

    // Mark results as unpublished
    competition.resultsPublished = false;
    await competition.save();


    res.status(StatusCodes.OK).json({
      success: true,
      message: 'Results unpublished successfully',
      data: {
        resultsPublished: false
      }
    });
  } catch (error) {
    console.error('unpublishResults: Error:', error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error unpublishing results',
      error: publicError(error)
    });
  }
};

// Admin: Download results as PDF (current competition, or ?competitionId=)
const downloadResultsPDF = async (req, res) => {
  try {
    const competition = await competitionForAdmin(req);
    if (!competition) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'No competition found'
      });
    }

    const ranked = rankedWithPrizes(competition);
    if (ranked.length === 0) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'No results to download'
      });
    }

    // Same ranking and prize rules as the leaderboard. The full mobile number
    // is printed only for prize winners, who must be contacted for payout;
    // every other row is masked.
    const resultsWithRanks = ranked.map((r) => ({
      rank: r.rank,
      name: r.name || '',
      mobile: r.prize > 0 ? String(r.mobile || '') : maskMobile(r.mobile),
      grossSpeed: r.grossSpeed || r.netSpeed || 0,
      netSpeed: r.netSpeed || 0,
      accuracy: r.accuracy || 0,
      wordAccuracy: r.wordAccuracy || r.accuracy || 0,
      mistakes: r.mistakes || 0,
      backspaces: r.backspaces || 0,
      totalWords: r.totalWords || 0,
      correctWords: r.correctWords || 0,
      timeTaken: r.timeTaken || 0,
      speedScore: r.speedScore || 0,
      accuracyScore: r.accuracyScore || 0,
      efficiencyScore: r.efficiencyScore || 0,
      completionScore: r.completionScore || 0,
      finalScore: r.finalScore || 0,
      prize: r.prize,
      submittedAt: r.submittedAt ? new Date(r.submittedAt).toLocaleDateString('en-IN') : '-'
    }));
    const prizes = competition.prizes || { first: 0, second: 0, third: 0 };
    const prizeNote = prizesEligible(competition)
      ? `Prizes: 1st Rs.${prizes.first}  2nd Rs.${prizes.second}  3rd Rs.${prizes.third}`
      : `Prizes not awarded: minimum ${competition.minSlots} registrations not reached`;

    // ── PDF Setup ──
    const doc = new PDFDocument({ size: 'A3', layout: 'landscape', margins: { top: 36, bottom: 36, left: 36, right: 36 } });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="competition-results.pdf"');
    doc.pipe(res);

    const PAGE_W = doc.page.width;
    const L = 36; // left margin

    // ── Header ──
    doc.rect(0, 0, PAGE_W, 64).fill('#1e3a8a');
    doc.fontSize(22).font('Times-Bold').fillColor('#ffffff')
       .text('TypingHub - Competition Results', L, 14, { align: 'center', width: PAGE_W - L * 2 });
    doc.fontSize(11).font('Times-Roman').fillColor('#c7d7f5')
       .text(`${competition.title || 'Competition'}  |  Generated: ${new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}  |  Total Participants: ${resultsWithRanks.length}  |  ${prizeNote}  |  Ties: final score, then net speed, accuracy, earlier submission`,
         L, 44, { align: 'center', width: PAGE_W - L * 2 });

    // ── Table ──
    const tY = 80;
    const cols = [
      { label: 'Rank',       w: 38,  key: 'rank',            fmt: v => v },
      { label: 'Name',       w: 90,  key: 'name',            fmt: v => v.length > 14 ? v.substring(0, 13) + '...' : v },
      { label: 'Mobile',     w: 70,  key: 'mobile',          fmt: v => v || '-' },
      { label: 'Gross WPM', w: 58,  key: 'grossSpeed',      fmt: v => v.toFixed(1) },
      { label: 'Net WPM',   w: 55,  key: 'netSpeed',        fmt: v => v.toFixed(1) },
      { label: 'Accuracy',  w: 56,  key: 'accuracy',        fmt: v => v.toFixed(1) + '%' },
      { label: 'Word Acc.', w: 56,  key: 'wordAccuracy',    fmt: v => v.toFixed(1) + '%' },
      { label: 'Mistakes',  w: 52,  key: 'mistakes',        fmt: v => v },
      { label: 'Backspaces',w: 62,  key: 'backspaces',      fmt: v => v },
      { label: 'Tot.Words', w: 58,  key: 'totalWords',      fmt: v => v },
      { label: 'Correct',   w: 52,  key: 'correctWords',    fmt: v => v },
      { label: 'Time(min)', w: 54,  key: 'timeTaken',       fmt: v => (v / 60).toFixed(1) },
      { label: 'Spd Score', w: 54,  key: 'speedScore',      fmt: v => v.toFixed(1) },
      { label: 'Acc Score', w: 54,  key: 'accuracyScore',   fmt: v => v.toFixed(1) },
      { label: 'Eff Score', w: 54,  key: 'efficiencyScore', fmt: v => v.toFixed(1) },
      { label: 'Final Score',w: 62, key: 'finalScore',      fmt: v => v.toFixed(1) },
      { label: 'Prize',     w: 50,  key: 'prize',           fmt: v => v > 0 ? 'Rs.' + v : '-' },
      { label: 'Submitted', w: 70,  key: 'submittedAt',     fmt: v => v },
    ];

    // Build x positions — center the table on the page
    const totalTableW = cols.reduce((s, c) => s + c.w, 0);
    const tableStartX = Math.floor((PAGE_W - totalTableW) / 2);
    let xPos = tableStartX;
    const colX = cols.map(c => { const x = xPos; xPos += c.w; return x; });
    const tableW = totalTableW;
    const ROW_H = 20;
    const HEAD_H = 22;

    // Header row
    doc.rect(tableStartX, tY, tableW, HEAD_H).fill('#1e3a8a');
    cols.forEach((c, i) => {
      doc.fontSize(8).font('Times-Bold').fillColor('#ffffff')
         .text(c.label, colX[i] + 2, tY + 6, { width: c.w - 4, align: 'center' });
    });

    // Data rows
    let rowY = tY + HEAD_H;
    resultsWithRanks.forEach((result, ri) => {
      const bg = ri % 2 === 0 ? '#ffffff' : '#f8fafc';

      // Top-3 highlight
      if (result.rank === 1) doc.rect(tableStartX, rowY, tableW, ROW_H).fill('#fef9c3');
      else if (result.rank === 2) doc.rect(tableStartX, rowY, tableW, ROW_H).fill('#f1f5f9');
      else if (result.rank === 3) doc.rect(tableStartX, rowY, tableW, ROW_H).fill('#fff7ed');
      else doc.rect(tableStartX, rowY, tableW, ROW_H).fill(bg);

      // Row border
      doc.rect(tableStartX, rowY, tableW, ROW_H).stroke('#e2e8f0');

      cols.forEach((c, i) => {
        const val = result[c.key];
        const text = c.fmt(val);
        const isName = c.key === 'name';
        const isScore = c.key === 'finalScore';
        const isPrize = c.key === 'prize';
        const isRank = c.key === 'rank';

        let color = '#0f172a';
        if (isScore) color = '#1e3a8a';
        if (isPrize && result.prize > 0) color = '#166534';
        if (isRank && result.rank === 1) color = '#854d0e';
        if (isRank && result.rank === 2) color = '#475569';
        if (isRank && result.rank === 3) color = '#92400e';

        doc.fontSize(8)
           .font(isName || isScore || isRank ? 'Times-Bold' : 'Times-Roman')
           .fillColor(color)
           .text(text, colX[i] + 2, rowY + 6, { width: c.w - 4, align: isName ? 'left' : 'center' });
      });

      rowY += ROW_H;

      // New page if needed
      if (rowY > doc.page.height - 60) {
        doc.addPage({ size: 'A3', layout: 'landscape', margins: { top: 36, bottom: 36, left: 36, right: 36 } });
        rowY = 40;
        // Repeat header
        doc.rect(tableStartX, rowY, tableW, HEAD_H).fill('#1e3a8a');
        cols.forEach((c, i) => {
          doc.fontSize(8).font('Times-Bold').fillColor('#ffffff')
             .text(c.label, colX[i] + 2, rowY + 6, { width: c.w - 4, align: 'center' });
        });
        rowY += HEAD_H;
      }
    });

    // ── Footer ──
    doc.fontSize(9).font('Times-Roman').fillColor('#64748b')
       .text(`© ${new Date().getFullYear()} TypingHub.in - Competition Results Report`, L, doc.page.height - 28,
         { align: 'center', width: PAGE_W - L * 2 });

    doc.end();

  } catch (error) {
    console.error('PDF generation error:', error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error downloading PDF',
      error: publicError(error)
    });
  }
};

module.exports = {
  getCompetitionStatus,
  registerForCompetition,
  joinCompetition,
  startCompetitionAttempt,
  submitCompetitionResult,
  getPublicResults,
  getAllRegistrations,
  getCompetitionResults,
  updateCompetitionSettings,
  deleteAllRegistrations,
  deleteAllResults,
  publishResults,
  unpublishResults,
  downloadResultsPDF,
  startNewCompetition,
  cancelCompetition,
  getCompetitionHistory
};

