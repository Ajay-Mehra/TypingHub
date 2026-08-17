import React, { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheckCircle,
  faShieldAlt,
  faLock,
  faEye,
  faUserShield,
  faDatabase,
  faCookieBite,
  faAd,
  faUserSlash,
  faTrashAlt,
  faEnvelope,
  faExternalLinkAlt,
  faClock,
  faFileContract,
  faHeadset
} from '@fortawesome/free-solid-svg-icons';
import { faTelegram } from '@fortawesome/free-brands-svg-icons';
import './PrivacyPolicy.css';

const PrivacyPolicy: React.FC = () => {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  const guarantees = [
    { icon: faLock, color: '#0284c7', title: '256-bit SSL Encrypted', desc: 'All data transmissions are fully encrypted using TLS 1.3.' },
    { icon: faUserShield, color: '#16a34a', title: 'Zero Personal Data Sales', desc: 'We never sell, rent, or monetize candidate personal information.' },
    { icon: faCookieBite, color: '#ea580c', title: 'Transparent Cookies', desc: 'Full candidate control over optional cookies & analytical tracking.' },
    { icon: faTrashAlt, color: '#9333ea', title: '30-Day Erasure Rights', desc: 'Instant account deletion & complete personal data removal.' },
  ];

  return (
    <div id="pp-page">
      <Helmet>
        <title>Privacy Policy — TypingHub</title>
        <meta name="description" content="Read TypingHub's official Privacy Policy. Learn how candidate personal data is collected, secured, and processed under Indian DPDP Act 2023 guidelines." />
        <meta name="keywords" content="TypingHub privacy policy, candidate data protection, SSL security, cookie policy, DPDP compliance" />
        <link rel="canonical" href="https://typinghub.in/privacy-policy/" />
        <meta property="og:title" content="Privacy Policy — TypingHub" />
        <meta property="og:description" content="Transparency report on how candidate data is collected, secured, and managed at TypingHub." />
        <meta property="og:url" content="https://typinghub.in/privacy-policy/" />
      </Helmet>

      {/* ── Hero Banner ── */}
      <section className="pp-hero-banner">
        <div className="pp-hero-container">
          <h1>Privacy Policy</h1>
          <p>We are deeply committed to protecting your personal information and maintaining full transparency regarding how candidate data is handled on TypingHub.in.</p>
          <div className="pp-meta-row">
            <span className="pp-meta-tag"><FontAwesomeIcon icon={faClock} /> Last Updated: July 20, 2026</span>
            <span className="pp-meta-tag pp-meta-tag--blue"><FontAwesomeIcon icon={faLock} /> DPDP Act 2023 Compliant</span>
          </div>
        </div>
      </section>

      {/* ── Main Container ── */}
      <div className="pp-wrapper">

        {/* 4-Grid Privacy Guarantees */}
        <div className="pp-grid-4">
          {guarantees.map((g, i) => (
            <div key={i} className="pp-guarantee-card" style={{ borderTopColor: g.color }}>
              <div className="pp-g-icon" style={{ background: `${g.color}15`, color: g.color }}>
                <FontAwesomeIcon icon={g.icon} />
              </div>
              <div className="pp-g-info">
                <h3>{g.title}</h3>
                <p>{g.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Policy Cards Stack */}
        <div className="pp-policy-stack">

          {/* Section 1 */}
          <article className="pp-policy-card">
            <header className="pp-card-head">
              <div className="pp-head-left">
                <span className="pp-index">01</span>
                <h2><FontAwesomeIcon icon={faDatabase} style={{ color: '#0284c7', marginRight: 8 }} /> Information We Collect</h2>
              </div>
              <span className="pp-tag">Data Categorization</span>
            </header>
            <div className="pp-card-body">
              <p>
                To provide typing evaluation, performance tracking, certificate generation, and account security, TypingHub collects the following categories of information:
              </p>
              <div className="pp-sub-grid">
                <div className="pp-sub-box">
                  <FontAwesomeIcon icon={faUserShield} className="pp-sub-icon" style={{ color: '#0284c7' }} />
                  <h4>Personal Identification Data</h4>
                  <p>Full Name, Email Address, and optional Phone Number collected during voluntary account registration.</p>
                </div>
                <div className="pp-sub-box">
                  <FontAwesomeIcon icon={faDatabase} className="pp-sub-icon" style={{ color: '#16a34a' }} />
                  <h4>Performance &amp; Test Data</h4>
                  <p>Gross WPM, Net WPM, Accuracy %, Keystroke depression logs, error breakdowns, and passage completion history.</p>
                </div>
                <div className="pp-sub-box">
                  <FontAwesomeIcon icon={faCookieBite} className="pp-sub-icon" style={{ color: '#ea580c' }} />
                  <h4>Technical Device Telemetry</h4>
                  <p>IP Address, Browser Type, Operating System, Screen Resolution, and timestamp logs for security auditing.</p>
                </div>
              </div>
            </div>
          </article>

          {/* Section 2 */}
          <article className="pp-policy-card">
            <header className="pp-card-head">
              <div className="pp-head-left">
                <span className="pp-index">02</span>
                <h2><FontAwesomeIcon icon={faEye} style={{ color: '#16a34a', marginRight: 8 }} /> How We Use Your Information</h2>
              </div>
              <span className="pp-tag">Processing Purpose</span>
            </header>
            <div className="pp-card-body">
              <p>
                Candidate data is processed strictly for legitimate educational, operational, and security purposes:
              </p>
              <ul className="pp-list">
                <li><FontAwesomeIcon icon={faCheckCircle} className="pp-check" /> <span>Calculating real-time WPM speed, accuracy metrics, and rendering personal progress analytics.</span></li>
                <li><FontAwesomeIcon icon={faCheckCircle} className="pp-check" /> <span>Generating verifiable PDF skill certificates with embedded QR codes.</span></li>
                <li><FontAwesomeIcon icon={faCheckCircle} className="pp-check" /> <span>Managing competition leaderboards and preventing proxy test taking.</span></li>
                <li><FontAwesomeIcon icon={faCheckCircle} className="pp-check" /> <span>Sending critical account updates, password resets, and customer support responses.</span></li>
              </ul>
            </div>
          </article>

          {/* Section 3 */}
          <article className="pp-policy-card">
            <header className="pp-card-head">
              <div className="pp-head-left">
                <span className="pp-index">03</span>
                <h2><FontAwesomeIcon icon={faAd} style={{ color: '#ea580c', marginRight: 8 }} /> Third-Party Advertising &amp; Google AdSense Disclosure</h2>
              </div>
              <span className="pp-tag">AdSense Notice</span>
            </header>
            <div className="pp-card-body">
              <p>
                To keep core typing practice tools 100% free for all candidates, TypingHub works with third-party advertising networks, including Google AdSense.
              </p>
              <div className="pp-callout-box">
                <h4>Google DoubleClick DART Cookie Notice</h4>
                <p>
                  Google uses cookies to serve ads based on a candidate's prior visits to TypingHub or other websites. Candidates may opt out of personalized advertising by visiting <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer" className="pp-link">Google Ad Settings</a> or <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer" className="pp-link">aboutads.info</a>.
                </p>
              </div>
            </div>
          </article>

          {/* Section 4 */}
          <article className="pp-policy-card">
            <header className="pp-card-head">
              <div className="pp-head-left">
                <span className="pp-index">04</span>
                <h2><FontAwesomeIcon icon={faUserSlash} style={{ color: '#9333ea', marginRight: 8 }} /> Candidate Privacy Rights &amp; 30-Day Erasure</h2>
              </div>
              <span className="pp-tag">DPDP Candidate Rights</span>
            </header>
            <div className="pp-card-body">
              <p>
                Under the Digital Personal Data Protection Act (DPDP) 2023, candidates enjoy full control over their personal information:
              </p>
              <ul className="pp-list">
                <li><FontAwesomeIcon icon={faCheckCircle} className="pp-check" /> <span><strong>Right to Access:</strong> You can request a full summary copy of your stored personal &amp; test data.</span></li>
                <li><FontAwesomeIcon icon={faCheckCircle} className="pp-check" /> <span><strong>Right to Correction:</strong> You can update inaccurate profile information anytime from your user dashboard.</span></li>
                <li><FontAwesomeIcon icon={faCheckCircle} className="pp-check" /> <span><strong>Right to Complete Erasure:</strong> You have the right to request permanent deletion of your account and all associated test records. Erasure is completed within 30 days of request.</span></li>
              </ul>
            </div>
          </article>

          {/* Section 5 */}
          <article className="pp-policy-card">
            <header className="pp-card-head">
              <div className="pp-head-left">
                <span className="pp-index">05</span>
                <h2><FontAwesomeIcon icon={faLock} style={{ color: '#0284c7', marginRight: 8 }} /> Data Security &amp; Encryption Standards</h2>
              </div>
              <span className="pp-tag">Technical Controls</span>
            </header>
            <div className="pp-card-body">
              <p>
                We employ industry-leading technical security measures:
              </p>
              <ul className="pp-list">
                <li><FontAwesomeIcon icon={faCheckCircle} className="pp-check" /> <span><strong>TLS 1.3 Encryption:</strong> All web traffic and API payloads are encrypted in transit.</span></li>
                <li><FontAwesomeIcon icon={faCheckCircle} className="pp-check" /> <span><strong>Hashed Authentication:</strong> Passwords are salted and hashed using bcrypt; plain text passwords are never stored.</span></li>
                <li><FontAwesomeIcon icon={faCheckCircle} className="pp-check" /> <span><strong>Access Controls:</strong> Database access is restricted to authorized systems with strict role-based controls.</span></li>
              </ul>
            </div>
          </article>

        </div>

        {/* DPO Contact Banner */}
        <div className="pp-dpo-banner">
          <div className="pp-banner-left">
            <div className="pp-banner-icon">
              <FontAwesomeIcon icon={faUserShield} />
            </div>
            <div className="pp-banner-text">
              <h3>Have Data Protection Queries or Deletion Requests?</h3>
              <p>Contact our dedicated Data Protection Desk anytime for information access, deletion requests, or consent management.</p>
            </div>
          </div>
          <div className="pp-banner-actions">
            <Link to="/contact-us" className="pp-btn pp-btn-primary">
              <FontAwesomeIcon icon={faEnvelope} /> Contact DPO Desk
            </Link>
            <a href="https://t.me/TypingHubOfficial" target="_blank" rel="noopener noreferrer" className="pp-btn pp-btn-telegram">
              <FontAwesomeIcon icon={faTelegram} /> Telegram Support <FontAwesomeIcon icon={faExternalLinkAlt} style={{ fontSize: 11 }} />
            </a>
          </div>
        </div>

      </div>
    </div>
  );
};

export default PrivacyPolicy;
