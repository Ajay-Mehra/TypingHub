const mongoose = require('mongoose');

/**
 * One sitting of the three-stage typing certificate test. The server records
 * when each stage started and scores the typed text itself, so the speed and
 * accuracy printed on a certificate come from here, not from the browser.
 * Unused attempts disappear after three days.
 */
const stageSchema = new mongoose.Schema({
  stage: { type: Number, required: true, min: 1, max: 3 },
  passageId: { type: mongoose.Schema.Types.ObjectId, ref: 'Passage', required: true },
  passageHash: String,
  startedAt: { type: Date, required: true },
  finishedAt: { type: Date, default: null },
  netSpeed: { type: Number, default: 0 },
  grossSpeed: { type: Number, default: 0 },
  accuracy: { type: Number, default: 0 },
  mistakes: { type: Number, default: 0 },
  totalWords: { type: Number, default: 0 },
  passed: { type: Boolean, default: false }
}, { _id: false });

const certificateAttemptSchema = new mongoose.Schema({
  attemptId: { type: String, required: true, unique: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  protocolVersion: {type:Number,default:1},
  ruleProfile: {version:Number,minWpm:Number,minAccuracy:Number,minWords:Number,stageSeconds:Number},
  selectedPassages: [{_id:false,stage:Number,sourceIds:[mongoose.Schema.Types.ObjectId],content:String,contentHash:String,bankRevision:String}],
  stages: { type: [stageSchema], default: [] },
  certificateId: { type: String, default: null },
  issuanceStartedAt: Date,
  createdAt: { type: Date, default: Date.now, expires: 3 * 24 * 60 * 60 }
});

module.exports = mongoose.models.CertificateAttempt || mongoose.model('CertificateAttempt', certificateAttemptSchema);
