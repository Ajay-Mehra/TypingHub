const express = require('express');
const router = express.Router();
const {
  getCompetitionStatus,
  registerForCompetition,
  joinCompetition,
  startCompetitionAttempt,
  submitCompetitionResult,
  getPublicResults,
  getAllRegistrations,
  getCompetitionResults,
  updateCompetitionSettings,
  deleteAllRegistrations,
  deleteAllResults,
  publishResults,
  unpublishResults,
  downloadResultsPDF,
  startNewCompetition,
  cancelCompetition,
  getCompetitionHistory
} = require('../controllers/competitionController');
const { verifySuperAdmin, requireDepartment } = require('../middleware/authMiddleware');
const { DEPARTMENTS, hasDepartmentAccess } = require('../constants/adminDepartments');
const jwt = require('jsonwebtoken');
const config = require('../config');
const Admin = require('../models/Admin');

/**
 * Sets req.admin when a valid admin token is present, without requiring one.
 * getCompetitionStatus uses it to decide whether to include the passage, which
 * administrators need in order to edit it but which must stay hidden from
 * entrants until they join with a valid secret ID.
 */
const detectAdmin = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return next();
  try {
    const decoded = jwt.verify(header.slice('Bearer '.length).trim(), config.ACCESS_TOKEN_SECRET);
    if (decoded.role !== 'super_admin' && decoded.role !== 'sub_admin') return next();
    const admin = await Admin.findById(decoded.id);
    if (admin && admin.isApproved && (admin.tokenVersion || 0) === (decoded.tokenVersion || 0)
      && hasDepartmentAccess(admin, [DEPARTMENTS.EXAM_COMPETITION])) {
      req.admin = admin;
    }
  } catch {
    // Anonymous caller.
  }
  return next();
};

// Public routes
router.get('/status', detectAdmin, getCompetitionStatus);
router.get('/public-results', getPublicResults);
router.post('/register', registerForCompetition);
router.post('/join', joinCompetition);
router.post('/start', startCompetitionAttempt);
router.post('/submit-result', submitCompetitionResult);

// Admin routes (protected)
router.get('/admin/registrations', requireDepartment(DEPARTMENTS.EXAM_COMPETITION), getAllRegistrations);
router.get('/admin/results', requireDepartment(DEPARTMENTS.EXAM_COMPETITION), getCompetitionResults);
router.put('/admin/settings', requireDepartment(DEPARTMENTS.EXAM_COMPETITION), updateCompetitionSettings);
router.delete('/admin/registrations', verifySuperAdmin, deleteAllRegistrations);
router.delete('/admin/results', verifySuperAdmin, deleteAllResults);
router.post('/admin/publish-results', requireDepartment(DEPARTMENTS.EXAM_COMPETITION), publishResults);
router.post('/admin/unpublish-results', requireDepartment(DEPARTMENTS.EXAM_COMPETITION), unpublishResults);
router.get('/admin/download-results', requireDepartment(DEPARTMENTS.EXAM_COMPETITION), downloadResultsPDF);
router.get('/admin/history', requireDepartment(DEPARTMENTS.EXAM_COMPETITION), getCompetitionHistory);
// Archives the current competition (registrations and results are kept) and
// creates a fresh closed one.
router.post('/admin/new', requireDepartment(DEPARTMENTS.EXAM_COMPETITION), startNewCompetition);
// Moves money (refunds every paid entry), so Super Admin only.
router.post('/admin/cancel', verifySuperAdmin, cancelCompetition);

module.exports = router;
