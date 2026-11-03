const express = require('express');
const router = express.Router();
const {normalPracticeRevision,exportNormalPractice}=require('../controllers/normalPracticeRevisionController');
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
  bulkDeletePassages,
  bulkRenamePassages,
  bulkUnassignPassages
} = require('../controllers/passageController');
const { verifySuperAdmin, requireDepartment } = require('../middleware/authMiddleware');
const { DEPARTMENTS } = require('../constants/adminDepartments');
const { gateCoursePassages } = require('../middleware/coursePassageGate');
const { coursePassageRevision } = require('../controllers/coursePassageRevisionController');
const { generalPracticeRevision, exportGeneralPractice } = require('../controllers/generalPracticeRevisionController');
const {certificatePassageRevision,exportCertificateBank} = require('../controllers/certificatePassageRevisionController');

const passagesDept = DEPARTMENTS.PASSAGE_MANAGEMENT;

// The full list includes paid course passages, so only passage managers read it.
router.get('/', requireDepartment(passagesDept), getAllPassages);
// Free test categories are public; course categories need a buyer or an admin.
router.get('/test/:testType', gateCoursePassages, getPassagesByTestType);

router.post('/assign', requireDepartment(passagesDept), assignPassage);
router.post('/unassign', requireDepartment(passagesDept), unassignPassage);
router.post('/bulk-import', requireDepartment(passagesDept), bulkImportPassages);
router.post('/course-revision', requireDepartment(passagesDept), coursePassageRevision);
router.post('/general-practice-revision', requireDepartment(passagesDept), generalPracticeRevision);
router.get('/general-practice-revision', requireDepartment(passagesDept), exportGeneralPractice);
router.post('/certificate-revision',requireDepartment(passagesDept),certificatePassageRevision);
router.get('/certificate-revision',requireDepartment(passagesDept),exportCertificateBank);
router.post('/normal-practice-revision/:slug',requireDepartment(passagesDept),normalPracticeRevision);
router.get('/normal-practice-revision/:slug',requireDepartment(passagesDept),exportNormalPractice);
router.post('/bulk-unassign', requireDepartment(passagesDept), bulkUnassignPassages);
router.post('/bulk-rename', requireDepartment(passagesDept), bulkRenamePassages);
router.post('/bulk-delete', verifySuperAdmin, bulkDeletePassages);
router.post('/', requireDepartment(passagesDept), createPassage);
router.get('/:id', requireDepartment(passagesDept), getPassageById);
router.put('/:id', requireDepartment(passagesDept), updatePassage);
router.delete('/:id', verifySuperAdmin, deletePassage);

module.exports = router;
