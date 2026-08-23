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
  INTERNAL_SERVER_ERROR: 500
};
const PDFDocument = require('pdfkit');
const Razorpay = require('razorpay');
const { computeTypingMetrics } = require('../utils/typingScore');

/** Renders a mobile number as XXXXXX1234 for public-facing leaderboards. */
const maskMobile = (mobile) => {
  const digits = String(mobile || '').replace(/\D/g, '');
  if (digits.length < 4) return '';
  return `${'X'.repeat(Math.max(0, digits.length - 4))}${digits.slice(-4)}`;
};
const { publicError } = require('../utils/safeError');

// Lazily constructed so the module still loads (for tests and for free-only
// competitions) when Razorpay credentials are absent.
let razorpayClient = null;
const getRazorpayClient = () => {
  if (!razorpayClient) {
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      throw new Error('Razorpay credentials are not configured');
    }
    razorpayClient = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET
    });
  }
  return razorpayClient;
};

// Advanced Scoring Functions for Competition Ranking
const calculateSpeedScore = (grossSpeed, netSpeed, timeTaken) => {
  // Net speed is the primary metric — penalise heavily for errors
  // Scale: 0 WPM = 0, 30 WPM = 37.5, 50 WPM = 62.5, 80 WPM = 100 (linear)
  // But we push the ceiling higher so slow typists don't crowd the top
  let baseScore = Math.min(100, (netSpeed / 80) * 100);

  // Gross vs net ratio — measures how "clean" the typing was
  // Perfect typist: grossSpeed ≈ netSpeed → ratio ≈ 1 → no penalty
  // Sloppy typist: grossSpeed >> netSpeed → ratio > 1 → penalty
  const errorRatio = netSpeed > 0 ? (grossSpeed - netSpeed) / grossSpeed : 0;
  const cleanlinessBonus = errorRatio <= 0.02 ? 8   // ≤2% error rate
                         : errorRatio <= 0.05 ? 4   // ≤5%
                         : errorRatio <= 0.10 ? 0   // ≤10%
                         : errorRatio <= 0.20 ? -8  // ≤20%
                         : -15;                      // >20% (heavy penalty)

  // Time bonus — finishing faster when passage allows it (max 10 pts)
  const timeBonus = timeTaken > 0 ? Math.max(0, (600 - timeTaken) / 600 * 10) : 0;

  return Math.max(0, Math.min(100, baseScore + cleanlinessBonus + timeBonus));
};

const calculateAccuracyScore = (accuracy, mistakes, backspaces, totalWords) => {
  // Accuracy is the raw percentage — start from there
  let score = accuracy;

  // Each mistake costs 3 points (stricter than before — 2 was too lenient)
  const mistakePenalty = Math.min(30, mistakes * 3);

  // Each backspace costs 1 point, capped at 20
  // (backspaces mean the typist corrected themselves → still a real cost)
  const backspacePenalty = Math.min(20, backspaces * 1);

  // Bonus for near-perfect / perfect accuracy
  const accuracyBonus = accuracy === 100 ? 12
                      : accuracy >= 98  ?  8
                      : accuracy >= 95  ?  4
                      : 0;

  return Math.max(0, Math.min(100, score + accuracyBonus - mistakePenalty - backspacePenalty));
};

const calculateEfficiencyScore = (mistakes, backspaces, totalWords, correctWords) => {
  let score = 100;

  if (totalWords > 0) {
    // Mistake rate penalty — stricter tiers
    const mistakeRate = mistakes / totalWords;
    if      (mistakeRate > 0.15) score -= 40;
    else if (mistakeRate > 0.10) score -= 30;
    else if (mistakeRate > 0.05) score -= 18;
    else if (mistakeRate > 0.02) score -= 8;

    // Backspace rate penalty
    const backspaceRate = backspaces / totalWords;
    if      (backspaceRate > 0.25) score -= 30;
    else if (backspaceRate > 0.15) score -= 20;
    else if (backspaceRate > 0.08) score -= 10;
    else if (backspaceRate > 0.03) score -= 4;

    // Correct word ratio bonus — rewards clean output
    const correctRatio = correctWords / totalWords;
    if      (correctRatio >= 0.98) score += 18;
    else if (correctRatio >= 0.95) score += 12;
    else if (correctRatio >= 0.90) score += 6;
  }

  return Math.max(0, Math.min(100, score));
};

