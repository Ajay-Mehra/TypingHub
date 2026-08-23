const crypto = require('crypto');
const mongoose = require('mongoose');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Card = require('../models/Card');
const StoreConfig = require('../models/StoreConfig');
const { publicError } = require('../utils/safeError');
const { timingSafeCompare } = require('../utils/secureCompare');

/**
 * Resolves a client-supplied cart line to the authoritative catalogue record.
 * The client may send either an id string or a whole product object; either way
 * only the id is trusted and every price is re-read from the database.
 */
const resolveCatalogueProduct = async (rawProduct) => {
  const candidateId = rawProduct && typeof rawProduct === 'object'
    ? (rawProduct._id || rawProduct.id)
    : rawProduct;

  if (candidateId && mongoose.Types.ObjectId.isValid(String(candidateId))) {
    const byId = await Card.findById(String(candidateId));
    if (byId) return byId;
  }

  // Fall back to the slug, which is unique on the Card schema.
  const candidateSlug = rawProduct && typeof rawProduct === 'object'
    ? rawProduct.slug
    : rawProduct;
  if (candidateSlug && typeof candidateSlug === 'string') {
    const bySlug = await Card.findOne({ slug: String(candidateSlug).toLowerCase().trim() });
    if (bySlug) return bySlug;
  }

  return null;
};

