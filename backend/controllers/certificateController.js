const crypto = require('crypto');
const Certificate = require('../models/Certificate');
const User = require('../models/User');
const Course = require('../models/Course');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { resolveEntitlement } = require('../middleware/courseAccessMiddleware');
const CertificateAttempt = require('../models/CertificateAttempt');
const certificateAttempts = require('../utils/certificateAttempts');
const CourseLevelAttempt = require('../models/CourseLevelAttempt');
const courseLevelAttempts = require('../utils/courseLevelAttempts');
const courseCertificate = require('../utils/courseCertificate');

// A certificate is a credential. Everything below assumes it must be durably
// persisted before we tell the caller it exists, must be unguessable, and must
// never be handed to someone who is not entitled to it.
//
// The previous in-memory Map fallback has been removed: when the database was
// unreachable it returned HTTP 201 for a certificate that was never stored, so
// the holder got an id that would fail verification forever — and the Map grew
// without bound.

const MAX_NAME_LENGTH = 80;
const MAX_WPM = 250;
const RELATION_TYPES = ['S/o', 'D/o', 'W/o', 'C/o'];

// Built with RegExp so no literal control characters appear in this source.
const CONTROL_CHARS = new RegExp('[\u0000-\u001F\u007F]');

/**
 * Unguessable public identifiers. Math.random() is neither unguessable nor
 * collision-safe, and the old ids embedded Date.now(), so they were also
 * enumerable by issue time.
 */
const newCertificateId = (isCourse) =>
  `${isCourse ? 'COURSE-CERT' : 'CERT'}-${crypto.randomBytes(9).toString('hex').toUpperCase()}`;

const newVerificationCode = (isCourse) =>
  `${isCourse ? 'CC' : 'VC'}-${crypto.randomBytes(9).toString('hex').toUpperCase()}`;

/** Trims and length-caps a free-text field that is rendered into a PDF. */
const cleanName = (value, label) => {
  const text = String(value == null ? '' : value).trim().replace(/\s+/g, ' ');
  if (!text) return { error: `${label} is required` };
  if (text.length > MAX_NAME_LENGTH) return { error: `${label} must be ${MAX_NAME_LENGTH} characters or fewer` };
  // Control characters would corrupt the PDF text stream.
  if (CONTROL_CHARS.test(text)) return { error: `${label} contains invalid characters` };
  return { value: text };
};

/** Clamps a self-reported metric into a physically possible range. */
const clampMetric = (value, max, fallback) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.round(Math.min(max, Math.max(0, n)));
};

const sanitizeContact = ({ mobileNumber, email }) => {
  const mobile = String(mobileNumber || '').trim();
  const mail = String(email || '').trim().toLowerCase();
  if (mobile && !/^[6-9]\d{9}$/.test(mobile)) return { error: 'Enter a valid 10-digit mobile number' };
  if (mail && (mail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail))) {
    return { error: 'Enter a valid email address' };
  }
  return { mobile, email: mail };
};

// ── Certificate issuance ──────────────────────────────────────────────
//
// NOTE ON TRUST: the speed and accuracy on a certificate never come from the
// request body. Typing-test certificates take them from three stages the
// server timed and scored (utils/certificateAttempts.js); course certificates
// from a passed, server-scored Level 30 attempt (utils/courseLevelAttempts.js).
// The body's metrics are still clamped by buildCertificatePayload, then
// replaced before anything is stored.

