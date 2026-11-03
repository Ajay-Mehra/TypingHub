const crypto = require('crypto');
const Certificate = require('../models/Certificate');
const User = require('../models/User');
const Course = require('../models/Course');
const {generatePDFCertificate} = require('../utils/certificatePdf');
const fs = require('fs');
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
  const text = String(value == null ? '' : value).normalize('NFC').trim().replace(/\s+/g, ' ');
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
      if(err.code===11000&&err.keyPattern?.sourceAttemptId)throw err;
      if (err.code !== 11000) throw err;
    }
  }
  throw lastError;
};

const typingCertificateBody = cert => ({
  id:cert.certificateId,certificateId:cert.certificateId,verificationCode:cert.verificationCode,
  userName:cert.userName,fatherName:cert.fatherName,relationType:cert.relationType,
  typingSpeed:cert.typingSpeed,accuracy:cert.accuracy,testDate:cert.testDate,criteria:cert.criteria,
  downloadUrl:'/api/certificates/download/'+cert.certificateId,
});
const sameCandidate = (cert,payload) => ['userName','fatherName','relationType','mobileNumber','email'].every(key=>
  String(cert[key]||'').normalize('NFC').trim().replace(/\s+/g,' ').toLowerCase()===String(payload[key]||'').normalize('NFC').trim().replace(/\s+/g,' ').toLowerCase());

// One durable credential per server-scored sitting, including lost responses.
const generateCertificate = async (req,res) => {
  let claimedAttempt=null,built=null;
  const respond=(cert,status=200)=>res.status(status).json({success:true,message:'Certificate ready',certificate:typingCertificateBody(cert)});
  try{
    req.body=req.body||{};built=buildCertificatePayload(req);
    if(built.error)return res.status(400).json({success:false,message:built.error});
    if(built.isCourse)return res.status(400).json({success:false,message:'Use /api/certificates/course-generate for course completion certificates.'});
    const attemptId=String(req.body.attemptId||'');
    if(!/^[a-f0-9]{32}$/.test(attemptId))return res.status(400).json({success:false,message:'Complete the three-stage test before generating a certificate.'});
    let stored=await Certificate.findOne({sourceAttemptId:attemptId});
    if(stored){
      if(!sameCandidate(stored,built.data))return res.status(409).json({success:false,message:'This sitting was issued with different candidate details. Use those same details to recover it.'});
      if(stored.isActive===false)return res.status(410).json({success:false,message:'This certificate has been revoked.'});
      return respond(stored);
    }
    let results=await certificateAttempts.certificateResults(attemptId);
    if(results.error?.status===409){
      const sitting=await CertificateAttempt.findOne({attemptId});
      if(sitting?.certificateId&&sitting.certificateId!=='pending'){
        stored=await Certificate.findOne({certificateId:sitting.certificateId});
        if(stored&&sameCandidate(stored,built.data)&&stored.isActive!==false)return respond(stored);
      }
      const since=sitting?.issuanceStartedAt||sitting?.createdAt;
      if(sitting?.certificateId==='pending'&&since&&Date.now()-new Date(since).getTime()>120000){
        const reset=await CertificateAttempt.updateOne({_id:sitting._id,certificateId:'pending',issuanceStartedAt:sitting.issuanceStartedAt||{$exists:false}},{$set:{certificateId:null},$unset:{issuanceStartedAt:1}});
        if(reset.modifiedCount===1)results=await certificateAttempts.certificateResults(attemptId);
      }
    }
    if(results.error)return res.status(results.error.status).json(results.error.body);
    claimedAttempt=await CertificateAttempt.findOneAndUpdate({_id:results.attempt._id,certificateId:null},{$set:{certificateId:'pending',issuanceStartedAt:new Date()}},{new:true});
    if(!claimedAttempt)return res.status(409).json({success:false,message:'Certificate generation is already in progress. Please retry shortly.'});
    const ownerId=req.user?String(req.user._id):'GUEST-'+crypto.randomBytes(8).toString('hex');
    const cert=await persistCertificate({...built.data,userId:ownerId,sourceAttemptId:attemptId,
      typingSpeed:results.typingSpeed,accuracy:results.accuracy,testResults:results.testResults,criteria:results.criteria},false);
    // If only this cross-reference write fails, the issued credential is already
    // durable. Its unique sourceAttemptId makes a later retry recover the same ID.
    await CertificateAttempt.updateOne({_id:claimedAttempt._id,certificateId:'pending'},{$set:{certificateId:cert.certificateId},$unset:{issuanceStartedAt:1}}).catch(()=>{});
    claimedAttempt=null;return respond(cert,201);
  }catch(error){
    if(claimedAttempt)await CertificateAttempt.updateOne({_id:claimedAttempt._id,certificateId:'pending'},{$set:{certificateId:null},$unset:{issuanceStartedAt:1}}).catch(()=>{});
    if(error.code===11000&&built&&!built.error){
      const cert=await Certificate.findOne({sourceAttemptId:String(req.body.attemptId)}).catch(()=>null);
      if(cert&&sameCandidate(cert,built.data)&&cert.isActive!==false)return respond(cert);
    }
    console.error('Certificate issuance failed:',error.code||'database/validation failure');
    return res.status(500).json({success:false,message:'Certificate could not be generated. Your passed sitting is retained; please retry.'});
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

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Cache-Control','private, no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Disposition', 'inline; filename="typing-certificate-' + certificate.certificateId + '.pdf"');

    res.sendFile(pdfPath, (err) => {
      // Always clean up, whether the transfer succeeded or the client aborted.
      fs.promises.unlink(pdfPath).catch(() => {});
      if(!err)void Certificate.updateOne({_id:certificate._id},{$inc:{downloadCount:1}}).catch(()=>{});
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
  res.setHeader('Cache-Control','no-store');
  try {
    const verificationCode = String(req.params.verificationCode || '').trim().toUpperCase();
    // req.query values can be arrays or objects when the parameter is repeated;
    // calling .trim() on those threw and produced a 500.
    const rawName = typeof req.query.name === 'string' ? req.query.name : '';
    const candidateName = rawName.normalize('NFC').trim().replace(/\s+/g,' ').toLowerCase();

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
      && certificate.userName.normalize('NFC').toLowerCase().trim().replace(/\s+/g,' ') === candidateName;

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
        criteria: certificate.criteria,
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
        criteria: certificate.criteria,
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
