const Certificate = require('../models/Certificate');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

// Memory storage fallback in case DB is offline during testing
const inMemoryCertificates = new Map();

// Generate certificate
const generateCertificate = async (req, res) => {
  try {
    const { userId, userName, fatherName, mobileNumber, email, typingSpeed, accuracy, testResults } = req.body;

    if (!userName || !userName.trim()) {
      return res.status(400).json({ success: false, message: 'Full Name is required' });
    }

    if (!fatherName || !fatherName.trim()) {
      return res.status(400).json({ success: false, message: "Father's Name is required" });
    }

    if ((!mobileNumber || !mobileNumber.trim()) && (!email || !email.trim())) {
      return res.status(400).json({ success: false, message: 'Either Mobile Number or Email Address is required' });
    }

    const genUserId = userId || `USER-${Date.now()}`;
    const timestamp = Date.now();
    const certId = 'CERT-' + timestamp + '-' + Math.random().toString(36).substr(2, 6).toUpperCase();
    const verCode = 'VC-' + Math.random().toString(36).substr(2, 8).toUpperCase();

    const certData = {
      userId: genUserId,
      userName: userName.trim(),
      fatherName: fatherName.trim(),
      mobileNumber: (mobileNumber || '').trim(),
      email: (email || '').trim(),
      certificateId: certId,
      verificationCode: verCode,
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

    // Send PDF file
    const pdfPath = path.join(__dirname, '..', 'uploads', 'certificates', `${certificateId}.pdf`);
    
    if (fs.existsSync(pdfPath)) {
      res.download(pdfPath, `typing-certificate-${certificateId}.pdf`);
    } else {
      // Regenerate if missing
      const newPdfPath = await generatePDFCertificate(certificate);
      res.download(newPdfPath, `typing-certificate-${certificateId}.pdf`);
    }

  } catch (error) {
    console.error('Error downloading certificate:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error downloading certificate' 
    });
  }
};