const buildCertificatePayload = (req, { forceCourse = false } = {}) => {
  const {
    userName,
    fatherName,
    relationType,
    mobileNumber,
    email,
    typingSpeed,
    accuracy,
    testResults,
    certificateType,
    courseId,
    courseName,
    totalModules
  } = req.body;

  const nameResult = cleanName(userName, 'Candidate Name');
  if (nameResult.error) return { error: nameResult.error };

  const fatherResult = cleanName(fatherName, "Father's Name");
  if (fatherResult.error) return { error: fatherResult.error };

  const contact = sanitizeContact({ mobileNumber, email });
  if (contact.error) return { error: contact.error };

  const isCourse = forceCourse || certificateType === 'course_completion';

  // Only keep a bounded, numeric summary of the per-stage results; the raw
  // array used to be persisted verbatim from the request body.
  const stages = Array.isArray(testResults) ? testResults.slice(0, 10) : [];
  const safeStages = stages.map((stage, index) => ({
    testNumber: Number(stage && stage.testNumber) || index + 1,
    wpm: clampMetric(stage && (stage.wpm !== undefined ? stage.wpm : stage.netSpeed), MAX_WPM, 0),
    accuracy: clampMetric(stage && stage.accuracy, 100, 0),
    errors: clampMetric(stage && (stage.errors !== undefined ? stage.errors : stage.mistakes), 100000, 0)
  }));

  return {
    isCourse,
    data: {
      userName: nameResult.value,
      fatherName: fatherResult.value,
      relationType: RELATION_TYPES.includes(relationType) ? relationType : 'S/o',
      mobileNumber: contact.mobile,
      email: contact.email,
      certificateType: isCourse ? 'course_completion' : 'typing_test',
      courseId: isCourse ? String(courseId || 'complete-typing-course').slice(0, 64) : null,
      courseName: isCourse ? String(courseName || 'Complete Touch Typing Course').slice(0, 120) : undefined,
      totalModules: isCourse ? clampMetric(totalModules, 500, 30) : undefined,
      typingSpeed: clampMetric(typingSpeed, MAX_WPM, 0),
      accuracy: clampMetric(accuracy, 100, 0),
      testResults: safeStages,
      testDate: new Date(),
      downloadCount: 0
    }
  };
};

/**
 * Persists a certificate, retrying on the astronomically unlikely event of an
 * id collision. A failure here is a hard failure: the caller must never be told
 * a certificate exists when it was not written.
 */
const persistCertificate = async (payload, isCourse) => {
  let lastError;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await Certificate.create({
        ...payload,
        certificateId: newCertificateId(isCourse),
        verificationCode: newVerificationCode(isCourse)
      });
    } catch (err) {
      lastError = err;
      if (err.code !== 11000) throw err;
    }
  }
  throw lastError;
};

// Generate certificate (typing test)
const generateCertificate = async (req, res) => {
  let claimedAttempt = null;
  try {
    // Speed and accuracy come only from the three stages the server timed and
    // scored on this attempt; whatever the request body claims is ignored.
    let results = null;
    if (req.body && req.body.certificateType !== 'course_completion') {
      results = await certificateAttempts.certificateResults(req.body.attemptId);
      if (results.error) return res.status(results.error.status).json(results.error.body);
      req.body.typingSpeed = results.typingSpeed;
      req.body.accuracy = results.accuracy;
      req.body.testResults = results.testResults;
    }

    const built = buildCertificatePayload(req);
    if (built.error) {
      return res.status(400).json({ success: false, message: built.error });
    }

    // Course-completion certificates must go through the entitlement check, so
    // they cannot be minted by flipping certificateType on this endpoint.
    if (built.isCourse) {
      return res.status(400).json({
        success: false,
        message: 'Use /api/certificates/course-generate for course completion certificates.'
      });
    }

    // Claim the attempt only once the details are valid, so a typo in the
    // name does not lock it; the claim stops two clicks issuing two certificates.
    if (results) {
      claimedAttempt = await CertificateAttempt.findOneAndUpdate(
        { _id: results.attempt._id, certificateId: null },
        { $set: { certificateId: 'pending' } },
        { new: true }
      );
      if (!claimedAttempt) {
        return res.status(409).json({ success: false, message: 'A certificate has already been issued for this test.' });
      }
    }

    // Bind the certificate to the signed-in account when there is one.
    const ownerId = req.user
      ? String(req.user._id)
      : 'GUEST-' + crypto.randomBytes(8).toString('hex');

    const savedCert = await persistCertificate({ ...built.data, userId: ownerId }, false);
    if (claimedAttempt) {
      await CertificateAttempt.updateOne({ _id: claimedAttempt._id }, { $set: { certificateId: savedCert.certificateId } });
      claimedAttempt = null;
    }

    res.status(201).json({
      success: true,
      message: 'Certificate generated successfully',
      certificate: {
        id: savedCert.certificateId,
        certificateId: savedCert.certificateId,
        verificationCode: savedCert.verificationCode,
        userName: savedCert.userName,
        fatherName: savedCert.fatherName,
        relationType: savedCert.relationType,
        typingSpeed: savedCert.typingSpeed,
        accuracy: savedCert.accuracy,
        testDate: savedCert.testDate,
        downloadUrl: '/api/certificates/download/' + savedCert.certificateId
      }
    });
  } catch (error) {
    if (claimedAttempt) {
      await CertificateAttempt.updateOne({ _id: claimedAttempt._id, certificateId: 'pending' }, { $set: { certificateId: null } }).catch(() => {});
    }
    console.error('Error generating certificate:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating certificate'
    });
  }
};