const calculateCompletionScore = (totalWords, timeTaken, expectedWords = 150) => {
  // How much of the passage did the user cover?
  let completionPercent = Math.min(100, (totalWords / expectedWords) * 100);

  // Bonus for going beyond the expected word count
  if (totalWords > expectedWords) {
    completionPercent += Math.min(15, ((totalWords - expectedWords) / expectedWords) * 100);
  }

  // Small time-efficiency bonus (max 8 pts) for finishing fast
  const expectedTime = 600;
  if (timeTaken > 0 && timeTaken < expectedTime) {
    completionPercent += ((expectedTime - timeTaken) / expectedTime) * 8;
  }

  return Math.min(100, completionPercent);
};

const calculateRanks = (results) => {
  // Sort results by final score (descending) and then by time taken (ascending for tie-breaks)
  const sortedResults = results.sort((a, b) => {
    if (b.finalScore !== a.finalScore) {
      return b.finalScore - a.finalScore; // Higher score first
    }
    // If scores are equal, faster time gets higher rank
    return a.timeTaken - b.timeTaken;
  });
  
  // Assign ranks
  let currentRank = 1;
  let previousScore = null;
  let previousTime = null;
  
  sortedResults.forEach((result, index) => {
    // Check if this result should have the same rank as the previous one
    if (previousScore !== null && 
        result.finalScore === previousScore && 
        result.timeTaken === previousTime) {
      // Same rank for same score and time
      result.rank = currentRank;
    } else {
      // New rank
      currentRank = index + 1;
      result.rank = currentRank;
      previousScore = result.finalScore;
      previousTime = result.timeTaken;
    }
  });
  
  console.log('Ranks calculated:', sortedResults.map(r => ({ 
    name: r.name, 
    finalScore: r.finalScore, 
    rank: r.rank,
    timeTaken: r.timeTaken 
  })));
  
  // Verify all results have ranks
  const resultsWithoutRanks = sortedResults.filter(r => r.rank === undefined);
  if (resultsWithoutRanks.length > 0) {
    console.error('Some results missing ranks:', resultsWithoutRanks);
  }
  
  return sortedResults;
};

