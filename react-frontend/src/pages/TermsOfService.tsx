import React, { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheckCircle,
  faExclamationTriangle,
  faFileContract,
  faUserCheck,
  faShieldAlt,
  faCreditCard,
  faUserSlash,
  faExclamationCircle,
  faCopyright,
  faEdit,
  faClock,
  faEnvelope,
  faExternalLinkAlt,
  faGavel,
  faScaleUnbalanced,
  faBan
} from '@fortawesome/free-solid-svg-icons';
import { faTelegram } from '@fortawesome/free-brands-svg-icons';
import './TermsOfService.css';

const TermsOfService: React.FC = () => {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  const highlights = [
    { icon: faFileContract, color: '#7c3aed', title: 'Legally Binding', desc: 'Terms govern candidate practice & test services.' },
    { icon: faUserCheck, color: '#1976d2', title: 'Age 13+ Requirement', desc: 'Must be 13+ years with valid registered credentials.' },
    { icon: faBan, color: '#dc2626', title: 'Zero Bot Tolerance', desc: 'Strict ban & account termination for script or auto-typer usage.' },
    { icon: faCreditCard, color: '#2e7d32', title: 'Transparent Pricing', desc: 'Clear INR pricing with optional course & certificate fees.' },
  ];

  return (
    <div id="tos-page">
      <Helmet>
        <title>Terms of Service — TypingHub</title>
        <meta name="description" content="Review the official Terms of Service for using TypingHub's typing practice, exam simulators, courses, and certification services." />
        <meta name="keywords" content="TypingHub terms of service, user agreement, terms and conditions, legal policy" />
        <link rel="canonical" href="https://typinghub.in/terms-of-service/" />
        <meta property="og:title" content="Terms of Service — TypingHub" />
        <meta property="og:description" content="Comprehensive terms and conditions governing candidate usage of TypingHub.in." />
        <meta property="og:url" content="https://typinghub.in/terms-of-service/" />
      </Helmet>

      {/* ── Hero Banner ── */}
      <section className="tos-hero-banner">
        <div className="tos-hero-container">
          <h1>Terms of Service</h1>
          <p>Please read these legally binding terms carefully before accessing or using TypingHub practice engines, exam simulators, or online courses.</p>
          <div className="tos-meta-row">
            <span className="tos-meta-tag"><FontAwesomeIcon icon={faClock} /> Last Updated: July 20, 2026</span>
            <span className="tos-meta-tag tos-meta-tag--purple"><FontAwesomeIcon icon={faCheckCircle} /> User Agreement</span>
          </div>
        </div>
      </section>

      {/* ── Main Container ── */}
      <div className="tos-wrapper">

        {/* 4-Grid Summary */}
        <div className="tos-grid-4">
          {highlights.map((h, i) => (
            <div key={i} className="tos-hl-card" style={{ borderTopColor: h.color }}>
              <div className="tos-hl-icon" style={{ background: `${h.color}15`, color: h.color }}>
                <FontAwesomeIcon icon={h.icon} />
              </div>
              <div className="tos-hl-info">
                <h3>{h.title}</h3>
                <p>{h.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Clause Cards */}
        <div className="tos-clauses-stack">

          {/* Clause 1 */}
          <article className="tos-clause-card">
            <header className="tos-clause-header">
              <div className="tos-head-left">
                <span className="tos-index">01</span>
                <h2><FontAwesomeIcon icon={faFileContract} style={{ color: '#7c3aed', marginRight: 8 }} /> Acceptance of Terms &amp; Eligibility</h2>
              </div>
              <span className="tos-tag">Legal Binding</span>
            </header>
            <div className="tos-clause-body">
              <p>
                By accessing, browsing, creating an account, or taking typing tests on TypingHub.in ("Platform", "We", "Us", or "Our"), you ("User", "Candidate", or "You") agree to be legally bound by these Terms of Service, our Privacy Policy, Refund Policy, and Declaration statement.
              </p>
              <p>
                You represent and warrant that you are at least 13 years of age. If you are under 18 years of age, you confirm that you have obtained the consent of a parent or legal guardian to register and use our educational services.
              </p>
              <ul className="tos-list">
                <li><FontAwesomeIcon icon={faCheckCircle} className="tos-check" /> <span>Agreement applies to all visitors, registered candidates, and course subscribers.</span></li>
                <li><FontAwesomeIcon icon={faCheckCircle} className="tos-check" /> <span>If you do not agree with any part of these terms, you must immediately cease using the Platform.</span></li>
              </ul>
            </div>
          </article>

          {/* Clause 2 */}
          <article className="tos-clause-card">
            <header className="tos-clause-header">
              <div className="tos-head-left">
                <span className="tos-index">02</span>
                <h2><FontAwesomeIcon icon={faUserCheck} style={{ color: '#1976d2', marginRight: 8 }} /> User Account Registration &amp; Security</h2>
              </div>
              <span className="tos-tag">Account Rules</span>
            </header>
            <div className="tos-clause-body">
              <p>
                To access personalized analytics, leaderboard rankings, typing competitions, and official certificate generation, you must register a valid user account.
              </p>
              <div className="tos-sub-grid">
                <div className="tos-sub-box">
                  <FontAwesomeIcon icon={faUserCheck} className="tos-sub-icon" style={{ color: '#1976d2' }} />
                  <h4>Accurate Credentials</h4>
                  <p>You agree to provide true, accurate, current, and complete information (Name, Email, Phone Number) during registration.</p>
                </div>
                <div className="tos-sub-box">
                  <FontAwesomeIcon icon={faShieldAlt} className="tos-sub-icon" style={{ color: '#2e7d32' }} />
                  <h4>Account Confidentiality</h4>
                  <p>You are solely responsible for safeguarding your login password. You must notify us immediately of any unauthorized account access.</p>
                </div>
                <div className="tos-sub-box">
                  <FontAwesomeIcon icon={faUserSlash} className="tos-sub-icon" style={{ color: '#dc2626' }} />
                  <h4>No Account Transfer</h4>
                  <p>Accounts are individual and non-transferable. Sharing credentials across multiple test-takers to tamper with leaderboard scores is prohibited.</p>
                </div>
              </div>
            </div>
          </article>

          {/* Clause 3 */}
          <article className="tos-clause-card">
            <header className="tos-clause-header">
              <div className="tos-head-left">
                <span className="tos-index">03</span>
                <h2><FontAwesomeIcon icon={faShieldAlt} style={{ color: '#dc2626', marginRight: 8 }} /> Acceptable Use &amp; Anti-Automation Policy</h2>
              </div>
              <span className="tos-tag tos-tag--danger">Anti-Cheating Policy</span>
            </header>
            <div className="tos-clause-body">
              <p>
                TypingHub is built to assist genuine candidates in developing typing speed and accuracy. You agree to use the Platform strictly for lawful educational purposes and shall not engage in any activity that compromises system security or evaluation fairness.
              </p>
              
              {/* Alert Warning Box */}
              <div className="tos-warning-alert">
                <div className="tos-alert-head">
                  <FontAwesomeIcon icon={faExclamationTriangle} className="tos-alert-icon" />
                  <h4>Strict Prohibition of Automated Tools &amp; Scripts</h4>
                </div>
                <p>
                  The use of auto-typer software, browser extension macros, keystroke injectors, OCR automation tools, or automated scrapers is strictly forbidden. TypingHub employs real-time keystroke telemetry analysis. Any candidate detected using automated tools will face instant disqualification from competitions, forfeiture of certificates, and permanent IP/Account ban without refund.
                </p>
              </div>

              <ul className="tos-list">
                <li><FontAwesomeIcon icon={faCheckCircle} className="tos-check" /> <span>Do not attempt to reverse engineer, decompile, or tamper with the typing exam engine.</span></li>
                <li><FontAwesomeIcon icon={faCheckCircle} className="tos-check" /> <span>Do not launch Denial of Service (DoS) attacks or overload our cloud servers.</span></li>
                <li><FontAwesomeIcon icon={faCheckCircle} className="tos-check" /> <span>Do not post abusive, defamatory, or unlawful content in community forums or support chats.</span></li>
              </ul>
            </div>
          </article>

          {/* Clause 4 */}
          <article className="tos-clause-card">
            <header className="tos-clause-header">
              <div className="tos-head-left">
                <span className="tos-index">04</span>
                <h2><FontAwesomeIcon icon={faCopyright} style={{ color: '#8e24aa', marginRight: 8 }} /> Intellectual Property Rights</h2>
              </div>
              <span className="tos-tag">Copyright Protection</span>
            </header>
            <div className="tos-clause-body">
              <p>
                All content on TypingHub.in — including text passages, course modules, software source code, exam engine UI designs, logos, graphics, audio, and certificates — is the exclusive intellectual property of TypingHub.in and protected under Indian and International Copyright and Trademark laws.
              </p>
              <ul className="tos-list">
                <li><FontAwesomeIcon icon={faCheckCircle} className="tos-check" /> <span>You are granted a limited, personal, non-exclusive, non-transferable license to access practice materials for personal exam preparation.</span></li>
                <li><FontAwesomeIcon icon={faCheckCircle} className="tos-check" /> <span>You may not copy, reproduce, republish, resell, or distribute our exam passages or software code without prior written consent.</span></li>
              </ul>
            </div>
          </article>

          {/* Clause 5 */}
          <article className="tos-clause-card">
            <header className="tos-clause-header">
              <div className="tos-head-left">
                <span className="tos-index">05</span>
                <h2><FontAwesomeIcon icon={faCreditCard} style={{ color: '#1976d2', marginRight: 8 }} /> Payment Terms &amp; Refund Guidelines</h2>
              </div>
              <span className="tos-tag">INR Transactions</span>
            </header>
            <div className="tos-clause-body">
              <p>
                Access to core typing tests is free. Certain optional features, premium courses, and competition entries may require payment in Indian Rupees (INR). Payments are securely processed through RBI-authorized payment gateways (Razorpay/UPI).
              </p>
              <p>
                All transactions are governed by our official <Link to="/refund-policy" className="tos-inline-link">Refund &amp; Cancellation Policy</Link>. Refund requests must be submitted within the eligible 7-day window subject to policy terms.
              </p>
            </div>
          </article>

          {/* Clause 6 */}
          <article className="tos-clause-card">
            <header className="tos-clause-header">
              <div className="tos-head-left">
                <span className="tos-index">06</span>
                <h2><FontAwesomeIcon icon={faExclamationCircle} style={{ color: '#2e7d32', marginRight: 8 }} /> Limitation of Liability &amp; Disclaimer</h2>
              </div>
              <span className="tos-tag">Disclaimer</span>
            </header>
            <div className="tos-clause-body">
              <p>
                TypingHub provides practice tests and exam simulations on an "As Is" and "As Available" basis. While we strive for 100% accuracy matching SSC, RRB, and State Exam specifications, TypingHub is an independent educational platform and is not affiliated with or endorsed by official government recruiting agencies.
              </p>
              <p>
                Under no circumstances shall TypingHub, its founders, or team be liable for any indirect, incidental, consequential, or punitive damages resulting from your use of the Platform or performance in actual recruitment examinations.
              </p>
            </div>
          </article>

          {/* Clause 7 */}
          <article className="tos-clause-card">
            <header className="tos-clause-header">
              <div className="tos-head-left">
                <span className="tos-index">07</span>
                <h2><FontAwesomeIcon icon={faGavel} style={{ color: '#e65100', marginRight: 8 }} /> Governing Law &amp; Dispute Resolution</h2>
              </div>
              <span className="tos-tag">Jurisdiction</span>
            </header>
            <div className="tos-clause-body">
              <p>
                These Terms shall be governed by and construed in accordance with the laws of the Republic of India. Any legal action or dispute arising out of or relating to these Terms shall be subject to the exclusive jurisdiction of the competent courts in India.
              </p>
            </div>
          </article>

          {/* Clause 8 */}
          <article className="tos-clause-card">
            <header className="tos-clause-header">
              <div className="tos-head-left">
                <span className="tos-index">08</span>
                <h2><FontAwesomeIcon icon={faEdit} style={{ color: '#8e24aa', marginRight: 8 }} /> Modifications to Terms of Service</h2>
              </div>
              <span className="tos-tag">Policy Updates</span>
            </header>
            <div className="tos-clause-body">
              <p>
                We reserve the right to modify or replace these Terms of Service at any time. Significant revisions will be notified via platform announcements or email notifications. Your continued use of the Platform after changes are posted constitutes acceptance of the modified Terms.
              </p>
            </div>
          </article>

        </div>

        {/* Legal Banner */}
        <div className="tos-legal-banner">
          <div className="tos-banner-left">
            <div className="tos-banner-icon">
              <FontAwesomeIcon icon={faScaleUnbalanced} />
            </div>
            <div className="tos-banner-text">
              <h3>Have Questions About Our Terms of Service?</h3>
              <p>Our legal and candidate support team is available to clarify any terms, usage rules, or account policies.</p>
            </div>
          </div>
          <div className="tos-banner-actions">
            <Link to="/contact-us" className="tos-btn tos-btn-primary">
              <FontAwesomeIcon icon={faEnvelope} /> Contact Legal Desk
            </Link>
            <a href="https://t.me/TypingHubOfficial" target="_blank" rel="noopener noreferrer" className="tos-btn tos-btn-telegram">
              <FontAwesomeIcon icon={faTelegram} /> Telegram Channel <FontAwesomeIcon icon={faExternalLinkAlt} style={{ fontSize: 11 }} />
            </a>
          </div>
        </div>

      </div>
    </div>
  );
};

export default TermsOfService;
