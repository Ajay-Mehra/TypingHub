import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faClock, faComments, faShareAlt, faPaperPlane,
  faCheckCircle, faExclamationCircle, faSpinner
} from '@fortawesome/free-solid-svg-icons';
import {
  faWhatsapp, faInstagram, faTwitter, faYoutube, faTelegram
} from '@fortawesome/free-brands-svg-icons';
import { API_CONFIG } from '../config/api';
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
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name);
      formDataToSend.append('email', formData.email);
      formDataToSend.append('subject', formData.subject);
      formDataToSend.append('message', formData.message);
      if (formData.attachment) {
        formDataToSend.append('attachment', formData.attachment);
      }

      const response = await fetch(`${API_CONFIG.BASE_URL}/contact`, {
        method: 'POST',
        body: formDataToSend,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to send message');
      }

      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || 'Failed to send message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({ name: '', email: '', subject: '', message: '', attachment: null });
    if (fileInputRef.current) fileInputRef.current.value = '';
    setSubmitted(false);
    setError(null);
  };

  return (
    <div id="cu-page">
      <Helmet>
        <title>Contact Us — TypingHub | Support & Feedback</title>
        <meta name="description" content="Get in touch with the TypingHub team. Contact us on Telegram, WhatsApp, or through our form for technical support, partnerships, or general queries." />
        <meta name="keywords" content="contact TypingHub, typing test support, typing course help, TypingHub customer service" />
        <link rel="canonical" href="https://typinghub.in/contact-us/" />
        <meta property="og:title" content="Contact Us — TypingHub | Support & Feedback" />
        <meta property="og:description" content="Get in touch with the TypingHub team via Telegram, WhatsApp, or email." />
        <meta property="og:url" content="https://typinghub.in/contact-us/" />
        <meta property="og:image" content="https://typinghub.in/images/Main_LOGO.webp" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="TypingHub" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Contact Us — TypingHub" />
        <meta name="twitter:description" content="Get in touch with the TypingHub team." />
        <meta name="twitter:image" content="https://typinghub.in/images/Main_LOGO.webp" />
      </Helmet>

      {/* ── Hero Banner ── */}
      <section className="cu-hero-banner">
        <div className="cu-hero-container">
          <h1>Contact Us</h1>
          <p>Reach us on Telegram, WhatsApp, or email. Our candidate support team typically responds within 24 hours on business days.</p>
          <div className="cu-meta-row">
            <span className="cu-meta-tag"><FontAwesomeIcon icon={faClock} /> 24-Hour SLA Response</span>
            <span className="cu-meta-tag cu-meta-tag--green"><FontAwesomeIcon icon={faCheckCircle} /> Official Support Desk</span>
          </div>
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
                <span className="cu-info-label">Support</span>
                <a href="mailto:support@typinghub.in" className="cu-link">support@typinghub.in</a>
              </div>
              <div className="cu-info-row">
                <span className="cu-info-label">Payments</span>
                <a href="mailto:payments@typinghub.in" className="cu-link">payments@typinghub.in</a>
              </div>
              <div className="cu-info-row">
                <span className="cu-info-label">Founder</span>
                <a href="mailto:founder@typinghub.in" className="cu-link">founder@typinghub.in</a>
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
                <Link to="/faq" className="cu-link">Common questions</Link>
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
              <h2 className="cu-form-title">Message Sent Successfully</h2>
              <p>Thank you for contacting us. We have received your message and will get back to you within 24 hours.</p>
              <div className="cu-success-actions">
                <button type="button" className="cu-submit-btn" onClick={resetForm}>
                  Send Another Message
                </button>
              </div>
            </div>
          ) : (
            <>
              <h2 className="cu-form-title">Send Us a Message</h2>
              <p className="cu-form-subtitle">Fill the form below and we'll get back to you as soon as possible.</p>

              {error && (
                <div className="cu-error" style={{ 
                  background: '#fef2f2', 
                  border: '1px solid #fecaca', 
                  borderRadius: '8px', 
                  padding: '15px', 
                  marginBottom: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px'
                }}>
                  <FontAwesomeIcon icon={faExclamationCircle} style={{ color: '#dc2626', fontSize: '20px' }} />
                  <p style={{ margin: 0, color: '#991b1b' }}>{error}</p>
                </div>
              )}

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
                    <span className="cu-file-hint">JPG, PNG, PDF, DOC — max 5MB</span>
                  </div>
                </div>

                <button type="submit" className="cu-submit-btn" disabled={submitting}>
                  {submitting ? (
                    <>
                      <FontAwesomeIcon icon={faSpinner} className="fa-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <FontAwesomeIcon icon={faPaperPlane} />
                      Send Message
                    </>
                  )}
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