// Verify certificate
const verifyCertificate = async (req, res) => {
  try {
    const { verificationCode } = req.params;
    const cleanCode = (verificationCode || '').trim().toUpperCase();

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

    res.json({
      success: true,
      certificate: {
        userName: certificate.userName,
        fatherName: certificate.fatherName,
        typingSpeed: certificate.typingSpeed,
        accuracy: certificate.accuracy,
        testDate: certificate.testDate,
        certificateId: certificate.certificateId,
        verificationCode: certificate.verificationCode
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

      // ── Brand name ────────────────────────────────────────────────────
      doc.font('Helvetica-Bold')
         .fontSize(20)
         .fillColor('#0f2552')
         .text('TYPING HUB', 0, logoY + logoSize + 6, { align: 'center' });

      doc.font('Helvetica')
         .fontSize(8)
         .fillColor('#888888')
         .text('ONLINE TYPING TEST & ASSESSMENT PLATFORM  •  TYPINGHUB.IN', 0, logoY + logoSize + 29, { align: 'center', characterSpacing: 0.8 });

      // ── Gold divider line ─────────────────────────────────────────────
      const divY = logoY + logoSize + 44;
      doc.moveTo(W * 0.28, divY)
         .lineTo(W * 0.72, divY)
         .lineWidth(0.8)
         .strokeColor('#C9A84C')
         .stroke();

      // ── "CERTIFICATE OF PROFICIENCY" ──────────────────────────────────
      doc.font('Helvetica-Bold')
         .fontSize(24)
         .fillColor('#C9A84C')
         .text('CERTIFICATE OF PROFICIENCY', 0, divY + 10, { align: 'center' });

      doc.font('Helvetica-Oblique')
         .fontSize(10)
         .fillColor('#555555')
         .text('In Professional Keyboard Operation & Speed Assessment', 0, divY + 38, { align: 'center' });

      // ── Presented to ─────────────────────────────────────────────────
      doc.font('Helvetica-Oblique')
         .fontSize(10)
         .fillColor('#666666')
         .text('This is proudly certified and presented to', 0, divY + 60, { align: 'center' });

      // ── Candidate Name (large) ────────────────────────────────────────
      const nameY = divY + 80;
      doc.font('Helvetica-Bold')
         .fontSize(34)
         .fillColor('#0f2552')
         .text(certificate.userName, 0, nameY, { align: 'center' });

      // Underline below name
      const nameWidth = doc.widthOfString(certificate.userName, { fontSize: 34 });
      const underlineX = (W - Math.min(nameWidth, 400)) / 2;
      doc.moveTo(underlineX, nameY + 40)
         .lineTo(underlineX + Math.min(nameWidth, 400), nameY + 40)
         .lineWidth(1.2)
         .strokeColor('#C9A84C')
         .stroke();

      // ── Father name ───────────────────────────────────────────────────
      doc.font('Helvetica')
         .fontSize(11)
         .fillColor('#444444')
         .text(`S/o ${certificate.fatherName}`, 0, nameY + 48, { align: 'center' });

      // ── Description ───────────────────────────────────────────────────
      doc.font('Helvetica')
         .fontSize(9.5)
         .fillColor('#555555')
         .text(
           'for successfully passing the online typing evaluation test and demonstrating professional proficiency in keyboard operations.',
           80, nameY + 68, { align: 'center', width: W - 160 }
         );

      // ── Stats box ─────────────────────────────────────────────────────
      const boxY = nameY + 95;
      const boxX = W * 0.2;
      const boxW = W * 0.6;
      const boxH = 34;

      doc.roundedRect(boxX, boxY, boxW, boxH, 4)
         .lineWidth(0.8)
         .strokeColor('#CCCCCC')
         .fillAndStroke('#FFFFFF', '#CCCCCC');

      // Divider line in center of box
      doc.moveTo(boxX + boxW / 2, boxY + 5)
         .lineTo(boxX + boxW / 2, boxY + boxH - 5)
         .lineWidth(0.6)
         .strokeColor('#DDDDDD')
         .stroke();

      // Speed
      doc.font('Helvetica')
         .fontSize(10)
         .fillColor('#333333')
         .text('Average Speed:', boxX + 20, boxY + 8)
         .font('Helvetica-Bold')
         .fontSize(13)
         .fillColor('#0f2552')
         .text(`${certificate.typingSpeed} WPM`, boxX + 105, boxY + 6);

      // Accuracy
      doc.font('Helvetica')
         .fontSize(10)
         .fillColor('#333333')
         .text('Accuracy:', boxX + boxW / 2 + 20, boxY + 8)
         .font('Helvetica-Bold')
         .fontSize(13)
         .fillColor('#0f2552')
         .text(`${certificate.accuracy}%`, boxX + boxW / 2 + 82, boxY + 6);

      // ── Footer area ───────────────────────────────────────────────────
      const footerY = boxY + 54;
      const formattedDate = new Date(certificate.testDate).toLocaleDateString('en-IN', {
        day: '2-digit', month: 'long', year: 'numeric'
      });

      // Left side credentials
      const leftX = 48;
      doc.font('Helvetica-Bold')
         .fontSize(8)
         .fillColor('#222222')
         .text(`Certificate ID: `, leftX, footerY, { continued: true })
         .font('Helvetica')
         .text(certificate.certificateId);

      doc.font('Helvetica-Bold')
         .fontSize(8)
         .fillColor('#222222')
         .text(`Verification Code: `, leftX, footerY + 13, { continued: true })
         .font('Helvetica')
         .fillColor('#C9A84C')
         .text(certificate.verificationCode);

      doc.font('Helvetica-Bold')
         .fontSize(8)
         .fillColor('#222222')
         .text(`Date of Issue: `, leftX, footerY + 26, { continued: true })
         .font('Helvetica')
         .fillColor('#444444')
         .text(formattedDate);

      doc.font('Helvetica-Bold')
         .fontSize(8)
         .fillColor('#222222')
         .text(`Verify Online: `, leftX, footerY + 39, { continued: true })
         .font('Helvetica')
         .fillColor('#1976d2')
         .text(`https://typinghub.in/certificate-verification?code=${certificate.verificationCode}`);

      // Right side signature
      const sigX = W - 220;
      const sigY = footerY;

      // Signature line
      doc.moveTo(sigX, sigY + 20)
         .lineTo(sigX + 160, sigY + 20)
         .lineWidth(0.8)
         .strokeColor('#333333')
         .stroke();

      // Signature text (italic, like handwriting)
      doc.font('Helvetica-BoldOblique')
         .fontSize(14)
         .fillColor('#0f2552')
         .text('Typing Hub', sigX, sigY + 2, { width: 160, align: 'center' });

      doc.font('Helvetica-Bold')
         .fontSize(8)
         .fillColor('#333333')
         .text('Authorized Signatory', sigX, sigY + 24, { width: 160, align: 'center' });

      doc.font('Helvetica')
         .fontSize(7.5)
         .fillColor('#888888')
         .text('Typing Hub (typinghub.in)', sigX, sigY + 35, { width: 160, align: 'center' });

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