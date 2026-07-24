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

    // Send email to support
    const mailOptions = {
      from: process.env.EMAIL_USER || 'noreply@typinghub.in',
      to: 'support@typinghub.in',
      subject: `[TypingHub Contact] ${subjectLabel} - ${name}`,
      html: emailContent,
      replyTo: email
    };

    await transporter.sendMail(mailOptions);

    // Send auto-acknowledgement email to the user
    const autoReplyContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
        <!-- Header Banner -->
        <div style="background: linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%); padding: 30px; text-align: center; color: #ffffff;">
          <h1 style="margin: 0; font-size: 24px; font-weight: 700;">TypingHub.in</h1>
          <p style="margin: 5px 0 0 0; font-size: 14px; opacity: 0.9;">India's #1 Typing Practice Portal</p>
        </div>
        
        <!-- Content Body -->
        <div style="padding: 30px; background: #ffffff;">
          <h2 style="color: #0f172a; margin-top: 0; font-size: 20px;">Dear ${name},</h2>
          <p style="color: #334155; line-height: 1.6; font-size: 15px;">
            Thank you for reaching out to the TypingHub support team! We have successfully received your query regarding <strong>"${subjectLabel}"</strong>.
          </p>
          <p style="color: #334155; line-height: 1.6; font-size: 15px;">
            Our technical team and mentors are already reviewing your message. We strive to respond to all inquiries within <strong>12 to 24 hours</strong>. If your request is urgent, rest assured that we are on it!
          </p>
          
          <!-- Divider -->
          <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 25px 0;" />
          
          <!-- Referral Call-to-Action -->
          <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 20px; text-align: center;">
            <h3 style="color: #1e3a8a; margin-top: 0; font-size: 16px; font-weight: 700;">🌟 Help Your Friends Excel!</h3>
            <p style="color: #1e3a8a; font-size: 14px; line-height: 1.5; margin-bottom: 15px;">
              Are your friends preparing for government exams like <strong>SSC CGL, CHSL, RRB NTPC, Police, or High Courts</strong>? Help them prepare better by sharing India's most accurate typing practice platform.
            </p>
            
            <!-- Sharing Buttons -->
            <div style="text-align: center;">
              <a href="https://api.whatsapp.com/send?text=Hey!%20I%20found%20this%20amazing%20free%20typing%20test%20practice%20website%20for%20Govt%20Exams.%20Check%20it%20out:%20https://typinghub.in" 
                 target="_blank" 
                 style="background: #25d366; color: #ffffff; text-decoration: none; padding: 10px 20px; border-radius: 6px; font-size: 13px; font-weight: bold; display: inline-block; margin: 5px;">
                Share on WhatsApp
              </a>
              <a href="https://t.me/share/url?url=https://typinghub.in&text=Hey!%20Use%20this%20website%20to%20practice%20typing%20tests%20for%20SSC%20CGL,%20CHSL,%20Railways%20and%20Police%20exams.%20It%20has%20real%20exam%20layouts!" 
                 target="_blank" 
                 style="background: #0088cc; color: #ffffff; text-decoration: none; padding: 10px 20px; border-radius: 6px; font-size: 13px; font-weight: bold; display: inline-block; margin: 5px;">
                Share on Telegram
              </a>
            </div>
          </div>
          
          <p style="color: #475569; font-size: 14px; margin-top: 25px; line-height: 1.5;">
            Best Regards,<br />
            <strong>Team TypingHub</strong><br />
            <span style="font-size: 12px; color: #64748b;">www.typinghub.in</span>
          </p>
        </div>
        
        <!-- Footer Disclaimer -->
        <div style="background: #f8fafc; padding: 15px; text-align: center; border-top: 1px solid #e2e8f0;">
          <p style="color: #64748b; font-size: 11px; margin: 0; line-height: 1.4;">
            This is an automated acknowledgment response. Please do not reply directly to this email as the inbox is not monitored. For follow-ups, wait for our support team's email.
          </p>
        </div>
      </div>
    `;

    const autoReplyOptions = {
      from: process.env.EMAIL_USER || 'noreply@typinghub.in',
      to: email,
      subject: `Thank you for contacting TypingHub!`,
      html: autoReplyContent
    };

    // Send auto-reply safely
    try {
      await transporter.sendMail(autoReplyOptions);
    } catch (autoReplyError) {
      console.error('Error sending auto-reply email:', autoReplyError);
    }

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