/** What the course-certificate endpoint returns for a stored certificate. */
const courseCertificateBody = (cert) => ({
  id: cert.certificateId,
  certificateId: cert.certificateId,
  verificationCode: cert.verificationCode,
  userName: cert.userName,
  fatherName: cert.fatherName,
  relationType: cert.relationType,
  typingSpeed: cert.typingSpeed,
  accuracy: cert.accuracy,
  certificateType: cert.certificateType,
  courseName: cert.courseName,
  totalModules: cert.totalModules,
  testDate: cert.testDate
});

/**
 * Re-issues an existing Complete Typing Course certificate from the learner's
 * best server-scored Level 30 pass when that is faster (utils/courseCertificate.js:
 * same id and verification code, new numbers and issue date, old numbers kept
 * in `revisions`). Resolves the updated certificate or null.
 */
const upgradeCourseCertificate = async (existing, userId) => {
  if (!existing || existing.courseId !== courseLevelAttempts.COURSE_ID || existing.isActive === false) return null;
  const best = await courseLevelAttempts.bestPassedAttempt(userId);
  return courseCertificate.upgradeCourseCertificate(existing, best);
};

// Generate course completion certificate.
// Requires an authenticated user who actually owns the course — previously any
// anonymous caller could name any course and be issued a completion credential.
const generateCourseCertificate = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Sign in to claim your course certificate.' });
    }

    const built = buildCertificatePayload(req, { forceCourse: true });
    if (built.error) {
      return res.status(400).json({ success: false, message: built.error });
    }

    const course = await Course.findOne({ courseId: built.data.courseId });
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    const owner = await User.findById(req.user._id).select('purchasedCourses courseEntitlements');
    if (!owner) {
      return res.status(401).json({ success: false, message: 'Sign in to claim your course certificate.' });
    }

    const entitlement = await resolveEntitlement(owner, course);
    if (!entitlement.hasAccess) {
      return res.status(403).json({
        success: false,
        message: entitlement.expired
          ? 'Your access to this course has expired.'
          : 'You have not purchased this course.'
      });
    }

    // One certificate per user per course; re-requesting returns it. When a
    // newer server-scored Level 30 pass is faster, the same certificate (same
    // id and verification code) is re-issued with the better numbers and a
    // new issue date; the old numbers stay in `revisions`, so a copy printed
    // earlier still verifies.
    const existing = await Certificate.findOne({
      userId: String(req.user._id),
      certificateType: 'course_completion',
      courseId: built.data.courseId
    });
    if (existing) {
      const upgraded = await upgradeCourseCertificate(existing, req.user._id);
      if (upgraded) {
        return res.status(200).json({
          success: true,
          upgraded: true,
          message: 'Course certificate updated with your better Level 30 result',
          certificate: courseCertificateBody(upgraded)
        });
      }
      return res.status(200).json({
        success: true,
        message: 'Course completion certificate already issued',
        certificate: courseCertificateBody(existing)
      });
    }

    // Speed and accuracy come only from a Level 30 attempt the server timed
    // and scored; whatever the request body claims is ignored. Only the
    // Complete Typing Course has such an assessment, so no other course can
    // be issued a new certificate (ones already issued are returned above).
    if (built.data.courseId !== courseLevelAttempts.COURSE_ID) {
      return res.status(400).json({ success: false, message: 'Course certificates are issued for the Complete Typing Course.' });
    }
    const level30 = await courseLevelAttempts.bestPassedAttempt(req.user._id);
    if (!level30) {
      return res.status(400).json({
        success: false,
        message: 'Pass the Level 30 final assessment (30 WPM, 95% accuracy) to claim your certificate.'
      });
    }

    let savedCert;
    try {
      savedCert = await persistCertificate({
        ...built.data,
        typingSpeed: level30.netSpeed,
        accuracy: level30.accuracy,
        testResults: [{ testNumber: courseLevelAttempts.LEVEL, wpm: level30.netSpeed, accuracy: level30.accuracy, errors: level30.mistakes || 0 }],
        userId: String(req.user._id),
        // Course title comes from the catalogue, not from the request body.
        courseName: course.title || built.data.courseName
      }, true);
    } catch (err) {
      // Two clicks raced; the unique (user, course) index kept the first.
      if (err && err.code === 11000) {
        return res.status(409).json({ success: false, message: 'Your course certificate is already being issued. Please reopen this window.' });
      }
      throw err;
    }
    await CourseLevelAttempt.updateOne({ _id: level30._id, certificateId: null }, { $set: { certificateId: savedCert.certificateId } }).catch(() => {});

    res.status(201).json({
      success: true,
      message: 'Course completion certificate generated successfully',
      certificate: courseCertificateBody(savedCert)
    });
  } catch (error) {
    console.error('Error generating course certificate:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating course certificate'
    });
  }
};

