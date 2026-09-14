const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const config = require('../config');
const Admin = require('../models/Admin');
const User = require('../models/User');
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
const { DEPARTMENTS } = require('../constants/adminDepartments');
const {
  requireAssignedDepartment,
  requireSuperAdminAssigned
} = require('../middleware/authMiddleware');

/**
 * Attaches req.user / req.admin when a valid Bearer token is present, and does
 * nothing otherwise. Guest checkout is a supported flow, so a missing token is
 * not an error here — but this middleware GRANTS NOTHING on its own. Every
 * privileged route below must additionally pass through requireAdmin.
 */
const attachIdentityIfPresent = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }

  try {
    const token = authHeader.slice('Bearer '.length).trim();
    const decoded = jwt.verify(token, config.ACCESS_TOKEN_SECRET);
    const targetId = decoded.id || decoded.userId;
    if (!targetId) return next();

    // Admin and User ids live in different collections, so the role claim in
    // the token decides which one we look up. Probing both collections with the
    // same id (the previous behaviour) let a token minted for one realm bind to
    // the other if the ids ever collided.
    if (decoded.role === 'super_admin' || decoded.role === 'sub_admin') {
      const admin = await Admin.findById(targetId).select('-password');
      if (admin && admin.isApproved && (admin.tokenVersion || 0) === (decoded.tokenVersion || 0)) {
        req.admin = admin;
        req.user = admin;
      }
      return next();
    }

    const user = await User.findById(targetId).select('-password');
    if (user && (user.tokenVersion || 0) === (decoded.tokenVersion || 0)) {
      req.user = user;
    }
    return next();
  } catch (err) {
    // An invalid or expired token means "not signed in", not "signed in as
    // anybody". Continue as a guest.
    return next();
  }
};

/**
 * Hard gate for administrative endpoints. Must always follow
 * attachIdentityIfPresent.
 */
const requireAdmin = (req, res, next) => {
  if (!req.admin) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Administrator privileges required.'
    });
  }
  next();
};

/** Requires a signed-in user (or an admin, who is also a principal). */
const requireUser = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Authentication required.' });
  }
  next();
};

// Store Config — reading is public (the storefront needs COD/shipping rules),
// writing is administrator-only.
router.get('/config', getStoreConfig);
router.put('/config', attachIdentityIfPresent, requireAdmin, requireAssignedDepartment(DEPARTMENTS.CONTENT_PRODUCTS), updateStoreConfig);

// Order Placement & Customer Endpoints
router.post('/', attachIdentityIfPresent, createOrder);
router.post('/create-razorpay-order', attachIdentityIfPresent, createRazorpayOrder);
router.post('/verify-razorpay-payment', attachIdentityIfPresent, verifyRazorpayPayment);
router.get('/my-orders', attachIdentityIfPresent, requireUser, getMyOrders);

// Admin Order Management Endpoints.
// Registered BEFORE '/:orderId' so that '/admin/all' is never captured by the
// single-segment parameter route.
router.get('/admin/all', attachIdentityIfPresent, requireAdmin, requireAssignedDepartment(DEPARTMENTS.CONTENT_PRODUCTS), getAllOrdersAdmin);
router.put('/admin/:orderId/status', attachIdentityIfPresent, requireAdmin, requireAssignedDepartment(DEPARTMENTS.CONTENT_PRODUCTS), updateOrderStatusAdmin);
router.delete('/admin/:orderId', attachIdentityIfPresent, requireAdmin, requireSuperAdminAssigned, deleteOrderAdmin);

// Single order lookup. Ownership is enforced inside the controller: a signed-in
// user may read their own orders, an admin may read any, and a guest must prove
// knowledge of the order's contact details.
router.get('/:orderId', attachIdentityIfPresent, getOrderById);

module.exports = router;
