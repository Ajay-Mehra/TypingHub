import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faEnvelope,
  faPaperPlane,
  faHeadset,
  faClock,
  faComments,
  faCheckCircle,
  faExclamationCircle,
  faSpinner,
  faMapMarkerAlt,
  faShieldAlt,
  faKeyboard,
  faLayerGroup,
  faArrowRight,
  faBuilding,
  faCreditCard,
  faUserTie,
  faLifeRing,
  faChevronRight
} from '@fortawesome/free-solid-svg-icons';
import {
  faWhatsapp,
  faInstagram,
  faTwitter,
  faYoutube,
  faTelegram
} from '@fortawesome/free-brands-svg-icons';
import { API_CONFIG } from '../config/api';
import '../styles/th-system.css';
import './ContactUs.css';
import TrustExploreLinks from '../components/common/TrustExploreLinks';

interface ContactForm {
  name: string;
  email: string;
  subject: string;
  message: string;
  attachment?: File | null;
}

const SUBJECT_LABELS: Record<string, string> = {
  general: 'General Platform Inquiry',
  support: 'Technical & Exam Simulator Support',
  feedback: 'Candidate Feedback & Suggestions',
  billing: 'Billing & Course Order Inquiry',
  bug: 'Report a System Bug / Timing Glitch',
  feature: 'New Exam Pattern / Feature Request',
  partnership: 'Institutional / Academy Inquiries',
  other: 'Other Candidate Queries'
};

