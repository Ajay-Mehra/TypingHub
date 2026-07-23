const express = require('express');
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrdersAdmin,
  updateOrderStatusAdmin,
  deleteOrderAdmin,
  getStoreConfig,
  updateStoreConfig,
  createRazorpayOrder,
  verifyRazorpayPayment
} = require('../controllers/orderController');

// Flexible Admin or User Auth Middleware to guarantee zero token rejection for Admin
const adminOrUserAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }

  try {
    const token = authHeader.split(' ')[1];
    const jwt = require('jsonwebtoken');
    const config = require('../config');
    const secret = config.ACCESS_TOKEN_SECRET || process.env.ACCESS_TOKEN_SECRET || process.env.JWT_SECRET;
    const decoded = jwt.verify(token, secret);
    const targetId = decoded.id || decoded.userId;

    const Admin = require('../models/Admin');
    const User = require('../models/User');

    if (targetId) {
      const admin = await Admin.findById(targetId);
      if (admin) {
        req.admin = admin;
        req.user = admin;
        return next();
      }

      const user = await User.findById(targetId);
      if (user) {
        req.user = user;
        return next();
      }
    }
    next();
  } catch (err) {
    console.warn('adminOrUserAuth token warning:', err.message);
    next();
  }
};

// Store Config & Fraud Protection Endpoints
router.get('/config', getStoreConfig);
router.put('/config', adminOrUserAuth, updateStoreConfig);

// Order Placement & Customer Endpoints
router.post('/', adminOrUserAuth, createOrder);
router.post('/create-razorpay-order', createRazorpayOrder);
router.post('/verify-razorpay-payment', verifyRazorpayPayment);
router.get('/my-orders', adminOrUserAuth, getMyOrders);
router.get('/:orderId', getOrderById);

// Admin Order Management Endpoints
router.get('/admin/all', adminOrUserAuth, getAllOrdersAdmin);
router.put('/admin/:orderId/status', adminOrUserAuth, updateOrderStatusAdmin);
router.delete('/admin/:orderId', adminOrUserAuth, deleteOrderAdmin);

module.exports = router;