// Get current competition status
const getCompetitionStatus = async (req, res) => {
  try {
    let competition = await Competition.findOne({}).sort({ createdAt: -1 });
    
    if (!competition) {
      // Create a default competition if none exists
      competition = new Competition({
        isRegistrationActive: true,
        isCompetitionActive: false,
        entryFee: 10,
        maxSlots: 100,
        minSlots: 10,
        prizes: {
          first: 100,
          second: 50,
          third: 25
        },
        status: 'registration',
        totalRegistrations: 0,
        totalParticipants: 0
      });
      await competition.save();
    }

    const responseData = {
      isRegistrationActive: competition.isRegistrationActive,
      isCompetitionActive: competition.isCompetitionActive,
      entryFee: competition.entryFee,
      maxSlots: competition.maxSlots,
      minSlots: competition.minSlots,
      prizes: competition.prizes,
      totalRegistrations: competition.totalRegistrations,
      totalParticipants: competition.totalParticipants,
      status: competition.status,
      resultsPublished: competition.resultsPublished || false
    };

    // The passage is returned ONLY to an administrator (who needs it to edit
    // the competition). This endpoint is otherwise public and unauthenticated,
    // so including it for everyone let anyone read the competition text ahead
    // of time and practise it — defeating the point of gating the passage
    // behind a valid secret ID on /join, where genuine entrants still get it.
    if (req.admin) {
      responseData.passage = competition.passage || '';
      responseData.durationSeconds = competition.durationSeconds || 600;
    }
    
    // console.log('getCompetitionStatus: Returning data:', responseData);
    // console.log('getCompetitionStatus: resultsPublished value:', competition.resultsPublished);
    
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

// Register for competition
const registerForCompetition = async (req, res) => {
  try {
    const { name, mobile, paymentId, paymentAmount } = req.body;

    if (!name || !mobile) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Please provide name and mobile number'
      });
    }

    const competition = await Competition.findOne({}).sort({ createdAt: -1 });
    if (!competition) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'No active competition found'
      });
    }

    if (!competition.isRegistrationActive) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Registration is not active'
      });
    }

    if (competition.totalRegistrations >= competition.maxSlots) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'All slots are filled'
      });
    }

    const existingRegistration = await CompetitionRegistration.findOne({
      mobile,
      competitionId: competition._id
    });

    if (existingRegistration) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'You are already registered for this competition'
      });
    }

    // Paid competitions must go through Razorpay verification. This endpoint
    // previously accepted ANY paymentId string as long as the client also sent
    // a paymentAmount equal to the entry fee — i.e. every paid competition was
    // free to enter for anyone who read the network tab.
    let verifiedPaymentId = null;
    let verifiedAmount = 0;

    if (competition.entryFee > 0) {
      if (!paymentId) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: 'Payment details required for paid competition'
        });
      }

      const alreadyUsed = await CompetitionRegistration.findOne({ paymentId });
      if (alreadyUsed) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: 'This payment has already been used for a registration.'
        });
      }

      try {
        const payment = await getRazorpayClient().payments.fetch(paymentId);
        if (payment.status !== 'captured') {
          return res.status(StatusCodes.BAD_REQUEST).json({
            success: false,
            message: 'Payment has not been completed.'
          });
        }
        if (payment.amount !== Math.round(competition.entryFee * 100)) {
          return res.status(StatusCodes.BAD_REQUEST).json({
            success: false,
            message: `Payment amount must be ₹${competition.entryFee}`
          });
        }
        verifiedPaymentId = payment.id;
        verifiedAmount = payment.amount / 100;
      } catch (err) {
        console.error('Competition payment verification failed:', err.message);
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: 'Could not verify this payment.'
        });
      }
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
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'All slots are filled'
      });
    }

    let registration;
    try {
      registration = await CompetitionRegistration.create({
        name,
        mobile,
        competitionId: competition._id,
        paymentId: verifiedPaymentId,
        paymentAmount: verifiedAmount,
        paymentStatus: competition.entryFee > 0 ? 'completed' : 'free'
      });
    } catch (err) {
      // Give the seat back if the insert lost a race on a unique index.
      await Competition.updateOne({ _id: competition._id }, { $inc: { totalRegistrations: -1 } });
      if (err.code === 11000) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: 'You are already registered for this competition'
        });
      }
      throw err;
    }

    res.status(StatusCodes.CREATED).json({
      success: true,
      message: competition.entryFee > 0 ? 'Registration successful' : 'Free registration successful',
      data: {
        secretId: registration.secretId,
        name: registration.name,
        mobile: registration.mobile,
        isFree: competition.entryFee === 0
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error registering for competition'
    });
  }
};