/** Collision-resistant, non-sequential public order reference. */
const generateOrderId = () => `ORD-TG-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;

// Helper to get or create Store Configuration
const getOrCreateStoreConfig = async () => {
  let config = await StoreConfig.findOne({ key: 'store_settings' });
  if (!config) {
    config = await StoreConfig.create({
      key: 'store_settings',
      enableCOD: true,
      freeShippingThreshold: 499,
      flatShippingFee: 50
    });
  }
  return config;
};

// @desc    Create new customer order
// @route   POST /api/orders
// @access  Public / Private (Optional Auth)
exports.createOrder = async (req, res) => {
  try {
    const {
      items,
      shippingAddress,
      paymentMethod = 'COD',
      couponCode = '',
      discount = 0,
      notes = ''
    } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart items are required to place an order.' });
    }

    if (!shippingAddress || !shippingAddress.fullName || !shippingAddress.mobile || !shippingAddress.pincode || !shippingAddress.addressLine) {
      return res.status(400).json({ success: false, message: 'Complete delivery address details are required.' });
    }

    // Only two payment methods are selectable by a client.
    const resolvedPaymentMethod = paymentMethod === 'ONLINE' ? 'ONLINE' : 'COD';

    // Verify COD Availability if COD chosen
    const storeConfig = await getOrCreateStoreConfig();
    if (resolvedPaymentMethod === 'COD' && !storeConfig.enableCOD) {
      return res.status(400).json({
        success: false,
        message: 'Cash on Delivery is currently disabled by Admin to prevent fraud. Please select Online Payment.'
      });
    }

    if (items.length > 50) {
      return res.status(400).json({ success: false, message: 'Too many items in a single order.' });
    }

    // Re-price every line from the catalogue. The request body is never trusted
    // for money: previously the unit price came straight from the client's
    // `item.product.discountedPrice`, so anyone could place a ₹1 order for any
    // product by editing the JSON.
    let subtotal = 0;
    const formattedItems = [];
    for (const it of items) {
      const catalogueProduct = await resolveCatalogueProduct(it && (it.product || it.productId));
      if (!catalogueProduct) {
        return res.status(400).json({
          success: false,
          message: 'One or more items in your cart are no longer available.'
        });
      }
      if (catalogueProduct.isActive === false) {
        return res.status(400).json({
          success: false,
          message: `"${catalogueProduct.title}" is no longer available.`
        });
      }
      if (catalogueProduct.productType === 'affiliate') {
        return res.status(400).json({
          success: false,
          message: 'Affiliate products cannot be ordered through this store.'
        });
      }

      const qty = Math.floor(Number(it.quantity));
      if (!Number.isFinite(qty) || qty < 1 || qty > 20) {
        return res.status(400).json({
          success: false,
          message: 'Item quantity must be a whole number between 1 and 20.'
        });
      }

      const unitPrice = Number(catalogueProduct.discountedPrice);
      if (!Number.isFinite(unitPrice) || unitPrice < 0) {
        return res.status(400).json({
          success: false,
          message: 'This product is mispriced and cannot be ordered. Please contact support.'
        });
      }

      subtotal += unitPrice * qty;
      formattedItems.push({
        product: catalogueProduct.toObject(),
        quantity: qty,
        price: unitPrice
      });
    }

    // Discounts are server-derived. The client used to be able to post any
    // `discount` it liked, including one large enough to zero out the total.
    // Until a storefront coupon engine exists, no discount is honoured here.
    const requestedDiscount = Number(discount) || 0;
    if (requestedDiscount > 0) {
      console.warn('[createOrder] ignoring client-supplied discount', {
        requestedDiscount,
        couponCode: String(couponCode || '').slice(0, 32)
      });
    }
    const finalDiscount = 0;

    const shippingFee = subtotal >= (storeConfig.freeShippingThreshold || 499) ? 0 : (storeConfig.flatShippingFee || 50);
    const totalAmount = Math.max(0, subtotal - finalDiscount + shippingFee);

    const orderId = generateOrderId();

    // Only bind the order to an account when the request is actually
    // authenticated. Matching on the posted mobile/email let an anonymous
    // caller attach arbitrary orders to any registered user's history.
    const userId = req.user ? req.user._id : undefined;

    const newOrder = new Order({
      orderId,
      user: userId,
      guestEmail: shippingAddress.email || '',
      items: formattedItems,
      shippingAddress,
      // UPI_TEST exists in the schema enum for local testing; never let a
      // request select it.
      paymentMethod: resolvedPaymentMethod,
      paymentStatus: 'Pending',
      orderStatus: 'Pending',
      subtotal,
      discount: finalDiscount,
      shippingFee,
      totalAmount,
      couponCode: String(couponCode || '').slice(0, 32),
      notes: String(notes || '').slice(0, 500)
    });

    await newOrder.save();

    // Clear Cart if user is logged in
    if (req.user) {
      await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });
    }

    res.status(201).json({
      success: true,
      message: '🎉 Order placed successfully!',
      order: newOrder
    });
  } catch (err) {
    console.error('createOrder error:', err);
    if (err.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Order details are incomplete or invalid. Please check your delivery address.'
      });
    }
    // Never echo raw driver/mongoose messages back to the client.
    res.status(500).json({ success: false, message: 'Server error placing order' });
  }
};

// @desc    Get logged in user's orders
// @route   GET /api/orders/my-orders
// @access  Private
exports.getMyOrders = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }
    
    const userId = req.user._id;
    const userMobile = req.user.mobile || '';
    const userEmail = req.user.email || '';

    const queryConditions = [{ user: userId }];
    if (userMobile) queryConditions.push({ 'shippingAddress.mobile': userMobile });
    if (userEmail) {
      queryConditions.push({ 'shippingAddress.email': userEmail });
      queryConditions.push({ guestEmail: userEmail });
    }

    const orders = await Order.find({ $or: queryConditions }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, orders });
  } catch (err) {
    console.error('getMyOrders error:', err);
    res.status(500).json({ success: false, message: publicError(err) });
  }
};

// @desc    Get order details by orderId
// @route   GET /api/orders/:orderId
// @access  Public / Private
exports.getOrderById = async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await Order.findOne({ orderId: String(orderId) });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // This endpoint used to be fully public, so anyone who guessed or
    // enumerated an order reference could read the buyer's full name, mobile
    // number and home address. Callers must now prove they are entitled to it.
    if (req.admin) {
      return res.status(200).json({ success: true, order });
    }

    if (req.user && order.user && String(order.user) === String(req.user._id)) {
      return res.status(200).json({ success: true, order });
    }

    // Guest checkout has no account to match against, so the caller must
    // additionally supply the mobile number used on the order.
    const providedMobile = String(req.query.mobile || '').trim();
    if (providedMobile && order.shippingAddress?.mobile
      && timingSafeCompare(order.shippingAddress.mobile, providedMobile)) {
      return res.status(200).json({ success: true, order });
    }

    return res.status(404).json({ success: false, message: 'Order not found' });
  } catch (err) {
    console.error('getOrderById error:', err);
    res.status(500).json({ success: false, message: 'Server error fetching order' });
  }
};

// @desc    Get all orders for Admin
// @route   GET /api/orders/admin/all
// @access  Private (Admin)
exports.getAllOrdersAdmin = async (req, res) => {
  try {
    // Paginated. Returning the entire collection meant every admin dashboard
    // load pulled all orders (with full addresses) into memory at once, which
    // gets slower and heavier forever as the store grows.
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(200, Math.max(1, parseInt(req.query.limit, 10) || 50));
    const skip = (page - 1) * limit;

    const filter = {};
    const allowedOrderStatus = ['Pending', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'];
    const allowedPaymentStatus = ['Pending', 'Paid', 'Failed', 'Refunded'];
    if (allowedOrderStatus.includes(req.query.orderStatus)) filter.orderStatus = req.query.orderStatus;
    if (allowedPaymentStatus.includes(req.query.paymentStatus)) filter.paymentStatus = req.query.paymentStatus;

    const [orders, total] = await Promise.all([
      Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Order.countDocuments(filter)
    ]);

    res.status(200).json({
      success: true,
      count: orders.length,
      total,
      page,
      pages: Math.ceil(total / limit) || 1,
      orders
    });
  } catch (err) {
    console.error('getAllOrdersAdmin error:', err);
    res.status(500).json({ success: false, message: publicError(err) });
  }
};

// @desc    Update order status, AWB tracking ID & courier by Admin
// @route   PUT /api/orders/admin/:orderId/status
// @access  Private (Admin)
exports.updateOrderStatusAdmin = async (req, res) => {
  try {
    const { orderId } = req.params;
    const {
      orderStatus,
      paymentStatus,
      courierPartner,
      trackingNumber,
      trackingUrl
    } = req.body;

    // Validate against the schema enums up front. Passing an unknown value
    // through to save() produced a ValidationError that this handler reported
    // as an opaque 500.
    const allowedOrderStatus = ['Pending', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'];
    const allowedPaymentStatus = ['Pending', 'Paid', 'Failed', 'Refunded'];
    if (orderStatus !== undefined && !allowedOrderStatus.includes(orderStatus)) {
      return res.status(400).json({ success: false, message: 'Invalid order status.' });
    }
    if (paymentStatus !== undefined && !allowedPaymentStatus.includes(paymentStatus)) {
      return res.status(400).json({ success: false, message: 'Invalid payment status.' });
    }

    const order = await Order.findOne({ orderId: String(orderId) });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (orderStatus) order.orderStatus = orderStatus;
    if (paymentStatus) order.paymentStatus = paymentStatus;
    if (courierPartner !== undefined) order.courierPartner = courierPartner;
    if (trackingNumber !== undefined) order.trackingNumber = trackingNumber;
    if (trackingUrl !== undefined) order.trackingUrl = trackingUrl;

    await order.save();
    res.status(200).json({
      success: true,
      message: `Order ${orderId} updated to ${order.orderStatus}!`,
      order
    });
  } catch (err) {
    console.error('updateOrderStatusAdmin error:', err);
    res.status(500).json({ success: false, message: publicError(err) });
  }
};

// @desc    Delete order permanently (Admin)
// @route   DELETE /api/orders/admin/:orderId
// @access  Private (Admin)
exports.deleteOrderAdmin = async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await Order.findOneAndDelete({ orderId });

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    res.status(200).json({
      success: true,
      message: `Order ${orderId} has been permanently deleted!`
    });
  } catch (err) {
    console.error('deleteOrderAdmin error:', err);
    res.status(500).json({ success: false, message: publicError(err) });
  }
};

// @desc    Get store config (COD status, Shipping fee)
// @route   GET /api/orders/config
// @access  Public
exports.getStoreConfig = async (req, res) => {
  try {
    const config = await getOrCreateStoreConfig();
    res.status(200).json({ success: true, config });
  } catch (err) {
    console.error('getStoreConfig error:', err);
    res.status(500).json({ success: false, message: publicError(err) });
  }
};

// @desc    Update Store Config (Admin Toggle COD / Shipping Settings)
// @route   PUT /api/orders/config
// @access  Private (Admin)
exports.updateStoreConfig = async (req, res) => {
  try {
    const { enableCOD, freeShippingThreshold, flatShippingFee, supportPhone, supportEmail } = req.body;
    let config = await getOrCreateStoreConfig();

    if (enableCOD !== undefined) config.enableCOD = Boolean(enableCOD);
    if (freeShippingThreshold !== undefined) config.freeShippingThreshold = Number(freeShippingThreshold);
    if (flatShippingFee !== undefined) config.flatShippingFee = Number(flatShippingFee);
    if (supportPhone !== undefined) config.supportPhone = supportPhone;
    if (supportEmail !== undefined) config.supportEmail = supportEmail;

    await config.save();
    res.status(200).json({
      success: true,
      message: `Store settings updated! COD is now ${config.enableCOD ? 'ENABLED' : 'DISABLED'}.`,
      config
    });
  } catch (err) {
    console.error('updateStoreConfig error:', err);
    res.status(500).json({ success: false, message: publicError(err) });
  }
};

// @desc    Create Razorpay Order Instance for Online Payment
// @route   POST /api/orders/create-razorpay-order
// @access  Public / Private
exports.createRazorpayOrder = async (req, res) => {
  try {
    const { orderId } = req.body;

    if (!orderId) {
      return res.status(400).json({ success: false, message: 'Associated Order ID is required.' });
    }

    const orderObj = await Order.findOne({ orderId });
    if (!orderObj) {
      return res.status(404).json({ success: false, message: 'Associated Order not found.' });
    }

    const Razorpay = require('razorpay');
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      return res.status(500).json({ success: false, message: 'Payment gateway configuration is missing.' });
    }

    const rzp = new Razorpay({
      key_id: keyId,
      key_secret: keySecret
    });

    if (orderObj.paymentStatus === 'Paid') {
      return res.status(400).json({ success: false, message: 'This order has already been paid.' });
    }

    const amountInPaise = Math.round(orderObj.totalAmount * 100);
    if (!Number.isInteger(amountInPaise) || amountInPaise < 100) {
      return res.status(400).json({ success: false, message: 'Order total is not payable online.' });
    }

    const options = {
      amount: amountInPaise,
      currency: 'INR',
      receipt: orderId
    };

    const rzpOrder = await rzp.orders.create(options);

    // Remember which Razorpay order belongs to this shop order. Verification
    // later refuses any signature that was produced for a different one.
    orderObj.razorpayOrderId = rzpOrder.id;
    await orderObj.save();

    res.status(200).json({
      success: true,
      keyId,
      razorpayOrderId: rzpOrder.id,
      amountInPaise,
      currency: 'INR'
    });
  } catch (err) {
    console.error('createRazorpayOrder error:', err);
    res.status(500).json({ success: false, message: publicError(err) || 'Failed to create Razorpay order instance' });
  }
};

// @desc    Verify Razorpay Payment Signature
// @route   POST /api/orders/verify-razorpay-payment
// @access  Public / Private
exports.verifyRazorpayPayment = async (req, res) => {
  try {
    const { orderId, razorpayPaymentId, razorpayOrderId, razorpaySignature } = req.body;

    if (!orderId || !razorpayPaymentId || !razorpayOrderId || !razorpaySignature) {
      return res.status(400).json({ success: false, message: 'Missing required Razorpay verification parameters.' });
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return res.status(500).json({ success: false, message: 'Payment gateway verification configuration is missing.' });
    }

    const order = await Order.findOne({ orderId: String(orderId) });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    // Bind the signature to THIS order. Without this check an attacker could
    // pay ₹1 for a cheap order of their own, then replay that order's valid
    // signature against any other (expensive) order id and have it marked Paid.
    if (!order.razorpayOrderId || order.razorpayOrderId !== razorpayOrderId) {
      console.warn('[verifyRazorpayPayment] razorpay order mismatch', {
        orderId: order.orderId,
        expected: order.razorpayOrderId,
        received: razorpayOrderId
      });
      return res.status(400).json({
        success: false,
        message: 'This payment does not belong to the specified order.'
      });
    }

    const generatedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');

    const signatureBuffer = Buffer.from(String(razorpaySignature), 'utf8');
    const expectedBuffer = Buffer.from(generatedSignature, 'utf8');
    const signatureValid = signatureBuffer.length === expectedBuffer.length
      && crypto.timingSafeEqual(signatureBuffer, expectedBuffer);

    if (!signatureValid) {
      return res.status(400).json({ success: false, message: 'Invalid Razorpay payment signature verification failed.' });
    }

    // Idempotent: a replayed callback for an already-settled order is a no-op
    // rather than a second fulfilment.
    if (order.paymentStatus === 'Paid') {
      return res.status(200).json({
        success: true,
        message: 'Payment already verified for this order.',
        order
      });
    }

    order.paymentStatus = 'Paid';
    order.paymentMethod = 'ONLINE';
    order.razorpayPaymentId = razorpayPaymentId;
    order.paidAt = new Date();
    await order.save();

    res.status(200).json({
      success: true,
      message: '🎉 Online payment verified successfully!',
      order
    });
  } catch (err) {
    console.error('verifyRazorpayPayment error:', err);
    if (err.code === 11000) {
      // The unique index on razorpayPaymentId rejected a replay of a payment
      // that has already been applied to a different order.
      return res.status(409).json({
        success: false,
        message: 'This payment has already been applied to another order.'
      });
    }
    res.status(500).json({ success: false, message: 'Payment verification failed' });
  }
};

// Background Auto-Cancel Function for Unpaid Online Orders older than 24 hours
const autoCancelUnpaidOrders = async () => {
  try {
    // The first run fires a few seconds after module load, which can be before
    // Mongoose has finished connecting. Skipping is cheaper than relying on
    // command buffering to paper over it.
    if (mongoose.connection.readyState !== 1) return;

    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const result = await Order.updateMany(
      {
        paymentMethod: 'ONLINE',
        paymentStatus: 'Pending',
        orderStatus: 'Pending',
        createdAt: { $lt: twentyFourHoursAgo }
      },
      {
        $set: {
          orderStatus: 'Cancelled',
          notes: 'Auto-cancelled by system due to 24-hour unpaid status.'
        }
      }
    );
    if (result.modifiedCount > 0) {
      console.log(`[Auto-Cancel Job] Automatically cancelled ${result.modifiedCount} unpaid online order(s) older than 24 hours.`);
    }
  } catch (err) {
    console.error('[Auto-Cancel Job Error]:', err);
  }
};

// Run auto-cancel check on server init and every 60 minutes.
// Both timers are unref'd so they never hold the event loop open — otherwise
// graceful shutdown stalls for up to an hour and test runners hang.
if (process.env.DISABLE_BACKGROUND_JOBS !== 'true') {
  const kickoff = setTimeout(autoCancelUnpaidOrders, 5000);
  const recurring = setInterval(autoCancelUnpaidOrders, 60 * 60 * 1000);
  if (typeof kickoff.unref === 'function') kickoff.unref();
  if (typeof recurring.unref === 'function') recurring.unref();
}

exports.autoCancelUnpaidOrders = autoCancelUnpaidOrders;
