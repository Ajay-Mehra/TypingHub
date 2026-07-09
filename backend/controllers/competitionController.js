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
      resultsPublished: competition.resultsPublished || false,
      passage: competition.passage || '' // Added passage to response
    };
    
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
      error: error.message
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

    if (competition.entryFee > 0) {
      if (!paymentId || !paymentAmount) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: 'Payment details required for paid competition'
        });
      }
      if (paymentAmount !== competition.entryFee) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: `Payment amount must be ₹${competition.entryFee}`
        });
      }
    }

    const registrationData = {
      name,
      mobile,
      competitionId: competition._id,
      paymentId: paymentId || 'FREE_COMPETITION',
      paymentAmount: paymentAmount || 0,
      paymentStatus: competition.entryFee > 0 ? 'completed' : 'free'
    };

    const registration = new CompetitionRegistration(registrationData);
    await registration.save();

    competition.totalRegistrations += 1;
    await competition.save();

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

    if (!registration) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Invalid secret ID'
      });
    }

    // Check if already attempted
    if (registration.hasAttempted) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'You have already attempted this competition'
      });
    }

    // Check if name matches
    if (registration.name.toLowerCase() !== name.toLowerCase()) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Name does not match with registration'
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
      error: error.message
    });
  }
};

// Submit competition result
const submitCompetitionResult = async (req, res) => {
  try {
    console.log('Competition result submission request:', req.body);
    
    const { 
      secretId, 
      name, // Add name field
      grossSpeed, 
      netSpeed, 
      accuracy, 
      wordAccuracy,
      mistakes, 
      backspaces, 
      totalWords, 
      correctWords, 
      incorrectWords, 
      timeTaken 
    } = req.body;

    // Validate input
    console.log('Validation check:', { secretId, name, netSpeed, accuracy, timeTaken });
    console.log('Data types:', { 
      secretId: typeof secretId, 
      name: typeof name,
      netSpeed: typeof netSpeed, 
      accuracy: typeof accuracy, 
      timeTaken: typeof timeTaken 
    });
    
    if (!secretId || !name || netSpeed === undefined || accuracy === undefined || timeTaken === undefined) {
      console.log('Validation failed: missing required fields');
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }
    
    // Validate data types and ranges
    if (typeof netSpeed !== 'number' || netSpeed < 0) {
      console.log('Validation failed: invalid netSpeed:', netSpeed);
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Invalid net speed value'
      });
    }
    
    if (typeof accuracy !== 'number' || accuracy < 0 || accuracy > 100) {
      console.log('Validation failed: invalid accuracy:', accuracy);
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Invalid accuracy value (must be 0-100)'
      });
    }
    
    if (typeof timeTaken !== 'number' || timeTaken < 0) {
      console.log('Validation failed: invalid timeTaken:', timeTaken);
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Invalid time taken value'
      });
    }
    
    // Allow 0 values for optional fields
    console.log('Allowing 0 values for:', { mistakes, backspaces, totalWords, correctWords, incorrectWords });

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
        message: 'Invalid secret ID'
      });
    }

    // Check if already attempted
    if (registration.hasAttempted) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'You have already submitted your result'
      });
    }

    // Check if name matches
    if (registration.name.toLowerCase() !== name.toLowerCase()) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Name does not match with registration'
      });
    }

    // Calculate comprehensive scores with advanced ranking algorithm
    console.log('Calculating scores for:', {
      grossSpeed, netSpeed, accuracy, mistakes, backspaces, 
      totalWords, correctWords, incorrectWords, timeTaken
    });
    
    // 1. SPEED SCORE (40% weight)
    const speedScore = calculateSpeedScore(grossSpeed, netSpeed, timeTaken);
    console.log('Speed score calculated:', speedScore);
    
    // 2. ACCURACY SCORE (30% weight) 
    const accuracyScore = calculateAccuracyScore(accuracy, mistakes, backspaces, totalWords);
    console.log('Accuracy score calculated:', accuracyScore);
    
    // 3. EFFICIENCY SCORE (20% weight)
    const efficiencyScore = calculateEfficiencyScore(mistakes, backspaces, totalWords, correctWords);
    console.log('Efficiency score calculated:', efficiencyScore);
    
    // 4. COMPLETION SCORE (10% weight)
    const completionScore = calculateCompletionScore(totalWords, timeTaken, 150);
    console.log('Completion score calculated:', completionScore);
    
    // Calculate final weighted score
    const finalScore = Math.round(
      (speedScore * 0.4) + (accuracyScore * 0.3) + (efficiencyScore * 0.2) + (completionScore * 0.1)
    );
    
    console.log('Calculated scores:', {
      speedScore: Math.round(speedScore * 100) / 100,
      accuracyScore: Math.round(accuracyScore * 100) / 100,
      efficiencyScore: Math.round(efficiencyScore * 100) / 100,
      completionScore: Math.round(completionScore * 100) / 100,
      finalScore
    });
    
    console.log('Score calculation breakdown:', {
      speedScoreContribution: speedScore * 0.4,
      accuracyScoreContribution: accuracyScore * 0.3,
      efficiencyScoreContribution: efficiencyScore * 0.2,
      completionScoreContribution: completionScore * 0.1,
      finalScoreCalculation: (speedScore * 0.4) + (accuracyScore * 0.3) + (efficiencyScore * 0.2) + (completionScore * 0.1)
    });

    // Update registration with comprehensive result
    registration.hasAttempted = true;
    registration.testResult = {
      grossSpeed: grossSpeed || netSpeed,
      netSpeed,
      accuracy,
      wordAccuracy: wordAccuracy || accuracy,
      mistakes: mistakes || 0,
      backspaces: backspaces || 0,
      totalWords: totalWords || 0,
      correctWords: correctWords || 0,
      incorrectWords: incorrectWords || 0,
      timeTaken,
      speed: netSpeed, // Add the required speed field
      submittedAt: new Date()
    };
    registration.attemptedAt = new Date();

    console.log('Saving registration with result:', registration.testResult);
    try {
    await registration.save();
      console.log('Registration saved successfully');
    } catch (saveError) {
      console.error('Error saving registration:', saveError);
      throw saveError;
    }

    // Add comprehensive result to competition
    console.log('Adding result to competition:', {
      secretId: registration.secretId,
      netSpeed,
      accuracy,
      timeTaken
    });
    competition.results.push({
      secretId: registration.secretId,
      name: registration.name,
      mobile: registration.mobile,
      grossSpeed: grossSpeed || netSpeed,
      netSpeed,
      accuracy,
      wordAccuracy: wordAccuracy || accuracy,
      mistakes: mistakes || 0,
      backspaces: backspaces || 0,
      totalWords: totalWords || 0,
      correctWords: correctWords || 0,
      incorrectWords: incorrectWords || 0,
      timeTaken,
      speed: netSpeed, // Add the required speed field
      speedScore: Math.round(speedScore * 100) / 100,
      accuracyScore: Math.round(accuracyScore * 100) / 100,
      efficiencyScore: Math.round(efficiencyScore * 100) / 100,
      completionScore: Math.round(completionScore * 100) / 100,
      finalScore: Math.round(finalScore * 100) / 100,
      submittedAt: new Date()
    });

    competition.totalParticipants += 1;
    
    // Calculate and assign ranks to all participants
    const rankedResults = calculateRanks([...competition.results]); // Create a copy to avoid mutation
    competition.results = rankedResults;
    
    console.log('Saving competition with updated results and ranks');
    try {
    await competition.save();
      console.log('Competition saved successfully with ranks');
    } catch (saveError) {
      console.error('Error saving competition:', saveError);
      throw saveError;
    }

    // Find the current user's rank
    const userResult = competition.results.find(r => r.secretId === secretId);
    const userRank = userResult ? userResult.rank : 'N/A';
    
    console.log('User result found:', userResult);
    console.log('User rank assigned:', userRank);
    console.log('All results with ranks:', competition.results.map(r => ({ 
      secretId: r.secretId, 
      name: r.name, 
      rank: r.rank, 
      finalScore: r.finalScore 
    })));
    
    // Prepare response data
    const responseData = {
        grossSpeed: grossSpeed || netSpeed,
        netSpeed,
        accuracy,
        wordAccuracy: wordAccuracy || accuracy,
        mistakes: mistakes || 0,
        backspaces: backspaces || 0,
        totalWords: totalWords || 0,
        correctWords: correctWords || 0,
        incorrectWords: incorrectWords || 0,
        timeTaken,
      speedScore: Math.round(speedScore * 100) / 100,
      accuracyScore: Math.round(accuracyScore * 100) / 100,
      efficiencyScore: Math.round(efficiencyScore * 100) / 100,
      completionScore: Math.round(completionScore * 100) / 100,
      finalScore,
      rank: userRank,
      totalParticipants: competition.totalParticipants
    };
    
    console.log('Sending response data:', responseData);
    console.log('Response data types:', {
      speedScore: typeof responseData.speedScore,
      accuracyScore: typeof responseData.accuracyScore,
      efficiencyScore: typeof responseData.efficiencyScore,
      completionScore: typeof responseData.completionScore,
      finalScore: typeof responseData.finalScore,
      rank: typeof responseData.rank
    });
    
    res.status(StatusCodes.OK).json({
      success: true,
      message: 'Result submitted successfully',
      data: responseData
    });
  } catch (error) {
    console.error('Error in submitCompetitionResult:', error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error submitting result',
      error: error.message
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
      error: error.message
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
        mobile: result.mobile,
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
      error: error.message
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
      error: error.message
    });
  }
};