// Download certificate
const downloadCertificate = async (req, res) => {
  let pdfPath = null;
  try {
    const certificateId = String(req.params.certificateId || '');

    const certificate = await Certificate.findOne({ certificateId });
    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: 'Certificate record not found'
      });
    }

    // isActive is the revocation switch; it was defined on the schema but never
    // consulted, so a revoked certificate still downloaded normally.
    if (certificate.isActive === false) {
      return res.status(410).json({
        success: false,
        message: 'This certificate has been revoked.'
      });
    }

    // Render to a per-request temp file. The old code always wrote to
    // uploads/certificates/<certificateId>.pdf, so two concurrent downloads of
    // the same certificate raced on one path and could serve a truncated file —
    // and that directory is publicly served, exposing every holder's name.
    pdfPath = await generatePDFCertificate(certificate);

    await Certificate.updateOne({ _id: certificate._id }, { $inc: { downloadCount: 1 } });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Disposition', 'inline; filename="typing-certificate-' + certificate.certificateId + '.pdf"');

    res.sendFile(pdfPath, (err) => {
      // Always clean up, whether the transfer succeeded or the client aborted.
      fs.promises.unlink(pdfPath).catch(() => {});
      if (err && !res.headersSent) {
        res.status(500).json({ success: false, message: 'Error downloading certificate' });
      }
    });
  } catch (error) {
    console.error('Error downloading certificate:', error);
    if (pdfPath) fs.promises.unlink(pdfPath).catch(() => {});
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: 'Error downloading certificate'
      });
    }
  }
};

// Verify certificate
const verifyCertificate = async (req, res) => {
  try {
    const verificationCode = String(req.params.verificationCode || '').trim().toUpperCase();
    // req.query values can be arrays or objects when the parameter is repeated;
    // calling .trim() on those threw and produced a 500.
    const rawName = typeof req.query.name === 'string' ? req.query.name : '';
    const candidateName = rawName.trim().toLowerCase();

    if (!candidateName) {
      return res.status(400).json({
        success: false,
        message: 'Candidate Name is required for verification.'
      });
    }
    if (!verificationCode) {
      return res.status(400).json({
        success: false,
        message: 'A verification code is required.'
      });
    }

    const certificate = await Certificate.findOne({
      $or: [{ verificationCode }, { certificateId: verificationCode }]
    });

    // Same response for "no such code" and "name does not match", so this
    // endpoint cannot be used to confirm which codes exist.
    const matches = certificate
      && certificate.userName.toLowerCase().trim() === candidateName;

    if (!matches) {
      return res.status(404).json({
        success: false,
        message: 'No certificate matches that verification code and candidate name.'
      });
    }

    if (certificate.isActive === false) {
      return res.status(410).json({
        success: false,
        message: 'This certificate has been revoked and is no longer valid.'
      });
    }

    const isCourse = certificate.certificateType === 'course_completion';

    // Deliberately does NOT include mobileNumber or email: verification only
    // needs to confirm the credential, not disclose the holder's contact
    // details to whoever holds the code.
    res.json({
      success: true,
      certificate: {
        userName: certificate.userName,
        fatherName: certificate.fatherName,
        relationType: certificate.relationType,
        typingSpeed: certificate.typingSpeed,
        accuracy: certificate.accuracy,
        testDate: certificate.testDate,
        certificateId: certificate.certificateId,
        verificationCode: certificate.verificationCode,
        certificateType: isCourse ? 'course_completion' : 'typing_test',
        courseName: isCourse ? (certificate.courseName || 'Complete Touch Typing Course') : undefined,
        totalModules: isCourse ? (certificate.totalModules || 30) : undefined,
        // A re-issued course certificate keeps its code; the numbers printed
        // on earlier copies are listed so those copies still verify.
        previousResults: isCourse && Array.isArray(certificate.revisions) && certificate.revisions.length
          ? certificate.revisions.map((r) => ({ typingSpeed: r.typingSpeed, accuracy: r.accuracy, testDate: r.testDate }))
          : undefined
      }
    });
  } catch (error) {
    console.error('Error verifying certificate:', error);
    res.status(500).json({
      success: false,
      message: 'Error verifying certificate'
    });
  }
};

