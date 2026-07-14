const nodemailer = require('nodemailer');

// Create transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: process.env.EMAIL_PORT || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const sendContactEmail = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;
    const attachment = req.file;

    // Validate required fields
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ 
        success: false, 
        message: 'All required fields must be filled' 
      });
    }

    // Get subject label
    const subjectLabels = {
      general: 'General Inquiry',
      support: 'Technical Support',
      feedback: 'Feedback',
      billing: 'Billing Question',
      bug: 'Report a Bug',
      feature: 'Feature Request',
      other: 'Other'
    };
    const subjectLabel = subjectLabels[subject] || subject;

    // Build email content
    const emailContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1e3a8a; border-bottom: 2px solid #1e3a8a; padding-bottom: 10px;">New Contact Form Submission</h2>
        
        <div style="background: #f8fafc; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Subject:</strong> ${subjectLabel}</p>
        </div>
        
        <div style="background: #ffffff; padding: 15px; border: 1px solid #e2e8f0; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #1e3a8a; margin-top: 0;">Message:</h3>
          <p style="white-space: pre-wrap; line-height: 1.6;">${message}</p>
        </div>
        
        ${attachment ? `
        <div style="background: #fef3c7; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Attachment:</strong> ${attachment.originalname}</p>
          <p><em>File is stored on server. Please check the uploads folder.</em></p>
        </div>
        ` : ''}
        
        <p style="color: #64748b; font-size: 12px; margin-top: 30px;">
          This message was sent from the TypingHub Contact Us form.
        </p>
      </div>
    `;

    // Send email
    const mailOptions = {
      from: process.env.EMAIL_USER || 'noreply@typinghub.in',
      to: 'support@typinghub.in',
      subject: `[TypingHub Contact] ${subjectLabel} - ${name}`,
      html: emailContent,
      replyTo: email
    };

    await transporter.sendMail(mailOptions);

    res.status(200).json({ 
      success: true, 
      message: 'Message sent successfully' 
    });

  } catch (error) {
    console.error('Error sending contact email:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to send message. Please try again later.' 
    });
  }
};

module.exports = {
  sendContactEmail
};
