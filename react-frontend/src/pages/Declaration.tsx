import React, { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheckCircle,
  faShieldAlt,
  faUserTie,
  faClipboardCheck,
  faBook,
  faHeadset,
  faRocket,
  faChartBar,
  faCertificate,
  faEnvelope,
  faExternalLinkAlt,
  faGavel,
  faLaptopCode,
  faFileContract,
  faInfoCircle,
  faChevronRight,
  faKeyboard,
  faLayerGroup,
  faArrowRight,
  faExclamationTriangle,
  faQrcode,
  faServer,
  faLock,
  faBalanceScale,
  faStopwatch
} from '@fortawesome/free-solid-svg-icons';
import { faTelegram } from '@fortawesome/free-brands-svg-icons';
import '../styles/th-system.css';
import './Declaration.css';
import TrustExploreLinks from '../components/common/TrustExploreLinks';
import AdSlot from '../components/common/AdSlot';

const Declaration: React.FC = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const highlights = [
    {
      icon: faShieldAlt,
      tone: 'kpi-blue',
      value: 'Free',
      label: 'Mock Tests',
      sub: 'Free mock tests · No attempt limit'
    },
    {
      icon: faChartBar,
      tone: 'kpi-green',
      value: 'Published',
      label: 'Formula Transparency',
      sub: 'Published SSC/RRB rules where available'
    },
    {
      icon: faClipboardCheck,
      tone: 'kpi-orange',
      value: 'No Pasting',
      label: 'Fair Practice',
      sub: 'Auto-typers or macros break our Terms'
    },
    {
      icon: faHeadset,
      tone: 'kpi-purple',
      value: '1 working day',
      label: 'Candidate Support',
      sub: 'We usually reply within one working day.'
    }
  ];

  return (
    <div id="declaration-page" className="about-page">
      <Helmet>
        <title>Declaration &amp; Platform Commitments — TypingHub</title>
        <meta
          name="description"
          content="Read TypingHub's official declaration, quality standards, exam simulation accuracy commitments, fair practice guidelines, and student support guarantees."
        />
        <meta
          name="keywords"
          content="TypingHub declaration, typing test commitments, SSC typing quality, exam simulation accuracy, typing test guarantees, New Delhi India"
        />
        <link rel="canonical" href="https://typinghub.in/declaration" />
        <meta property="og:title" content="Declaration &amp; Platform Commitments — TypingHub" />
        <meta
          property="og:description"
          content="Official declaration and quality commitments of TypingHub for government exam candidates across India."
        />
        <meta property="og:url" content="https://typinghub.in/declaration" />
      </Helmet>

      {/* 0. Top Navy Strip */}
      <div className="au-strip">
        <div className="au-strip-top">
          <div className="au-strip-inner">
            <div className="au-strip-badge">
              <FontAwesomeIcon icon={faShieldAlt} className="au-strip-badge-icon" />
              <div>
                <span>Official Platform Standard</span>
                <strong>Declaration &amp; Quality Commitments</strong>
              </div>
            </div>
            <div className="au-strip-note">
              <FontAwesomeIcon icon={faInfoCircle} />
              <span>Not affiliated with SSC, RRB or any government body</span>
            </div>
          </div>
        </div>
      </div>

      <div className="about-content-wrapper">
        {/* 1. Hero Section */}
        <section className="about-section about-hero-section">
          <div className="about-hero-top-row">
            <nav className="about-breadcrumb" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <FontAwesomeIcon icon={faChevronRight} className="bc-sep" />
              <span>Declaration</span>
              <FontAwesomeIcon icon={faChevronRight} className="bc-sep" />
              <span className="bc-current">Platform Commitments</span>
            </nav>
            <div className="about-hero-status-pill">
              <span className="live-pulse-dot" aria-hidden="true"></span>
              <span>INDEPENDENT PRACTICE PLATFORM · SINCE 2023 · NEW DELHI, INDIA</span>
            </div>
          </div>

          <div className="about-hero-main">
            <div className="about-hero-left">
              <h1 className="about-hero-title">
                Declaration &amp; <span className="hero-title-highlight">Quality Commitments</span>
              </h1>
              <p className="about-hero-lead">
                TypingHub is committed to clear, consistent typing practice for government exam aspirants across India. Read how we score tests, what we expect from users, and how quickly we reply to questions.
              </p>

              <div className="about-hero-trust-row">
                <span className="trust-chip">
                  <FontAwesomeIcon icon={faShieldAlt} aria-hidden="true" /> Real Exam Pattern &amp; Timers
                </span>
                <span className="trust-chip">
                  <FontAwesomeIcon icon={faKeyboard} aria-hidden="true" /> Published SSC/RRB Scoring Rules
                </span>
                <span className="trust-chip">
                  <FontAwesomeIcon icon={faQrcode} aria-hidden="true" /> Pasting Disabled in Tests
                </span>
                <span className="trust-chip trust-chip--free">
                  100% Free Core Access
                </span>
              </div>

              {/* Compact Action Buttons */}
              <div className="about-hero-actions">
                <Link to="/typing-test" className="about-btn about-btn-primary">
                  <FontAwesomeIcon icon={faKeyboard} />
                  <span>Start Free Mock Test</span>
                  <FontAwesomeIcon icon={faArrowRight} className="btn-arrow" />
                </Link>
                <Link to="/exam-wise-test" className="about-btn about-btn-secondary">
                  <FontAwesomeIcon icon={faLayerGroup} />
                  <span>Browse Exam Mocks</span>
                </Link>
                <Link to="/terms-of-service" className="about-btn about-btn-ghost">
                  <FontAwesomeIcon icon={faFileContract} />
                  <span>Terms of Service</span>
                </Link>
                <Link to="/contact-us" className="about-btn about-btn-outline">
                  <FontAwesomeIcon icon={faHeadset} />
                  <span>Candidate Desk</span>
                </Link>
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

        {/* 2. Highlights KPI Grid */}
        <section className="about-section about-kpi-section">
          <div className="master-kpi-grid">
            {highlights.map((h, i) => (
              <div className={`kpi-card ${h.tone}`} key={i}>
                <div className="kpi-icon-tile">
                  <FontAwesomeIcon icon={h.icon} />
                </div>
                <div className="kpi-body">
                  <span className="kpi-label">{h.label}</span>
                  <span className="kpi-value">{h.value}</span>
                  <span className="kpi-sub">{h.sub}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
        <AdSlot kind="display" />

        {/* 3. Purpose & Educational Mission */}
        <section className="about-section">
          <div className="about-section-head">
            <div className="section-head-title-wrap">
              <h2>
                <FontAwesomeIcon icon={faRocket} className="about-head-icon" />
                Purpose &amp; Educational Mission
              </h2>
              <p>Core platform charter serving government exam aspirants nationwide</p>
            </div>
            <span className="about-count-badge">Official Charter</span>
          </div>

          <p className="doc-prose">
            TypingHub.in is established as an independent educational simulator engineered specifically to assist candidates preparing for government typing examinations across India. Our core objective is to bridge the gap between traditional typing practice and modern computer-based examination environments conducted by central and state recruiting agencies including SSC, RRB, High Courts, and Police Recruitment Boards.
          </p>

          <div className="doc-card-grid-4">
            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-blue">
                  <FontAwesomeIcon icon={faBook} />
                </div>
                <h3>Curated Exam Passages</h3>
              </div>
              <p>Authentic, verified passage selections matching actual judicial, secretarial, and clerical syllabus difficulty indices with zero typographical errors.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-green">
                  <FontAwesomeIcon icon={faLaptopCode} />
                </div>
                <h3>Exam-Style Interface</h3>
              </div>
              <p>A practice interface modelled on common computer-based typing tests, with countdown timers and exam-style text layout; not official exam software.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-orange">
                  <FontAwesomeIcon icon={faKeyboard} />
                </div>
                <h3>Bilingual Font Engines</h3>
              </div>
              <p>Integrated native typing support for Krutidev 010, Mangal Inscript, and Remington GAIL Hindi layouts alongside standardized QWERTY English.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-purple">
                  <FontAwesomeIcon icon={faQrcode} />
                </div>
                <h3>Verifiable Credentials</h3>
              </div>
              <p>Tamper-proof digital skill certificates featuring public cryptographic QR verification hashes for employer and institutional validation.</p>
            </div>
          </div>
        </section>

        {/* 4. Platform Quality & Evaluation Commitments */}
        <section className="about-section">
          <div className="about-section-head">
            <div className="section-head-title-wrap">
              <h2>
                <FontAwesomeIcon icon={faClipboardCheck} className="about-head-icon" />
                Platform Quality &amp; Evaluation Commitments
              </h2>
              <p>Transparent speed calculations using published SSC/RRB rules where available</p>
            </div>
            <span className="about-count-badge">4 Evaluation Standards</span>
          </div>

          <p className="doc-prose">
            Our speed and accuracy calculations use published SSC/RRB rules where available. Recruiting authorities apply their own evaluation, so your official result may differ:
          </p>

          <div className="doc-card-grid-4">
            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-blue">
                  <FontAwesomeIcon icon={faChartBar} />
                </div>
                <h3>Gross Speed Formula</h3>
              </div>
              <p>Gross WPM is mathematically computed as (Total Keystrokes / 5) / Time in minutes. Exactly 5 keystrokes represent one standard word across all tests.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-green">
                  <FontAwesomeIcon icon={faBalanceScale} />
                </div>
                <h3>Mistake Penalties</h3>
              </div>
              <p>Net WPM subtracts weighted mistake deductions based on published SSC and RRB rules (Full Mistake = 1 word, Half Mistake = 0.5 words).</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-orange">
                  <FontAwesomeIcon icon={faStopwatch} />
                </div>
                <h3>Mistake Report</h3>
              </div>
              <p>After each test, the result compares your text with the passage and lists insertions, omissions, substitutions, and spacing mistakes.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-purple">
                  <FontAwesomeIcon icon={faCertificate} />
                </div>
                <h3>Passage Integrity Index</h3>
              </div>
              <p>Every test passage undergoes editorial validation to ensure balanced word lengths, authentic punctuation frequencies, and accurate character counts.</p>
            </div>
          </div>
        </section>
        <AdSlot kind="in-article" />

        {/* 5. Fair Practice & Anti-Cheating Framework */}
        <section className="about-section">
          <div className="about-section-head">
            <div className="section-head-title-wrap">
              <h2>
                <FontAwesomeIcon icon={faUserTie} className="about-head-icon" />
                Fair Practice &amp; Anti-Cheating Integrity
              </h2>
              <p>Protecting leaderboard authenticity and certificate credibility</p>
            </div>
            <span className="about-count-badge">Fair Practice</span>
          </div>

          <div className="doc-security-box">
            <div className="doc-security-head">
              <FontAwesomeIcon icon={faExclamationTriangle} />
              <span>No Auto-Typers or Macros</span>
            </div>
            <p>
              Pasting is disabled in tests; auto-typers or macros break our Terms. Results we find were produced this way may be removed and the account suspended.
            </p>
          </div>

          <div className="doc-card-grid-3">
            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-blue">
                  <FontAwesomeIcon icon={faShieldAlt} />
                </div>
                <h3>Pasting Disabled</h3>
              </div>
              <p>Pasting is disabled in tests, so every character in your result has to be typed on the keyboard.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-green">
                  <FontAwesomeIcon icon={faUserTie} />
                </div>
                <h3>Single Candidate Verification</h3>
              </div>
              <p>Weekly competitions allow one server-timed attempt per registered mobile number, and certificate tests require an authenticated candidate account, to prevent proxy test-taking and credential sharing.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-orange">
                  <FontAwesomeIcon icon={faQrcode} />
                </div>
                <h3>Cryptographic Certificates</h3>
              </div>
              <p>Skill certificates generated on the platform are tied to unique SHA-256 verification hashes published on our public verification registry.</p>
            </div>
          </div>
        </section>

        {/* 6. Transparency & Financial Clarity */}
        <section className="about-section">
          <div className="about-section-head">
            <div className="section-head-title-wrap">
              <h2>
                <FontAwesomeIcon icon={faBook} className="about-head-icon" />
                Transparency &amp; Financial Clarity
              </h2>
              <p>Candidate-first accessibility with no hidden subscription barriers</p>
            </div>
            <span className="about-count-badge">Pricing Ethics</span>
          </div>

          <p className="doc-prose">
            TypingHub is founded on complete operational and financial transparency for Indian students:
          </p>

          <div className="doc-card-grid-4">
            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-green">
                  <FontAwesomeIcon icon={faKeyboard} />
                </div>
                <h3>100% Free Core Tests</h3>
              </div>
              <p>Core exam mock tests, speed calculators, practice passages, and daily diagnostic tests remain universally free without mandatory payments.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-blue">
                  <FontAwesomeIcon icon={faFileContract} />
                </div>
                <h3>Transparent Pricing</h3>
              </div>
              <p>Optional structured courses and certificate enrollments are clearly quoted upfront in Indian Rupees (INR) with zero hidden transaction surcharges.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-orange">
                  <FontAwesomeIcon icon={faLock} />
                </div>
                <h3>RBI Gateway Security</h3>
              </div>
              <p>Payments are securely handled via RBI-authorized aggregators (Razorpay / UPI) over HTTPS (TLS) encryption. We never see or store your card or UPI PIN.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-purple">
                  <FontAwesomeIcon icon={faShieldAlt} />
                </div>
                <h3>7-Day Money Back</h3>
              </div>
              <p>Course enrollments are protected by our transparent 7-day refund guarantee for candidates who have not completed more than 50% of lessons.</p>
            </div>
          </div>
        </section>

        {/* 7. Platform Accessibility & Reliability */}
        <section className="about-section">
          <div className="about-section-head">
            <div className="section-head-title-wrap">
              <h2>
                <FontAwesomeIcon icon={faLaptopCode} className="about-head-icon" />
                Platform Accessibility &amp; Reliability
              </h2>
              <p>Built to work smoothly on ordinary devices and mobile networks</p>
            </div>
            <span className="about-count-badge">Access</span>
          </div>

          <div className="doc-card-grid-4">
            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-blue">
                  <FontAwesomeIcon icon={faServer} />
                </div>
                <h3>Free Mock Tests</h3>
              </div>
              <p>Free mock tests · No attempt limit. Practise at any hour around your study schedule.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-green">
                  <FontAwesomeIcon icon={faLaptopCode} />
                </div>
                <h3>Universal Compatibility</h3>
              </div>
              <p>Responsive design fully tested on Windows, macOS, Linux, ChromeOS, and mobile browsers (Chrome, Edge, Firefox, Safari) with zero layout shifting.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-orange">
                  <FontAwesomeIcon icon={faStopwatch} />
                </div>
                <h3>Lightweight Pages</h3>
              </div>
              <p>Lightweight pages and edge caching help tests load quickly, including on mobile internet connections.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-purple">
                  <FontAwesomeIcon icon={faLock} />
                </div>
                <h3>Offline Cache Guard</h3>
              </div>
              <p>Client-side session caching ensures ongoing 10- or 15-minute mock tests complete seamlessly even if brief intermittent network packet loss occurs.</p>
            </div>
          </div>
        </section>

        {/* 8. Candidate Support & Legal */}
        <section className="about-section">
          <div className="about-section-head">
            <div className="section-head-title-wrap">
              <h2>
                <FontAwesomeIcon icon={faHeadset} className="about-head-icon" />
                Support &amp; Legal
              </h2>
              <p>How to reach us and the Indian laws we follow</p>
            </div>
            <span className="about-count-badge">Support &amp; Legal</span>
          </div>

          <div className="doc-card-grid-4">
            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-green">
                  <FontAwesomeIcon icon={faEnvelope} />
                </div>
                <h3>Email Support</h3>
              </div>
              <p>Write to <strong>support@typinghub.in</strong> (or <strong>payments@typinghub.in</strong> for billing). We usually reply within one working day.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-blue">
                  <FontAwesomeIcon icon={faTelegram} />
                </div>
                <h3>Telegram Help Desk</h3>
              </div>
              <p>Our official community channel (<strong>@TypingHubOfficial</strong>) offers peer advice, exam schedule alerts, and immediate real-time community support.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-orange">
                  <FontAwesomeIcon icon={faGavel} />
                </div>
                <h3>Indian IT Act 2000</h3>
              </div>
              <p>We operate under the Information Technology Act 2000 and the Consumer Protection (E-Commerce) Rules 2020 of India.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-purple">
                  <FontAwesomeIcon icon={faUserTie} />
                </div>
                <h3>Personal Data</h3>
              </div>
              <p>We handle personal data in line with India's Digital Personal Data Protection Act, 2023. Access, correction and deletion requests: support@typinghub.in. Based in New Delhi, India.</p>
            </div>
          </div>
        </section>
        <AdSlot kind="multiplex" />

        {/* 9. Support Hand-off Strip */}
        <div className="home-support-strip">
          <div className="home-support-icon" aria-hidden="true">
            <FontAwesomeIcon icon={faHeadset} />
          </div>
          <div className="home-support-copy">
            <span className="home-support-eyebrow">Candidate Support Desk</span>
            <h2>Have questions regarding our platform declaration?</h2>
            <p>
              Our candidate desk is available to clarify any queries about our practice materials, test accuracy standards, or evaluation formulas.
            </p>
          </div>
          <div className="home-support-actions">
            <Link to="/contact-us" className="th-btn th-btn--primary">
              <FontAwesomeIcon icon={faEnvelope} />
              <span>Contact Support Desk</span>
            </Link>
            <a
              href="https://t.me/TypingHubOfficial"
              target="_blank"
              rel="noopener noreferrer"
              className="th-btn th-btn--secondary"
            >
              <FontAwesomeIcon icon={faTelegram} />
              <span>Telegram Channel</span>
              <FontAwesomeIcon icon={faExternalLinkAlt} style={{ fontSize: '11px' }} />
            </a>
          </div>
        </div>

        <TrustExploreLinks id="decl-explore-heading" />


        {/* Review Footer Note */}
        <div className="about-review-footer">
          Platform Declaration &amp; Commitments reviewed on 1 October 2026 · New Delhi, India
        </div>
      </div>
    </div>
  );
};

export default Declaration;
