const mongoose = require('mongoose');

const UserSessionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  token: {
    type: String,
    required: true,
    index: true
  },
  deviceLabel: {
    type: String,
    required: true,
    default: 'Unknown Device'
  },
  ipAddress: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 30 * 24 * 60 * 60 // session automatically deleted after 30 days
  }
});

module.exports = mongoose.model('UserSession', UserSessionSchema);
