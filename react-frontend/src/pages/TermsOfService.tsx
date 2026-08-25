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
import '../styles/th-system.css';
import '../styles/th-doc.css';

const TermsOfService: React.FC = () => {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  const highlights = [
    { icon: faFileContract, family: 'purple', title: 'Legally Binding', desc: 'Terms govern candidate practice & test services.' },
    { icon: faUserCheck, family: 'blue', title: 'Age 13+ Requirement', desc: 'Must be 13+ years with valid registered credentials.' },
    { icon: faBan, family: 'orange', title: 'Zero Bot Tolerance', desc: 'Strict ban & account termination for script or auto-typer usage.' },
    { icon: faCreditCard, family: 'green', title: 'Transparent Pricing', desc: 'Clear INR pricing with optional course & certificate fees.' },
  ];

  return (
    <div id="tos-page" className="th-scope th-doc th-doc--centered">
      <Helmet>
        <title>Terms of Service — TypingHub</title>
        <meta name="description" content="Review the official Terms of Service for using TypingHub's typing practice, exam simulators, courses, and certification services." />
        <meta name="keywords" content="TypingHub terms of service, user agreement, terms and conditions, legal policy" />
        <link rel="canonical" href="https://typinghub.in/terms-of-service/" />
        <meta property="og:title" content="Terms of Service — TypingHub" />
        <meta property="og:description" content="Comprehensive terms and conditions governing candidate usage of TypingHub.in." />
        <meta property="og:url" content="https://typinghub.in/terms-of-service/" />
      </Helmet>

      {/* 1. Page header */}
      <section className="doc-section doc-head">
        <h1>Terms of Service</h1>
        <p className="doc-head-lead">
          Please read these legally binding terms carefully before accessing or using TypingHub
          practice engines, exam simulators, or online courses.
        </p>
        <div className="doc-meta">
          <span className="doc-meta-pill">
            <FontAwesomeIcon icon={faClock} aria-hidden="true" /> Last Updated: July 20, 2026
          </span>
          <span className="doc-meta-pill is-blue">
            <FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" /> User Agreement
          </span>
        </div>
      </section>

      {/* 2. Summary */}
      <section className="doc-section" aria-labelledby="tos-summary-heading">
        <h2 className="home-section-heading" id="tos-summary-heading">
          <FontAwesomeIcon icon={faScaleUnbalanced} className="home-section-icon" aria-hidden="true" />
          Terms at a Glance
        </h2>
        <p className="home-section-subtext">
          The four rules that matter most before you register or take a test.
        </p>

        <div className="th-grid doc-grid-4">
          {highlights.map((h, i) => (
            <div className={`th-card th-card--accent ${h.family}`} key={i}>
              <div className="th-icon">
                <FontAwesomeIcon icon={h.icon} aria-hidden="true" />
              </div>
              <h3>{h.title}</h3>
              <p>{h.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Clause 01 */}
      <section className="doc-section" aria-labelledby="tos-c1">
        <h2 className="home-section-heading" id="tos-c1">
          <FontAwesomeIcon icon={faFileContract} className="home-section-icon" aria-hidden="true" />
          Acceptance of Terms &amp; Eligibility
        </h2>
        <div className="doc-body">
          <p>
            By accessing, browsing, creating an account, or taking typing tests on TypingHub.in
            (&quot;Platform&quot;, &quot;We&quot;, &quot;Us&quot;, or &quot;Our&quot;), you
            (&quot;User&quot;, &quot;Candidate&quot;, or &quot;You&quot;) agree to be legally bound
            by these Terms of Service, our Privacy Policy, Refund Policy, and Declaration statement.
          </p>
          <p>
            You represent and warrant that you are at least 13 years of age. If you are under 18
            years of age, you confirm that you have obtained the consent of a parent or legal
            guardian to register and use our educational services.
          </p>
          <ul className="doc-list">
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check" aria-hidden="true" />
              <span>Agreement applies to all visitors, registered candidates, and course subscribers.</span>
            </li>
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check" aria-hidden="true" />
              <span>If you do not agree with any part of these terms, you must immediately cease using the Platform.</span>
            </li>
          </ul>
        </div>
      </section>

      {/* 4. Clause 02 */}
      <section className="doc-section" aria-labelledby="tos-c2">
        <h2 className="home-section-heading" id="tos-c2">
          <FontAwesomeIcon icon={faUserCheck} className="home-section-icon" aria-hidden="true" />
          User Account Registration &amp; Security
        </h2>
        <div className="doc-body">
          <p>
            To access personalized analytics, leaderboard rankings, typing competitions, and
            official certificate generation, you must register a valid user account.
          </p>
          <div className="th-grid doc-grid-3">
            <div className="th-card th-card--accent blue">
              <div className="th-icon">
                <FontAwesomeIcon icon={faUserCheck} aria-hidden="true" />
              </div>
              <h3>Accurate Credentials</h3>
              <p>You agree to provide true, accurate, current, and complete information (Name, Email, Phone Number) during registration.</p>
            </div>
            <div className="th-card th-card--accent green">
              <div className="th-icon">
                <FontAwesomeIcon icon={faShieldAlt} aria-hidden="true" />
              </div>
              <h3>Account Confidentiality</h3>
              <p>You are solely responsible for safeguarding your login password. You must notify us immediately of any unauthorized account access.</p>
            </div>
            <div className="th-card th-card--accent orange">
              <div className="th-icon">
                <FontAwesomeIcon icon={faUserSlash} aria-hidden="true" />
              </div>
              <h3>No Account Transfer</h3>
              <p>Accounts are individual and non-transferable. Sharing credentials across multiple test-takers to tamper with leaderboard scores is prohibited.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Clause 03 */}
      <section className="doc-section" aria-labelledby="tos-c3">
        <h2 className="home-section-heading" id="tos-c3">
          <FontAwesomeIcon icon={faShieldAlt} className="home-section-icon" aria-hidden="true" />
          Acceptable Use &amp; Anti-Automation Policy
        </h2>
        <div className="doc-body">
          <p>
            TypingHub is built to assist genuine candidates in developing typing speed and accuracy.
            You agree to use the Platform strictly for lawful educational purposes and shall not
            engage in any activity that compromises system security or evaluation fairness.
          </p>

          <div className="doc-callout is-danger">
            <div className="doc-callout-head">
              <FontAwesomeIcon icon={faExclamationTriangle} aria-hidden="true" />
              <h4>Strict Prohibition of Automated Tools &amp; Scripts</h4>
            </div>
            <p>
              The use of auto-typer software, browser extension macros, keystroke injectors, OCR
              automation tools, or automated scrapers is strictly forbidden. TypingHub employs
              real-time keystroke telemetry analysis. Any candidate detected using automated tools
              will face instant disqualification from competitions, forfeiture of certificates, and
              permanent IP/Account ban without refund.
            </p>
          </div>

          <ul className="doc-list">
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check" aria-hidden="true" />
              <span>Do not attempt to reverse engineer, decompile, or tamper with the typing exam engine.</span>
            </li>
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check" aria-hidden="true" />
              <span>Do not launch Denial of Service (DoS) attacks or overload our cloud servers.</span>
            </li>
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check" aria-hidden="true" />
              <span>Do not post abusive, defamatory, or unlawful content in community forums or support chats.</span>
            </li>
          </ul>
        </div>
      </section>

      {/* 6. Clause 04 */}
      <section className="doc-section" aria-labelledby="tos-c4">
        <h2 className="home-section-heading" id="tos-c4">
          <FontAwesomeIcon icon={faCopyright} className="home-section-icon" aria-hidden="true" />
          Intellectual Property Rights
        </h2>
        <div className="doc-body">
          <p>
            All content on TypingHub.in — including text passages, course modules, software source
            code, exam engine UI designs, logos, graphics, audio, and certificates — is the exclusive
            intellectual property of TypingHub.in and protected under Indian and International
            Copyright and Trademark laws.
          </p>
          <ul className="doc-list">
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check" aria-hidden="true" />
              <span>You are granted a limited, personal, non-exclusive, non-transferable license to access practice materials for personal exam preparation.</span>
            </li>
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check" aria-hidden="true" />
              <span>You may not copy, reproduce, republish, resell, or distribute our exam passages or software code without prior written consent.</span>
            </li>
          </ul>
        </div>
      </section>

      {/* 7. Clause 05 */}
      <section className="doc-section" aria-labelledby="tos-c5">
        <h2 className="home-section-heading" id="tos-c5">
          <FontAwesomeIcon icon={faCreditCard} className="home-section-icon" aria-hidden="true" />
          Payment Terms &amp; Refund Guidelines
        </h2>
        <div className="doc-body">
          <p>
            Access to core typing tests is free. Certain optional features, premium courses, and
            competition entries may require payment in Indian Rupees (INR). Payments are securely
            processed through RBI-authorized payment gateways (Razorpay/UPI).
          </p>
          <p>
            All transactions are governed by our official{' '}
            <Link to="/refund-policy">Refund &amp; Cancellation Policy</Link>. Refund requests must
            be submitted within the eligible 7-day window subject to policy terms.
          </p>
        </div>
      </section>

      {/* 8. Clause 06 */}
      <section className="doc-section" aria-labelledby="tos-c6">
        <h2 className="home-section-heading" id="tos-c6">
          <FontAwesomeIcon icon={faExclamationCircle} className="home-section-icon" aria-hidden="true" />
          Limitation of Liability &amp; Disclaimer
        </h2>
        <div className="doc-body">
          <p>
            TypingHub provides practice tests and exam simulations on an &quot;As Is&quot; and
            &quot;As Available&quot; basis. While we strive for 100% accuracy matching SSC, RRB, and
            State Exam specifications, TypingHub is an independent educational platform and is not
            affiliated with or endorsed by official government recruiting agencies.
          </p>
          <p>
            Under no circumstances shall TypingHub, its founders, or team be liable for any indirect,
            incidental, consequential, or punitive damages resulting from your use of the Platform or
            performance in actual recruitment examinations.
          </p>
        </div>
      </section>

      {/* 9. Clause 07 */}
      <section className="doc-section" aria-labelledby="tos-c7">
        <h2 className="home-section-heading" id="tos-c7">
          <FontAwesomeIcon icon={faGavel} className="home-section-icon" aria-hidden="true" />
          Governing Law &amp; Dispute Resolution
        </h2>
        <div className="doc-body">
          <p>
            These Terms shall be governed by and construed in accordance with the laws of the
            Republic of India. Any legal action or dispute arising out of or relating to these Terms
            shall be subject to the exclusive jurisdiction of the competent courts in India.
          </p>
        </div>
      </section>

      {/* 10. Clause 08 */}
      <section className="doc-section" aria-labelledby="tos-c8">
        <h2 className="home-section-heading" id="tos-c8">
          <FontAwesomeIcon icon={faEdit} className="home-section-icon" aria-hidden="true" />
          Modifications to Terms of Service
        </h2>
        <div className="doc-body">
          <p>
            We reserve the right to modify or replace these Terms of Service at any time. Significant
            revisions will be notified via platform announcements or email notifications. Your
            continued use of the Platform after changes are posted constitutes acceptance of the
            modified Terms.
          </p>
        </div>
      </section>

      {/* 11. Legal hand-off */}
      <section className="doc-section doc-strip" aria-labelledby="tos-legal-heading">
        <div className="doc-strip-icon" aria-hidden="true">
          <FontAwesomeIcon icon={faScaleUnbalanced} />
        </div>
        <div className="doc-strip-copy">
          <span className="doc-strip-eyebrow">Legal Desk</span>
          <h2 id="tos-legal-heading">Have questions about our Terms of Service?</h2>
          <p>
            Our legal and candidate support team is available to clarify any terms, usage rules, or
            account policies.
          </p>
        </div>
        <div className="doc-strip-actions">
          <Link to="/contact-us" className="th-btn th-btn--sm th-btn--primary">
            <FontAwesomeIcon icon={faEnvelope} aria-hidden="true" />
            Contact Legal Desk
          </Link>
          <a
            href="https://t.me/TypingHubOfficial"
            target="_blank"
            rel="noopener noreferrer"
            className="th-btn th-btn--sm th-btn--secondary"
          >
            <FontAwesomeIcon icon={faTelegram} aria-hidden="true" />
            Telegram Channel
            <FontAwesomeIcon icon={faExternalLinkAlt} aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  );
};

export default TermsOfService;
