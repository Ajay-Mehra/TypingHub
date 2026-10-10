const mongoose = require('mongoose');

const competitionSchema = new mongoose.Schema({
  // Competition Configuration
  isRegistrationActive: {
    type: Boolean,
    default: false
  },
  isCompetitionActive: {
    type: Boolean,
    default: false
  },
  entryFee: {
    type: Number,
    default: 10,
    min: 0
  },
  maxSlots: {
    type: Number,
    default: 100,
    min: 1
  },
  minSlots: {
    type: Number,
    default: 10,
    min: 1
  },
  prizes: {
    first: {
      type: Number,
      default: 100,
      min: 0
    },
    second: {
      type: Number,
      default: 50,
      min: 0
    },
    third: {
      type: Number,
      default: 25,
      min: 0
    }
  },
  
  // Competition Details
  title: {
    type: String,
    default: 'TypingHub Weekly Competition'
  },
  description: {
    type: String,
    default: 'Weekly typing competition for all users'
  },
  // No usable default: a competition must not start until an administrator
  // has set its passage (enforced in competitionController). Older documents
  // may still hold the former placeholder text, which is treated as unset.
  passage: {
    type: String,
    default: ''
  },
  // Upper bound on a single attempt, in seconds. The server clamps the
  // client-reported elapsed time to this so a forged short duration cannot
  // inflate words-per-minute.
  durationSeconds: {
    type: Number,
    default: 600,
    min: 30,
    max: 7200
  },
  // Informational schedule shown to entrants; the admin switches below are
  // what actually open registration and the test.
  startDate: {
    type: Date
  },
  endDate: {
    type: Date
  },
  // Set when an administrator starts a new competition. Archived documents
  // keep their registrations and results for later reference.
  archivedAt: {
    type: Date
  },
  cancelledAt: {
    type: Date
  },
  // Paid entries that were refunded because no seat could be given (slots
  // filled, registration closed, duplicate mobile) or the event was cancelled.
  refunds: [{
    paymentId: { type: String, required: true },
    refundId: { type: String },
    amount: { type: Number, default: 0 },
    reason: { type: String },
    status: { type: String, enum: ['processed', 'pending', 'failed'], default: 'pending' },
    error: { type: String },
    mobile: { type: String },
    name: { type: String },
    createdAt: { type: Date, default: Date.now }
  }],
  
  // Competition Status
  status: {
    type: String,
    enum: ['upcoming', 'registration', 'live', 'completed', 'cancelled'],
    default: 'upcoming'
  },
  resultsPublished: {
    type: Boolean,
    default: false
  },
  
  // Results
  results: [{
    secretId: {
      type: String,
      required: true
    },
    name: {
      type: String,
      required: true
    },
    mobile: {
      type: String,
      required: true
    },
    // Raw Metrics
    grossSpeed: {
      type: Number,
      required: true
    },
    netSpeed: {
      type: Number,
      required: true
    },
    accuracy: {
      type: Number,
      required: true
    },
    wordAccuracy: {
      type: Number,
      required: true
    },
    mistakes: {
      type: Number,
      default: 0
    },
    backspaces: {
      type: Number,
      default: 0
    },
    totalWords: {
      type: Number,
      default: 0
    },
    correctWords: {
      type: Number,
      default: 0
    },
    incorrectWords: {
      type: Number,
      default: 0
    },
    timeTaken: {
      type: Number,
      required: true
    },
    // Calculated Scores
    speedScore: {
      type: Number,
      default: 0
    },
    accuracyScore: {
      type: Number,
      default: 0
    },
    efficiencyScore: {
      type: Number,
      default: 0
    },
    completionScore: {
      type: Number,
      default: 0
    },
    finalScore: {
      type: Number,
      default: 0
    },
    // Scoring version 2 (Oct 2026). Absent on older rows, which keep the
    // scores they were ranked with. grossSpeed/netSpeed above are over the
    // ranking window: the full duration unless the passage was finished.
    scoringVersion: { type: Number },
    passageFinished: { type: Boolean },
    rankingSeconds: { type: Number },
    mistakesPer100: { type: Number },
    actualGrossSpeed: { type: Number },
    actualNetSpeed: { type: Number },
    // Soft review signals (never shown publicly), e.g. 'speed-above-120-wpm'.
    flags: { type: [String], default: undefined },
    // Legacy field for backward compatibility
    speed: {
      type: Number,
      required: true
    },
    rank: {
      type: Number
    },
    prize: {
      type: Number,
      default: 0
    },
    submittedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Statistics
  totalRegistrations: {
    type: Number,
    default: 0
  },
  totalParticipants: {
    type: Number,
    default: 0
  },
  
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for better query performance
competitionSchema.index({ status: 1, startDate: 1 });
competitionSchema.index({ 'results.secretId': 1 });

const Competition = mongoose.model('Competition', competitionSchema);

module.exports = Competition;

