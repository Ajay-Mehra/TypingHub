const crypto = require('crypto');
const mongoose = require('mongoose');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Card = require('../models/Card');
const StoreConfig = require('../models/StoreConfig');
const { publicError } = require('../utils/safeError');
const { timingSafeCompare } = require('../utils/secureCompare');
const { availableQuantity } = require('../utils/productCatalog');
const { sendStoreOrderEmails } = require('../utils/storeOrderEmails');
const { dispatch } = require('../utils/transactionalEmails');

/** What an order keeps about a product: enough to show and fulfil it, nothing private. */
const orderSnapshot = (product) => ({
  _id: product._id,
  slug: product.slug,
  title: product.title,
  image: Array.isArray(product.images) && product.images[0] ? product.images[0] : '',
  productType: product.productType,
  sellerName: product.sellerName || '',
  brand: product.brand || ''
});

/**
 * Coupon discount for one cart. Coupons are set per product by the admin
 * (couponCode / couponType / couponDiscount) and apply only to lines whose
 * product carries that code. Returns { discount, code } or { error }.
 */
const couponDiscountFor = (lines, rawCode) => {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) return { discount: 0, code: '' };
  let discount = 0;
  let matched = false;
  for (const line of lines) {
    const p = line.catalogue;
    if (!p.couponCode || String(p.couponCode).toUpperCase() !== code) continue;
    matched = true;
    const value = Number(p.couponDiscount) || 0;
    const perUnit = p.couponType === 'percentage'
      ? Math.round((line.unitPrice * Math.min(90, value)) / 100)
      : Math.min(value, line.unitPrice - 1);
    discount += Math.max(0, perUnit) * line.qty;
  }
  if (!matched) return { error: 'This coupon code does not apply to the items in your cart.' };
  return { discount, code };
};
exports.couponDiscountFor = couponDiscountFor;