// Join live competition
const joinCompetition = async (req, res) => {
  try {
    const { name, secretId } = req.body;

    // Validate input
    if (!name || !secretId) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Please provide name and secret ID'
      });
    }

    // Get current competition
    const competition = await Competition.findOne({}).sort({ createdAt: -1 });
    if (!competition) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'No active competition found'
      });
    }

    // Check if competition is active
    if (!competition.isCompetitionActive) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Competition is not active yet'
      });
    }

    // Find registration
    const registration = await CompetitionRegistration.findOne({
      secretId,
      competitionId: competition._id
    });

    // Distinguishing "no such secret ID" from "name does not match" turned this
    // endpoint into an oracle for confirming which secret IDs are valid. Both
    // failures now return the same message.
    const credentialsValid = registration
      && registration.name.toLowerCase() === String(name).toLowerCase();

    if (!credentialsValid) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Invalid secret ID or name'
      });
    }

    // Check if already attempted
    if (registration.hasAttempted) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'You have already attempted this competition'
      });
    }

    res.status(StatusCodes.OK).json({
      success: true,
      message: 'Competition joined successfully',
      data: {
        secretId: registration.secretId,
        name: registration.name,
        competitionId: competition._id,
        passage: competition.passage // Return the competition passage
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

// Submit competition result
const submitCompetitionResult = async (req, res) => {
  try {
    // Deliberately not logging req.body here: it carries the participant's
    // secret ID, name and full typed text.
    const {
      secretId,
      name,
      typedText,
      backspaces,
      timeTaken
    } = req.body;

    if (!secretId || !name) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    if (typeof typedText !== 'string') {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Your typed text was not received. Please retake the test.'
      });
    }

    if (typeof timeTaken !== 'number' || !Number.isFinite(timeTaken) || timeTaken < 0) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Invalid time taken value'
      });
    }

    // Get current competition
    const competition = await Competition.findOne({}).sort({ createdAt: -1 });
    if (!competition) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'No active competition found'
      });
    }

    // Find registration
    const registration = await CompetitionRegistration.findOne({
      secretId,
      competitionId: competition._id
    });

    if (!registration) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Invalid secret ID or name'
      });
    }

    // Check if already attempted
    if (registration.hasAttempted) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'You have already submitted your result'
      });
    }

    // Same-message failure for a bad secret ID or a mismatched name, so this
    // endpoint cannot be used to confirm valid secret IDs.
    if (registration.name.toLowerCase() !== String(name).toLowerCase()) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Invalid secret ID or name'
      });
    }

    // Recompute every metric server-side from the text the participant typed,
    // measured against the passage stored in the database. The browser used to
    // supply grossSpeed/netSpeed/accuracy directly, so anyone could POST a
    // perfect score and take first prize.
    const maxDuration = Number(competition.durationSeconds) > 0
      ? Number(competition.durationSeconds)
      : 600;
    // Never trust the clock the client reports: a shorter time inflates WPM.
    const clampedTime = Math.min(Math.max(Math.round(timeTaken), 1), maxDuration);

    const metrics = computeTypingMetrics({
      typedText,
      passage: competition.passage || '',
      timeTakenSeconds: clampedTime,
      backspaces
    });

    const {
      grossSpeed, netSpeed, accuracy, wordAccuracy,
      mistakes, totalWords, correctWords, incorrectWords
    } = metrics;
    const verifiedBackspaces = metrics.backspaces;

    // 1. SPEED SCORE (40% weight)
    const speedScore = calculateSpeedScore(grossSpeed, netSpeed, clampedTime);
    // 2. ACCURACY SCORE (30% weight)
    const accuracyScore = calculateAccuracyScore(accuracy, mistakes, verifiedBackspaces, totalWords);
    // 3. EFFICIENCY SCORE (20% weight)
    const efficiencyScore = calculateEfficiencyScore(mistakes, verifiedBackspaces, totalWords, correctWords);
    // 4. COMPLETION SCORE (10% weight)
    const expectedWords = Math.max(1, (competition.passage || '').trim().split(/\s+/).filter(Boolean).length);
    const completionScore = calculateCompletionScore(totalWords, clampedTime, expectedWords);

    // Calculate final weighted score
    const finalScore = Math.round(
      (speedScore * 0.4) + (accuracyScore * 0.3) + (efficiencyScore * 0.2) + (completionScore * 0.1)
    );

    // Claim the attempt atomically. Two submissions fired at once both used to
    // pass the hasAttempted check above and each append a result row.
    const claimed = await CompetitionRegistration.findOneAndUpdate(
      { _id: registration._id, hasAttempted: { $ne: true } },
      {
        $set: {
          hasAttempted: true,
          attemptedAt: new Date(),
          testResult: {
            grossSpeed,
            netSpeed,
            accuracy,
            wordAccuracy,
            mistakes,
            backspaces: verifiedBackspaces,
            totalWords,
            correctWords,
            incorrectWords,
            timeTaken: clampedTime,
            speed: netSpeed,
            submittedAt: new Date()
          }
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

    const resultRow = {
      secretId: registration.secretId,
      name: registration.name,
      mobile: registration.mobile,
      grossSpeed,
      netSpeed,
      accuracy,
      wordAccuracy,
      mistakes,
      backspaces: verifiedBackspaces,
      totalWords,
      correctWords,
      incorrectWords,
      timeTaken: clampedTime,
      speed: netSpeed, // Legacy field retained for older clients
      speedScore: Math.round(speedScore * 100) / 100,
      accuracyScore: Math.round(accuracyScore * 100) / 100,
      efficiencyScore: Math.round(efficiencyScore * 100) / 100,
      completionScore: Math.round(completionScore * 100) / 100,
      finalScore: Math.round(finalScore * 100) / 100,
      submittedAt: new Date()
    };

    // Append atomically with $push + $inc rather than mutating and re-saving
    // the whole document. Reassigning competition.results made Mongoose emit a
    // full-array $set, so two submissions that loaded the document at the same
    // time each wrote back their own snapshot — the second silently erased the
    // first entrant's result (or failed with a VersionError *after* the
    // registration had already been marked as attempted, losing the attempt
    // entirely).
    await Competition.updateOne(
      { _id: competition._id },
      {
        $push: { results: resultRow },
        $inc: { totalParticipants: 1 }
      }
    );

    // Re-read and recompute ranks from the authoritative post-write state.
    const fresh = await Competition.findById(competition._id);
    const ranked = calculateRanks([...(fresh.results || [])]);

    // Persist only the rank field of each row, keyed by secretId, so this
    // update cannot clobber a result appended in between.
    await Promise.all(ranked.map((row) => Competition.updateOne(
      { _id: competition._id, 'results.secretId': row.secretId },
      { $set: { 'results.$.rank': row.rank } }
    )));

    const userResult = ranked.find(r => r.secretId === registration.secretId);
    const userRank = userResult ? userResult.rank : 'N/A';
    const totalParticipants = fresh.totalParticipants;

    res.status(StatusCodes.OK).json({
      success: true,
      message: 'Result submitted successfully',
      data: {
        grossSpeed,
        netSpeed,
        accuracy,
        wordAccuracy,
        mistakes,
        backspaces: verifiedBackspaces,
        totalWords,
        correctWords,
        incorrectWords,
        timeTaken: clampedTime,
        speedScore: Math.round(speedScore * 100) / 100,
        accuracyScore: Math.round(accuracyScore * 100) / 100,
        efficiencyScore: Math.round(efficiencyScore * 100) / 100,
        completionScore: Math.round(completionScore * 100) / 100,
        finalScore,
        rank: userRank,
        totalParticipants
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

// Admin: Get all registrations
const getAllRegistrations = async (req, res) => {
  try {
    const competition = await Competition.findOne({}).sort({ createdAt: -1 });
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
          title: competition.title,
          entryFee: competition.entryFee,
          maxSlots: competition.maxSlots,
          prizes: competition.prizes,
          totalRegistrations: competition.totalRegistrations,
          totalParticipants: competition.totalParticipants,
          status: competition.status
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

// Public: Get published competition results
const getPublicResults = async (req, res) => {
  try {
    console.log('getPublicResults called');
    const competition = await Competition.findOne({}).sort({ createdAt: -1 });
    if (!competition) {
      console.log('No competition found');
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'No competition found'
      });
    }
    
    console.log('Competition found:', {
      title: competition.title,
      resultsPublished: competition.resultsPublished,
      totalResults: competition.results?.length || 0
    });

    // Check if results are published
    if (!competition.resultsPublished) {
      return res.status(StatusCodes.FORBIDDEN).json({
        success: false,
        message: 'Results are not yet published'
      });
    }

    // Sort results by comprehensive final score (descending)
    const sortedResults = competition.results.sort((a, b) => {
      // Primary sort by final score
      if (b.finalScore !== a.finalScore) {
        return b.finalScore - a.finalScore;
      }
      // Secondary sort by net speed if final scores are equal
      if (b.netSpeed !== a.netSpeed) {
        return b.netSpeed - a.netSpeed;
      }
      // Tertiary sort by accuracy if speeds are equal
      return b.accuracy - a.accuracy;
    });

    // Assign ranks and prizes
    console.log('Processing results:', sortedResults.length);
    const resultsWithRanks = sortedResults.map((result, index) => {
      let rank = index + 1;
      let prize = 0;

      if (rank === 1) prize = competition.prizes?.first || 0;
      else if (rank === 2) prize = competition.prizes?.second || 0;
      else if (rank === 3) prize = competition.prizes?.third || 0;

      const processedResult = {
        rank,
        name: result.name,
        // Masked, not omitted: the leaderboard shows entrants their own row and
        // last-four is enough to recognise it. Returning the full number handed
        // every participant's phone number to any anonymous visitor of the
        // public results page.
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
        prize,
        submittedAt: result.submittedAt
      };
      
      console.log(`Result ${index + 1}:`, {
        name: processedResult.name,
        finalScore: processedResult.finalScore,
        speedScore: processedResult.speedScore,
        accuracyScore: processedResult.accuracyScore
      });
      
      return processedResult;
    });

    const responseData = {
      success: true,
      data: {
        competition: {
          title: competition.title || 'Weekly Competition',
          prizes: competition.prizes || { first: 0, second: 0, third: 0 },
          totalParticipants: competition.totalParticipants
        },
        results: resultsWithRanks
      }
    };
    
    console.log('Sending response with', resultsWithRanks.length, 'results');
    console.log('Sample result data:', resultsWithRanks[0]);
    
    res.status(StatusCodes.OK).json(responseData);
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error fetching results',
      error: publicError(error)
    });
  }
};

// Admin: Get competition results
const getCompetitionResults = async (req, res) => {
  try {
    const competition = await Competition.findOne({}).sort({ createdAt: -1 });
    if (!competition) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'No competition found'
      });
    }

    // Sort results by comprehensive final score (descending)
    const sortedResults = competition.results.sort((a, b) => {
      // Primary sort by final score
      if (b.finalScore !== a.finalScore) {
        return b.finalScore - a.finalScore;
      }
      // Secondary sort by net speed if final scores are equal
      if (b.netSpeed !== a.netSpeed) {
        return b.netSpeed - a.netSpeed;
      }
      // Tertiary sort by accuracy if speeds are equal
      return b.accuracy - a.accuracy;
    });

    // Assign ranks and prizes
    const resultsWithRanks = sortedResults.map((result, index) => {
      let rank = index + 1;
      let prize = 0;

      if (rank === 1) prize = competition.prizes.first;
      else if (rank === 2) prize = competition.prizes.second;
      else if (rank === 3) prize = competition.prizes.third;

      return {
        ...result.toObject(),
        rank,
        prize
      };
    });

    res.status(StatusCodes.OK).json({
      success: true,
      data: {
        competition: {
          title: competition.title,
          prizes: competition.prizes,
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
      status,
      forceActivate,
      resultsPublished
    } = req.body;

    let competition = await Competition.findOne({}).sort({ createdAt: -1 });
    
    // Validate minimum slots requirement when trying to activate competition
    // Allow force activation for testing purposes
    if (isCompetitionActive && competition && !forceActivate && competition.totalRegistrations < (minSlots || competition.minSlots)) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: `Cannot activate competition. Minimum ${minSlots || competition.minSlots} registrations required. Current registrations: ${competition.totalRegistrations}. Use forceActivate: true to bypass this check for testing.`
      });
    }
    
    if (!competition) {
      // Create new competition if none exists
      competition = new Competition({
        isRegistrationActive,
        isCompetitionActive,
        entryFee,
        maxSlots,
        minSlots,
        prizes,
        passage,
        status,
        resultsPublished: false
      });
    } else {
      // Update existing competition
      if (isRegistrationActive !== undefined) competition.isRegistrationActive = Boolean(isRegistrationActive);
      if (isCompetitionActive !== undefined) competition.isCompetitionActive = Boolean(isCompetitionActive);

      // Numeric settings are validated rather than assigned blind: a NaN here
      // silently corrupts the entry fee or slot count for the whole event.
      if (entryFee !== undefined) {
        const fee = Number(entryFee);
        if (!Number.isFinite(fee) || fee < 0) {
          return res.status(StatusCodes.BAD_REQUEST).json({ success: false, message: 'Entry fee must be a non-negative number' });
        }
        competition.entryFee = fee;
      }
      if (maxSlots !== undefined) {
        const slots = Number(maxSlots);
        if (!Number.isInteger(slots) || slots < 1) {
          return res.status(StatusCodes.BAD_REQUEST).json({ success: false, message: 'Max slots must be a positive whole number' });
        }
        competition.maxSlots = slots;
      }
      if (minSlots !== undefined) {
        const slots = Number(minSlots);
        if (!Number.isInteger(slots) || slots < 1) {
          return res.status(StatusCodes.BAD_REQUEST).json({ success: false, message: 'Min slots must be a positive whole number' });
        }
        competition.minSlots = slots;
      }

      // prizes was assigned straight from the body, so posting
      // { prizes: null } or { prizes: {} } silently voided every prize amount.
      if (prizes !== undefined) {
        if (!prizes || typeof prizes !== 'object' || Array.isArray(prizes)) {
          return res.status(StatusCodes.BAD_REQUEST).json({ success: false, message: 'Prizes must be an object with first, second and third amounts' });
        }
        const next = { ...(competition.prizes ? competition.prizes.toObject?.() ?? competition.prizes : {}) };
        for (const place of ['first', 'second', 'third']) {
          if (prizes[place] === undefined) continue;
          const amount = Number(prizes[place]);
          if (!Number.isFinite(amount) || amount < 0) {
            return res.status(StatusCodes.BAD_REQUEST).json({ success: false, message: `Prize for ${place} place must be a non-negative number` });
          }
          next[place] = amount;
        }
        competition.prizes = next;
      }

      // Only overwrite the passage with real content. An admin screen that
      // loaded before its token was available would post passage:'' and wipe
      // the live competition text.
      if (typeof passage === 'string' && passage.trim().length > 0) {
        competition.passage = passage;
      }

      if (status !== undefined) competition.status = status;
      if (resultsPublished !== undefined) competition.resultsPublished = Boolean(resultsPublished);
    }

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
    
    console.log('Deleting all registrations and results from competition:', competition._id);
    console.log('Deleted registrations count:', result.deletedCount);
    console.log('Results array length before deletion:', competition.results.length);
    console.log('Competition object before save:', {
      _id: competition._id,
      resultsLength: competition.results.length,
      totalRegistrations: competition.totalRegistrations,
      totalParticipants: competition.totalParticipants,
      resultsPublished: competition.resultsPublished
    });
    
    await competition.save();
    
    console.log('Registrations and results deleted successfully. New results array length:', competition.results.length);
    console.log('Competition object after save:', {
      _id: competition._id,
      resultsLength: competition.results.length,
      totalRegistrations: competition.totalRegistrations,
      totalParticipants: competition.totalParticipants,
      resultsPublished: competition.resultsPublished
        });

    // Verify deletion was successful
    const verification = await Competition.findById(competition._id);
    console.log('Verification after deletion (deleteAllRegistrations):', {
      _id: verification._id,
      resultsLength: verification.results.length,
      totalRegistrations: verification.totalRegistrations,
      totalParticipants: verification.totalParticipants,
      resultsPublished: verification.resultsPublished
    });
    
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
          attemptedAt: 1
        },
        $set: { hasAttempted: false }
      }
    );

    // Clear all results from competition and reset counters
    competition.results = [];
    competition.totalParticipants = 0;
    competition.resultsPublished = false;
    
    console.log('Deleting all results from competition:', competition._id);
    console.log('Results array length before deletion:', competition.results.length);
    console.log('Competition object before save:', {
      _id: competition._id,
      resultsLength: competition.results.length,
      totalParticipants: competition.totalParticipants,
      resultsPublished: competition.resultsPublished
    });
    
    await competition.save();
    
    console.log('Results deleted successfully. New results array length:', competition.results.length);
    console.log('Competition object after save:', {
      _id: competition._id,
      resultsLength: competition.results.length,
      totalParticipants: competition.totalParticipants,
      resultsPublished: competition.resultsPublished
    });
    
    // Verify deletion was successful
    const verification = await Competition.findById(competition._id);
    console.log('Verification after deletion (deleteAllResults):', {
      _id: verification._id,
      resultsLength: verification.results.length,
      totalParticipants: verification.totalParticipants,
      resultsPublished: verification.resultsPublished
    });
    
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
    console.log('unpublishResults: Request received');
    
    const competition = await Competition.findOne({}).sort({ createdAt: -1 });
    if (!competition) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'No competition found'
      });
    }

    console.log('unpublishResults: Found competition:', {
      _id: competition._id,
      resultsPublished: competition.resultsPublished
    });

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

    console.log('unpublishResults: Results unpublished successfully');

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

