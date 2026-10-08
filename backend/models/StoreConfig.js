const mongoose = require('mongoose');

const storeConfigSchema = new mongoose.Schema({
  key: {
    type: String,
    required: true,
    unique: true,
    default: 'store_settings'
  },
  enableCOD: {
    type: Boolean,
    default: true // Admin can toggle Cash on Delivery ON or OFF globally to prevent fraud
  },
  freeShippingThreshold: {
    type: Number,
    default: 499
  },
  flatShippingFee: {
    type: Number,
    default: 50
  },
  // Shown to buyers only when set; there used to be a placeholder number here.
  supportPhone: {
    type: String,
    default: ''
  },
  supportEmail: {
    type: String,
    default: 'support@typinghub.in'
  }
}, { timestamps: true });

module.exports = mongoose.model('StoreConfig', storeConfigSchema);
