const mongoose = require('mongoose');
const crypto = require('crypto');

const competitionRegistrationSchema = new mongoose.Schema({
  // User Information
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [50, 'Name cannot be more than 50 characters']
  },
  mobile: {
    type: String,
    required: [true, 'Mobile number is required'],
    trim: true,
    match: [/^[6-9]\d{9}$/, 'Please provide a valid mobile number']
  },
  
  // Competition Details
  competitionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Competition',
    required: true
  },
  
  // Secret ID for competition entry
  secretId: {
    type: String,
    required: false,
    unique: true
  },

  // Payment Information.
  // null for free competitions — a sentinel string would collide with the
  // unique index that stops one payment being reused for several seats.
  paymentId: {
    type: String,
    required: false,
    default: null
  },
  paymentAmount: {
    type: Number,
    required: false, // Optional for free competitions
    default: 0
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded', 'free'],
    default: 'pending'
  },
  
  // Competition Status
  hasAttempted: {
    type: Boolean,
    default: false
  },
  testResult: {
    // Raw Metrics
    grossSpeed: {
      type: Number,
      default: 0
    },
    netSpeed: {
      type: Number,
      default: 0
    },
    accuracy: {
      type: Number,
      default: 0
    },
    wordAccuracy: {
      type: Number,
      default: 0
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
      default: 0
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
    // Scoring version 2 fields (see utils/competitionRules.js).
    scoringVersion: { type: Number },
    passageFinished: { type: Boolean },
    rankingSeconds: { type: Number },
    mistakesPer100: { type: Number },
    actualGrossSpeed: { type: Number },
    actualNetSpeed: { type: Number },
    flags: { type: [String], default: undefined },
    // Legacy field for backward compatibility
    speed: {
      type: Number,
      default: 0
    },
    submittedAt: {
      type: Date
    }
  },
  
  // Ranking
  rank: {
    type: Number
  },
  prize: {
    type: Number,
    default: 0
  },
  
  // Timestamps
  registeredAt: {
    type: Date,
    default: Date.now
  },
  attemptedAt: {
    type: Date
  },
  // Server clock for the single attempt: set on the first successful start
  // and never reset, so re-joining resumes the same countdown.
  startedAt: {
    type: Date
  },
  // Duration in force when the attempt started, so a later settings change
  // cannot lengthen or shorten an attempt already under way.
  attemptDurationSeconds: {
    type: Number
  },
  // Random token issued by /start for this attempt and required by
  // /submit-result, so a submission is tied to the attempt the server
  // started (a captured request cannot be replayed into a later attempt after
  // an administrator resets results). Never sent in admin listings.
  attemptToken: {
    type: String
  },
  // Refused or suspicious submissions, kept for an administrator to review.
  reviewLog: {
    type: [{
      _id: false,
      code: String,
      detail: String,
      at: { type: Date, default: Date.now }
    }],
    default: undefined
  },
  refundId: {
    type: String
  },
  refundError: {
    type: String
  }
}, {
  timestamps: true,
  toJSON: {
    transform(doc, ret) {
      delete ret.attemptToken;
      return ret;
    }
  }
});

// Indexes for better query performance
competitionRegistrationSchema.index({ competitionId: 1, hasAttempted: 1 });

// Unique, not just indexed: the duplicate-registration check was a read
// followed by a write, so two concurrent requests could both pass it. The
// database now rejects the second one outright.
competitionRegistrationSchema.index({ mobile: 1, competitionId: 1 }, { unique: true });

// One captured payment settles at most one registration. Free entries carry a
// null paymentId and are excluded from the index ($type only matches strings;
// partial filter expressions do not support $ne).
competitionRegistrationSchema.index(
  { paymentId: 1 },
  { unique: true, partialFilterExpression: { paymentId: { $type: 'string' } } }
);

// Generate unique Secret ID
competitionRegistrationSchema.pre('save', async function(next) {
  if (this.isNew && !this.secretId) {
    try {
      this.secretId = await generateSecretId();
    } catch (error) {
      console.error('Error generating secretId:', error);
      return next(error);
    }
  }
  next();
});

// Alphabet without look-alike characters (0/O, 1/I/L) so the code stays easy to
// read aloud and retype while remaining hard to guess.
const SECRET_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const SECRET_LENGTH = 10;

const randomSecretBody = () => {
  // crypto, not Math.random: the secret ID is the ONLY credential that lets
  // someone enter the competition and submit a result under a registrant's
  // name, so it must be unpredictable.
  const bytes = crypto.randomBytes(SECRET_LENGTH);
  let out = '';
  for (let i = 0; i < SECRET_LENGTH; i++) {
    out += SECRET_ALPHABET[bytes[i] % SECRET_ALPHABET.length];
  }
  return out;
};

/**
 * Builds a unique secret ID.
 *
 * The previous implementation drew a 4-digit Math.random number, giving only
 * 9,000 possible codes across a whole year — brute-forceable in seconds — and
 * recursed unboundedly once they were exhausted, overflowing the stack. This
 * version has ~31^10 possibilities and gives up after a bounded number of
 * attempts instead of recursing forever.
 */
async function generateSecretId() {
  const year = new Date().getFullYear();
  const Model = mongoose.model('CompetitionRegistration');

  for (let attempt = 0; attempt < 5; attempt++) {
    const secretId = `TH${year}-${randomSecretBody()}`;
    const existing = await Model.exists({ secretId });
    if (!existing) return secretId;
  }

  throw new Error('Could not allocate a unique competition secret ID');
}

const CompetitionRegistration = mongoose.model('CompetitionRegistration', competitionRegistrationSchema);

module.exports = CompetitionRegistration;



