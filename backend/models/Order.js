const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.Mixed, // Supports MongoDB product object or ID
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  price: {
    type: Number,
    required: true
  }
}, { _id: false });

const shippingAddressSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true },
  mobile: { type: String, required: true, trim: true },
  alternateMobile: { type: String, trim: true, default: '' },
  pincode: { type: String, required: true, trim: true },
  addressLine: { type: String, required: true, trim: true },
  landmark: { type: String, trim: true, default: '' },
  city: { type: String, required: true, trim: true },
  state: { type: String, required: true, trim: true }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  orderId: {
    type: String,
    required: true,
    unique: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false
  },
  guestEmail: {
    type: String,
    default: ''
  },
  items: [orderItemSchema],
  shippingAddress: shippingAddressSchema,
  paymentMethod: {
    type: String,
    enum: ['COD', 'ONLINE', 'UPI_TEST'],
    default: 'COD'
  },
  paymentStatus: {
    type: String,
    enum: ['Pending', 'Paid', 'Failed', 'Refunded'],
    default: 'Pending'
  },
  orderStatus: {
    type: String,
    enum: ['Pending', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'],
    default: 'Pending'
  },
  courierPartner: {
    type: String,
    default: '' // e.g. Delhivery, Shiprocket, Speed Post, DTDC, India Post
  },
  trackingNumber: {
    type: String,
    default: '' // AWB Tracking ID
  },
  trackingUrl: {
    type: String,
    default: '' // Live Courier Tracking Link
  },
  subtotal: {
    type: Number,
    required: true
  },
  discount: {
    type: Number,
    default: 0
  },
  shippingFee: {
    type: Number,
    default: 0
  },
  totalAmount: {
    type: Number,
    required: true
  },
  couponCode: {
    type: String,
    default: ''
  },
  notes: {
    type: String,
    default: ''
  },
  // The Razorpay order this shop order was quoted against. Payment
  // verification refuses any signature minted for a different one.
  razorpayOrderId: {
    type: String,
    default: null,
    index: true
  },
  // Unique + sparse: one captured Razorpay payment can settle exactly one shop
  // order, which stops the same payment being replayed across orders.
  razorpayPaymentId: {
    type: String,
    default: null
  },
  paidAt: {
    type: Date
  },
  // True while this order holds stock taken from the catalogue at checkout.
  // Cancelling the order puts the stock back exactly once and clears it.
  stockReserved: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

orderSchema.index(
  { razorpayPaymentId: 1 },
  { unique: true, partialFilterExpression: { razorpayPaymentId: { $type: 'string' } } }
);
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ 'shippingAddress.mobile': 1 });
orderSchema.index({ paymentMethod: 1, paymentStatus: 1, orderStatus: 1, createdAt: 1 });

module.exports = mongoose.model('Order', orderSchema);
