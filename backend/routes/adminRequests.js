const express = require('express');
const router = express.Router();
const adminRequestsController = require('../controllers/adminRequestsController');
const { verifySuperAdmin } = require('../middleware/authMiddleware');

router.get('/', verifySuperAdmin, adminRequestsController.getAdminRequests);
router.post('/operators', verifySuperAdmin, adminRequestsController.createOperator);
router.put('/operators/:id', verifySuperAdmin, adminRequestsController.updateOperator);
router.put('/operators/:id/disable', verifySuperAdmin, adminRequestsController.disableOperator);
router.put('/operators/:id/enable', verifySuperAdmin, adminRequestsController.enableOperator);
router.put('/operators/:id/password', verifySuperAdmin, adminRequestsController.resetOperatorPassword);

router.put('/approve/:id', verifySuperAdmin, adminRequestsController.approveAdmin);
router.put('/reject/:id', verifySuperAdmin, adminRequestsController.rejectAdmin);
router.delete('/remove/:id', verifySuperAdmin, adminRequestsController.removeAdmin);

module.exports = router;
