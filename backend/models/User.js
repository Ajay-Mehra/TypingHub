const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a name'],
    trim: true,
    maxlength: [50, 'Name cannot be more than 50 characters']
  },
  // Optional at the schema level: the registration flow explicitly supports
  // signing up with a mobile number instead. This was `required: true`, so
  // every mobile-only registration failed validation and surfaced to the user
  // as an opaque HTTP 500 "Server error". Uniqueness is enforced by the partial
  // index below, which correctly ignores users who have no email.
  email: {
    type: String,
    required: false,
    lowercase: true,
    trim: true,
    match: [
      /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
      'Please provide a valid email'
    ]
  },
  mobile: {
    type: String,
    trim: true
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    minlength: [8, 'Password must be at least 8 characters'],
    // Never ship the hash to a caller by accident: any query that returns a
    // whole User document (dashboards, admin listings, populate()) previously
    // included it unless the caller remembered .select('-password').
    select: false
  },
  avatar: {
    type: String,
    default: ''
  },
  role: {
    type: String,
    enum: ['user', 'premium'],
    default: 'user'
  },
  // Credential-recovery material. All select:false so it never rides along in
  // a profile/admin response — leaking a live reset token or OTP is equivalent
  // to leaking the password itself.
  resetPasswordToken: {
    type: String,
    select: false
  },
  resetPasswordExpires: {
    type: Date,
    select: false
  },
  // OTP fields for password reset. `otp` holds a SHA-256 hash, not the code.
  otp: {
    type: String,
    select: false
  },
  otpExpires: {
    type: Date,
    select: false
  },
  // Failed verification attempts against the current OTP.
  otpAttempts: {
    type: Number,
    default: 0,
    select: false
  },
  otpVerified: {
    type: Boolean,
    default: false
  },
  stats: {
    totalCourses: {
      type: Number,
      default: 0
    },
    purchasedCourses: {
      type: Number,
      default: 0
    },
    typingAccuracy: {
      type: Number,
      default: 0
    },
    mockTestsTaken: {
      type: Number,
      default: 0
    },
    dailyStreak: {
      type: Number,
      default: 0
    }
  },
  achievements: [{
    name: String,
    description: String,
    date: {
      type: Date,
      default: Date.now
    }
  }],
  // Legacy id-only entitlement list. Kept for backwards compatibility with
  // existing records and the /purchased-courses response shape.
  purchasedCourses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course', default: [] }],

  // Entitlements with an expiry derived from Course.validityMonths at purchase
  // time. validityMonths was previously stored on the course but never applied,
  // so every purchase granted access forever.
  courseEntitlements: [{
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    purchasedAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, default: null },
    razorpayPaymentId: { type: String, default: null },
    amountPaid: { type: Number, default: 0 },
    grantedBy: { type: mongoose.Schema.Types.ObjectId, default: null },
    grantedByEmail: { type: String, default: null },
    grantNote: { type: String, default: null, maxlength: 200 },
    grantedAt: { type: Date, default: null }
  }],
  lastLogin: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  typingStats: {
    averageSpeed: {
      type: Number,
      default: 0
    },
    averageAccuracy: {
      type: Number,
      default: 0
    },
    testsCompleted: {
      type: Number,
      default: 0
    },
    bestSpeed: {
      type: Number,
      default: 0
    }
  },
  refreshTokenHash: {
    type: String,
    default: null
  },
  // true once the owner has proved control of the email (Google sign-in or an
  // emailed OTP); false for a password sign-up nobody has verified yet. No
  // default: accounts created before this field existed stay undefined.
  isEmailVerified: {
    type: Boolean
  },
  tokenVersion: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Hash password before saving
const BCRYPT_ROUNDS = Math.min(15, Math.max(10, Number(process.env.BCRYPT_ROUNDS) || 12));

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();

  try {
    const salt = await bcrypt.genSalt(BCRYPT_ROUNDS);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Update lastLogin before saving
userSchema.pre('save', function(next) {
  if (this.isNew) {
    this.lastLogin = new Date();
  }
  next();
});

// Mobile numbers are treated as a login identifier and are used by
// orderController.getMyOrders to attach guest orders to an account, but the
// field had no unique constraint — so two accounts could claim the same number
// and one could see the other's guest orders.
//
// Partial index: Google-created accounts store an empty mobile, and `$gt: ''`
// keeps those (and nulls) out of the uniqueness check.
userSchema.index(
  { mobile: 1 },
  { unique: true, partialFilterExpression: { mobile: { $gt: '' } } }
);

// Unique email, but only among users who actually have one — a plain
// `unique: true` on an optional field rejects the second user with no email.
userSchema.index(
  { email: 1 },
  { unique: true, partialFilterExpression: { email: { $gt: '' } } }
);

// An account must be reachable by at least one identifier, since both are
// individually optional and both can be used to sign in.
userSchema.pre('validate', function (next) {
  const hasEmail = Boolean(this.email && String(this.email).trim());
  const hasMobile = Boolean(this.mobile && String(this.mobile).trim());
  if (!hasEmail && !hasMobile) {
    return next(new Error('Either an email address or a mobile number is required'));
  }
  next();
});

// OTPs and reset tokens are short-lived; this lets Mongo find the live ones
// without scanning, and makes expiry sweeps cheap.
userSchema.index({ otpExpires: 1 }, { sparse: true });
userSchema.index({ resetPasswordExpires: 1 }, { sparse: true });

const User = mongoose.model('User', userSchema);

// Surface index build failures loudly. A duplicate-key failure here means real
// duplicate mobile numbers already exist and must be merged by hand.
User.on('index', (err) => {
  if (err) console.error('[User] index build failed:', err.message);
});

module.exports = User; 