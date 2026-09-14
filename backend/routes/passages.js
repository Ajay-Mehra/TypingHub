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
const { verifySuperAdmin, requireDepartment } = require('../middleware/authMiddleware');
const { DEPARTMENTS } = require('../constants/adminDepartments');

const passagesDept = DEPARTMENTS.PASSAGE_MANAGEMENT;

// Public routes
router.get('/', getAllPassages);
router.get('/test/:testType', getPassagesByTestType);

router.post('/assign', requireDepartment(passagesDept), assignPassage);
router.post('/unassign', requireDepartment(passagesDept), unassignPassage);
router.post('/bulk-import', requireDepartment(passagesDept), bulkImportPassages);
router.post('/bulk-delete', verifySuperAdmin, bulkDeletePassages);
router.post('/', requireDepartment(passagesDept), createPassage);
router.get('/:id', requireDepartment(passagesDept), getPassageById);
router.put('/:id', requireDepartment(passagesDept), updatePassage);
router.delete('/:id', verifySuperAdmin, deletePassage);

module.exports = router;
