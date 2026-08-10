const Certificate = require('../models/Certificate');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

// Memory storage fallback in case DB is offline during testing
const inMemoryCertificates = new Map();

// Generate certificate
const generateCertificate = async (req, res) => {
  try {
    const { 
      userId, 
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

    if (!userName || !userName.trim()) {
      return res.status(400).json({ success: false, message: 'Candidate Name is required' });
    }

    if (!fatherName || !fatherName.trim()) {
      return res.status(400).json({ success: false, message: "Father's Name is required" });
    }

    const isCourse = certificateType === 'course_completion';
    const genUserId = userId || `USER-${Date.now()}`;
    const timestamp = Date.now();
    const certId = (isCourse ? 'COURSE-CERT-' : 'CERT-') + timestamp + '-' + Math.random().toString(36).substr(2, 6).toUpperCase();
    const verCode = (isCourse ? 'CC-' : 'VC-') + Math.random().toString(36).substr(2, 8).toUpperCase();

    const certData = {
      userId: genUserId,
      userName: userName.trim(),
      fatherName: fatherName.trim(),
      relationType: relationType || 'S/o',
      mobileNumber: (mobileNumber || '').trim(),
      email: (email || '').trim(),
      certificateId: certId,
      verificationCode: verCode,
      certificateType: isCourse ? 'course_completion' : 'typing_test',
      courseId: isCourse ? (courseId || 'complete-typing-course') : null,
      courseName: isCourse ? (courseName || 'Complete Touch Typing Course') : undefined,
      totalModules: isCourse ? (totalModules || 30) : undefined,
      typingSpeed: Math.round(typingSpeed || 0),
      accuracy: Math.round(accuracy || 0),
      testResults: testResults || [],
      testDate: new Date(),
      downloadCount: 0
    };

    let savedCert = certData;

    try {
      const certificate = new Certificate(certData);
      savedCert = await certificate.save();
    } catch (dbError) {
      console.warn('MongoDB save fallback, storing in memory:', dbError.message);
      inMemoryCertificates.set(verCode, certData);
      inMemoryCertificates.set(certId, certData);
    }

    // Generate PDF certificate
    const pdfPath = await generatePDFCertificate(savedCert);
    savedCert.certificateUrl = pdfPath;

    res.status(201).json({
      success: true,
      message: 'Certificate generated successfully',
      certificate: {
        id: savedCert.certificateId,
        verificationCode: savedCert.verificationCode,
        userName: savedCert.userName,
        fatherName: savedCert.fatherName,
        relationType: savedCert.relationType,
        typingSpeed: savedCert.typingSpeed,
        accuracy: savedCert.accuracy,
        downloadUrl: `/api/certificates/download/${savedCert.certificateId}`
      }
    });

  } catch (error) {
    console.error('Error generating certificate:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error generating certificate: ' + error.message 
    });
  }
};

