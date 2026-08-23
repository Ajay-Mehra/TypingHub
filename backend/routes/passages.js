const express = require('express');
const router = express.Router();
const {
  getAllPassages,
  getPassageById,
  createPassage,
  updatePassage,
  deletePassage,
  getPassagesByTestType,
  assignPassage,
  unassignPassage,
  bulkImportPassages,
  bulkDeletePassages
} = require('../controllers/passageController');
const { verifyAdmin, verifySuperAdmin } = require('../middleware/authMiddleware');

// Public routes
router.get('/', getAllPassages);
router.get('/test/:testType', getPassagesByTestType);

// Protected routes (admin only)
router.post('/assign', verifyAdmin, assignPassage);
router.post('/unassign', verifyAdmin, unassignPassage);
router.post('/bulk-import', verifyAdmin, bulkImportPassages);
// Super-admin only, matching DELETE /:id below. Guarding the single delete with
// verifySuperAdmin while leaving the bulk delete on verifyAdmin let any
// sub-admin remove every passage in the database by listing their ids here.
router.post('/bulk-delete', verifySuperAdmin, bulkDeletePassages);
router.post('/', verifyAdmin, createPassage);
router.get('/:id', verifyAdmin, getPassageById);
router.put('/:id', verifyAdmin, updatePassage);
router.delete('/:id', verifySuperAdmin, deletePassage);

module.exports = router;