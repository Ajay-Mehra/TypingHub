const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  // select:false so the hash never rides along on documents returned by
  // verifyAdmin, dashboard listings, or any findById that forgets to exclude it.
  password: { type: String, required: true, select: false },
  name: { type: String, required: true },
  phone: { type: String, default: '' },
  address: { type: String, default: '' },
  // Optional leftover from the old self-register flow. New operators are
  // created by Super Admin with email + password only, so this must not be
  // required. sparse unique: missing values do not collide.
  aadharNumber: { type: String, unique: true, sparse: true, select: false },
  aadharImage: { type: String, default: '' },
  departments: {
    type: [{
      type: String,
      enum: [
        'passage-management',
        'exam-competition',
        'content-products',
        'courses-coupons',
        'ads-news'
      ]
    }],
    default: []
  },
  lastSeenAt: { type: Date },

  // Password-reset material. These were previously assigned in
  // authController.forgotPassword but were NOT declared on the schema, so
  // Mongoose strict mode silently discarded them and admin password reset
  // could never succeed.
  resetPasswordToken: { type: String, select: false },
  resetPasswordExpires: { type: Date, select: false },
  isApproved: { type: Boolean, default: false },
  registrationDate: { type: Date, default: Date.now },
  isDefaultAdmin: { type: Boolean, required: true, default: false },
  role: { 
    type: String, 
    enum: ['super_admin', 'sub_admin'],
    default: 'sub_admin'
  },
  tokenVersion: {
    type: Number,
    default: 0
  },
  refreshTokenHash: {
    type: String,
    default: null
  },
  lastLogin: {
    type: Date
  },
  loginAttempts: {
    type: Number,
    default: 0
  },
  lockUntil: {
    type: Date
  }
});

// Add method to increment failed login attempts
adminSchema.methods.incrementLoginAttempts = async function() {
  // Reset if lock has expired
  if (this.lockUntil && this.lockUntil < Date.now()) {
    return this.updateOne({
      $set: {
        loginAttempts: 1
      },
      $unset: {
        lockUntil: 1
      }
    });
  }

  // Otherwise increment
  const updates = { $inc: { loginAttempts: 1 } };
  
  // Lock the account if we've reached max attempts and haven't locked it yet
  if (this.loginAttempts + 1 >= 5 && !this.lockUntil) {
    updates.$set = {
      lockUntil: Date.now() + 15 * 60 * 1000 // 15 minutes
    };
  }
  
  return this.updateOne(updates);
};

// Reset login attempts
adminSchema.methods.resetLoginAttempts = function() {
  return this.updateOne({
    $set: { loginAttempts: 0 },
    $unset: { lockUntil: 1 }
  });
};

module.exports = mongoose.model('Admin', adminSchema);