const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  _id: { type: String, default: 'general' },
  revision: { type: String, required: true },
  manifest: [{ _id: false, passageId: { type: mongoose.Schema.Types.ObjectId, required: true }, contentHash: { type: String, required: true } }],
  previousManifest: [{ _id: false, passageId: mongoose.Schema.Types.ObjectId, contentHash: String }],
  publishedAt: { type: Date, required: true },
}, { timestamps: true });
module.exports = mongoose.model('GeneralPracticePublication', schema);
