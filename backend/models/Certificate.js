const mongoose = require('mongoose');
const crypto = require('crypto');

const certificateSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true
  },
  userName: {
    type: String,
    required: true
  },
  sourceAttemptId: {type:String},
  criteria: {version:Number,minWpm:Number,minAccuracy:Number,minWords:Number,stageSeconds:Number},
  fatherName: {
    type: String,
    required: true
  },
  // The candidate chooses S/o, D/o, W/o or C/o. This path did not exist, so
  // Mongoose strict mode silently discarded the submitted value and every
  // certificate was rendered and returned as "S/o".
  relationType: {
    type: String,
    enum: ['S/o', 'D/o', 'W/o', 'C/o'],
    default: 'S/o'
  },
  mobileNumber: {
    type: String,
    default: ''
  },
  email: {
    type: String,
    default: ''
  },
  certificateId: {
    type: String,
    required: true,
    unique: true
  },
  typingSpeed: {
    type: Number,
    required: true
  },
  accuracy: {
    type: Number,
    required: true
  },
  testDate: {
    type: Date,
    default: Date.now
  },
  verificationCode: {
    type: String,
    required: true,
    unique: true
  },
  testResults: [{
    testNumber: Number,
    wpm: Number,
    accuracy: Number,
    errors: Number
  }],
  certificateType: {
    type: String,
    enum: ['typing_test', 'course_completion'],
    default: 'typing_test'
  },
  courseId: {
    type: String,
    default: null
  },
  courseName: {
    type: String,
    default: 'Complete Touch Typing Course'
  },
  totalModules: {
    type: Number,
    default: 30
  },
  downloadCount: {
    type: Number,
    default: 0
  },
  certificateUrl: {
    type: String
  },
  // Course certificates only: when a better server-scored Level 30 pass
  // re-issues the certificate, its id and verification code stay the same and
  // the numbers it carried before are kept here (newest last), so a copy
  // printed earlier still verifies.
  revisions: {
    type: [new mongoose.Schema({
      typingSpeed: Number,
      accuracy: Number,
      testDate: Date,
      replacedAt: Date
    }, { _id: false })],
    default: undefined
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Last-resort identifier generation.
// The controller always supplies crypto-random ids; this hook only covers
// direct model use (scripts, migrations). It previously used Math.random() and
// embedded Date.now(), which made both the certificate id and the verification
// code predictable — and the verification code is a credential.
certificateSchema.pre('save', function(next) {
  if (!this.certificateId) {
    this.certificateId = 'CERT-' + crypto.randomBytes(9).toString('hex').toUpperCase();
  }
  if (!this.verificationCode) {
    this.verificationCode = 'VC-' + crypto.randomBytes(9).toString('hex').toUpperCase();
  }
  next();
});

// One course-completion certificate per user per course.
certificateSchema.index(
  { userId: 1, courseId: 1, certificateType: 1 },
  {
    unique: true,
    partialFilterExpression: { certificateType: 'course_completion' }
  }
);
certificateSchema.index({sourceAttemptId:1},{unique:true,partialFilterExpression:{sourceAttemptId:{$type:'string'}},name:'certificate_source_attempt_unique'});

module.exports = mongoose.model('Certificate', certificateSchema);
