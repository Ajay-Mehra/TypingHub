import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheckCircle,
  faHeadset,
  faQrcode,
  faShieldAlt,
  faTimesCircle,
  faHeart,
  faKeyboard,
  faArrowRight,
  faChevronRight,
  faEnvelope,
  faServer,
  faCoins,
  faExternalLinkAlt,
  faInfoCircle
} from '@fortawesome/free-solid-svg-icons';
import '../styles/th-system.css';
import './AboutUs.css'; // shared unscoped hero/chip/KPI rules
import './Support.css';
import TrustExploreLinks from '../components/common/TrustExploreLinks';
import AdSlot from '../components/common/AdSlot';

const Support: React.FC = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const scrollToQR = () => {
    const el = document.getElementById('sp-qr-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const kpis = [
    {
      icon: faKeyboard,
      tone: 'kpi-blue',
      value: '100% Free Core',
      label: 'Universal Practice',
      sub: 'All mocks & scoring engines'
    },
    {
      icon: faHeart,
      tone: 'kpi-green',
      value: 'Voluntary UPI',
      label: 'Zero Forced Fees',
      sub: 'Pay only if you find value'
    },
    {
      icon: faQrcode,
      tone: 'kpi-orange',
      value: 'Razorpay BHIM',
      label: 'Verified Merchant',
      sub: 'Direct GPay, PhonePe, Paytm'
    },
    {
      icon: faServer,
      tone: 'kpi-purple',
      value: 'Server Bandwidth',
      label: 'Community Funded',
      sub: 'High-speed cloud servers'
    }
  ];

  return (
    <div id="support-page" className="about-page">
      <Helmet>
        <title>Support TypingHub — Optional UPI contribution | TypingHub</title>
        <meta
          name="description"
          content="Optional Razorpay UPI for TypingHub. Tests stay free. This is not an SSC or RRB exam fee, not course checkout, and not an 80G donation."
        />
        <meta
          name="keywords"
          content="Support TypingHub, optional UPI, Razorpay BHIM, typing test donation, SSC typing practice free, support independent edtech"
        />
        <link rel="canonical" href="https://typinghub.in/support" />
        <meta property="og:title" content="Support TypingHub — Optional UPI contribution" />
        <meta
          property="og:description"
          content="Optional support via Razorpay UPI. Tests stay free. This is not an SSC or RRB fee."
        />
        <meta property="og:url" content="https://typinghub.in/support" />
        <meta property="og:image" content="https://typinghub.in/images/og/support.jpg" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="TypingHub" />
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="Support TypingHub — Optional UPI contribution" />
        <meta
          name="twitter:description"
          content="Optional support via Razorpay UPI. Tests stay free."
        />
      </Helmet>

      {/* 0. Top Operational Strip */}
      <aside className="au-strip au-strip-top" aria-label="Support desk operational status">
        <div className="au-strip-inner">
          <div className="au-strip-badge">
            <FontAwesomeIcon icon={faHeart} className="au-strip-badge-icon" />
            <div>
              <span>Voluntary Platform Contribution Console</span>
              <strong>Support Independent Government Exam Preparation Infrastructure</strong>
            </div>
          </div>
          <div className="au-strip-note">
            <FontAwesomeIcon icon={faCheckCircle} />
            <span>Typing tests are free; contributions are optional · New Delhi, India</span>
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
              <span>Contribute</span>
              <FontAwesomeIcon icon={faChevronRight} className="bc-sep" />
              <span className="bc-current">Support TypingHub</span>
            </nav>
            <div className="about-hero-status-pill">
              <span className="live-pulse-dot" aria-hidden="true"></span>
              <span>INDEPENDENT PRACTICE PLATFORM · SINCE 2023 · NEW DELHI, INDIA</span>
            </div>
          </div>

          <div className="about-hero-main">
            <div className="about-hero-left">
              <h1 className="about-hero-title">
                Support <span className="hero-title-highlight">TypingHub</span>
              </h1>

              <p className="about-hero-lead">
                TypingHub is India's independent typing simulator built for SSC CGL DEST, CHSL, RRB NTPC,
                and High Court aspirants. Typing tests are free; contributions are optional. If our platform
                helped you clear an exam skill test, you can send a voluntary contribution to help cover
                hosting costs.
              </p>

              <div className="about-hero-trust-row">
                <span className="trust-chip trust-chip--free">
                  Tests Stay Free
                </span>
                <span className="trust-chip">
                  <FontAwesomeIcon icon={faShieldAlt} aria-hidden="true" /> Zero Mandatory Fees
                </span>
                <span className="trust-chip">
                  <FontAwesomeIcon icon={faQrcode} aria-hidden="true" /> Verified Razorpay UPI
                </span>
                <span className="trust-chip">
                  <FontAwesomeIcon icon={faHeart} aria-hidden="true" /> 100% Voluntary Choice
                </span>
              </div>

              {/* Action Buttons */}
              <div className="about-hero-actions">
                <button
                  type="button"
                  className="about-btn about-btn-primary"
                  onClick={scrollToQR}
                >
                  <FontAwesomeIcon icon={faQrcode} />
                  <span>View Razorpay UPI QR</span>
                  <FontAwesomeIcon icon={faArrowRight} className="btn-arrow" />
                </button>
                <Link to="/exam-wise-test" className="about-btn about-btn-secondary">
                  <FontAwesomeIcon icon={faKeyboard} />
                  <span>Free Exam Mocks</span>
                </Link>
                <Link to="/declaration" className="about-btn about-btn-ghost">
                  <FontAwesomeIcon icon={faShieldAlt} />
                  <span>Platform Declaration</span>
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

        {/* 2. Key Performance / Value Metric Grid */}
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
        <AdSlot kind="display" />

        {/* 3. Razorpay UPI QR & Payment Verification Breakdown */}
        <section className="about-section" id="sp-qr-section">
          <div className="about-section-head">
            <div className="section-head-title-wrap">
              <h2>
                <FontAwesomeIcon icon={faQrcode} className="about-head-icon" />
                Official Razorpay UPI Contribution
              </h2>
              <p>Scan with any verified UPI application on your mobile phone to send a voluntary amount</p>
            </div>
            <span className="about-count-badge">Voluntary Support</span>
          </div>

          <div className="sp-pay-grid">
            {/* Left QR Column */}
            <div className="sp-qr-card">
              <div className="sp-qr-head">
                <FontAwesomeIcon icon={faQrcode} />
                <h3>Razorpay BHIM UPI QR</h3>
              </div>
              <img
                className="sp-qr-image"
                src="/images/support-upi-qr.jpg"
                alt="Razorpay UPI QR code to optionally support TypingHub. Tests stay free."
                width={260}
                height={375}
                decoding="async"
              />
              <p className="sp-qr-caption">
                Scan via GPay, PhonePe, Paytm or BHIM UPI. Enter any voluntary amount directly in your banking app.
              </p>
            </div>

            {/* Right Details Column */}
            <div className="sp-details-card">
              <div className="sp-details-head">
                <h3>Payment Verification Parameters</h3>
                <p>
                  Verify these authentic payee credentials before authorizing any transaction in your UPI application:
                </p>
              </div>

              <div className="sp-info-table">
                <div className="sp-info-row">
                  <span className="sp-info-label">Merchant Name</span>
                  <span className="sp-info-val">TypingHub</span>
                </div>
                <div className="sp-info-row">
                  <span className="sp-info-label">Payment Gateway Collector</span>
                  <span className="sp-info-val">Razorpay · BHIM UPI</span>
                </div>
                <div className="sp-info-row">
                  <span className="sp-info-label">Contribution Amount</span>
                  <span className="sp-info-val" style={{ color: '#16a34a' }}>
                    Completely flexible (Chosen by you in app)
                  </span>
                </div>
                <div className="sp-info-row">
                  <span className="sp-info-label">Dedicated Payments Desk</span>
                  <a href="mailto:payments@typinghub.in" className="sp-info-val is-link">
                    payments@typinghub.in
                  </a>
                </div>
              </div>

              <ul className="sp-steps-list">
                <li>
                  <FontAwesomeIcon icon={faCheckCircle} />
                  <span>
                    <strong>Open your preferred UPI app:</strong> Google Pay, PhonePe, Paytm, or BHIM and tap &lsquo;Scan QR&rsquo;.
                  </span>
                </li>
                <li>
                  <FontAwesomeIcon icon={faCheckCircle} />
                  <span>
                    <strong>Confirm Payee Identity:</strong> The destination merchant name will display as <em>TypingHub via Razorpay</em>.
                  </span>
                </li>
                <li>
                  <FontAwesomeIcon icon={faCheckCircle} />
                  <span>
                    <strong>Enter any amount:</strong> No fixed tier. Any amount contributed helps keep our servers online.
                  </span>
                </li>
                <li>
                  <FontAwesomeIcon icon={faCheckCircle} />
                  <span>
                    <strong>Save Transaction Reference:</strong> Retain the Razorpay transaction ID for payment confirmation records.
                  </span>
                </li>
              </ul>

              <div className="sp-apps-row">
                <span className="sp-apps-title">Supported Apps:</span>
                <span className="sp-app-chip">Google Pay</span>
                <span className="sp-app-chip">PhonePe</span>
                <span className="sp-app-chip">Paytm</span>
                <span className="sp-app-chip">BHIM UPI</span>
                <span className="sp-app-chip">Amazon Pay</span>
                <span className="sp-app-chip">Cred</span>
                <span className="sp-app-chip">Any Bank UPI</span>
              </div>

              <div className="sp-zero-fee-callout">
                <FontAwesomeIcon icon={faShieldAlt} />
                <span>
                  <strong>No Fee From TypingHub:</strong> We add no convenience fee. Contributions help pay for
                  hosting and running the free practice tests.
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Core Guarantees: What Stays Free vs What This Is Not */}
        <section className="about-section">
          <div className="about-section-head">
            <div className="section-head-title-wrap">
              <h2>
                <FontAwesomeIcon icon={faShieldAlt} className="about-head-icon" />
                Transparency &amp; Candidate Assurances
              </h2>
              <p>Clear separation between voluntary site maintenance and student exam practice rights</p>
            </div>
            <span className="about-count-badge">Candidate Rights</span>
          </div>

          <div className="sp-pillars-grid">
            {/* Pillar 1: What Stays Free */}
            <div className="sp-pillar-card">
              <div className="sp-pillar-head">
                <FontAwesomeIcon icon={faCheckCircle} style={{ color: '#16a34a', fontSize: '18px' }} />
                <h3>What Stays Free on TypingHub</h3>
              </div>
              <div className="sp-pillar-body">
                <p>
                  Tests stay free. Core practice on TypingHub does not require paying any amount on this page.
                  You can open any exam-pattern mock, practice with authentic timers, and download verifiable
                  results without ever sending a contribution.
                </p>
                <p>
                  Contributing here does not grant artificial speed advantages, change mistake deduction math,
                  or unlock hidden scores. Everyone receives the same exact exam simulation engine.
                </p>
                <ul className="sp-pillar-list">
                  <li>
                    <FontAwesomeIcon icon={faCheckCircle} style={{ color: '#16a34a' }} />
                    <span>Unlimited timed practice for SSC, RRB NTPC, Courts &amp; Police</span>
                  </li>
                  <li>
                    <FontAwesomeIcon icon={faCheckCircle} style={{ color: '#16a34a' }} />
                    <span>Native Krutidev 010, Mangal Inscript &amp; Remington GAIL font engines</span>
                  </li>
                  <li>
                    <FontAwesomeIcon icon={faCheckCircle} style={{ color: '#16a34a' }} />
                    <span>Net WPM and accuracy reports using published SSC/RRB rules where available</span>
                  </li>
                  <li>
                    <FontAwesomeIcon icon={faCheckCircle} style={{ color: '#16a34a' }} />
                    <span>Tamper-proof QR-verified typing certificates with cryptographic validation</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Pillar 2: What This QR Is Not */}
            <div className="sp-pillar-card is-not">
              <div className="sp-pillar-head">
                <FontAwesomeIcon icon={faTimesCircle} style={{ color: '#ea580c', fontSize: '18px' }} />
                <h3>What This Voluntary QR Is Not</h3>
              </div>
              <div className="sp-pillar-body">
                <p>
                  <strong>Not a Government or Board Examination Fee:</strong> TypingHub is 100% independent
                  and not affiliated with the Staff Selection Commission (SSC), Railway Recruitment Boards (RRB),
                  High Courts, or any State PSC. Paying here does not register you for an official recruitment skill test.
                </p>
                <p>
                  <strong>Not an 80G Tax Exemption Donation:</strong> Contributions made here are voluntary payments
                  supporting platform hosting, and do not qualify for 80G tax deductions.
                </p>
                <p>
                  <strong>Not Course Checkout:</strong> Guided curriculum access is purchased separately via
                  the <Link to="/typing-course">Government Exam Typing Course</Link> page. Keyboards on TypeGear are external purchases.
                </p>
                <div style={{ marginTop: '14px', padding: '10px 14px', background: '#fff7ed', borderRadius: '8px', border: '1px solid #fed7aa', fontSize: '12.5px', color: '#9a3412' }}>
                  <FontAwesomeIcon icon={faInfoCircle} style={{ marginRight: '6px' }} />
                  If you made a payment by mistake or intended to buy a course instead, email our helpdesk at{' '}
                  <a href="mailto:payments@typinghub.in" style={{ color: '#2563eb', fontWeight: 700 }}>
                    payments@typinghub.in
                  </a>
                  . We usually reply within one working day.
                </div>
              </div>
            </div>
          </div>
        </section>
        <AdSlot kind="multiplex" />

        {/* 5. Support Guarantee Strip */}
        <aside className="home-support-strip" aria-label="Candidate support banner">
          <div className="home-support-icon" aria-hidden="true">
            <FontAwesomeIcon icon={faHeadset} />
          </div>
          <div className="home-support-copy">
            <span className="home-support-eyebrow">TRANSPARENCY &amp; BILLING RESOLUTION</span>
            <h2>Have questions regarding a voluntary payment or course checkout?</h2>
            <p>
              Email payments@typinghub.in with your UPI reference number. We usually reply within one working day.
            </p>
          </div>
          <div className="home-support-actions">
            <a href="mailto:payments@typinghub.in" className="th-btn th-btn--primary">
              <FontAwesomeIcon icon={faEnvelope} />
              <span>Email Payments Desk</span>
            </a>
            <Link to="/contact-us" className="th-btn th-btn--secondary">
              <FontAwesomeIcon icon={faHeadset} />
              <span>Contact Candidate Desk</span>
            </Link>
          </div>
        </aside>

        <TrustExploreLinks id="support-explore-heading" />


        {/* 6. Review & Compliance Footer */}
        <div className="about-review-footer">
          <p>
            TypingHub.in Voluntary Contribution · New Delhi, India · Typing tests are free; contributions are optional ·
            Last reviewed October 2026
          </p>
        </div>
      </div>
    </div>
  );
};

export default Support;
