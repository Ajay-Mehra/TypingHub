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
  faInfoCircle,
  faChevronRight,
  faKeyboard,
  faLayerGroup,
  faArrowRight,
  faFileContract,
  faCreditCard,
  faQrcode,
  faShieldAlt,
  faServer
} from '@fortawesome/free-solid-svg-icons';
import { faTelegram } from '@fortawesome/free-brands-svg-icons';
import '../styles/th-system.css';
import './PrivacyPolicy.css';
import TrustExploreLinks from '../components/common/TrustExploreLinks';
import AdSlot from '../components/common/AdSlot';

const PrivacyPolicy: React.FC = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const guarantees = [
    {
      icon: faLock,
      tone: 'kpi-blue',
      value: 'HTTPS',
      label: 'Encryption in Transit',
      sub: 'HTTPS (TLS) encryption on every page'
    },
    {
      icon: faUserShield,
      tone: 'kpi-green',
      value: 'Zero Sale Policy',
      label: 'Privacy Guarantee',
      sub: 'We never sell or monetize candidate data'
    },
    {
      icon: faCookieBite,
      tone: 'kpi-orange',
      value: 'Opt-Out Links',
      label: 'Cookies & Analytics',
      sub: 'Google advertising cookie opt-out explained below'
    },
    {
      icon: faTrashAlt,
      tone: 'kpi-purple',
      value: 'By Email',
      label: 'Account Deletion',
      sub: 'Deletion requests to support@typinghub.in'
    }
  ];

  return (
    <div id="pp-page" className="about-page">
      <Helmet>
        <title>Privacy Policy — TypingHub</title>
        <meta
          name="description"
          content="Read TypingHub's Privacy Policy. Learn what personal data we collect, how we use it, which cookies we set, and how to request access or deletion."
        />
        <meta
          name="keywords"
          content="TypingHub privacy policy, candidate data protection, HTTPS security, cookie policy, Digital Personal Data Protection Act, New Delhi India"
        />
        <link rel="canonical" href="https://typinghub.in/privacy-policy" />
        <meta property="og:title" content="Privacy Policy — TypingHub" />
        <meta
          property="og:description"
          content="Transparency report on how candidate data is collected, secured, and managed at TypingHub."
        />
        <meta property="og:url" content="https://typinghub.in/privacy-policy" />
      </Helmet>

      {/* 0. Top Navy Strip */}
      <div className="au-strip">
        <div className="au-strip-top">
          <div className="au-strip-inner">
            <div className="au-strip-badge">
              <FontAwesomeIcon icon={faUserShield} className="au-strip-badge-icon" />
              <div>
                <span>Candidate Data Protection</span>
                <strong>Privacy Policy</strong>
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
              <span>Privacy Policy</span>
              <FontAwesomeIcon icon={faChevronRight} className="bc-sep" />
              <span className="bc-current">Data Protection</span>
            </nav>
            <div className="about-hero-status-pill">
              <span className="live-pulse-dot" aria-hidden="true"></span>
              <span>INDEPENDENT PRACTICE PLATFORM · SINCE 2023 · NEW DELHI, INDIA</span>
            </div>
          </div>

          <div className="about-hero-main">
            <div className="about-hero-left">
              <h1 className="about-hero-title">
                Privacy Policy &amp; <span className="hero-title-highlight">Data Protection</span>
              </h1>
              <p className="about-hero-lead">
                This page explains what personal information TypingHub.in collects, how we use and protect it, and how you can ask us to correct or delete it. We handle personal data in line with India's Digital Personal Data Protection Act, 2023.
              </p>

              <div className="about-hero-trust-row">
                <span className="trust-chip">
                  <FontAwesomeIcon icon={faLock} aria-hidden="true" /> HTTPS (TLS) Encryption
                </span>
                <span className="trust-chip">
                  <FontAwesomeIcon icon={faUserShield} aria-hidden="true" /> Zero Personal Data Sales
                </span>
                <span className="trust-chip">
                  <FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" /> Privacy contact: support@typinghub.in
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
                <Link to="/declaration" className="about-btn about-btn-secondary">
                  <FontAwesomeIcon icon={faLayerGroup} />
                  <span>Platform Declaration</span>
                </Link>
                <Link to="/terms-of-service" className="about-btn about-btn-ghost">
                  <FontAwesomeIcon icon={faFileContract} />
                  <span>Terms of Service</span>
                </Link>
                <Link to="/contact-us" className="about-btn about-btn-outline">
                  <FontAwesomeIcon icon={faUserShield} />
                  <span>Privacy Contact</span>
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
            {guarantees.map((g, i) => (
              <div className={`kpi-card ${g.tone}`} key={i}>
                <div className="kpi-icon-tile">
                  <FontAwesomeIcon icon={g.icon} />
                </div>
                <div className="kpi-body">
                  <span className="kpi-label">{g.label}</span>
                  <span className="kpi-value">{g.value}</span>
                  <span className="kpi-sub">{g.sub}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
        <AdSlot kind="display" />

        {/* 3. Information We Collect */}
        <section className="about-section">
          <div className="about-section-head">
            <div className="section-head-title-wrap">
              <h2>
                <FontAwesomeIcon icon={faDatabase} className="about-head-icon" />
                Information We Collect
              </h2>
              <p>Transparent overview of data points required for typing evaluation and account security</p>
            </div>
            <span className="about-count-badge">4 Data Categories</span>
          </div>

          <p className="doc-prose">
            To provide real-time typing evaluation, long-term performance progress, certificate issuance, and account safeguarding, TypingHub collects the following categories of information:
          </p>

          <div className="doc-card-grid-4">
            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-blue">
                  <FontAwesomeIcon icon={faUserShield} />
                </div>
                <h3>Personal Identification</h3>
              </div>
              <p>Full Name, Email Address, and optional Mobile Number provided voluntarily during account creation or certificate profile verification. Competition registration collects your name and mobile number, used to run the competition and contact winners; published results show names with masked mobile numbers.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-green">
                  <FontAwesomeIcon icon={faDatabase} />
                </div>
                <h3>Typing Performance Logs</h3>
              </div>
              <p>Gross WPM, Net WPM, Accuracy percentages, keystroke timing intervals, error category breakdowns, and passage completion archives.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-orange">
                  <FontAwesomeIcon icon={faCookieBite} />
                </div>
                <h3>Device &amp; Log Data</h3>
              </div>
              <p>IP address, browser, operating system, and request timestamps, used for security, abuse prevention and fixing errors.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-purple">
                  <FontAwesomeIcon icon={faCreditCard} />
                </div>
                <h3>Payment Gateway Data</h3>
              </div>
              <p>Transaction IDs and order metadata processed via Razorpay. We never store debit/credit card numbers or UPI MPINs on our servers.</p>
            </div>
          </div>
        </section>

        {/* 4. How We Use Your Information */}
        <section className="about-section">
          <div className="about-section-head">
            <div className="section-head-title-wrap">
              <h2>
                <FontAwesomeIcon icon={faEye} className="about-head-icon" />
                How We Use Your Information
              </h2>
              <p>Legitimate educational, operational, and security purposes</p>
            </div>
            <span className="about-count-badge">4 Uses</span>
          </div>

          <p className="doc-prose">
            Candidate data is processed strictly to maintain the functionality and security of our practice portal:
          </p>

          <div className="doc-card-grid-4">
            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-blue">
                  <FontAwesomeIcon icon={faKeyboard} />
                </div>
                <h3>Speed &amp; Error Analytics</h3>
              </div>
              <p>Calculating Gross WPM, Net WPM, accuracy ratios, and rendering long-term performance growth charts across multiple exam mock categories.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-green">
                  <FontAwesomeIcon icon={faQrcode} />
                </div>
                <h3>Certificate Verification</h3>
              </div>
              <p>Generating cryptographically signed skill certificates with public verification URLs so recruiters can authenticate test qualifications.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-orange">
                  <FontAwesomeIcon icon={faShieldAlt} />
                </div>
                <h3>Fair Play</h3>
              </div>
              <p>Keeping results and leaderboards fair. Pasting is disabled in tests; auto-typers or macros break our Terms.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-purple">
                  <FontAwesomeIcon icon={faEnvelope} />
                </div>
                <h3>Candidate Service Alerts</h3>
              </div>
              <p>Delivering password reset tokens, security notifications, and responsive candidate support replies.</p>
            </div>
          </div>
        </section>
        <AdSlot kind="in-article" />

        {/* 5. Google AdSense & Third-Party Advertising Disclosure */}
        <section className="about-section">
          <div className="about-section-head">
            <div className="section-head-title-wrap">
              <h2>
                <FontAwesomeIcon icon={faAd} className="about-head-icon" />
                Third-Party Advertising &amp; Google AdSense Disclosure
              </h2>
              <p>Transparency regarding advertising partners supporting free practice tools</p>
            </div>
            <span className="about-count-badge">Advertising Policy</span>
          </div>

          <p className="doc-prose">
            To keep foundational typing practice tests, mock engines, and performance tools 100% free for all candidates, TypingHub collaborates with third-party advertising networks, including Google AdSense.
          </p>

          <div className="doc-callout-box">
            <h4>Google Advertising Cookies</h4>
            <p>
              Google and its partners use advertising cookies to show ads based on your previous visits to TypingHub.in or other websites. You can opt out of personalised advertising at{' '}
              <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">adssettings.google.com</a>
              {' '}or through the Digital Advertising Alliance at{' '}
              <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer">aboutads.info</a>.
            </p>
          </div>

          <div className="doc-callout-box">
            <h4>Affiliate Links &amp; Referral Cookie</h4>
            <p>
              We also load Cuelinks affiliate link scripts, which may add tracking parameters to some outbound shopping links so the retailer can credit TypingHub for a sale. When you arrive through a partner&apos;s link, we set a first-party referral cookie (<strong>th_cref</strong>, kept for up to 30 days) that remembers which partner referred a course purchase. It is not used for advertising.
            </p>
          </div>

          <div className="doc-card-grid-2">
            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-blue">
                  <FontAwesomeIcon icon={faAd} />
                </div>
                <h3>Non-Intrusive Ad Experience</h3>
              </div>
              <p>Advertisements are placed strategically in designated display banners so they never interfere with active typing mock passages, timer countdowns, or keystroke input fields.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-green">
                  <FontAwesomeIcon icon={faCookieBite} />
                </div>
                <h3>Analytical Cookie Transparency</h3>
              </div>
              <p>We use Google Analytics 4 to understand page load speeds, page visits and visitor demographics. You can block analytical cookies via your browser without impacting core test access.</p>
            </div>
          </div>
        </section>

        {/* 6. Candidate Rights & 30-Day Erasure */}
        <section className="about-section">
          <div className="about-section-head">
            <div className="section-head-title-wrap">
              <h2>
                <FontAwesomeIcon icon={faUserSlash} className="about-head-icon" />
                Your Privacy Rights &amp; Account Deletion
              </h2>
              <p>Your rights under India&apos;s Digital Personal Data Protection Act, 2023</p>
            </div>
            <span className="about-count-badge">Your Rights</span>
          </div>

          <p className="doc-prose">
            You can make any of these requests by email to support@typinghub.in:
          </p>

          <div className="doc-card-grid-4">
            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-blue">
                  <FontAwesomeIcon icon={faEye} />
                </div>
                <h3>Right to Access</h3>
              </div>
              <p>Ask for a copy of the personal profile information, test records, and certificate records we hold about you.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-green">
                  <FontAwesomeIcon icon={faCheckCircle} />
                </div>
                <h3>Right to Rectification</h3>
              </div>
              <p>Update or modify inaccurate account credentials, spelling of candidate names for certificates, or contact emails via your profile settings.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-purple">
                  <FontAwesomeIcon icon={faTrashAlt} />
                </div>
                <h3>Account Deletion</h3>
              </div>
              <p>Email support@typinghub.in from your registered address to close your account. We handle deletion requests by email and confirm when your personal data has been removed.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-orange">
                  <FontAwesomeIcon icon={faUserShield} />
                </div>
                <h3>Grievance Redressal</h3>
              </div>
              <p>Privacy contact: support@typinghub.in, for any privacy concern, data question, or withdrawal of consent. We usually reply within one working day.</p>
            </div>
          </div>
        </section>

        {/* 7. Data Security Standards */}
        <section className="about-section">
          <div className="about-section-head">
            <div className="section-head-title-wrap">
              <h2>
                <FontAwesomeIcon icon={faLock} className="about-head-icon" />
                Data Security &amp; Encryption
              </h2>
              <p>How we protect candidate records from unauthorized access</p>
            </div>
            <span className="about-count-badge">Security Standards</span>
          </div>

          <div className="doc-card-grid-4">
            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-blue">
                  <FontAwesomeIcon icon={faLock} />
                </div>
                <h3>HTTPS Encryption</h3>
              </div>
              <p>Pages, API requests, and test sessions travel over HTTPS (TLS) encryption.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-green">
                  <FontAwesomeIcon icon={faDatabase} />
                </div>
                <h3>Bcrypt Password Hashing</h3>
              </div>
              <p>Passwords are salted and hashed using cryptographic bcrypt algorithms; raw plain-text credentials are never stored.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-purple">
                  <FontAwesomeIcon icon={faUserShield} />
                </div>
                <h3>Restricted Access</h3>
              </div>
              <p>Database access is limited to our authenticated backend and authorised administrators.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-orange">
                  <FontAwesomeIcon icon={faServer} />
                </div>
                <h3>Cloud Hosting</h3>
              </div>
              <p>Records are kept with established cloud hosting providers, and we handle personal data in line with India&apos;s Digital Personal Data Protection Act, 2023.</p>
            </div>
          </div>
        </section>
        <AdSlot kind="multiplex" />

        {/* 8. Data Protection Hand-off Strip */}
        <div className="home-support-strip">
          <div className="home-support-icon" aria-hidden="true">
            <FontAwesomeIcon icon={faUserShield} />
          </div>
          <div className="home-support-copy">
            <span className="home-support-eyebrow">Privacy Contact</span>
            <h2>Have data protection queries or account deletion requests?</h2>
            <p>
              Privacy contact: <strong>support@typinghub.in</strong>. Email us for data access, correction, or account deletion. We usually reply within one working day.
            </p>
          </div>
          <div className="home-support-actions">
            <Link to="/contact-us" className="th-btn th-btn--primary">
              <FontAwesomeIcon icon={faEnvelope} />
              <span>Contact Us</span>
            </Link>
            <a
              href="https://t.me/TypingHubOfficial"
              target="_blank"
              rel="noopener noreferrer"
              className="th-btn th-btn--secondary"
            >
              <FontAwesomeIcon icon={faTelegram} />
              <span>Telegram Support</span>
              <FontAwesomeIcon icon={faExternalLinkAlt} style={{ fontSize: '11px' }} />
            </a>
          </div>
        </div>

        <TrustExploreLinks id="privacy-explore-heading" />


        {/* Review Footer Note */}
        <div className="about-review-footer">
          Privacy Policy reviewed on 1 October 2026 · New Delhi, India
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