/** Put back the stock an order took, once. Safe to call on any order. */
const releaseOrderStock = async (order) => {
  const claimed = await Order.findOneAndUpdate(
    { _id: order._id, stockReserved: true },
    { $set: { stockReserved: false } },
    { new: false }
  );
  if (!claimed) return false;
  for (const it of claimed.items || []) {
    const id = it.product && (it.product._id || it.product.id);
    const qty = Number(it.quantity) || 0;
    if (id && qty > 0 && mongoose.Types.ObjectId.isValid(String(id))) {
      await Card.updateOne({ _id: id, productType: { $in: ['self', 'vendor'] } }, { $inc: { stock: qty } });
    }
  }
  return true;
};
exports.releaseOrderStock = releaseOrderStock;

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
    const lines = [];
    const seen = new Set();
    for (const it of items) {
      const catalogueProduct = await resolveCatalogueProduct(it && (it.product || it.productId));
      if (!catalogueProduct) {
        return res.status(400).json({
          success: false,
          message: 'One or more items in your cart are no longer available.'
        });
      }
      if (catalogueProduct.productType === 'affiliate') {
        return res.status(400).json({
          success: false,
          message: 'Affiliate products cannot be ordered through this store.'
        });
      }
      const lineKey = String(catalogueProduct._id);
      if (seen.has(lineKey)) {
        return res.status(400).json({ success: false, message: 'Each product can appear only once in an order.' });
      }
      seen.add(lineKey);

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

      const available = availableQuantity(catalogueProduct);
      if (available < 1) {
        return res.status(400).json({
          success: false,
          message: `"${catalogueProduct.title}" is out of stock right now.`
        });
      }
      if (qty > available) {
        return res.status(400).json({
          success: false,
          message: `Only ${available} of "${catalogueProduct.title}" left. Please reduce the quantity.`
        });
      }

      subtotal += unitPrice * qty;
      lines.push({ catalogue: catalogueProduct, qty, unitPrice });
    }
    const formattedItems = lines.map((line) => ({
      product: orderSnapshot(line.catalogue),
      quantity: line.qty,
      price: line.unitPrice
    }));

    // Discounts are server-derived from the product coupons; any `discount`
    // the client posts is ignored. The cart used to show hard-coded codes
    // (TYPING10, DEST20) that the server never honoured, so the buyer saw one
    // total and Razorpay charged another.
    void discount;
    const coupon = couponDiscountFor(lines, couponCode);
    if (coupon.error) {
      return res.status(400).json({ success: false, message: coupon.error });
    }
    const finalDiscount = Math.min(coupon.discount, Math.max(0, subtotal - 1));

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
      guestEmail: String(shippingAddress.email || (req.user && req.user.email) || '').trim().toLowerCase().slice(0, 160),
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
      couponCode: coupon.code,
      notes: String(notes || '').slice(0, 500)
    });

    // Reserve stock atomically before saving the order. If a line runs out in
    // the meantime, everything already taken is put back.
    const taken = [];
    for (const line of lines) {
      const ok = await Card.updateOne(
        { _id: line.catalogue._id, stock: { $gte: line.qty } },
        { $inc: { stock: -line.qty } }
      );
      if (!ok.modifiedCount) {
        for (const t of taken) await Card.updateOne({ _id: t.id }, { $inc: { stock: t.qty } });
        return res.status(409).json({
          success: false,
          message: `"${line.catalogue.title}" just went out of stock. Please update your cart.`
        });
      }
      taken.push({ id: line.catalogue._id, qty: line.qty });
    }
    newOrder.stockReserved = taken.length > 0;

    try {
      await newOrder.save();
    } catch (saveErr) {
      for (const t of taken) await Card.updateOne({ _id: t.id }, { $inc: { stock: t.qty } });
      throw saveErr;
    }

    // Cash on delivery is confirmed now; online orders are confirmed when the
    // payment is verified.
    if (resolvedPaymentMethod === 'COD') {
      dispatch(() => sendStoreOrderEmails(newOrder.toObject()));
    }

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
    const userEmail = req.user.email || '';

    // Orders used to be matched on the profile mobile and email too, but a
    // user can type any mobile into their profile and sign up with any email,
    // which exposed other people's names, phones and addresses. Guest orders
    // are now linked by email only once the account has proved it owns it.
    const queryConditions = [{ user: userId }];
    if (userEmail && req.user.isEmailVerified === true) {
      queryConditions.push({ user: null, guestEmail: userEmail });
      queryConditions.push({ user: null, 'shippingAddress.email': userEmail });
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

    const cancelling = orderStatus === 'Cancelled' && order.orderStatus !== 'Cancelled';
    if (orderStatus) order.orderStatus = orderStatus;
    if (paymentStatus) order.paymentStatus = paymentStatus;
    if (courierPartner !== undefined) order.courierPartner = courierPartner;
    if (trackingNumber !== undefined) order.trackingNumber = trackingNumber;
    if (trackingUrl !== undefined) order.trackingUrl = trackingUrl;

    await order.save();
    if (cancelling) await releaseOrderStock(order);
    const fresh = cancelling ? await Order.findById(order._id) : order;
    res.status(200).json({
      success: true,
      message: `Order ${orderId} updated to ${order.orderStatus}!`,
      order: fresh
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

    // Numbers are clamped and contact fields checked: a blank field used to be
    // saved as NaN and broke every later checkout total.
    const money = (v, max) => {
      const n = Number(v);
      return Number.isFinite(n) && n >= 0 ? Math.min(Math.round(n), max) : null;
    };
    if (enableCOD !== undefined) config.enableCOD = enableCOD === true || enableCOD === 'true';
    if (freeShippingThreshold !== undefined) {
      const v = money(freeShippingThreshold, 100000);
      if (v === null) return res.status(400).json({ success: false, message: 'Free delivery threshold must be a number.' });
      config.freeShippingThreshold = v;
    }
    if (flatShippingFee !== undefined) {
      const v = money(flatShippingFee, 1000);
      if (v === null) return res.status(400).json({ success: false, message: 'Delivery fee must be a number.' });
      config.flatShippingFee = v;
    }
    if (supportPhone !== undefined) {
      const digits = String(supportPhone || '').replace(/[^d]/g, '').slice(-10);
      if (supportPhone && digits.length !== 10) return res.status(400).json({ success: false, message: 'Support phone must be a 10-digit number.' });
      config.supportPhone = digits ? `+91 ${digits}` : '';
    }
    if (supportEmail !== undefined) {
      const email = String(supportEmail || '').trim().toLowerCase();
      if (email && !/^[^s@]+@[^s@]+.[^s@]{2,}$/.test(email)) return res.status(400).json({ success: false, message: 'Support email is not valid.' });
      config.supportEmail = email;
    }

    await config.save();
    res.status(200).json({
      success: true,
      message: 'Store settings saved.',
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
    if (orderObj.orderStatus === 'Cancelled') {
      return res.status(400).json({ success: false, message: 'This order was cancelled. Please place a new order.' });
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

    if (order.orderStatus === 'Cancelled') {
      // Paid after the 24-hour auto-cancel released its stock. Record the
      // payment so the team can refund or re-open it; do not silently ship.
      order.paymentStatus = 'Paid';
      order.paymentMethod = 'ONLINE';
      order.razorpayPaymentId = razorpayPaymentId;
      order.paidAt = new Date();
      order.notes = `${order.notes ? `${order.notes} ` : ''}Paid after auto-cancel: refund or re-open manually.`.slice(0, 500);
      await order.save();
      dispatch(() => sendStoreOrderEmails(order.toObject()));
      return res.status(200).json({ success: true, message: 'Payment received. Our team will contact you about this order.', order });
    }

    order.paymentStatus = 'Paid';
    order.paymentMethod = 'ONLINE';
    order.razorpayPaymentId = razorpayPaymentId;
    order.paidAt = new Date();
    await order.save();
    dispatch(() => sendStoreOrderEmails(order.toObject()));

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
    const stale = await Order.find({
      paymentMethod: 'ONLINE',
      paymentStatus: 'Pending',
      orderStatus: 'Pending',
      createdAt: { $lt: twentyFourHoursAgo }
    }).select('_id').limit(500).lean();
    let cancelled = 0;
    for (const { _id } of stale) {
      const order = await Order.findOneAndUpdate(
        { _id, paymentStatus: 'Pending', orderStatus: 'Pending' },
        { $set: { orderStatus: 'Cancelled', notes: 'Auto-cancelled by system due to 24-hour unpaid status.' } },
        { new: true }
      );
      if (order) {
        cancelled += 1;
        await releaseOrderStock(order);
      }
    }
    if (cancelled > 0) {
      console.log(`[Auto-Cancel Job] Automatically cancelled ${cancelled} unpaid online order(s) older than 24 hours.`);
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