// Download certificate
const downloadCertificate = async (req, res) => {
  try {
    const { certificateId } = req.params;
    
    let certificate = null;
    try {
      certificate = await Certificate.findOne({ certificateId });
    } catch (e) {
      certificate = inMemoryCertificates.get(certificateId);
    }

    if (!certificate) {
      certificate = inMemoryCertificates.get(certificateId);
    }

    if (!certificate) {
      return res.status(404).json({ 
        success: false, 
        message: 'Certificate record not found' 
      });
    }

    // Generate PDF and serve inline in browser (Prevents local duplicate file caching confusion)
    const pdfPath = await generatePDFCertificate(certificate);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="typing-certificate-${certificateId}.pdf"`);
    res.sendFile(pdfPath);

  } catch (error) {
    console.error('Error downloading certificate:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error downloading certificate' 
    });
  }
};

// Generate course completion certificate
const generateCourseCertificate = async (req, res) => {
  try {
    const {
      userId,
      userName,
      fatherName,
      relationType,
      mobileNumber,
      email,
      typingSpeed,
      accuracy,
      courseId,
      courseName,
      totalModules
    } = req.body;

    if (!userName || !userName.trim()) {
      return res.status(400).json({ success: false, message: 'Full Name is required' });
    }

    if (!fatherName || !fatherName.trim()) {
      return res.status(400).json({ success: false, message: "Father's Name is required" });
    }

    const genUserId = userId || `USER-${Date.now()}`;
    const timestamp = Date.now();
    const certId = 'COURSE-CERT-' + timestamp + '-' + Math.random().toString(36).substr(2, 6).toUpperCase();
    const verCode = 'CC-' + Math.random().toString(36).substr(2, 8).toUpperCase();

    const certData = {
      userId: genUserId,
      userName: userName.trim(),
      fatherName: fatherName.trim(),
      relationType: relationType || 'S/o',
      mobileNumber: (mobileNumber || '').trim(),
      email: (email || '').trim(),
      certificateId: certId,
      verificationCode: verCode,
      certificateType: 'course_completion',
      courseId: courseId || 'complete-typing-course',
      courseName: courseName || 'Complete Touch Typing Course',
      totalModules: totalModules || 30,
      typingSpeed: Math.round(typingSpeed || 30),
      accuracy: Math.round(accuracy || 95),
      testResults: [],
      testDate: new Date(),
      downloadCount: 0
    };

    let savedCert = certData;

    try {
      const certificate = new Certificate(certData);
      savedCert = await certificate.save();
    } catch (dbError) {
      console.warn('MongoDB save fallback, storing in memory:', dbError.message);
      inMemoryCertificates.set(verCode, certData);
      inMemoryCertificates.set(certId, certData);
    }

    res.status(201).json({
      success: true,
      message: 'Course completion certificate generated successfully',
      certificate: {
        id: savedCert.certificateId,
        certificateId: savedCert.certificateId,
        verificationCode: savedCert.verificationCode,
        userName: savedCert.userName,
        fatherName: savedCert.fatherName,
        relationType: savedCert.relationType,
        typingSpeed: savedCert.typingSpeed,
        accuracy: savedCert.accuracy,
        certificateType: savedCert.certificateType,
        courseName: savedCert.courseName,
        totalModules: savedCert.totalModules,
        testDate: savedCert.testDate
      }
    });

  } catch (error) {
    console.error('Error generating course certificate:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error generating course certificate: ' + error.message 
    });
  }
};

// Verify certificate
const verifyCertificate = async (req, res) => {
  try {
    const { verificationCode } = req.params;
    const { name } = req.query;

    const cleanCode = (verificationCode || '').trim().toUpperCase();
    const cleanName = (name || '').trim().toLowerCase();

    if (!cleanName) {
      return res.status(400).json({ 
        success: false, 
        message: 'Candidate Name is required for verification.' 
      });
    }

    let certificate = null;
    try {
      certificate = await Certificate.findOne({ 
        $or: [{ verificationCode: cleanCode }, { certificateId: cleanCode }] 
      });
    } catch (e) {
      certificate = inMemoryCertificates.get(cleanCode);
    }

    if (!certificate) {
      certificate = inMemoryCertificates.get(cleanCode);
    }

    if (!certificate) {
      return res.status(404).json({ 
        success: false, 
        message: 'Invalid verification code or Certificate ID' 
      });
    }

    // Compare name (case-insensitive and trimmed)
    if (certificate.userName.toLowerCase().trim() !== cleanName) {
      return res.status(400).json({
        success: false,
        message: 'Verification Code and Candidate Name do not match.'
      });
    }

    const isCourse = 
      certificate.certificateType === 'course_completion' ||
      cleanCode.startsWith('CC-') ||
      cleanCode.startsWith('COURSE-CERT-') ||
      (certificate.certificateId && certificate.certificateId.startsWith('COURSE-CERT-'));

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
        totalModules: isCourse ? (certificate.totalModules || 30) : undefined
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

// Get user certificate
const getUserCertificate = async (req, res) => {
  try {
    const { userId } = req.params;
    const certificate = await Certificate.findOne({ userId }).sort({ createdAt: -1 });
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
        typingSpeed: certificate.typingSpeed,
        accuracy: certificate.accuracy,
        testDate: certificate.testDate,
        downloadUrl: `/api/certificates/download/${certificate.certificateId}`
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

      const uploadsDir = path.join(__dirname, '..', 'uploads', 'certificates');
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }

      const pdfPath = path.join(uploadsDir, `${certificate.certificateId}.pdf`);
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
         .text(`S/o Shri ${certificate.fatherName || 'N/A'}`, 0, nameY + 36, { align: 'center' });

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
  getAllCertificates: async (req, res) => {
    try {
      const certificates = await Certificate.find().sort({ createdAt: -1 }).lean();
      res.json({ success: true, certificates });
    } catch (error) {
      console.error('Error fetching certificates:', error);
      res.status(500).json({ success: false, message: 'Error fetching certificates' });
    }
  }
};