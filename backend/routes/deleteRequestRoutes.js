const express = require('express');
const router = express.Router();
const deleteRequestController = require('../controllers/deleteRequestController');
const { verifyAdmin, verifySuperAdmin } = require('../middleware/authMiddleware');

// Create delete request
router.post('/', verifyAdmin, deleteRequestController.createDeleteRequest);

// Get all delete requests
router.get('/', verifySuperAdmin, deleteRequestController.getDeleteRequests);

// Approve delete request
router.put('/:requestId/approve', verifySuperAdmin, deleteRequestController.approveDeleteRequest);

// Reject delete request
router.put('/:requestId/reject', verifySuperAdmin, deleteRequestController.rejectDeleteRequest);

module.exports = router; 