// Admin: Update competition settings
const updateCompetitionSettings = async (req, res) => {
  try {
    console.log('updateCompetitionSettings: Request received');
    console.log('updateCompetitionSettings: Request body:', req.body);
    console.log('updateCompetitionSettings: Request headers:', req.headers);
    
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
    
    console.log('updateCompetitionSettings: Found competition:', {
      _id: competition?._id,
      resultsPublished: competition?.resultsPublished,
      isRegistrationActive: competition?.isRegistrationActive,
      isCompetitionActive: competition?.isCompetitionActive
    });
    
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
      console.log('updateCompetitionSettings: Updating existing competition');
      if (isRegistrationActive !== undefined) {
        console.log('Updating isRegistrationActive from', competition.isRegistrationActive, 'to', isRegistrationActive);
        competition.isRegistrationActive = isRegistrationActive;
      }
      if (isCompetitionActive !== undefined) {
        console.log('Updating isCompetitionActive from', competition.isCompetitionActive, 'to', isCompetitionActive);
        competition.isCompetitionActive = isCompetitionActive;
      }
      if (entryFee !== undefined) competition.entryFee = entryFee;
      if (maxSlots !== undefined) competition.maxSlots = maxSlots;
      if (minSlots !== undefined) competition.minSlots = minSlots;
      if (prizes !== undefined) competition.prizes = prizes;
      if (passage !== undefined) competition.passage = passage;
      if (status !== undefined) competition.status = status;
      if (resultsPublished !== undefined) {
        console.log('Updating resultsPublished from', competition.resultsPublished, 'to', resultsPublished);
        competition.resultsPublished = resultsPublished;
      }
    }

    await competition.save();
    
    console.log('updateCompetitionSettings: Competition saved successfully');
    console.log('updateCompetitionSettings: Final resultsPublished value:', competition.resultsPublished);

    res.status(StatusCodes.OK).json({
      success: true,
      message: 'Competition settings updated successfully',
      data: competition
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error updating competition settings',
      error: error.message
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
      error: error.message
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
      error: error.message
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
      error: error.message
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
      error: error.message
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
      error: error.message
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

