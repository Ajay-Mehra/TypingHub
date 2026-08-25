import React, { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheckCircle,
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
  faClock
} from '@fortawesome/free-solid-svg-icons';
import { faTelegram } from '@fortawesome/free-brands-svg-icons';
import '../styles/th-system.css';
import '../styles/th-doc.css';

const PrivacyPolicy: React.FC = () => {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  const guarantees = [
    { icon: faLock, family: 'blue', title: '256-bit SSL Encrypted', desc: 'All data transmissions are fully encrypted using TLS 1.3.' },
    { icon: faUserShield, family: 'green', title: 'Zero Personal Data Sales', desc: 'We never sell, rent, or monetize candidate personal information.' },
    { icon: faCookieBite, family: 'orange', title: 'Transparent Cookies', desc: 'Full candidate control over optional cookies & analytical tracking.' },
    { icon: faTrashAlt, family: 'purple', title: '30-Day Erasure Rights', desc: 'Instant account deletion & complete personal data removal.' },
  ];

  return (
    <div id="pp-page" className="th-scope th-doc th-doc--centered">
      <Helmet>
        <title>Privacy Policy — TypingHub</title>
        <meta name="description" content="Read TypingHub's official Privacy Policy. Learn how candidate personal data is collected, secured, and processed under Indian DPDP Act 2023 guidelines." />
        <meta name="keywords" content="TypingHub privacy policy, candidate data protection, SSL security, cookie policy, DPDP compliance" />
        <link rel="canonical" href="https://typinghub.in/privacy-policy/" />
        <meta property="og:title" content="Privacy Policy — TypingHub" />
        <meta property="og:description" content="Transparency report on how candidate data is collected, secured, and managed at TypingHub." />
        <meta property="og:url" content="https://typinghub.in/privacy-policy/" />
      </Helmet>

      {/* 1. Page header */}
      <section className="doc-section doc-head">
        <h1>Privacy Policy</h1>
        <p className="doc-head-lead">
          We are deeply committed to protecting your personal information and maintaining full
          transparency regarding how candidate data is handled on TypingHub.in.
        </p>
        <div className="doc-meta">
          <span className="doc-meta-pill">
            <FontAwesomeIcon icon={faClock} aria-hidden="true" /> Last Updated: July 20, 2026
          </span>
          <span className="doc-meta-pill is-blue">
            <FontAwesomeIcon icon={faLock} aria-hidden="true" /> DPDP Act 2023 Compliant
          </span>
        </div>
      </section>

      {/* 2. Privacy guarantees */}
      <section className="doc-section" aria-labelledby="pp-guarantees-heading">
        <h2 className="home-section-heading" id="pp-guarantees-heading">
          <FontAwesomeIcon icon={faUserShield} className="home-section-icon" aria-hidden="true" />
          Our Privacy Guarantees
        </h2>
        <p className="home-section-subtext">
          Four commitments that apply to every candidate account on the platform.
        </p>

        <div className="th-grid doc-grid-4">
          {guarantees.map((g, i) => (
            <div className={`th-card th-card--accent ${g.family}`} key={i}>
              <div className="th-icon">
                <FontAwesomeIcon icon={g.icon} aria-hidden="true" />
              </div>
              <h3>{g.title}</h3>
              <p>{g.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Information we collect */}
      <section className="doc-section" aria-labelledby="pp-collect-heading">
        <h2 className="home-section-heading" id="pp-collect-heading">
          <FontAwesomeIcon icon={faDatabase} className="home-section-icon" aria-hidden="true" />
          Information We Collect
        </h2>

        <div className="doc-body">
          <p>
            To provide typing evaluation, performance tracking, certificate generation, and account
            security, TypingHub collects the following categories of information:
          </p>

          <div className="th-grid doc-grid-3">
            <div className="th-card th-card--accent blue">
              <div className="th-icon">
                <FontAwesomeIcon icon={faUserShield} aria-hidden="true" />
              </div>
              <h3>Personal Identification Data</h3>
              <p>Full Name, Email Address, and optional Phone Number collected during voluntary account registration.</p>
            </div>
            <div className="th-card th-card--accent green">
              <div className="th-icon">
                <FontAwesomeIcon icon={faDatabase} aria-hidden="true" />
              </div>
              <h3>Performance &amp; Test Data</h3>
              <p>Gross WPM, Net WPM, Accuracy %, Keystroke depression logs, error breakdowns, and passage completion history.</p>
            </div>
            <div className="th-card th-card--accent orange">
              <div className="th-icon">
                <FontAwesomeIcon icon={faCookieBite} aria-hidden="true" />
              </div>
              <h3>Technical Device Telemetry</h3>
              <p>IP Address, Browser Type, Operating System, Screen Resolution, and timestamp logs for security auditing.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. How we use it */}
      <section className="doc-section" aria-labelledby="pp-use-heading">
        <h2 className="home-section-heading" id="pp-use-heading">
          <FontAwesomeIcon icon={faEye} className="home-section-icon" aria-hidden="true" />
          How We Use Your Information
        </h2>

        <div className="doc-body">
          <p>
            Candidate data is processed strictly for legitimate educational, operational, and
            security purposes:
          </p>
          <ul className="doc-list">
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check" aria-hidden="true" />
              <span>Calculating real-time WPM speed, accuracy metrics, and rendering personal progress analytics.</span>
            </li>
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check" aria-hidden="true" />
              <span>Generating verifiable PDF skill certificates with embedded QR codes.</span>
            </li>
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check" aria-hidden="true" />
              <span>Managing competition leaderboards and preventing proxy test taking.</span>
            </li>
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check" aria-hidden="true" />
              <span>Sending critical account updates, password resets, and customer support responses.</span>
            </li>
          </ul>
        </div>
      </section>

      {/* 5. AdSense disclosure */}
      <section className="doc-section" aria-labelledby="pp-ads-heading">
        <h2 className="home-section-heading" id="pp-ads-heading">
          <FontAwesomeIcon icon={faAd} className="home-section-icon" aria-hidden="true" />
          Third-Party Advertising &amp; Google AdSense Disclosure
        </h2>

        <div className="doc-body">
          <p>
            To keep core typing practice tools 100% free for all candidates, TypingHub works with
            third-party advertising networks, including Google AdSense.
          </p>
          <div className="doc-callout">
            <h4>Google DoubleClick DART Cookie Notice</h4>
            <p>
              Google uses cookies to serve ads based on a candidate&apos;s prior visits to TypingHub
              or other websites. Candidates may opt out of personalized advertising by visiting{' '}
              <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer">Google Ad Settings</a>
              {' '}or{' '}
              <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer">aboutads.info</a>.
            </p>
          </div>
        </div>
      </section>

      {/* 6. Candidate rights */}
      <section className="doc-section" aria-labelledby="pp-rights-heading">
        <h2 className="home-section-heading" id="pp-rights-heading">
          <FontAwesomeIcon icon={faUserSlash} className="home-section-icon" aria-hidden="true" />
          Candidate Privacy Rights &amp; 30-Day Erasure
        </h2>

        <div className="doc-body">
          <p>
            Under the Digital Personal Data Protection Act (DPDP) 2023, candidates enjoy full control
            over their personal information:
          </p>
          <ul className="doc-list">
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check" aria-hidden="true" />
              <span><strong>Right to Access:</strong> You can request a full summary copy of your stored personal &amp; test data.</span>
            </li>
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check" aria-hidden="true" />
              <span><strong>Right to Correction:</strong> You can update inaccurate profile information anytime from your user dashboard.</span>
            </li>
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check" aria-hidden="true" />
              <span><strong>Right to Complete Erasure:</strong> You have the right to request permanent deletion of your account and all associated test records. Erasure is completed within 30 days of request.</span>
            </li>
          </ul>
        </div>
      </section>

      {/* 7. Security */}
      <section className="doc-section" aria-labelledby="pp-security-heading">
        <h2 className="home-section-heading" id="pp-security-heading">
          <FontAwesomeIcon icon={faLock} className="home-section-icon" aria-hidden="true" />
          Data Security &amp; Encryption Standards
        </h2>

        <div className="doc-body">
          <p>We employ industry-leading technical security measures:</p>
          <ul className="doc-list">
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check" aria-hidden="true" />
              <span><strong>TLS 1.3 Encryption:</strong> All web traffic and API payloads are encrypted in transit.</span>
            </li>
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check" aria-hidden="true" />
              <span><strong>Hashed Authentication:</strong> Passwords are salted and hashed using bcrypt; plain text passwords are never stored.</span>
            </li>
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check" aria-hidden="true" />
              <span><strong>Access Controls:</strong> Database access is restricted to authorized systems with strict role-based controls.</span>
            </li>
          </ul>
        </div>
      </section>

      {/* 8. DPO hand-off */}
      <section className="doc-section doc-strip" aria-labelledby="pp-dpo-heading">
        <div className="doc-strip-icon" aria-hidden="true">
          <FontAwesomeIcon icon={faUserShield} />
        </div>
        <div className="doc-strip-copy">
          <span className="doc-strip-eyebrow">Data Protection Desk</span>
          <h2 id="pp-dpo-heading">Have data protection queries or deletion requests?</h2>
          <p>
            Contact our dedicated Data Protection Desk anytime for information access, deletion
            requests, or consent management.
          </p>
        </div>
        <div className="doc-strip-actions">
          <Link to="/contact-us" className="th-btn th-btn--sm th-btn--primary">
            <FontAwesomeIcon icon={faEnvelope} aria-hidden="true" />
            Contact DPO Desk
          </Link>
          <a
            href="https://t.me/TypingHubOfficial"
            target="_blank"
            rel="noopener noreferrer"
            className="th-btn th-btn--sm th-btn--secondary"
          >
            <FontAwesomeIcon icon={faTelegram} aria-hidden="true" />
            Telegram Support
            <FontAwesomeIcon icon={faExternalLinkAlt} aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  );
};

export default PrivacyPolicy;
