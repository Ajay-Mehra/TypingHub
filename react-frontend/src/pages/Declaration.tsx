import React, { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheckCircle, faShieldAlt, faUserTie, faClipboardCheck,
  faBook, faHeadset, faRocket, faChartBar,
  faCertificate, faClock, faEnvelope, faExternalLinkAlt,
  faGavel, faLaptopCode, faFileContract
} from '@fortawesome/free-solid-svg-icons';
import { faTelegram } from '@fortawesome/free-brands-svg-icons';
import '../styles/th-system.css';
import '../styles/th-doc.css';

const Declaration: React.FC = () => {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  const highlights = [
    { icon: faShieldAlt, family: 'blue', title: '99.9% Uptime Target', desc: 'Continuous service reliability for smooth candidate practice.' },
    { icon: faChartBar, family: 'green', title: 'Transparent Evaluation', desc: 'Standardized WPM & Net Accuracy algorithms per Govt guidelines.' },
    { icon: faCertificate, family: 'orange', title: 'Official Standards', desc: 'Verified certificate verification security matching exam board norms.' },
    { icon: faHeadset, family: 'purple', title: '24-Hour SLA Support', desc: 'Dedicated candidate support desk for technical or account queries.' },
  ];

  return (
    <div id="declaration-page" className="th-scope th-doc th-doc--centered">
      <Helmet>
        <title>Declaration &amp; Platform Commitments — TypingHub</title>
        <meta name="description" content="Read TypingHub's official declaration, quality standards, exam simulation accuracy commitments, fair practice guidelines, and student support guarantees." />
        <meta name="keywords" content="TypingHub declaration, typing test commitments, SSC typing quality, exam simulation accuracy, typing test guarantees" />
        <link rel="canonical" href="https://typinghub.in/declaration" />
        <meta property="og:title" content="Declaration &amp; Platform Commitments — TypingHub" />
        <meta property="og:description" content="Official declaration and quality commitments of TypingHub for government exam candidates across India." />
        <meta property="og:url" content="https://typinghub.in/declaration" />
      </Helmet>

      {/* 1. Page header */}
      <section className="doc-section doc-head">
        <h1>Declaration &amp; Quality Commitments</h1>
        <p className="doc-head-lead">
          Our official promise to deliver transparent, accurate, and reliable typing practice
          resources for all government exam candidates across India.
        </p>
        <div className="doc-meta">
          <span className="doc-meta-pill">
            <FontAwesomeIcon icon={faClock} aria-hidden="true" /> Updated: July 20, 2026
          </span>
          <span className="doc-meta-pill is-green">
            <FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" /> Verified Platform Standards
          </span>
        </div>
      </section>

      {/* 2. Highlights */}
      <section className="doc-section" aria-labelledby="decl-highlights-heading">
        <h2 className="home-section-heading" id="decl-highlights-heading">
          <FontAwesomeIcon icon={faCheckCircle} className="home-section-icon" aria-hidden="true" />
          What We Commit To
        </h2>
        <p className="home-section-subtext">
          Four standards every candidate can hold this platform to.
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

      <section className="doc-section" aria-labelledby="decl-c1">
        <h2 className="home-section-heading" id="decl-c1">
          <FontAwesomeIcon icon={faRocket} className="home-section-icon" aria-hidden="true" />
          Purpose &amp; Educational Mission
        </h2>
        <div className="doc-body">
          <p>
            TypingHub.in is established as an advanced educational and practice platform designed
            specifically to aid candidates preparing for government typing examinations across
            India. Our core objective is to bridge the gap between traditional typing practice and
            modern computer-based exam environments conducted by major testing authorities such as
            the Staff Selection Commission (SSC), Railway Recruitment Boards (RRB), High Courts,
            State Public Service Commissions, and Police Recruitment Boards.
          </p>
          <p>
            We are committed to providing accessible, highly realistic, and error-free typing
            assessment environments that allow candidates to develop speed, precision, and muscle
            memory. Our software matches actual examination parameters including exact keystroke
            evaluation, net WPM formulas, backspace restrictions, and timed passage layouts.
          </p>
          <ul className="doc-list">
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check" aria-hidden="true" />
              <span>Provision of authentic, curated exam passages matching official syllabus standards.</span>
            </li>
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check" aria-hidden="true" />
              <span>Simulation of real-time exam user interfaces (TCS iON and NIC engine layouts).</span>
            </li>
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check" aria-hidden="true" />
              <span>Full support for both English (QWERTY) and Hindi (Krutidev / Mangal Inscript &amp; Remington) layouts.</span>
            </li>
          </ul>
        </div>
      </section>

      <section className="doc-section" aria-labelledby="decl-c2">
        <h2 className="home-section-heading" id="decl-c2">
          <FontAwesomeIcon icon={faClipboardCheck} className="home-section-icon" aria-hidden="true" />
          Platform Quality &amp; Evaluation Commitments
        </h2>
        <div className="doc-body">
          <p>
            Accuracy and evaluation fairness are the foundation of TypingHub.in. We declare that all
            speed calculations, accuracy percentages, and error categorization algorithms adhere
            strictly to standardized examination guidelines:
          </p>
          <div className="th-grid doc-grid-3">
            <div className="th-card th-card--accent blue">
              <div className="th-icon">
                <FontAwesomeIcon icon={faChartBar} aria-hidden="true" />
              </div>
              <h3>Standardized Speed Formula</h3>
              <p>Gross WPM is calculated as (Total Keystrokes / 5) / Time in minutes. Net WPM applies exact penalty deductions per mistake as specified by SSC and RRB guidelines.</p>
            </div>
            <div className="th-card th-card--accent green">
              <div className="th-icon">
                <FontAwesomeIcon icon={faShieldAlt} aria-hidden="true" />
              </div>
              <h3>Keystroke &amp; Error Audit</h3>
              <p>Full-key depression tracking (5 key strokes = 1 word) ensures precision measurement down to individual character insertions, omissions, and substitutions.</p>
            </div>
            <div className="th-card th-card--accent orange">
              <div className="th-icon">
                <FontAwesomeIcon icon={faCertificate} aria-hidden="true" />
              </div>
              <h3>Passage Integrity Validation</h3>
              <p>Every passage in our database undergoes multi-stage manual auditing to ensure zero typographical errors, correct word counts, and balanced difficulty index.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="doc-section" aria-labelledby="decl-c3">
        <h2 className="home-section-heading" id="decl-c3">
          <FontAwesomeIcon icon={faUserTie} className="home-section-icon" aria-hidden="true" />
          Fair Practice &amp; Anti-Cheating Integrity
        </h2>
        <div className="doc-body">
          <p>
            To maintain the credibility of our leaderboards, live typing competitions, and verified
            skill certificates, TypingHub enforces a strict anti-cheating framework:
          </p>
          <ul className="doc-list">
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check" aria-hidden="true" />
              <span><strong>Automated Bot &amp; Script Detection:</strong> Advanced telemetry analyzes inter-keystroke intervals (IKIs) to detect automated scripts, macro programs, and copy-paste injections instantly.</span>
            </li>
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check" aria-hidden="true" />
              <span><strong>Single Student Validation:</strong> Competition entries and certificate tests require authenticated candidate accounts to prevent proxy test takers.</span>
            </li>
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check" aria-hidden="true" />
              <span><strong>Disqualification Policy:</strong> Accounts flagged for unnatural typing patterns or software tampering will face immediate result annulment and permanent platform suspension.</span>
            </li>
          </ul>
        </div>
      </section>

      <section className="doc-section" aria-labelledby="decl-c4">
        <h2 className="home-section-heading" id="decl-c4">
          <FontAwesomeIcon icon={faBook} className="home-section-icon" aria-hidden="true" />
          Transparency &amp; Pricing Clarity
        </h2>
        <div className="doc-body">
          <p>TypingHub is built on complete financial and operational transparency:</p>
          <div className="th-grid doc-grid-2">
            <div className="th-card th-card--accent purple">
              <div className="th-icon">
                <FontAwesomeIcon icon={faBook} aria-hidden="true" />
              </div>
              <h3>Free Core Access</h3>
              <p>All core typing tests, basic practice passages, speed calculators, and daily tests remain 100% free for all registered and guest candidates without mandatory payment.</p>
            </div>
            <div className="th-card th-card--accent blue">
              <div className="th-icon">
                <FontAwesomeIcon icon={faFileContract} aria-hidden="true" />
              </div>
              <h3>Clear Premium Pricing</h3>
              <p>Any optional premium packages, competition registration fees, or certificate verification fees are clearly displayed upfront in Indian Rupees (INR) with no hidden fees.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="doc-section" aria-labelledby="decl-c5">
        <h2 className="home-section-heading" id="decl-c5">
          <FontAwesomeIcon icon={faLaptopCode} className="home-section-icon" aria-hidden="true" />
          Platform Accessibility &amp; Reliability
        </h2>
        <div className="doc-body">
          <p>
            We declare our commitment to making TypingHub available across diverse hardware,
            operating systems, and internet bandwidth conditions:
          </p>
          <ul className="doc-list">
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check" aria-hidden="true" />
              <span><strong>99.9% Uptime SLA:</strong> Cloud-hosted infrastructure ensures round-the-clock availability with minimal downtime for scheduled maintenance.</span>
            </li>
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check" aria-hidden="true" />
              <span><strong>Cross-Platform Responsiveness:</strong> Fully compatible with desktop PCs, laptops, tablets, and smartphones running Chrome, Edge, Firefox, or Safari.</span>
            </li>
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check" aria-hidden="true" />
              <span><strong>Low-Latency Performance:</strong> Optimized lightweight frontend ensures smooth keystroke registration even on low-speed 3G/4G connections.</span>
            </li>
          </ul>
        </div>
      </section>

      <section className="doc-section" aria-labelledby="decl-c6">
        <h2 className="home-section-heading" id="decl-c6">
          <FontAwesomeIcon icon={faHeadset} className="home-section-icon" aria-hidden="true" />
          Support &amp; SLA Commitment
        </h2>
        <div className="doc-body">
          <p>
            We believe every candidate deserves prompt, helpful assistance. Our support desk operates
            under strict Service Level Agreements:
          </p>
          <div className="th-grid doc-grid-2">
            <div className="th-card th-card--accent green">
              <div className="th-icon">
                <FontAwesomeIcon icon={faEnvelope} aria-hidden="true" />
              </div>
              <h3>24-Hour Email Response</h3>
              <p>Support queries submitted to <strong>Contact@typinghub.in</strong> receive an initial technical response within 24 hours.</p>
            </div>
            <div className="th-card th-card--accent blue">
              <div className="th-icon">
                <FontAwesomeIcon icon={faTelegram} aria-hidden="true" />
              </div>
              <h3>Community Help Channel</h3>
              <p>Our official Telegram channel provides real-time community support, exam notifications, and peer guidance for aspirants.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="doc-section" aria-labelledby="decl-c7">
        <h2 className="home-section-heading" id="decl-c7">
          <FontAwesomeIcon icon={faGavel} className="home-section-icon" aria-hidden="true" />
          Legal Compliance &amp; Regulatory Standards
        </h2>
        <div className="doc-body">
          <p>
            TypingHub operates in full compliance with applicable laws of the Republic of India,
            including the Information Technology Act 2000, Consumer Protection (E-Commerce) Rules
            2020, and the Digital Personal Data Protection Act 2023. Our certified tests are intended
            for skill assessment and preparation; official final appointment remains subject to the
            respective recruitment authority&apos;s official exam process.
          </p>
        </div>
      </section>

      {/* 10. Support hand-off */}
      <section className="doc-section doc-strip" aria-labelledby="decl-support-heading">
        <div className="doc-strip-icon" aria-hidden="true">
          <FontAwesomeIcon icon={faHeadset} />
        </div>
        <div className="doc-strip-copy">
          <span className="doc-strip-eyebrow">Support Desk</span>
          <h2 id="decl-support-heading">Have questions regarding our platform declaration?</h2>
          <p>
            Our dedicated candidate support desk is available to clarify any queries about our
            practice materials, test accuracy, or certificate policies.
          </p>
        </div>
        <div className="doc-strip-actions">
          <Link to="/contact-us" className="th-btn th-btn--sm th-btn--primary">
            <FontAwesomeIcon icon={faEnvelope} aria-hidden="true" />
            Contact Support Desk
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

export default Declaration;
