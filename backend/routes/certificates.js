const express = require('express');
const router = express.Router();
const certificateController = require('../controllers/certificateController');

// Generate certificate (Public endpoint for test takers)
router.post('/generate', certificateController.generateCertificate);

// Generate course completion certificate
router.post('/course-generate', certificateController.generateCourseCertificate);

// Download certificate
router.get('/download/:certificateId', certificateController.downloadCertificate);

// Verify certificate
router.get('/verify/:verificationCode', certificateController.verifyCertificate);

// Get user certificate
router.get('/user/:userId', certificateController.getUserCertificate);

// List all certificates
router.get('/all', certificateController.getAllCertificates);

module.exports = router;