// Admin: Download results as PDF
const downloadResultsPDF = async (req, res) => {
  try {
    const competition = await Competition.findOne({}).sort({ createdAt: -1 });
    if (!competition) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'No competition found'
      });
    }

    // Use competition.results (already has scores) — sort by finalScore desc
    const sortedResults = [...(competition.results || [])].sort((a, b) => {
      if (b.finalScore !== a.finalScore) return b.finalScore - a.finalScore;
      if (b.netSpeed !== a.netSpeed) return b.netSpeed - a.netSpeed;
      return b.accuracy - a.accuracy;
    });

    if (sortedResults.length === 0) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'No results to download'
      });
    }

    // Assign rank + prize
    const resultsWithRanks = sortedResults.map((r, i) => ({
      rank: i + 1,
      name: r.name || '',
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
      prize: i === 0 ? competition.prizes.first
           : i === 1 ? competition.prizes.second
           : i === 2 ? competition.prizes.third
           : 0,
      submittedAt: r.submittedAt ? new Date(r.submittedAt).toLocaleDateString('en-IN') : '-'
    }));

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
       .text(`Generated: ${new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}  |  Total Participants: ${resultsWithRanks.length}  |  Prizes: 1st Rs.${competition.prizes.first}  2nd Rs.${competition.prizes.second}  3rd Rs.${competition.prizes.third}`,
         L, 44, { align: 'center', width: PAGE_W - L * 2 });

    // ── Table ──
    const tY = 80;
    const cols = [
      { label: 'Rank',       w: 38,  key: 'rank',            fmt: v => v },
      { label: 'Name',       w: 90,  key: 'name',            fmt: v => v.length > 14 ? v.substring(0, 13) + '...' : v },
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
  submitCompetitionResult,
  getPublicResults,
  getAllRegistrations,
  getCompetitionResults,
  updateCompetitionSettings,
  deleteAllRegistrations,
  deleteAllResults,
  publishResults,
  unpublishResults,
  downloadResultsPDF
};

