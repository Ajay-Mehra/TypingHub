const mongoose = require('mongoose');

const CourseCouponSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true }, // e.g. 'WELCOME50'
  title: { type: String, trim: true, maxlength: 40, default: '' }, // offer name shown to visitors, e.g. 'Diwali Offer'
  discountType: { type: String, enum: ['percentage', 'flat'], required: true },
  discountValue: { type: Number, required: true }, // e.g. 10 (10%) or 50 (₹50)
  validFrom: { type: Date, required: true },
  validTo: { type: Date, required: true },
  isActive: { type: Boolean, default: true },
  appliesTo: [{ type: String }], // Array of courseIds, or ['all'] to apply globally
  maxUses: { type: Number, default: 1000 },
  usedCount: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('CourseCoupon', CourseCouponSchema);
