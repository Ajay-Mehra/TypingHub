const Order = require('../models/Order');
const Cart = require('../models/Cart');
const StoreConfig = require('../models/StoreConfig');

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

    // Verify COD Availability if COD chosen
    const storeConfig = await getOrCreateStoreConfig();
    if (paymentMethod === 'COD' && !storeConfig.enableCOD) {
      return res.status(400).json({
        success: false,
        message: 'Cash on Delivery is currently disabled by Admin to prevent fraud. Please select Online Payment.'
      });
    }

    // Calculate subtotal & totals
    let subtotal = 0;
    const formattedItems = items.map(it => {
      const p = it.product;
      const unitPrice = Number(p.discountedPrice || p.originalPrice || p.price || 0);
      const qty = Number(it.quantity) || 1;
      subtotal += unitPrice * qty;
      return {
        product: p,
        quantity: qty,
        price: unitPrice
      };
    });

    const finalDiscount = Number(discount) || 0;
    const shippingFee = subtotal >= (storeConfig.freeShippingThreshold || 499) ? 0 : (storeConfig.flatShippingFee || 50);
    const totalAmount = Math.max(0, subtotal - finalDiscount + shippingFee);

    // Unique Order ID Generator
    const timestamp = Date.now().toString().slice(-6);
    const randomHex = Math.floor(1000 + Math.random() * 9000);
    const orderId = `ORD-TG-${timestamp}${randomHex}`;

    // Auto-link user ID if req.user is set or if mobile/email matches an existing User
    let userId = req.user ? req.user._id : undefined;
    if (!userId && (shippingAddress.mobile || shippingAddress.email)) {
      const User = require('../models/User');
      const matchedUser = await User.findOne({
        $or: [
          ...(shippingAddress.mobile ? [{ mobile: shippingAddress.mobile }] : []),
          ...(shippingAddress.email ? [{ email: shippingAddress.email }] : [])
        ]
      });
      if (matchedUser) {
        userId = matchedUser._id;
      }
    }

    const newOrder = new Order({
      orderId,
      user: userId,
      guestEmail: shippingAddress.email || '',
      items: formattedItems,
      shippingAddress,
      paymentMethod,
      paymentStatus: 'Pending',
      orderStatus: 'Pending',
      subtotal,
      discount: finalDiscount,
      shippingFee,
      totalAmount,
      couponCode,
      notes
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
    res.status(500).json({ success: false, message: err.message || 'Server error placing order' });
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
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get order details by orderId
// @route   GET /api/orders/:orderId
// @access  Public / Private
exports.getOrderById = async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await Order.findOne({ orderId });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    res.status(200).json({ success: true, order });
  } catch (err) {
    console.error('getOrderById error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get all orders for Admin
// @route   GET /api/orders/admin/all
// @access  Private (Admin)
exports.getAllOrdersAdmin = async (req, res) => {
  try {
    const orders = await Order.find({}).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: orders.length, orders });
  } catch (err) {
    console.error('getAllOrdersAdmin error:', err);
    res.status(500).json({ success: false, message: err.message });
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

    const order = await Order.findOne({ orderId });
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
    res.status(500).json({ success: false, message: err.message });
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
    res.status(500).json({ success: false, message: err.message });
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
    res.status(500).json({ success: false, message: err.message });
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
    res.status(500).json({ success: false, message: err.message });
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

    const amountInPaise = Math.round(orderObj.totalAmount * 100);
    const options = {
      amount: amountInPaise,
      currency: 'INR',
      receipt: orderId
    };

    const rzpOrder = await rzp.orders.create(options);

    res.status(200).json({
      success: true,
      keyId,
      razorpayOrderId: rzpOrder.id,
      amountInPaise,
      currency: 'INR'
    });
  } catch (err) {
    console.error('createRazorpayOrder error:', err);
    res.status(500).json({ success: false, message: err.message || 'Failed to create Razorpay order instance' });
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

    const crypto = require('crypto');
    const generatedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');

    if (generatedSignature !== razorpaySignature) {
      return res.status(400).json({ success: false, message: 'Invalid Razorpay payment signature verification failed.' });
    }

    // Update order status in Database
    const order = await Order.findOne({ orderId });
    if (order) {
      order.paymentStatus = 'Paid';
      order.paymentMethod = 'ONLINE';
      order.notes = `Razorpay Payment Verified (ID: ${razorpayPaymentId})`;
      await order.save();
    }

    res.status(200).json({
      success: true,
      message: '🎉 Online payment verified successfully!',
      order
    });
  } catch (err) {
    console.error('verifyRazorpayPayment error:', err);
    res.status(500).json({ success: false, message: err.message || 'Payment verification failed' });
  }
};

// Background Auto-Cancel Function for Unpaid Online Orders older than 24 hours
const autoCancelUnpaidOrders = async () => {
  try {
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

// Run auto-cancel check on server init and every 60 minutes
setTimeout(autoCancelUnpaidOrders, 5000);
setInterval(autoCancelUnpaidOrders, 60 * 60 * 1000);

exports.autoCancelUnpaidOrders = autoCancelUnpaidOrders;
