const mongoose = require('mongoose');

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
  fatherName: {
    type: String,
    required: true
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
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Generate unique certificate ID & verification code
certificateSchema.pre('save', function(next) {
  if (!this.certificateId) {
    this.certificateId = 'CERT-' + Date.now() + '-' + Math.random().toString(36).substr(2, 6).toUpperCase();
  }
  if (!this.verificationCode) {
    this.verificationCode = 'VC-' + Math.random().toString(36).substr(2, 8).toUpperCase();
  }
  next();
});

module.exports = mongoose.model('Certificate', certificateSchema);