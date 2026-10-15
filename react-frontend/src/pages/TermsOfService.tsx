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
  faEnvelope,
  faExternalLinkAlt,
  faGavel,
  faScaleUnbalanced,
  faBan,
  faTrophy,
  faInfoCircle,
  faChevronRight,
  faKeyboard,
  faArrowRight,
  faHeadset,
  faLock,
  faReceipt,
  faBalanceScale,
  faGlobe
} from '@fortawesome/free-solid-svg-icons';
import { faTelegram } from '@fortawesome/free-brands-svg-icons';
import '../styles/th-system.css';
import './TermsOfService.css';
import TrustExploreLinks from '../components/common/TrustExploreLinks';
import AdSlot from '../components/common/AdSlot';

const TermsOfService: React.FC = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const highlights = [
    {
      icon: faFileContract,
      tone: 'kpi-purple',
      value: 'Legally Binding',
      label: 'Candidate Agreement',
      sub: 'Governs practice, exams & courses'
    },
    {
      icon: faUserCheck,
      tone: 'kpi-blue',
      value: 'Age 13+ Minimum',
      label: 'Candidate Eligibility',
      sub: 'Valid registered credentials required'
    },
    {
      icon: faBan,
      tone: 'kpi-orange',
      value: 'Zero Automation',
      label: 'Fair Practice Policy',
      sub: 'No auto-typers, scripts or keystroke macros'
    },
    {
      icon: faCreditCard,
      tone: 'kpi-green',
      value: 'Transparent INR',
      label: 'Payment & Refunds',
      sub: 'Clear pricing with 7-day refund window'
    }
  ];

  return (
    <div id="tos-page" className="about-page">
      <Helmet>
        <title>Terms of Service — TypingHub</title>
        <meta
          name="description"
          content="Review the official Terms of Service for using TypingHub's typing practice, exam simulators, courses, and certification services."
        />
        <meta
          name="keywords"
          content="TypingHub terms of service, user agreement, terms and conditions, legal policy, New Delhi India"
        />
        <link rel="canonical" href="https://typinghub.in/terms-of-service" />
        <meta property="og:title" content="Terms of Service — TypingHub" />
        <meta
          property="og:description"
          content="Comprehensive terms and conditions governing candidate usage of TypingHub.in."
        />
        <meta property="og:url" content="https://typinghub.in/terms-of-service" />
      </Helmet>

      {/* 0. Top Navy Strip */}
      <div className="au-strip">
        <div className="au-strip-top">
          <div className="au-strip-inner">
            <div className="au-strip-badge">
              <FontAwesomeIcon icon={faFileContract} className="au-strip-badge-icon" />
              <div>
                <span>User Agreement &amp; Legal Framework</span>
                <strong>Terms of Service</strong>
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
              <span>Terms of Service</span>
              <FontAwesomeIcon icon={faChevronRight} className="bc-sep" />
              <span className="bc-current">User Agreement</span>
            </nav>
            <div className="about-hero-status-pill">
              <span className="live-pulse-dot" aria-hidden="true"></span>
              <span>INDEPENDENT PRACTICE PLATFORM · SINCE 2023 · NEW DELHI, INDIA</span>
            </div>
          </div>

          <div className="about-hero-main">
            <div className="about-hero-left">
              <h1 className="about-hero-title">
                Terms of Service &amp; <span className="hero-title-highlight">User Agreement</span>
              </h1>
              <p className="about-hero-lead">
                Please read these legally binding terms carefully before accessing or using TypingHub practice engines, exam simulators, or online courses. This agreement protects candidate rights and ensures fair testing across all examination modules.
              </p>

              <div className="about-hero-trust-row">
                <span className="trust-chip">
                  <FontAwesomeIcon icon={faScaleUnbalanced} aria-hidden="true" /> Legally Binding Agreement
                </span>
                <span className="trust-chip">
                  <FontAwesomeIcon icon={faUserCheck} aria-hidden="true" /> Age 13+ Eligibility
                </span>
                <span className="trust-chip">
                  <FontAwesomeIcon icon={faBan} aria-hidden="true" /> Zero Bot &amp; Script Tolerance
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
                  <FontAwesomeIcon icon={faShieldAlt} />
                  <span>Platform Declaration</span>
                </Link>
                <Link to="/privacy-policy" className="about-btn about-btn-ghost">
                  <FontAwesomeIcon icon={faLock} />
                  <span>Privacy Policy</span>
                </Link>
                <Link to="/contact-us" className="about-btn about-btn-outline">
                  <FontAwesomeIcon icon={faHeadset} />
                  <span>Legal Desk</span>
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

        {/* 3. Clause 01: Acceptance of Terms & Eligibility */}
        <section className="about-section">
          <div className="about-section-head">
            <div className="section-head-title-wrap">
              <h2>
                <FontAwesomeIcon icon={faFileContract} className="about-head-icon" />
                Clause 01 · Acceptance of Terms &amp; Eligibility
              </h2>
              <p>Legal framework binding all visitors, candidates, and subscribers</p>
            </div>
            <span className="about-count-badge">Clause 01</span>
          </div>

          <p className="doc-prose">
            By accessing, browsing, registering an account, or taking typing tests on TypingHub.in (&quot;Platform&quot;, &quot;We&quot;, &quot;Us&quot;, or &quot;Our&quot;), you (&quot;User&quot;, &quot;Candidate&quot;, or &quot;You&quot;) agree to be legally bound by these Terms of Service, our Privacy Policy, Refund Policy, and Declaration statement.
          </p>

          <div className="doc-card-grid-2">
            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-blue">
                  <FontAwesomeIcon icon={faUserCheck} />
                </div>
                <h3>Age Requirement (13+ Years)</h3>
              </div>
              <p>Candidates must be at least 13 years old. Aspirants under 18 warrant that they have obtained consent from a parent or legal guardian to access our educational testing simulators.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-purple">
                  <FontAwesomeIcon icon={faScaleUnbalanced} />
                </div>
                <h3>Universal Platform Scope</h3>
              </div>
              <p>These terms govern all access points including guest test sessions, registered candidate dashboards, weekly typing competitions, and touch-typing instructional modules.</p>
            </div>
          </div>
        </section>

        {/* 4. Clause 02: Account Registration & Security */}
        <section className="about-section">
          <div className="about-section-head">
            <div className="section-head-title-wrap">
              <h2>
                <FontAwesomeIcon icon={faUserCheck} className="about-head-icon" />
                Clause 02 · Candidate Account Registration &amp; Security
              </h2>
              <p>Credential requirements for personalized analytics and certificate verification</p>
            </div>
            <span className="about-count-badge">Clause 02</span>
          </div>

          <p className="doc-prose">
            To use account-based features such as saved progress, course access and QR-verified skill certificates, candidates must register a valid user account. Weekly competitions use a separate name and mobile registration, covered by the Typing Competition Rules below.
          </p>

          <div className="doc-card-grid-3">
            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-blue">
                  <FontAwesomeIcon icon={faUserCheck} />
                </div>
                <h3>Accurate Credentials</h3>
              </div>
              <p>You agree to provide true, current, and verifiable information (full legal name, email address, phone number) during registration and certificate generation.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-green">
                  <FontAwesomeIcon icon={faShieldAlt} />
                </div>
                <h3>Credential Safeguarding</h3>
              </div>
              <p>You are solely responsible for safeguarding your login credentials and passwords. You agree to notify us immediately of any unauthorized account activity.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-orange">
                  <FontAwesomeIcon icon={faUserSlash} />
                </div>
                <h3>Non-Transferable Access</h3>
              </div>
              <p>Candidate accounts are strictly non-transferable. Sharing credentials across multiple test-takers to manipulate results, competition entries or certificates is strictly prohibited.</p>
            </div>
          </div>
        </section>

        {/* 5. Clause 03: Acceptable Use & Anti-Automation */}
        <section className="about-section">
          <div className="about-section-head">
            <div className="section-head-title-wrap">
              <h2>
                <FontAwesomeIcon icon={faBan} className="about-head-icon" />
                Clause 03 · Acceptable Use &amp; Anti-Automation Policy
              </h2>
              <p>Zero tolerance for auto-typers, browser macro extensions, and malicious scripts</p>
            </div>
            <span className="about-count-badge">Clause 03</span>
          </div>

          <div className="doc-danger-box">
            <div className="doc-danger-head">
              <FontAwesomeIcon icon={faExclamationTriangle} />
              <span>Strict Prohibition of Automated Tools &amp; Scripts</span>
            </div>
            <p>
              The use of auto-typer software, browser extension macros, automated keystroke injectors, OCR bots, or web scrapers is strictly forbidden on TypingHub.in. Pasting is disabled in tests; auto-typers or macros break these Terms. Any candidate found utilizing automated assistance faces immediate disqualification, permanent account and IP termination, and forfeiture of certificates without refund.
            </p>
          </div>

          <ul className="doc-clean-list">
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check-icon" />
              <span>Do not decompile, reverse-engineer, or tamper with the client-side JavaScript exam engines or timing mechanisms.</span>
            </li>
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check-icon" />
              <span>Do not launch Denial of Service (DoS) attacks, automated bulk requests, or interfere with server infrastructure.</span>
            </li>
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check-icon" />
              <span>Do not post abusive, defamatory, discriminatory, or unlawful content in community groups or candidate support chats.</span>
            </li>
          </ul>
        </section>
        <AdSlot kind="in-article" />

        {/* 6. Clause 04: Intellectual Property */}
        <section className="about-section">
          <div className="about-section-head">
            <div className="section-head-title-wrap">
              <h2>
                <FontAwesomeIcon icon={faCopyright} className="about-head-icon" />
                Clause 04 · Intellectual Property &amp; Content Ownership
              </h2>
              <p>Protection of exam passages, simulator software, and platform branding</p>
            </div>
            <span className="about-count-badge">Clause 04</span>
          </div>

          <p className="doc-prose">
            All materials hosted on TypingHub.in — including examination passages, course curricula, evaluation algorithms, user interface layouts, logos, graphics, audio, and certificate templates — represent the intellectual property of TypingHub and are fully protected under Indian and International copyright and trademark laws.
          </p>

          <div className="doc-card-grid-2">
            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-blue">
                  <FontAwesomeIcon icon={faCopyright} />
                </div>
                <h3>Proprietary Content &amp; Code</h3>
              </div>
              <p>Passages, evaluation source code, and our exam-style practice interface are proprietary assets. Commercial republishing or scraping without written consent is actionable under Indian Copyright law.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-green">
                  <FontAwesomeIcon icon={faFileContract} />
                </div>
                <h3>Limited Personal License</h3>
              </div>
              <p>Candidates are granted a revocable, non-exclusive, non-transferable personal license to view passages and take practice tests solely for individual examination preparation.</p>
            </div>
          </div>
        </section>

        {/* 7. Clause 05: Payments & Refunds */}
        <section className="about-section">
          <div className="about-section-head">
            <div className="section-head-title-wrap">
              <h2>
                <FontAwesomeIcon icon={faCreditCard} className="about-head-icon" />
                Clause 05 · Payment Terms &amp; Refund Guidelines
              </h2>
              <p>Transparent Indian Rupee billing via authorized payment gateways</p>
            </div>
            <span className="about-count-badge">Clause 05</span>
          </div>

          <p className="doc-prose">
            Access to our foundational typing mock tests and daily practice passages is 100% free. Optional structured touch-typing courses or equipment orders are billed upfront in Indian Rupees (INR). All online transactions are processed securely through RBI-authorized payment aggregators (Razorpay / UPI).
          </p>

          <div className="doc-card-grid-2">
            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-green">
                  <FontAwesomeIcon icon={faCreditCard} />
                </div>
                <h3>All-Inclusive INR Billing</h3>
              </div>
              <p>Course prices are clearly displayed in Indian Rupees with all applicable taxes included upfront. No recurring subscription charges or hidden auto-debits will ever occur without explicit user action.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-orange">
                  <FontAwesomeIcon icon={faReceipt} />
                </div>
                <h3>7-Day Refund Policy</h3>
              </div>
              <p>Eligible refund claims submitted within 7 days of purchase are fully governed by our official <Link to="/refund-policy" style={{ color: '#2563eb', fontWeight: 600 }}>Refund Policy</Link> and settled directly to your original payment method.</p>
            </div>
          </div>
        </section>

        {/* 8. Clause 06: Limitation of Liability */}
        <section className="about-section">
          <div className="about-section-head">
            <div className="section-head-title-wrap">
              <h2>
                <FontAwesomeIcon icon={faExclamationCircle} className="about-head-icon" />
                Clause 06 · Limitation of Liability &amp; Disclaimers
              </h2>
              <p>Independent educational platform disclaimer and liability bounds</p>
            </div>
            <span className="about-count-badge">Clause 06</span>
          </div>

          <div className="doc-card-grid-2">
            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-blue">
                  <FontAwesomeIcon icon={faShieldAlt} />
                </div>
                <h3>Independent Exam Simulator</h3>
              </div>
              <p>TypingHub is an independent test preparation platform and is not affiliated with, endorsed by, or partnered with the Staff Selection Commission (SSC), Railway Recruitment Boards (RRB), High Courts, or any State Public Service Commission.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-orange">
                  <FontAwesomeIcon icon={faBalanceScale} />
                </div>
                <h3>Recruitment Performance Disclaimer</h3>
              </div>
              <p>Scores achieved on our practice engines reflect candidate skill under simulated conditions. Final selection and appointment remain solely at the discretion of the respective government examining bodies.</p>
            </div>
          </div>
        </section>
        <AdSlot kind="display" />

        {/* 8b. Competition Rules */}
        <section className="about-section" id="competition">
          <div className="about-section-head">
            <div className="section-head-title-wrap">
              <h2>
                <FontAwesomeIcon icon={faTrophy} className="about-head-icon" />
                Typing Competition Rules
              </h2>
              <p>Applies to weekly typing competitions announced on TypingHub, free or paid</p>
            </div>
            <span className="about-count-badge">Competitions</span>
          </div>

          <ul className="doc-clean-list">
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check-icon" />
              <span><strong>Eligibility:</strong> one registration per Indian mobile number (10 digits, starting 6–9) per competition, with your real name (2–50 characters). Candidates under 18 need a parent or guardian’s permission to register.</span>
            </li>
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check-icon" />
              <span><strong>Entry:</strong> each competition is free or has a fixed entry fee in ₹, shown before you register and paid through Razorpay. Seats are limited and given first come, first served. Your seat is confirmed only when your Secret ID is shown; save it, because it cannot be recovered.</span>
            </li>
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check-icon" />
              <span><strong>One attempt:</strong> the timer runs on TypingHub’s server from the moment you press Start Test, for the stated duration, and does not pause for reloads, closed tabs or network loss. A result that reaches us more than 30 seconds after the time limit is not accepted. Backspace, Delete, arrow keys and pasting are disabled, and impossibly fast results are rejected.</span>
            </li>
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check-icon" />
              <span><strong>Scoring:</strong> our server recalculates every result from your typed text against the passage. Final score = 50% speed + 20% accuracy + 20% efficiency + 10% completion, with speed measured over the full competition time unless the whole passage was typed, and mistakes counted per 100 words. Ties are broken by higher net speed, then higher accuracy, then fewer mistakes per 100 words, then the earlier submission, so every rank is unique and prizes are not split.</span>
            </li>
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check-icon" />
              <span><strong>Prizes:</strong> only 1st, 2nd and 3rd place win, at the amounts announced for that competition, and only if registrations reach the competition’s announced minimum. Results are published by TypingHub with names shown and mobile numbers masked.</span>
            </li>
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check-icon" />
              <span><strong>Winners:</strong> we contact winners on their registered mobile number after results are published. The prize is paid manually by UPI (to the registered mobile number or a UPI ID the winner gives) or by bank transfer, as the winner chooses, in the name used at registration, within 7 days of the winner sharing payment details. A prize not claimed within 7 days of our contact lapses. Prizes are subject to applicable Indian tax law.</span>
            </li>
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check-icon" />
              <span><strong>Refunds:</strong> if your payment is captured but a seat cannot be given (seats filled, registration closed, mobile already registered, or the fee or competition changed after payment), or your registration was not completed within 10 minutes of payment (for example, the page was closed), the full fee is refunded automatically to the original payment method. If TypingHub cancels a competition, every paid entry is refunded in full. Otherwise entry fees are not refunded, including for no-shows, late or expired attempts and non-winning entries. If an automatic refund fails, contact support with your payment ID.</span>
            </li>
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check-icon" />
              <span><strong>Disqualification:</strong> automated typing tools, shared or multiple registrations, or any attempt to tamper with timing or scoring lead to disqualification and loss of any prize without refund.</span>
            </li>
          </ul>

          <p className="doc-prose">
            The free daily tests on the Live Typing Test page are separate: they have no entry fee, prizes or rankings.
          </p>
        </section>

        {/* 9. Clause 07 & 08: Governing Law & Modifications */}
        <section className="about-section">
          <div className="about-section-head">
            <div className="section-head-title-wrap">
              <h2>
                <FontAwesomeIcon icon={faGavel} className="about-head-icon" />
                Clause 07 &amp; 08 · Governing Law &amp; Terms Modifications
              </h2>
              <p>Applicable Indian legal jurisdiction and policy update procedures</p>
            </div>
            <span className="about-count-badge">Jurisdiction</span>
          </div>

          <div className="doc-card-grid-2">
            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-purple">
                  <FontAwesomeIcon icon={faGavel} />
                </div>
                <h3>Exclusive Jurisdiction: New Delhi</h3>
              </div>
              <p>These Terms are governed by and construed in accordance with the laws of the Republic of India. Any legal dispute or proceeding arising from the use of TypingHub.in shall be subject exclusively to the courts of New Delhi, India.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-green">
                  <FontAwesomeIcon icon={faEdit} />
                </div>
                <h3>Notification of Revisions</h3>
              </div>
              <p>We reserve the right to modify these Terms. Material revisions will be highlighted on the platform homepage or communicated via registered email. Continued use following amendments denotes full legal acceptance.</p>
            </div>
          </div>
        </section>
        <AdSlot kind="multiplex" />

        {/* 10. Legal Support Hand-off Strip */}
        <div className="home-support-strip">
          <div className="home-support-icon" aria-hidden="true">
            <FontAwesomeIcon icon={faScaleUnbalanced} />
          </div>
          <div className="home-support-copy">
            <span className="home-support-eyebrow">Legal &amp; Candidate Desk</span>
            <h2>Have questions regarding our Terms of Service?</h2>
            <p>
              Our legal and candidate support team is available to assist with inquiries regarding account terms, acceptable usage rules, or refund guidelines.
            </p>
          </div>
          <div className="home-support-actions">
            <Link to="/contact-us" className="th-btn th-btn--primary">
              <FontAwesomeIcon icon={faEnvelope} />
              <span>Contact Legal Desk</span>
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

        <TrustExploreLinks id="terms-explore-heading" />


        {/* Review Footer Note */}
        <div className="about-review-footer">
          Terms of Service reviewed on 1 October 2026 · New Delhi, India
        </div>
      </div>
    </div>
  );
};

export default TermsOfService;