const ContactUs: React.FC = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const [formData, setFormData] = useState<ContactForm>({
    name: '',
    email: '',
    subject: '',
    message: '',
    attachment: null
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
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
    setFormData((prev) => ({ ...prev, attachment: file }));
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
        body: formDataToSend
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to send message. Please try again or reach out on Telegram.');
      }

      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || 'Failed to send message. Please try again or email us directly.');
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

  const scrollToForm = () => {
    const el = document.getElementById('cu-form-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const kpis = [
    {
      icon: faClock,
      tone: 'kpi-blue',
      value: '1 working day',
      label: 'Usual Reply Time',
      sub: 'We usually reply within one working day.'
    },
    {
      icon: faEnvelope,
      tone: 'kpi-green',
      value: '3 Email Addresses',
      label: 'Direct Email Channels',
      sub: 'support@, payments@ and founder@typinghub.in'
    },
    {
      icon: faTelegram,
      tone: 'kpi-orange',
      value: 'Instant Community',
      label: 'Official Telegram Hub',
      sub: 'Real-time test notices & alerts'
    },
    {
      icon: faMapMarkerAlt,
      tone: 'kpi-purple',
      value: 'New Delhi',
      label: 'Based In',
      sub: 'New Delhi, India'
    }
  ];

  return (
    <div id="cu-page" className="about-page">
      <Helmet>
        <title>Contact Us — TypingHub.in</title>
        <meta
          name="description"
          content="Contact TypingHub on Telegram, WhatsApp, or email for typing exam, course, and certificate questions. We usually reply within one working day."
        />
        <meta
          name="keywords"
          content="contact TypingHub, typing test support, typing course help, TypingHub customer service, typing exam technical inquiry"
        />
        <link rel="canonical" href="https://typinghub.in/contact-us" />
        <meta property="og:title" content="Contact Us & Candidate Support Desk — TypingHub.in" />
        <meta
          property="og:description"
          content="Get in touch with TypingHub support and billing via email, form, or Telegram. We usually reply within one working day."
        />
        <meta property="og:url" content="https://typinghub.in/contact-us" />
        <meta property="og:image" content="https://typinghub.in/images/Main_LOGO.webp" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="TypingHub" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Contact Us — TypingHub.in" />
        <meta name="twitter:description" content="Reach our support and evaluation teams directly." />
        <meta name="twitter:image" content="https://typinghub.in/images/Main_LOGO.webp" />
      </Helmet>

      {/* 0. Top Operational Strip */}
      <aside className="au-strip au-strip-top" aria-label="Support desk operational status">
        <div className="au-strip-inner">
          <div className="au-strip-badge">
            <FontAwesomeIcon icon={faHeadset} className="au-strip-badge-icon" />
            <div>
              <span>Official Candidate Support Desk</span>
              <strong>Direct Technical, Billing &amp; Evaluation Inquiry Console</strong>
            </div>
          </div>
          <div className="au-strip-note">
            <FontAwesomeIcon icon={faCheckCircle} />
            <span>We usually reply within one working day · Since 2023 · New Delhi, India</span>
          </div>
        </div>
      </aside>

      <div className="about-content-wrapper">
        {/* 1. Hero Section */}
        <section className="about-section about-hero-section">
          <div className="about-hero-top-row">
            <nav className="about-breadcrumb" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <FontAwesomeIcon icon={faChevronRight} className="bc-sep" />
              <span>Support Desk</span>
              <FontAwesomeIcon icon={faChevronRight} className="bc-sep" />
              <span className="bc-current">Contact Us</span>
            </nav>
            <div className="about-hero-status-pill">
              <span className="live-pulse-dot" aria-hidden="true"></span>
              <span>INDEPENDENT PRACTICE PLATFORM · SINCE 2023 · NEW DELHI, INDIA</span>
            </div>
          </div>

          <div className="about-hero-main">
            <div className="about-hero-left">
              <h1 className="about-hero-title">
                Contact Us &amp; <span className="hero-title-highlight">Candidate Support Desk</span>
              </h1>

              <p className="about-hero-lead">
                Have questions regarding our exam simulators, scoring formulas, Krutidev/Mangal fonts,
                or premium course access? Email support@typinghub.in, payments@typinghub.in or
                founder@typinghub.in. We usually reply within one working day.
              </p>

              <div className="about-hero-trust-row">
                <span className="trust-chip">
                  <FontAwesomeIcon icon={faClock} aria-hidden="true" /> Reply within 1 working day
                </span>
                <span className="trust-chip">
                  <FontAwesomeIcon icon={faMapMarkerAlt} aria-hidden="true" /> Based in New Delhi
                </span>
                <span className="trust-chip">
                  <FontAwesomeIcon icon={faTelegram} aria-hidden="true" /> Live Telegram Updates
                </span>
                <span className="trust-chip trust-chip--free">
                  100% Free Core Access
                </span>
              </div>

              {/* Action Buttons */}
              <div className="about-hero-actions">
                <button
                  type="button"
                  className="about-btn about-btn-primary"
                  onClick={scrollToForm}
                >
                  <FontAwesomeIcon icon={faPaperPlane} />
                  <span>Send Direct Message</span>
                  <FontAwesomeIcon icon={faArrowRight} className="btn-arrow" />
                </button>
                <Link to="/faq" className="about-btn about-btn-secondary">
                  <FontAwesomeIcon icon={faLifeRing} />
                  <span>Frequently Asked Questions</span>
                </Link>
                <Link to="/declaration" className="about-btn about-btn-ghost">
                  <FontAwesomeIcon icon={faShieldAlt} />
                  <span>Platform Declaration</span>
                </Link>
                <a
                  href="https://t.me/TypingHubOfficial"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="about-btn about-btn-outline"
                >
                  <FontAwesomeIcon icon={faTelegram} />
                  <span>Telegram Channel</span>
                </a>
              </div>
            </div>

            {/* Direct Large Logo */}
            <div className="about-hero-logo-pane" aria-hidden="true">
              <img
                src="/images/Main_LOGO.webp"
                alt="TypingHub Official Logo"
                className="about-hero-large-logo"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = target.src.replace('.webp', '.png');
                }}
              />
            </div>
          </div>
        </section>

        {/* 2. Key Contact Facts Grid */}
        <section className="about-section about-kpi-section">
          <div className="master-kpi-grid">
            {kpis.map((k, i) => (
              <div className={`kpi-card ${k.tone}`} key={i}>
                <div className="kpi-icon-tile">
                  <FontAwesomeIcon icon={k.icon} />
                </div>
                <div className="kpi-body">
                  <span className="kpi-label">{k.label}</span>
                  <span className="kpi-value">{k.value}</span>
                  <span className="kpi-sub">{k.sub}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Two-Column Split: Detailed Info Stack + Interactive Message Form */}
        <section className="about-section" id="cu-form-section">
          <div className="about-section-head">
            <div className="section-head-title-wrap">
              <h2>
                <FontAwesomeIcon icon={faComments} className="about-head-icon" />
                Direct Communication Channels
              </h2>
              <p>Choose your preferred channel or submit your query directly through our verified ticket desk</p>
            </div>
            <span className="about-count-badge">Official Channels</span>
          </div>

          <div className="cu-split-grid">
            {/* Left Column: Departmental Cards */}
            <div className="cu-info-stack">
              {/* Card 1: Email addresses */}
              <div className="cu-card">
                <div className="cu-card-head">
                  <div className="cu-card-icon icon-blue">
                    <FontAwesomeIcon icon={faEnvelope} />
                  </div>
                  <h3>Email Addresses</h3>
                </div>
                <div className="cu-info-rows">
                  <div className="cu-info-row">
                    <span className="cu-info-label">Candidate Support</span>
                    <a href="mailto:support@typinghub.in" className="cu-info-val is-link">
                      support@typinghub.in
                    </a>
                  </div>
                  <div className="cu-info-row">
                    <span className="cu-info-label">Billing &amp; Payments</span>
                    <a href="mailto:payments@typinghub.in" className="cu-info-val is-link">
                      payments@typinghub.in
                    </a>
                  </div>
                  <div className="cu-info-row">
                    <span className="cu-info-label">Founder &amp; Escalations</span>
                    <a href="mailto:founder@typinghub.in" className="cu-info-val is-link">
                      founder@typinghub.in
                    </a>
                  </div>
                </div>
              </div>

              {/* Card 2: Operating Hours */}
              <div className="cu-card">
                <div className="cu-card-head">
                  <div className="cu-card-icon icon-green">
                    <FontAwesomeIcon icon={faClock} />
                  </div>
                  <h3>Working Hours</h3>
                </div>
                <div className="cu-info-rows">
                  <div className="cu-info-row">
                    <span className="cu-info-label">Monday – Friday</span>
                    <span className="cu-info-val">09:00 AM – 06:00 PM IST</span>
                  </div>
                  <div className="cu-info-row">
                    <span className="cu-info-label">Saturday</span>
                    <span className="cu-info-val">10:00 AM – 02:00 PM IST</span>
                  </div>
                  <div className="cu-info-row">
                    <span className="cu-info-label">Sunday &amp; Gazetted Holidays</span>
                    <span className="cu-info-val" style={{ color: '#ea580c' }}>
                      Urgent Escalations Only
                    </span>
                  </div>
                </div>
              </div>

              {/* Card 3: Social & Community Media */}
              <div className="cu-card">
                <div className="cu-card-head">
                  <div className="cu-card-icon icon-purple">
                    <FontAwesomeIcon icon={faTelegram} />
                  </div>
                  <h3>Official Social &amp; Community Channels</h3>
                </div>
                <p style={{ fontSize: '13px', color: '#64748b', margin: '0 0 10px', lineHeight: 1.5 }}>
                  Follow our channels for exam schedule notices, software feature rollouts, and typing tips:
                </p>
                <div className="cu-social-row">
                  <a
                    href="https://whatsapp.com/channel/0029VbB5BgZIHphQNvybGU3V/?hl=en"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cu-social-btn btn-wa"
                    aria-label="WhatsApp Community"
                    title="WhatsApp Channel"
                  >
                    <FontAwesomeIcon icon={faWhatsapp} />
                  </a>
                  <a
                    href="https://t.me/TypingHubOfficial"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cu-social-btn btn-tg"
                    aria-label="Telegram Channel"
                    title="Telegram Official Channel"
                  >
                    <FontAwesomeIcon icon={faTelegram} />
                  </a>
                  <a
                    href="https://www.youtube.com/@TypingHub-TypingPracticeforSSC"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cu-social-btn btn-yt"
                    aria-label="YouTube Channel"
                    title="YouTube Video Guides"
                  >
                    <FontAwesomeIcon icon={faYoutube} />
                  </a>
                  <a
                    href="https://www.instagram.com/typinghub.in/?hl=en"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cu-social-btn btn-ig"
                    aria-label="Instagram Profile"
                    title="Instagram Official"
                  >
                    <FontAwesomeIcon icon={faInstagram} />
                  </a>
                  <a
                    href="https://x.com/typinghub?t=iMSzEgwq3aHVyKXyYtZ6NA&s=09"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cu-social-btn btn-tw"
                    aria-label="Twitter X Profile"
                    title="X (Twitter) Updates"
                  >
                    <FontAwesomeIcon icon={faTwitter} />
                  </a>
                </div>
              </div>

              {/* Card 4: Location */}
              <div className="cu-card">
                <div className="cu-card-head">
                  <div className="cu-card-icon icon-orange">
                    <FontAwesomeIcon icon={faMapMarkerAlt} />
                  </div>
                  <h3>Location</h3>
                </div>
                <div className="cu-info-rows">
                  <div className="cu-info-row">
                    <span className="cu-info-label">Jurisdiction</span>
                    <span className="cu-info-val">National Capital Territory of Delhi</span>
                  </div>
                  <div className="cu-info-row">
                    <span className="cu-info-label">City</span>
                    <span className="cu-info-val">Based in New Delhi, India</span>
                  </div>
                  <div className="cu-info-row">
                    <span className="cu-info-label">Platform Type</span>
                    <span className="cu-info-val">Online typing practice website</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Message Form */}
            <div className="cu-form-card">
              {submitted ? (
                <div className="cu-success-box" role="status">
                  <FontAwesomeIcon icon={faCheckCircle} className="cu-success-icon" />
                  <h3>Message Sent Successfully</h3>
                  <p>
                    Thank you for reaching out to TypingHub.in! Your message has reached our support
                    team. We usually reply within one working day.
                  </p>
                  <button type="button" className="cu-submit-btn" onClick={resetForm}>
                    Send Another Message
                  </button>
                </div>
              ) : (
                <>
                  <div className="cu-form-head">
                    <h3>Submit an Official Ticket</h3>
                    <p>
                      Fill in your query details below. Every message is read by a person on our team.
                    </p>
                  </div>

                  {error && (
                    <div className="cu-error-box" role="alert">
                      <FontAwesomeIcon icon={faExclamationCircle} />
                      <span>{error}</span>
                    </div>
                  )}

                  <form onSubmit={handleSubmit}>
                    <div className="cu-form-grid">
                      <div className="cu-field">
                        <label htmlFor="name">
                          Full Name <span className="cu-req">*</span>
                        </label>
                        <input
                          type="text"
                          id="name"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          placeholder="e.g. Rahul Sharma"
                          required
                        />
                      </div>

                      <div className="cu-field">
                        <label htmlFor="email">
                          Email Address or Phone <span className="cu-req">*</span>
                        </label>
                        <input
                          type="text"
                          id="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="e.g. rahul@example.com"
                          required
                        />
                      </div>

                      <div className="cu-field cu-field-full">
                        <label htmlFor="subject">
                          Inquiry Department / Subject <span className="cu-req">*</span>
                        </label>
                        <select
                          id="subject"
                          name="subject"
                          value={formData.subject}
                          onChange={handleChange}
                          required
                        >
                          <option value="">-- Please select a subject category --</option>
                          {Object.entries(SUBJECT_LABELS).map(([value, label]) => (
                            <option value={value} key={value}>
                              {label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="cu-field cu-field-full">
                        <label htmlFor="message">
                          Detailed Description <span className="cu-req">*</span>
                        </label>
                        <textarea
                          id="message"
                          name="message"
                          value={formData.message}
                          onChange={handleChange}
                          placeholder="Please provide complete context regarding your exam, font layout, payment reference, or technical query…"
                          rows={5}
                          required
                        />
                      </div>

                      <div className="cu-field cu-field-full">
                        <label htmlFor="attachment">
                          Screenshot / Error Log Attachment <span style={{ color: '#64748b', fontWeight: 500 }}>(Optional)</span>
                        </label>
                        <input
                          type="file"
                          id="attachment"
                          name="attachment"
                          onChange={handleFileChange}
                          accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
                          ref={fileInputRef}
                          aria-describedby="cu-file-hint"
                        />
                        <span className="cu-file-hint" id="cu-file-hint">
                          Supported formats: JPG, PNG, PDF, DOC — Maximum file size: 5MB
                        </span>
                      </div>
                    </div>

                    <button type="submit" className="cu-submit-btn" disabled={submitting}>
                      {submitting ? (
                        <>
                          <FontAwesomeIcon icon={faSpinner} className="fa-spin" aria-hidden="true" />
                          <span>Routing Ticket…</span>
                        </>
                      ) : (
                        <>
                          <FontAwesomeIcon icon={faPaperPlane} aria-hidden="true" />
                          <span>Submit Support Message</span>
                        </>
                      )}
                    </button>

                    <div className="cu-form-note">
                      <FontAwesomeIcon icon={faShieldAlt} />
                      <span>
                        Your information is processed in accordance with our{' '}
                        <Link to="/privacy-policy">Privacy Policy</Link>. We never share candidate email
                        addresses or phone numbers with external marketing parties.
                      </span>
                    </div>
                  </form>
                </>
              )}
            </div>
          </div>
        </section>

        {/* 4. Support Guarantee Strip */}
        <aside className="home-support-strip" aria-label="Support guarantee banner">
          <div className="home-support-icon" aria-hidden="true">
            <FontAwesomeIcon icon={faHeadset} />
          </div>
          <div className="home-support-copy">
            <span className="home-support-eyebrow">CANDIDATE ASSURANCE &amp; RESOLUTION COMMITMENT</span>
            <h2>Need immediate assistance with exam-pattern typing mocks?</h2>
            <p>
              Join our active Telegram channel to receive urgent test day tips, real-time font troubleshooting,
              and connect with fellow aspirants preparing for SSC CGL DEST, CHSL, and RRB NTPC.
            </p>
          </div>
          <div className="home-support-actions">
            <a
              href="https://t.me/TypingHubOfficial"
              target="_blank"
              rel="noopener noreferrer"
              className="th-btn th-btn--primary"
            >
              <FontAwesomeIcon icon={faTelegram} />
              <span>Join Telegram Community</span>
            </a>
            <Link to="/faq" className="th-btn th-btn--secondary">
              <FontAwesomeIcon icon={faLifeRing} />
              <span>Knowledge Base FAQ</span>
            </Link>
          </div>
        </aside>

        <TrustExploreLinks id="contact-explore-heading" />


        {/* 5. Review & Compliance Footer */}
        <div className="about-review-footer">
          <p>
            TypingHub.in Candidate Support · New Delhi, India · We usually reply within one working day ·
            Last reviewed October 2026
          </p>
        </div>
      </div>
    </div>
  );
};

export default ContactUs;