// Get a user's latest certificate.
// Authenticated and ownership-scoped: this used to be public, so supplying any
// userId returned that person's name, father's name and verification code —
// which is everything needed to pass verification as them.
const getUserCertificate = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!req.admin && (!req.user || String(req.user._id) !== String(userId))) {
      return res.status(403).json({
        success: false,
        message: 'You can only view your own certificates.'
      });
    }

    const certificate = await Certificate.findOne({ userId: String(userId) }).sort({ createdAt: -1 });
    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: 'No certificate found for this user'
      });
    }

    res.json({
      success: true,
      certificate: {
        id: certificate.certificateId,
        verificationCode: certificate.verificationCode,
        userName: certificate.userName,
        fatherName: certificate.fatherName,
        relationType: certificate.relationType,
        typingSpeed: certificate.typingSpeed,
        accuracy: certificate.accuracy,
        testDate: certificate.testDate,
        downloadUrl: '/api/certificates/download/' + certificate.certificateId
      }
    });
  } catch (error) {
    console.error('Error getting user certificate:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting certificate'
    });
  }
};



/**
 * Generate a premium landscape PDF certificate matching the TypingHub brand.
 * Design: double border (navy + gold), logo at top, candidate name in large text,
 * performance stats box, footer credentials.
 */
const generatePDFCertificate = async (certificate) => {
  return new Promise((resolve, reject) => {
    try {
      // A4 Landscape: 841.89 x 595.28 pts
      const W = 841.89;
      const H = 595.28;

      const doc = new PDFDocument({
        size: 'A4',
        layout: 'landscape',
        margin: 0,
        info: {
          Title: `TypingHub Certificate - ${certificate.userName}`,
          Author: 'TypingHub (typinghub.in)',
          Subject: 'Typing Proficiency Certificate'
        }
      });

      // Rendered into a private temp directory with a per-request unique name.
      // Previously every render wrote to uploads/certificates/<id>.pdf, which is
      // (a) inside the publicly served /uploads mount, so anyone could enumerate
      // and read other people's certificates, and (b) a single shared path, so
      // concurrent renders of the same certificate truncated each other's file.
      // The caller deletes this file once the response has been sent.
      const tmpDir = path.join(os.tmpdir(), 'typinghub-certificates');
      if (!fs.existsSync(tmpDir)) {
        fs.mkdirSync(tmpDir, { recursive: true });
      }

      const pdfPath = path.join(
        tmpDir,
        `${certificate.certificateId}-${crypto.randomBytes(6).toString('hex')}.pdf`
      );
      const stream = fs.createWriteStream(pdfPath);
      doc.pipe(stream);

      // ── Background ────────────────────────────────────────────────────
      doc.rect(0, 0, W, H).fill('#FDFAF4');

      // ── Outer navy border ─────────────────────────────────────────────
      doc.rect(14, 14, W - 28, H - 28)
         .lineWidth(5)
         .strokeColor('#0f2552')
         .stroke();

      // ── Inner gold border ─────────────────────────────────────────────
      doc.rect(22, 22, W - 44, H - 44)
         .lineWidth(1.5)
         .strokeColor('#C9A84C')
         .stroke();

      // ── Gold corner ornaments (simple L-brackets) ─────────────────────
      const corners = [
        [28, 28], [W - 28, 28], [28, H - 28], [W - 28, H - 28]
      ];
      const ornSize = 18;
      corners.forEach(([cx, cy], i) => {
        const dirX = i % 2 === 0 ? 1 : -1;
        const dirY = i < 2 ? 1 : -1;
        doc.moveTo(cx, cy + dirY * ornSize)
           .lineTo(cx, cy)
           .lineTo(cx + dirX * ornSize, cy)
           .lineWidth(2)
           .strokeColor('#C9A84C')
           .stroke();
      });

      // ── Logo image ────────────────────────────────────────────────────
      // Prefer a real-PNG copy in backend/assets; fall back gracefully on format errors
      const logoPaths = [
        path.join(__dirname, '..', 'assets', 'Main_LOGO_real.png'),
        path.join(__dirname, '..', 'assets', 'Main_LOGO.png'),
        path.join(__dirname, '..', '..', 'react-frontend', 'public', 'images', 'Main_LOGO.png')
      ];
      const logoSize = 60;
      const logoX = (W - logoSize) / 2;
      const logoY = 34;

      let logoInserted = false;
      for (const lp of logoPaths) {
        if (fs.existsSync(lp) && !logoInserted) {
          try {
            doc.image(lp, logoX, logoY, {
              width: logoSize,
              height: logoSize,
              fit: [logoSize, logoSize],
              align: 'center',
              valign: 'center'
            });
            logoInserted = true;
          } catch (_imgErr) {
            // File exists but format not supported by pdfkit — try next path
          }
        }
      }

      // ── Brand name & logo layout ──────────────────────────────────────
      doc.font('Helvetica-Bold')
         .fontSize(10.5)
         .fillColor('#0f2552')
         .text('TYPING HUB ASSESSMENT PLATFORM', 0, logoY + logoSize + 8, { align: 'center', characterSpacing: 1.5 });

      const isCourse = certificate.certificateType === 'course_completion' ||
        (certificate.verificationCode && certificate.verificationCode.startsWith('CC-')) ||
        (certificate.certificateId && certificate.certificateId.startsWith('COURSE-CERT-'));

      const certTitle = isCourse ? 'CERTIFICATE OF COURSE COMPLETION' : 'CERTIFICATE OF PROFICIENCY';
      const certSubtitle = isCourse 
        ? 'In Professional Touch Typing & Keyboard Operations Mastery' 
        : 'In Professional Keyboard Operation & Speed Assessment';
      const certDesc = isCourse
        ? `for successfully completing all ${certificate.totalModules || 30} structured milestone modules, mastering QWERTY touch-typing finger discipline, and achieving verified professional speed & accuracy standards.`
        : 'for successfully passing the online typing evaluation test and demonstrating professional proficiency in keyboard operations.';

      // ── Title & Subtitle ──────────────────────────────────────────────
      const titleY = logoY + logoSize + 28;
      doc.font('Times-Bold')
         .fontSize(23)
         .fillColor('#c9a84c')
         .text(certTitle, 0, titleY, { align: 'center' });

      doc.font('Times-Italic')
         .fontSize(11)
         .fillColor('#555555')
         .text(certSubtitle, 0, titleY + 28, { align: 'center' });

      doc.font('Times-Italic')
         .fontSize(11)
         .fillColor('#666666')
         .text('This is proudly certified and presented to', 0, titleY + 50, { align: 'center' });

      // ── Candidate Name ────────────────────────────────────────────────
      const nameY = titleY + 68;
      doc.font('Times-Bold')
         .fontSize(28)
         .fillColor('#0f2552')
         .text(certificate.userName, 0, nameY, { align: 'center' });

      // Gold line below name
      doc.moveTo(W / 2 - 70, nameY + 30)
         .lineTo(W / 2 + 70, nameY + 30)
         .lineWidth(1)
         .strokeColor('#c9a84c')
         .stroke();

      // Father's Name
      doc.font('Times-Roman')
         .fontSize(12)
         .fillColor('#444444')
         // relationType was collected from the candidate and then ignored here,
         // so every D/o, W/o and C/o certificate was printed as "S/o".
         .text(`${certificate.relationType || 'S/o'} Shri ${certificate.fatherName || 'N/A'}`, 0, nameY + 36, { align: 'center' });

      // Description
      doc.font('Helvetica')
         .fontSize(10)
         .fillColor('#555555')
         .text(
           certDesc,
           80, nameY + 54, { align: 'center', width: W - 160 }
         );

      // ── Stats box ─────────────────────────────────────────────────────
      const boxY = nameY + 86;
      if (isCourse) {
        const boxW = 540;
        const boxX = (W - boxW) / 2;
        const boxH = 36;
        const colW = boxW / 3;

        // Double gold borders box
        doc.rect(boxX, boxY, boxW, boxH)
           .lineWidth(2.5)
           .strokeColor('#c9a84c')
           .fillAndStroke('#FFFFFF', '#c9a84c');
            
        doc.rect(boxX + 2, boxY + 2, boxW - 4, boxH - 4)
           .lineWidth(0.8)
           .strokeColor('#c9a84c')
           .stroke();

        // Dividers
        doc.moveTo(boxX + colW, boxY + 4).lineTo(boxX + colW, boxY + boxH - 4).lineWidth(1).strokeColor('#c9a84c').stroke();
        doc.moveTo(boxX + colW * 2, boxY + 4).lineTo(boxX + colW * 2, boxY + boxH - 4).lineWidth(1).strokeColor('#c9a84c').stroke();

        // Box 1: Modules Completed
        doc.font('Helvetica').fontSize(10).fillColor('#555555').text('Modules:', boxX + 12, boxY + 13);
        doc.font('Helvetica-Bold').fontSize(12).fillColor('#0f2552').text(`${certificate.totalModules || 30} / ${certificate.totalModules || 30}`, boxX + 62, boxY + 12);

        // Box 2: Graduation Speed
        doc.font('Helvetica').fontSize(10).fillColor('#555555').text('Grad Speed:', boxX + colW + 12, boxY + 13);
        doc.font('Helvetica-Bold').fontSize(12).fillColor('#0f2552').text(`${certificate.typingSpeed} WPM`, boxX + colW + 74, boxY + 12);

        // Box 3: Accuracy
        doc.font('Helvetica').fontSize(10).fillColor('#555555').text('Accuracy:', boxX + colW * 2 + 16, boxY + 13);
        doc.font('Helvetica-Bold').fontSize(12).fillColor('#0f2552').text(`${certificate.accuracy}%`, boxX + colW * 2 + 68, boxY + 12);
      } else {
        const boxW = 380;
        const boxX = (W - boxW) / 2;
        const boxH = 36;

        // Double gold borders box
        doc.rect(boxX, boxY, boxW, boxH)
           .lineWidth(2.5)
           .strokeColor('#c9a84c')
           .fillAndStroke('#FFFFFF', '#c9a84c');
            
        doc.rect(boxX + 2, boxY + 2, boxW - 4, boxH - 4)
           .lineWidth(0.8)
           .strokeColor('#c9a84c')
           .stroke();

        // Center divider
        doc.moveTo(boxX + boxW / 2, boxY + 4)
           .lineTo(boxX + boxW / 2, boxY + boxH - 4)
           .lineWidth(1)
           .strokeColor('#c9a84c')
           .stroke();

        // Speed text
        doc.font('Helvetica')
           .fontSize(11.5)
           .fillColor('#555555')
           .text('Average Speed:', boxX + 24, boxY + 12);
        doc.font('Helvetica-Bold')
           .fontSize(13.5)
           .fillColor('#0f2552')
           .text(`${certificate.typingSpeed} WPM`, boxX + 115, boxY + 11);

        // Accuracy text
        doc.font('Helvetica')
           .fontSize(11.5)
           .fillColor('#555555')
           .text('Accuracy:', boxX + boxW / 2 + 24, boxY + 12);
        doc.font('Helvetica-Bold')
           .fontSize(13.5)
           .fillColor('#0f2552')
           .text(`${certificate.accuracy}%`, boxX + boxW / 2 + 90, boxY + 11);
      }

      // ── Footer ────────────────────────────────────────────────────────
      const footerY = boxY + 56;
      const formattedDate = new Date(certificate.testDate).toLocaleDateString('en-IN', {
        day: '2-digit', month: 'long', year: 'numeric'
      });

      // Left credentials
      const leftX = 48;
      doc.font('Helvetica-Bold').fontSize(8).fillColor('#111111').text('Certificate ID: ', leftX, footerY, { continued: true }).font('Helvetica').fillColor('#333333').text(certificate.certificateId);
      doc.font('Helvetica-Bold').fontSize(8).fillColor('#111111').text('Verification Code: ', leftX, footerY + 11, { continued: true }).font('Helvetica').fillColor('#d97706').text(certificate.verificationCode);
      doc.font('Helvetica-Bold').fontSize(8).fillColor('#111111').text('Date of Issue: ', leftX, footerY + 22, { continued: true }).font('Helvetica').fillColor('#444444').text(formattedDate);
      doc.font('Helvetica-Bold').fontSize(8).fillColor('#111111').text('Verify Online: ', leftX, footerY + 33, { continued: true }).font('Helvetica').fillColor('#2563eb').text('typinghub.in/certificate-verification');

      // Middle Wax Seal
      const sealX = W / 2;
      const sealY = footerY + 18;
      const sealR = 29;

      // 3D Red wax circles
      doc.circle(sealX, sealY, sealR).fillColor('#b91c1c').fill();
      doc.circle(sealX + 1, sealY + 1, sealR - 2).fillColor('#991b1b').fill();
      
      // Dashed inner border
      doc.circle(sealX, sealY, sealR - 4)
         .lineWidth(1)
         .strokeColor('rgba(255, 255, 255, 0.25)')
         .dash(2, { space: 2 })
         .stroke();
      doc.undash();

      // Seal text
      doc.font('Helvetica-Bold')
         .fontSize(5)
         .fillColor('#ffffff')
         .text('★', sealX - 25, sealY - 14, { width: 50, align: 'center' })
         .fontSize(7)
         .text('TYPING HUB', sealX - 25, sealY - 4, { width: 50, align: 'center' })
         .fontSize(5.5)
         .text('2026', sealX - 25, sealY + 6, { width: 50, align: 'center' });

      // Right signature column
      const sigX = W - 208;
      doc.font('Times-BoldItalic')
         .fontSize(19)
         .fillColor('#0f2552')
         .text('Ajay Mehra', sigX, footerY - 2, { width: 160, align: 'center' });

      // Signature line
      doc.moveTo(sigX + 30, footerY + 18)
         .lineTo(sigX + 130, footerY + 18)
         .lineWidth(0.8)
         .strokeColor('#333333')
         .stroke();

      // Signee Info
      doc.font('Helvetica-Bold')
         .fontSize(8)
         .fillColor('#111111')
         .text('Ajay Mehra', sigX, footerY + 22, { width: 160, align: 'center' });
      doc.font('Helvetica')
         .fontSize(7)
         .fillColor('#555555')
         .text('Authorized Signatory', sigX, footerY + 31, { width: 160, align: 'center' });
      doc.font('Helvetica')
         .fontSize(6.5)
         .fillColor('#777777')
         .text('Typing Hub Team', sigX, footerY + 39, { width: 160, align: 'center' });

      doc.end();

      stream.on('finish', () => resolve(pdfPath));
      stream.on('error', reject);

    } catch (error) {
      reject(error);
    }
  });
};

module.exports = {
  generateCertificate,
  generateCourseCertificate,
  downloadCertificate,
  verifyCertificate,
  getUserCertificate,
  // Administrator-only and paginated. This endpoint used to be public and
  // returned every Certificate document in full — names, father's names,
  // mobile numbers, email addresses and live verification codes for the entire
  // user base in a single unauthenticated GET.
  getAllCertificates: async (req, res) => {
    try {
      const page = Math.max(1, parseInt(req.query.page, 10) || 1);
      const limit = Math.min(200, Math.max(1, parseInt(req.query.limit, 10) || 50));

      const [certificates, total] = await Promise.all([
        Certificate.find()
          .sort({ createdAt: -1 })
          .skip((page - 1) * limit)
          .limit(limit)
          .lean(),
        Certificate.countDocuments()
      ]);

      res.json({
        success: true,
        certificates,
        total,
        page,
        pages: Math.ceil(total / limit) || 1
      });
    } catch (error) {
      console.error('Error fetching certificates:', error);
      res.status(500).json({ success: false, message: 'Error fetching certificates' });
    }
  }
};