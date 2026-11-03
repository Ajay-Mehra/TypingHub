const mongoose = require('mongoose');
const item = new mongoose.Schema({ passageId: { type: mongoose.Schema.Types.ObjectId, required: true }, contentHash: { type: String, required: true } }, { _id: false });
module.exports = mongoose.model('CertificatePassagePublication', new mongoose.Schema({
  _id: { type: String, default: 'certificate' }, revision: { type: String, required: true },
  manifest: [item], previousManifest: [item], publishedAt: { type: Date, required: true },
}, { timestamps: true }));
