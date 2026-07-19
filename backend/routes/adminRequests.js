const express = require('express');
const router = express.Router();
const adminRequestsController = require('../controllers/adminRequestsController');
const { verifySuperAdmin } = require('../middleware/authMiddleware');

// Get all admin requests
router.get('/', verifySuperAdmin, adminRequestsController.getAdminRequests);

// Approve admin request
router.put('/approve/:id', verifySuperAdmin, adminRequestsController.approveAdmin);

// Reject admin request
router.put('/reject/:id', verifySuperAdmin, adminRequestsController.rejectAdmin);

// Remove an approved admin
router.delete('/remove/:id', verifySuperAdmin, adminRequestsController.removeAdmin);

module.exports = router; 