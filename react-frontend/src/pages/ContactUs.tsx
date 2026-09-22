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
import '../styles/th-system.css';
import '../styles/th-doc.css';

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
    <div id="cu-page" className="th-scope th-doc">
      <Helmet>
        <title>Contact Us — TypingHub | Support &amp; Feedback</title>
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

      {/* Page header */}
      <section className="doc-section doc-head is-centered">
        <h1>Contact Us</h1>
        <p className="doc-head-lead">
          Reach us on Telegram, WhatsApp, or email. Our candidate support team typically responds
          within 24 hours on business days.
        </p>
        <div className="doc-meta">
          <span className="doc-meta-pill">
            <FontAwesomeIcon icon={faClock} aria-hidden="true" /> 24-Hour SLA Response
          </span>
          <span className="doc-meta-pill is-green">
            <FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" /> Official Support Desk
          </span>
        </div>
      </section>

      {/* Information rail + message form */}
      <div className="doc-split">
        <aside className="doc-split-aside">
          <section className="doc-section doc-aside-card" aria-labelledby="cu-primary-heading">
            <div className="doc-aside-head">
              <span className="th-icon blue" aria-hidden="true">
                <FontAwesomeIcon icon={faTelegram} />
              </span>
              <h2 id="cu-primary-heading">Primary Support</h2>
            </div>
            <div className="doc-info-rows">
              <div className="doc-info-row">
                <span className="doc-info-label">Support</span>
                <a href="mailto:support@typinghub.in" className="doc-info-value doc-link">support@typinghub.in</a>
              </div>
              <div className="doc-info-row">
                <span className="doc-info-label">Payments</span>
                <a href="mailto:payments@typinghub.in" className="doc-info-value doc-link">payments@typinghub.in</a>
              </div>
              <div className="doc-info-row">
                <span className="doc-info-label">Founder</span>
                <a href="mailto:founder@typinghub.in" className="doc-info-value doc-link">founder@typinghub.in</a>
              </div>
            </div>
          </section>

          <section className="doc-section doc-aside-card" aria-labelledby="cu-hours-heading">
            <div className="doc-aside-head">
              <span className="th-icon green" aria-hidden="true">
                <FontAwesomeIcon icon={faClock} />
              </span>
              <h2 id="cu-hours-heading">Support Hours</h2>
            </div>
            <div className="doc-info-rows">
              <div className="doc-info-row">
                <span className="doc-info-label">Mon–Fri</span>
                <span className="doc-info-value">9 AM – 6 PM IST</span>
              </div>
              <div className="doc-info-row">
                <span className="doc-info-label">Saturday</span>
                <span className="doc-info-value">10 AM – 2 PM IST</span>
              </div>
              <div className="doc-info-row">
                <span className="doc-info-label">Sunday</span>
                <span className="doc-info-value is-closed">Closed</span>
              </div>
            </div>
          </section>

          <section className="doc-section doc-aside-card" aria-labelledby="cu-quick-heading">
            <div className="doc-aside-head">
              <span className="th-icon orange" aria-hidden="true">
                <FontAwesomeIcon icon={faComments} />
              </span>
              <h2 id="cu-quick-heading">Quick Help</h2>
            </div>
            <div className="doc-info-rows">
              <div className="doc-info-row">
                <span className="doc-info-label">FAQs</span>
                <Link to="/faq" className="doc-info-value doc-link">Common questions</Link>
              </div>
              <div className="doc-info-row">
                <span className="doc-info-label">Support</span>
                <Link to="/support" className="doc-info-value doc-link">Optional UPI contribution</Link>
              </div>
              <div className="doc-info-row">
                <span className="doc-info-label">Response</span>
                <span className="doc-info-value">Within 24 hours</span>
              </div>
            </div>
          </section>

          <section className="doc-section doc-aside-card" aria-labelledby="cu-social-heading">
            <div className="doc-aside-head">
              <span className="th-icon purple" aria-hidden="true">
                <FontAwesomeIcon icon={faShareAlt} />
              </span>
              <h2 id="cu-social-heading">Social Media</h2>
            </div>
            <div className="doc-social-row">
              <a href="https://whatsapp.com/channel/0029VbB5BgZIHphQNvybGU3V/?hl=en" target="_blank" rel="noopener noreferrer" className="doc-social-btn is-wa" aria-label="WhatsApp">
                <FontAwesomeIcon icon={faWhatsapp} />
              </a>
              <a href="https://www.instagram.com/typinghub.in/?hl=en" target="_blank" rel="noopener noreferrer" className="doc-social-btn is-ig" aria-label="Instagram">
                <FontAwesomeIcon icon={faInstagram} />
              </a>
              <a href="https://x.com/typinghub?t=iMSzEgwq3aHVyKXyYtZ6NA&s=09" target="_blank" rel="noopener noreferrer" className="doc-social-btn is-tw" aria-label="Twitter">
                <FontAwesomeIcon icon={faTwitter} />
              </a>
              <a href="https://www.youtube.com/@TypingHub-TypingPracticeforSSC" target="_blank" rel="noopener noreferrer" className="doc-social-btn is-yt" aria-label="YouTube">
                <FontAwesomeIcon icon={faYoutube} />
              </a>
              <a href="https://t.me/TypingHubOfficial" target="_blank" rel="noopener noreferrer" className="doc-social-btn is-tg" aria-label="Telegram">
                <FontAwesomeIcon icon={faTelegram} />
              </a>
            </div>
          </section>

          <div className="doc-guarantee">
            <FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" />
            <div>
              <strong>We Are Here to Help</strong>
              <p>Message us on Telegram or WhatsApp for the fastest response.</p>
            </div>
          </div>
        </aside>

        <div className="doc-split-main">
          <section className="doc-section" aria-labelledby="cu-form-heading">
            {submitted ? (
              <div className="doc-form-success" role="status">
                <FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" />
                <h2 id="cu-form-heading">Message Sent Successfully</h2>
                <p>
                  Thank you for contacting us. We have received your message and will get back to you
                  within 24 hours.
                </p>
                <button type="button" className="th-btn th-btn--primary" onClick={resetForm}>
                  Send Another Message
                </button>
              </div>
            ) : (
              <>
                <h2 className="home-section-heading" id="cu-form-heading">
                  <FontAwesomeIcon icon={faPaperPlane} className="home-section-icon" aria-hidden="true" />
                  Send Us a Message
                </h2>
                <p className="home-section-subtext">
                  Fill the form below and we&apos;ll get back to you as soon as possible.
                </p>

                {error && (
                  <div className="doc-form-error" role="alert">
                    <FontAwesomeIcon icon={faExclamationCircle} aria-hidden="true" />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="doc-form-grid">
                    <div className="doc-field">
                      <label htmlFor="name">
                        Full Name <span className="doc-required">*</span>
                      </label>
                      <input
                        type="text" id="name" name="name"
                        value={formData.name} onChange={handleChange}
                        placeholder="Enter your full name" required
                      />
                    </div>

                    <div className="doc-field">
                      <label htmlFor="email">
                        Your Email / Phone <span className="doc-required">*</span>
                      </label>
                      <input
                        type="text" id="email" name="email"
                        value={formData.email} onChange={handleChange}
                        placeholder="So we can reply to you" required
                      />
                    </div>

                    <div className="doc-field doc-field-full">
                      <label htmlFor="subject">
                        Subject <span className="doc-required">*</span>
                      </label>
                      <select id="subject" name="subject" value={formData.subject} onChange={handleChange} required>
                        <option value="">Select a subject</option>
                        {Object.entries(SUBJECT_LABELS).map(([value, label]) => (
                          <option value={value} key={value}>{label}</option>
                        ))}
                      </select>
                    </div>

                    <div className="doc-field doc-field-full">
                      <label htmlFor="message">
                        Message <span className="doc-required">*</span>
                      </label>
                      <textarea
                        id="message" name="message"
                        value={formData.message} onChange={handleChange}
                        placeholder="Describe your query in detail…" rows={4} required
                      />
                    </div>

                    <div className="doc-field doc-field-full">
                      <label htmlFor="attachment">
                        Attachment <span className="doc-optional">(Optional)</span>
                      </label>
                      <input
                        type="file" id="attachment" name="attachment"
                        onChange={handleFileChange}
                        accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
                        ref={fileInputRef}
                        aria-describedby="attachment-hint"
                      />
                      <span className="doc-field-hint" id="attachment-hint">JPG, PNG, PDF, DOC — max 5MB</span>
                    </div>
                  </div>

                  <button type="submit" className="th-btn th-btn--primary" disabled={submitting}>
                    {submitting ? (
                      <>
                        <FontAwesomeIcon icon={faSpinner} className="fa-spin" aria-hidden="true" />
                        Sending…
                      </>
                    ) : (
                      <>
                        <FontAwesomeIcon icon={faPaperPlane} aria-hidden="true" />
                        Send Message
                      </>
                    )}
                  </button>

                  <div className="doc-form-note">
                    <FontAwesomeIcon icon={faExclamationCircle} aria-hidden="true" />
                    <p>
                      By submitting this form, you agree to our{' '}
                      <Link to="/privacy-policy">Privacy Policy</Link> and consent to the processing
                      of your personal data.
                    </p>
                  </div>
                </form>
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

export default ContactUs;
