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
import './Declaration.css';

const Declaration: React.FC = () => {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  const highlights = [
    { icon: faShieldAlt, color: '#1976d2', title: '99.9% Uptime Target', desc: 'Continuous service reliability for smooth candidate practice.' },
    { icon: faChartBar, color: '#2e7d32', title: 'Transparent Evaluation', desc: 'Standardized WPM & Net Accuracy algorithms per Govt guidelines.' },
    { icon: faCertificate, color: '#e65100', title: 'Official Standards', desc: 'Verified certificate verification security matching exam board norms.' },
    { icon: faHeadset, color: '#8e24aa', title: '24-Hour SLA Support', desc: 'Dedicated candidate support desk for technical or account queries.' },
  ];

  return (
    <div id="declaration-page">
      <Helmet>
        <title>Declaration &amp; Platform Commitments — TypingHub</title>
        <meta name="description" content="Read TypingHub's official declaration, quality standards, exam simulation accuracy commitments, fair practice guidelines, and student support guarantees." />
        <meta name="keywords" content="TypingHub declaration, typing test commitments, SSC typing quality, exam simulation accuracy, typing test guarantees" />
        <link rel="canonical" href="https://typinghub.in/declaration" />
        <meta property="og:title" content="Declaration &amp; Platform Commitments — TypingHub" />
        <meta property="og:description" content="Official declaration and quality commitments of TypingHub for government exam candidates across India." />
        <meta property="og:url" content="https://typinghub.in/declaration" />
      </Helmet>

      {/* ── Hero Banner ── */}
      <section className="decl-hero-banner">
        <div className="decl-hero-container">
          <h1>Declaration &amp; Quality Commitments</h1>
          <p>Our official promise to deliver transparent, accurate, and reliable typing practice resources for all government exam candidates across India.</p>
          <div className="decl-meta-row">
            <span className="decl-meta-tag"><FontAwesomeIcon icon={faClock} /> Updated: July 20, 2026</span>
            <span className="decl-meta-tag decl-meta-tag--green"><FontAwesomeIcon icon={faCheckCircle} /> Verified Platform Standards</span>
          </div>
        </div>
      </section>

      {/* ── Main Container ── */}
      <div className="decl-wrapper">

        {/* Quick Highlights 4-Grid */}
        <div className="decl-grid-4">
          {highlights.map((h, i) => (
            <div key={i} className="decl-highlight-card" style={{ borderLeftColor: h.color }}>
              <div className="decl-hl-icon" style={{ background: `${h.color}15`, color: h.color }}>
                <FontAwesomeIcon icon={h.icon} />
              </div>
              <div className="decl-hl-info">
                <h3>{h.title}</h3>
                <p>{h.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Detailed Sections */}
        <div className="decl-sections-stack">

          {/* Card 1 */}
          <article className="decl-doc-card">
            <header className="decl-card-head">
              <div className="decl-head-left">
                <span className="decl-badge-num">01</span>
                <h2><FontAwesomeIcon icon={faRocket} style={{ color: '#1976d2', marginRight: 8 }} /> Purpose &amp; Educational Mission</h2>
              </div>
              <span className="decl-tag">Core Objective</span>
            </header>
            <div className="decl-card-body">
              <p>
                TypingHub.in is established as an advanced educational and practice platform designed specifically to aid candidates preparing for government typing examinations across India. Our core objective is to bridge the gap between traditional typing practice and modern computer-based exam environments conducted by major testing authorities such as the Staff Selection Commission (SSC), Railway Recruitment Boards (RRB), High Courts, State Public Service Commissions, and Police Recruitment Boards.
              </p>
              <p>
                We are committed to providing accessible, highly realistic, and error-free typing assessment environments that allow candidates to develop speed, precision, and muscle memory. Our software matches actual examination parameters including exact keystroke evaluation, net WPM formulas, backspace restrictions, and timed passage layouts.
              </p>
              <ul className="decl-feature-list">
                <li><FontAwesomeIcon icon={faCheckCircle} className="decl-check-icon" /> <span>Provision of authentic, curated exam passages matching official syllabus standards.</span></li>
                <li><FontAwesomeIcon icon={faCheckCircle} className="decl-check-icon" /> <span>Simulation of real-time exam user interfaces (TCS iON and NIC engine layouts).</span></li>
                <li><FontAwesomeIcon icon={faCheckCircle} className="decl-check-icon" /> <span>Full support for both English (QWERTY) and Hindi (Krutidev / Mangal Inscript &amp; Remington) layouts.</span></li>
              </ul>
            </div>
          </article>

          {/* Card 2 */}
          <article className="decl-doc-card">
            <header className="decl-card-head">
              <div className="decl-head-left">
                <span className="decl-badge-num">02</span>
                <h2><FontAwesomeIcon icon={faClipboardCheck} style={{ color: '#2e7d32', marginRight: 8 }} /> Platform Quality &amp; Evaluation Commitments</h2>
              </div>
              <span className="decl-tag">Standardized Formulas</span>
            </header>
            <div className="decl-card-body">
              <p>
                Accuracy and evaluation fairness are the foundation of TypingHub.in. We declare that all speed calculations, accuracy percentages, and error categorization algorithms adhere strictly to standardized examination guidelines:
              </p>
              <div className="decl-inner-grid">
                <div className="decl-mini-box">
                  <FontAwesomeIcon icon={faChartBar} className="decl-mini-icon" style={{ color: '#1976d2' }} />
                  <h4>Standardized Speed Formula</h4>
                  <p>Gross WPM is calculated as (Total Keystrokes / 5) / Time in minutes. Net WPM applies exact penalty deductions per mistake as specified by SSC and RRB guidelines.</p>
                </div>
                <div className="decl-mini-box">
                  <FontAwesomeIcon icon={faShieldAlt} className="decl-mini-icon" style={{ color: '#2e7d32' }} />
                  <h4>Keystroke &amp; Error Audit</h4>
                  <p>Full-key depression tracking (5 key strokes = 1 word) ensures precision measurement down to individual character insertions, omissions, and substitutions.</p>
                </div>
                <div className="decl-mini-box">
                  <FontAwesomeIcon icon={faCertificate} className="decl-mini-icon" style={{ color: '#e65100' }} />
                  <h4>Passage Integrity Validation</h4>
                  <p>Every passage in our database undergoes multi-stage manual auditing to ensure zero typographical errors, correct word counts, and balanced difficulty index.</p>
                </div>
              </div>
            </div>
          </article>

          {/* Card 3 */}
          <article className="decl-doc-card">
            <header className="decl-card-head">
              <div className="decl-head-left">
                <span className="decl-badge-num">03</span>
                <h2><FontAwesomeIcon icon={faUserTie} style={{ color: '#e65100', marginRight: 8 }} /> Fair Practice &amp; Anti-Cheating Integrity</h2>
              </div>
              <span className="decl-tag">Candidate Validation</span>
            </header>
            <div className="decl-card-body">
              <p>
                To maintain the credibility of our leaderboards, live typing competitions, and verified skill certificates, TypingHub enforces a strict anti-cheating framework:
              </p>
              <ul className="decl-feature-list">
                <li><FontAwesomeIcon icon={faCheckCircle} className="decl-check-icon" /> <span><strong>Automated Bot &amp; Script Detection:</strong> Advanced telemetry analyzes inter-keystroke intervals (IKIs) to detect automated scripts, macro programs, and copy-paste injections instantly.</span></li>
                <li><FontAwesomeIcon icon={faCheckCircle} className="decl-check-icon" /> <span><strong>Single Student Validation:</strong> Competition entries and certificate tests require authenticated candidate accounts to prevent proxy test takers.</span></li>
                <li><FontAwesomeIcon icon={faCheckCircle} className="decl-check-icon" /> <span><strong>Disqualification Policy:</strong> Accounts flagged for unnatural typing patterns or software tampering will face immediate result annulment and permanent platform suspension.</span></li>
              </ul>
            </div>
          </article>

          {/* Card 4 */}
          <article className="decl-doc-card">
            <header className="decl-card-head">
              <div className="decl-head-left">
                <span className="decl-badge-num">04</span>
                <h2><FontAwesomeIcon icon={faBook} style={{ color: '#8e24aa', marginRight: 8 }} /> Transparency &amp; Pricing Clarity</h2>
              </div>
              <span className="decl-tag">No Hidden Fees</span>
            </header>
            <div className="decl-card-body">
              <p>
                TypingHub is built on complete financial and operational transparency:
              </p>
              <div className="decl-inner-grid">
                <div className="decl-mini-box">
                  <FontAwesomeIcon icon={faBook} className="decl-mini-icon" style={{ color: '#8e24aa' }} />
                  <h4>Free Core Access</h4>
                  <p>All core typing tests, basic practice passages, speed calculators, and daily tests remain 100% free for all registered and guest candidates without mandatory payment.</p>
                </div>
                <div className="decl-mini-box">
                  <FontAwesomeIcon icon={faFileContract} className="decl-mini-icon" style={{ color: '#1976d2' }} />
                  <h4>Clear Premium Pricing</h4>
                  <p>Any optional premium packages, competition registration fees, or certificate verification fees are clearly displayed upfront in Indian Rupees (INR) with no hidden fees.</p>
                </div>
              </div>
            </div>
          </article>

          {/* Card 5 */}
          <article className="decl-doc-card">
            <header className="decl-card-head">
              <div className="decl-head-left">
                <span className="decl-badge-num">05</span>
                <h2><FontAwesomeIcon icon={faLaptopCode} style={{ color: '#1976d2', marginRight: 8 }} /> Platform Accessibility &amp; Reliability</h2>
              </div>
              <span className="decl-tag">99.9% Uptime</span>
            </header>
            <div className="decl-card-body">
              <p>
                We declare our commitment to making TypingHub available across diverse hardware, operating systems, and internet bandwidth conditions:
              </p>
              <ul className="decl-feature-list">
                <li><FontAwesomeIcon icon={faCheckCircle} className="decl-check-icon" /> <span><strong>99.9% Uptime SLA:</strong> Cloud-hosted infrastructure ensures round-the-clock availability with minimal downtime for scheduled maintenance.</span></li>
                <li><FontAwesomeIcon icon={faCheckCircle} className="decl-check-icon" /> <span><strong>Cross-Platform Responsiveness:</strong> Fully compatible with desktop PCs, laptops, tablets, and smartphones running Chrome, Edge, Firefox, or Safari.</span></li>
                <li><FontAwesomeIcon icon={faCheckCircle} className="decl-check-icon" /> <span><strong>Low-Latency Performance:</strong> Optimized lightweight frontend ensures smooth keystroke registration even on low-speed 3G/4G connections.</span></li>
              </ul>
            </div>
          </article>

          {/* Card 6 */}
          <article className="decl-doc-card">
            <header className="decl-card-head">
              <div className="decl-head-left">
                <span className="decl-badge-num">06</span>
                <h2><FontAwesomeIcon icon={faHeadset} style={{ color: '#2e7d32', marginRight: 8 }} /> Support &amp; SLA Commitment</h2>
              </div>
              <span className="decl-tag">24-Hour SLA</span>
            </header>
            <div className="decl-card-body">
              <p>
                We believe every candidate deserves prompt, helpful assistance. Our support desk operates under strict Service Level Agreements:
              </p>
              <div className="decl-inner-grid">
                <div className="decl-mini-box">
                  <FontAwesomeIcon icon={faEnvelope} className="decl-mini-icon" style={{ color: '#2e7d32' }} />
                  <h4>24-Hour Email Response</h4>
                  <p>Support queries submitted to <strong>Contact@typinghub.in</strong> receive an initial technical response within 24 hours.</p>
                </div>
                <div className="decl-mini-box">
                  <FontAwesomeIcon icon={faTelegram} className="decl-mini-icon" style={{ color: '#0088cc' }} />
                  <h4>Community Help Channel</h4>
                  <p>Our official Telegram channel provides real-time community support, exam notifications, and peer guidance for aspirants.</p>
                </div>
              </div>
            </div>
          </article>

          {/* Card 7 */}
          <article className="decl-doc-card">
            <header className="decl-card-head">
              <div className="decl-head-left">
                <span className="decl-badge-num">07</span>
                <h2><FontAwesomeIcon icon={faGavel} style={{ color: '#e65100', marginRight: 8 }} /> Legal Compliance &amp; Regulatory Standards</h2>
              </div>
              <span className="decl-tag">Govt Laws</span>
            </header>
            <div className="decl-card-body">
              <p>
                TypingHub operates in full compliance with applicable laws of the Republic of India, including the Information Technology Act 2000, Consumer Protection (E-Commerce) Rules 2020, and the Digital Personal Data Protection Act 2023. Our certified tests are intended for skill assessment and preparation; official final appointment remains subject to the respective recruitment authority's official exam process.
              </p>
            </div>
          </article>

        </div>

        {/* Verification Banner */}
        <div className="decl-support-banner">
          <div className="decl-banner-content">
            <div className="decl-banner-icon">
              <FontAwesomeIcon icon={faHeadset} />
            </div>
            <div className="decl-banner-text">
              <h3>Have Questions Regarding Our Platform Declaration?</h3>
              <p>Our dedicated candidate support desk is available to clarify any queries about our practice materials, test accuracy, or certificate policies.</p>
            </div>
          </div>
          <div className="decl-banner-actions">
            <Link to="/contact-us" className="decl-btn decl-btn-primary">
              <FontAwesomeIcon icon={faEnvelope} /> Contact Support Desk
            </Link>
            <a href="https://t.me/TypingHubOfficial" target="_blank" rel="noopener noreferrer" className="decl-btn decl-btn-telegram">
              <FontAwesomeIcon icon={faTelegram} /> Telegram Channel <FontAwesomeIcon icon={faExternalLinkAlt} style={{ fontSize: 11 }} />
            </a>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Declaration;
