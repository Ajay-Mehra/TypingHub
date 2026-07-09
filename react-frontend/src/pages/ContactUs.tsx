import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faClock, faComments, faShareAlt, faPaperPlane,
  faCheckCircle, faExclamationCircle
} from '@fortawesome/free-solid-svg-icons';
import {
  faWhatsapp, faInstagram, faTwitter, faYoutube, faTelegram
} from '@fortawesome/free-brands-svg-icons';
import './ContactUs.css';

interface ContactForm {
  name: string;
  email: string;
  subject: string;
  message: string;
  attachment?: File | null;
}

const SUBJECT_LABELS: Record<string, string> = {
  general: 'General Inquiry',
  support: 'Technical Support',
  feedback: 'Feedback',
  billing: 'Billing Question',
  bug: 'Report a Bug',
  feature: 'Feature Request',
  other: 'Other',
};

const ContactUs: React.FC = () => {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  const [formData, setFormData] = useState<ContactForm>({
    name: '', email: '', subject: '', message: '', attachment: null
  });
  const [submitted, setSubmitted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert('File size should not exceed 5MB.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    const allowedTypes = ['.jpg', '.jpeg', '.png', '.pdf', '.doc', '.docx'];
    const ext = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!allowedTypes.includes(ext)) {
      alert('Invalid file type. Please upload JPG, PNG, PDF, or DOC files.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    setFormData(prev => ({ ...prev, attachment: file }));
  };

  const buildMessage = () => {
    const subjectLabel = SUBJECT_LABELS[formData.subject] || formData.subject;
    return [
      'TypingHub Contact Message',
      '',
      `Name: ${formData.name}`,
      `Email: ${formData.email}`,
      `Subject: ${subjectLabel}`,
      '',
      formData.message,
      formData.attachment ? `\n(Attachment: ${formData.attachment.name} — please send separately on Telegram)` : '',
    ].join('\n');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = buildMessage();
    const telegramShareUrl = `https://t.me/share/url?url=${encodeURIComponent('https://typinghub.in/contact-us')}&text=${encodeURIComponent(text)}`;
    window.open(telegramShareUrl, '_blank', 'noopener,noreferrer');
    setSubmitted(true);
  };

  const resetForm = () => {
    setFormData({ name: '', email: '', subject: '', message: '', attachment: null });
    if (fileInputRef.current) fileInputRef.current.value = '';
    setSubmitted(false);
  };

  return (
    <div id="cu-page">
      <Helmet>
        <title>Contact Us — TypingHub | Support & Feedback</title>
        <meta name="description" content="Get in touch with the TypingHub team. Contact us on Telegram, WhatsApp, or through our form for technical support, partnerships, or general queries." />
        <meta name="keywords" content="contact TypingHub, typing test support, typing course help, TypingHub customer service" />
        <link rel="canonical" href="https://typinghub.in/contact-us" />
        <meta property="og:title" content="Contact Us — TypingHub | Support & Feedback" />
        <meta property="og:description" content="Get in touch with the TypingHub team via Telegram, WhatsApp, or email." />
        <meta property="og:url" content="https://typinghub.in/contact-us" />
        <meta property="og:image" content="https://typinghub.in/images/Main_LOGO.webp" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="TypingHub" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Contact Us — TypingHub" />
        <meta name="twitter:description" content="Get in touch with the TypingHub team." />
        <meta name="twitter:image" content="https://typinghub.in/images/Main_LOGO.webp" />
      </Helmet>

      <section className="cu-hero">
        <div className="cu-hero-inner">
          <h1>Contact Us</h1>
          <p>Reach us on Telegram, WhatsApp, or social media. We typically respond within 24 hours on business days.</p>
        </div>
      </section>

      <div className="cu-body">
        <aside className="cu-sidebar">
          <div className="cu-info-card">
            <div className="cu-info-header">
              <div className="cu-info-icon" style={{ background: '#1976d2' }}>
                <FontAwesomeIcon icon={faTelegram} />
              </div>
              <h3>Primary Support</h3>
            </div>
            <div className="cu-info-rows">
              <div className="cu-info-row">
                <span className="cu-info-label">Telegram</span>
                <a href="https://t.me/TypingHubOfficial" target="_blank" rel="noopener noreferrer" className="cu-link">@TypingHubOfficial</a>
              </div>
              <div className="cu-info-row">
                <span className="cu-info-label">WhatsApp</span>
                <a href="https://whatsapp.com/channel/0029VbB5BgZIHphQNvybGU3V/?hl=en" target="_blank" rel="noopener noreferrer" className="cu-link">TypingHub Channel</a>
              </div>
            </div>
          </div>

          <div className="cu-info-card">
            <div className="cu-info-header">
              <div className="cu-info-icon" style={{ background: '#2e7d32' }}>
                <FontAwesomeIcon icon={faClock} />
              </div>
              <h3>Support Hours</h3>
            </div>
            <div className="cu-info-rows">
              <div className="cu-info-row">
                <span className="cu-info-label">Mon–Fri</span>
                <span className="cu-info-value">9 AM – 6 PM IST</span>
              </div>
              <div className="cu-info-row">
                <span className="cu-info-label">Saturday</span>
                <span className="cu-info-value">10 AM – 2 PM IST</span>
              </div>
              <div className="cu-info-row">
                <span className="cu-info-label">Sunday</span>
                <span className="cu-info-value cu-closed">Closed</span>
              </div>
            </div>
          </div>

          <div className="cu-info-card">
            <div className="cu-info-header">
              <div className="cu-info-icon" style={{ background: '#e65100' }}>
                <FontAwesomeIcon icon={faComments} />
              </div>
              <h3>Quick Help</h3>
            </div>
            <div className="cu-info-rows">
              <div className="cu-info-row">
                <span className="cu-info-label">FAQs</span>
                <Link to="/faqs" className="cu-link">Common questions</Link>
              </div>
              <div className="cu-info-row">
                <span className="cu-info-label">Response</span>
                <span className="cu-info-value">Usually within 24 hours</span>
              </div>
            </div>
          </div>

          <div className="cu-info-card">
            <div className="cu-info-header">
              <div className="cu-info-icon" style={{ background: '#8e24aa' }}>
                <FontAwesomeIcon icon={faShareAlt} />
              </div>
              <h3>Social Media</h3>
            </div>
            <div className="cu-social-row">
              <a href="https://whatsapp.com/channel/0029VbB5BgZIHphQNvybGU3V/?hl=en" target="_blank" rel="noopener noreferrer" className="cu-social-btn cu-wa" aria-label="WhatsApp">
                <FontAwesomeIcon icon={faWhatsapp} />
              </a>
              <a href="https://www.instagram.com/typinghub.in/?hl=en" target="_blank" rel="noopener noreferrer" className="cu-social-btn cu-ig" aria-label="Instagram">
                <FontAwesomeIcon icon={faInstagram} />
              </a>
              <a href="https://x.com/typinghub?t=iMSzEgwq3aHVyKXyYtZ6NA&s=09" target="_blank" rel="noopener noreferrer" className="cu-social-btn cu-tw" aria-label="Twitter">
                <FontAwesomeIcon icon={faTwitter} />
              </a>
              <a href="https://www.youtube.com/@TypingHub-TypingPracticeforSSC" target="_blank" rel="noopener noreferrer" className="cu-social-btn cu-yt" aria-label="YouTube">
                <FontAwesomeIcon icon={faYoutube} />
              </a>
              <a href="https://t.me/TypingHubOfficial" target="_blank" rel="noopener noreferrer" className="cu-social-btn cu-tg" aria-label="Telegram">
                <FontAwesomeIcon icon={faTelegram} />
              </a>
            </div>
          </div>

          <div className="cu-guarantee">
            <FontAwesomeIcon icon={faCheckCircle} className="cu-guarantee-icon" />
            <div>
              <strong>We Are Here to Help</strong>
              <p>Message us on Telegram or WhatsApp for the fastest response.</p>
            </div>
          </div>
        </aside>

        <div className="cu-form-card">
          {submitted ? (
            <div className="cu-success">
              <FontAwesomeIcon icon={faCheckCircle} className="cu-success-icon" />
              <h2 className="cu-form-title">Message Ready to Send</h2>
              <p>We opened Telegram so you can send your message to our team. If the window did not open, use the button below.</p>
              <div className="cu-success-actions">
                <a
                  href={`https://t.me/share/url?url=${encodeURIComponent('https://typinghub.in/contact-us')}&text=${encodeURIComponent(buildMessage())}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cu-submit-btn"
                >
                  <FontAwesomeIcon icon={faTelegram} />
                  Send on Telegram
                </a>
                <button type="button" className="cu-reset-btn" onClick={resetForm}>
                  Send Another Message
                </button>
              </div>
            </div>
          ) : (
            <>
              <h2 className="cu-form-title">Send Us a Message</h2>
              <p className="cu-form-subtitle">Fill the form below — we will open Telegram with your message pre-filled so you can send it directly to our team.</p>

              <form onSubmit={handleSubmit} className="cu-form">
                <div className="cu-form-grid">
                  <div className="cu-form-group">
                    <label htmlFor="name">Full Name <span className="cu-required">*</span></label>
                    <input
                      type="text" id="name" name="name"
                      value={formData.name} onChange={handleChange}
                      placeholder="Enter your full name" required
                    />
                  </div>

                  <div className="cu-form-group">
                    <label htmlFor="email">Your Email / Phone <span className="cu-required">*</span></label>
                    <input
                      type="text" id="email" name="email"
                      value={formData.email} onChange={handleChange}
                      placeholder="So we can reply to you" required
                    />
                  </div>

                  <div className="cu-form-group cu-full">
                    <label htmlFor="subject">Subject <span className="cu-required">*</span></label>
                    <select id="subject" name="subject" value={formData.subject} onChange={handleChange} required>
                      <option value="">Select a subject</option>
                      <option value="general">General Inquiry</option>
                      <option value="support">Technical Support</option>
                      <option value="feedback">Feedback</option>
                      <option value="billing">Billing Question</option>
                      <option value="bug">Report a Bug</option>
                      <option value="feature">Feature Request</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div className="cu-form-group cu-full">
                    <label htmlFor="message">Message <span className="cu-required">*</span></label>
                    <textarea
                      id="message" name="message"
                      value={formData.message} onChange={handleChange}
                      placeholder="Describe your query in detail..." rows={5} required
                    />
                  </div>

                  <div className="cu-form-group cu-full">
                    <label htmlFor="attachment">Attachment <span className="cu-optional">(Optional)</span></label>
                    <input
                      type="file" id="attachment" name="attachment"
                      onChange={handleFileChange}
                      accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
                      ref={fileInputRef}
                    />
                    <span className="cu-file-hint">JPG, PNG, PDF, DOC — max 5MB (send separately on Telegram if needed)</span>
                  </div>
                </div>

                <button type="submit" className="cu-submit-btn">
                  <FontAwesomeIcon icon={faPaperPlane} />
                  Continue on Telegram
                </button>

                <div className="cu-privacy-note">
                  <FontAwesomeIcon icon={faExclamationCircle} className="cu-privacy-icon" />
                  <p>
                    By submitting this form, you agree to our{' '}
                    <Link to="/privacy-policy" className="cu-link">Privacy Policy</Link>{' '}
                    and consent to the processing of your personal data.
                  </p>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ContactUs;
