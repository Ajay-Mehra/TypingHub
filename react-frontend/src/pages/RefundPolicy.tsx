import React, { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faUndo,
  faCheckCircle,
  faExclamationTriangle,
  faClock,
  faCreditCard,
  faEnvelope,
  faShieldAlt,
  faTimesCircle,
  faPaperPlane,
  faReceipt,
  faExternalLinkAlt,
  faHandshake,
  faInfoCircle,
  faChevronRight,
  faKeyboard,
  faGraduationCap,
  faArrowRight,
  faFileContract,
  faServer,
  faBan,
  faMobileAlt,
  faBuilding
} from '@fortawesome/free-solid-svg-icons';
import { faTelegram } from '@fortawesome/free-brands-svg-icons';
import '../styles/th-system.css';
import './RefundPolicy.css';
import TrustExploreLinks from '../components/common/TrustExploreLinks';
import AdSlot from '../components/common/AdSlot';

const RefundPolicy: React.FC = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const highlights = [
    {
      icon: faUndo,
      tone: 'kpi-blue',
      value: '7-Day Window',
      label: 'Refund Window',
      sub: 'Eligible claims within 7 days of purchase'
    },
    {
      icon: faCreditCard,
      tone: 'kpi-green',
      value: 'Original Source',
      label: 'Payment Reversal',
      sub: 'Direct credit to UPI, Card or NetBanking'
    },
    {
      icon: faClock,
      tone: 'kpi-orange',
      value: '3–5 Days',
      label: 'Bank Settlement',
      sub: 'Swift turnaround via Razorpay gateway'
    },
    {
      icon: faShieldAlt,
      tone: 'kpi-purple',
      value: 'Zero Penalties',
      label: 'Fair Resolution',
      sub: 'Transparent process with zero hidden deductions'
    }
  ];

  const processSteps = [
    {
      step: '01',
      title: 'Submit Request',
      desc: 'Email payments@typinghub.in with your Transaction ID, registered email & reason for refund.',
      icon: faPaperPlane,
      pillClass: 'pill-blue'
    },
    {
      step: '02',
      title: 'Usage Audit',
      desc: 'Our finance team verifies purchase timestamp, usage percentage & payment gateway logs.',
      icon: faReceipt,
      pillClass: 'pill-green'
    },
    {
      step: '03',
      title: 'Approval Notice',
      desc: 'Receive instant email confirmation from billing upon successful refund verification.',
      icon: faCheckCircle,
      pillClass: 'pill-orange'
    },
    {
      step: '04',
      title: 'Bank Credit',
      desc: 'Funds are credited back directly to your original payment source within 3–5 working days.',
      icon: faCreditCard,
      pillClass: 'pill-purple'
    }
  ];

  return (
    <div id="rp-page" className="about-page">
      <Helmet>
        <title>Refund &amp; Cancellation Policy — TypingHub</title>
        <meta
          name="description"
          content="Read the official Refund &amp; Cancellation Policy for TypingHub courses and services. Information on 7-day refund window, eligibility, and processing timelines."
        />
        <meta
          name="keywords"
          content="TypingHub refund policy, course cancellation, money back guarantee, typing test refunds, New Delhi India"
        />
        <link rel="canonical" href="https://typinghub.in/refund-policy" />
        <meta property="og:title" content="Refund &amp; Cancellation Policy — TypingHub" />
        <meta
          property="og:description"
          content="Review the refund rules and cancellation policy for digital products on TypingHub."
        />
        <meta property="og:url" content="https://typinghub.in/refund-policy" />
      </Helmet>

      {/* 0. Top Navy Strip */}
      <div className="au-strip">
        <div className="au-strip-top">
          <div className="au-strip-inner">
            <div className="au-strip-badge">
              <FontAwesomeIcon icon={faUndo} className="au-strip-badge-icon" />
              <div>
                <span>Billing &amp; Refund Framework</span>
                <strong>Refund &amp; Cancellation Policy</strong>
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
              <span>Refund Policy</span>
              <FontAwesomeIcon icon={faChevronRight} className="bc-sep" />
              <span className="bc-current">Cancellation Terms</span>
            </nav>
            <div className="about-hero-status-pill">
              <span className="live-pulse-dot" aria-hidden="true"></span>
              <span>INDEPENDENT PRACTICE PLATFORM · SINCE 2023 · NEW DELHI, INDIA</span>
            </div>
          </div>

          <div className="about-hero-main">
            <div className="about-hero-left">
              <h1 className="about-hero-title">
                Refund &amp; <span className="hero-title-highlight">Cancellation Policy</span>
              </h1>
              <p className="about-hero-lead">
                Clear, transparent guidelines regarding refunds, course cancellations, and payment dispute resolution for digital practice services at TypingHub.in.
              </p>

              <div className="about-hero-trust-row">
                <span className="trust-chip">
                  <FontAwesomeIcon icon={faUndo} aria-hidden="true" /> 7-Day Refund Window
                </span>
                <span className="trust-chip">
                  <FontAwesomeIcon icon={faCreditCard} aria-hidden="true" /> Original Payment Method
                </span>
                <span className="trust-chip">
                  <FontAwesomeIcon icon={faClock} aria-hidden="true" /> 3–5 Days Settlement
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
                <Link to="/typing-course" className="about-btn about-btn-secondary">
                  <FontAwesomeIcon icon={faGraduationCap} />
                  <span>Typing Courses</span>
                </Link>
                <Link to="/terms-of-service" className="about-btn about-btn-ghost">
                  <FontAwesomeIcon icon={faFileContract} />
                  <span>Terms of Service</span>
                </Link>
                <Link to="/contact-us" className="about-btn about-btn-outline">
                  <FontAwesomeIcon icon={faEnvelope} />
                  <span>Billing Desk</span>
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

        {/* 3. Step-by-Step Refund Workflow */}
        <section className="about-section">
          <div className="about-section-head">
            <div className="section-head-title-wrap">
              <h2>
                <FontAwesomeIcon icon={faClock} className="about-head-icon" />
                Step-by-Step Refund Workflow
              </h2>
              <p>Simple, transparent, four-step process for resolving course payment claims</p>
            </div>
            <span className="about-count-badge">4-Step Process</span>
          </div>

          <div className="process-steps-grid">
            {processSteps.map((st, i) => (
              <div className="process-step-card" key={i}>
                <span className={`process-step-pill ${st.pillClass}`}>Step {st.step}</span>
                <div className="process-step-top">
                  <FontAwesomeIcon icon={st.icon} className="process-step-icon" />
                  <h3>{st.title}</h3>
                </div>
                <p>{st.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Eligibility for Full Refund */}
        <section className="about-section">
          <div className="about-section-head">
            <div className="section-head-title-wrap">
              <h2>
                <FontAwesomeIcon icon={faCheckCircle} className="about-head-icon" />
                Eligibility for Full Refund
              </h2>
              <p>Conditions under which course enrollments are eligible for 100% money-back reversal</p>
            </div>
            <span className="about-count-badge">4 Eligible Conditions</span>
          </div>

          <p className="doc-prose">
            TypingHub is committed to high-quality exam preparation. Candidates are eligible for a complete refund under the following conditions:
          </p>

          <div className="doc-card-grid-4">
            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-blue">
                  <FontAwesomeIcon icon={faClock} />
                </div>
                <h3>7-Day Refund Window</h3>
              </div>
              <p>Refund request is formally submitted within 7 calendar days of initial course purchase with less than 50% of modules accessed.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-green">
                  <FontAwesomeIcon icon={faReceipt} />
                </div>
                <h3>Duplicate Charge Anomaly</h3>
              </div>
              <p>Payment gateway anomalies resulting in multiple debits or duplicate charges for a single enrollment bundle are refunded immediately.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-orange">
                  <FontAwesomeIcon icon={faServer} />
                </div>
                <h3>Platform Downtime Outage</h3>
              </div>
              <p>Unscheduled technical platform outages preventing candidate access to course practice materials for more than 48 consecutive hours.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-purple">
                  <FontAwesomeIcon icon={faUndo} />
                </div>
                <h3>Accidental Double Bundle</h3>
              </div>
              <p>Accidental purchase of duplicate course packages or mismatched curriculum tiers during a single checkout checkout session.</p>
            </div>
          </div>
        </section>
        <AdSlot kind="in-article" />

        {/* 5. Non-Refundable Circumstances */}
        <section className="about-section">
          <div className="about-section-head">
            <div className="section-head-title-wrap">
              <h2>
                <FontAwesomeIcon icon={faTimesCircle} className="about-head-icon" />
                Non-Refundable Circumstances
              </h2>
              <p>Exceptions where refund requests cannot be processed</p>
            </div>
            <span className="about-count-badge">4 Policy Exceptions</span>
          </div>

          <div className="doc-danger-box">
            <div className="doc-danger-head">
              <FontAwesomeIcon icon={faExclamationTriangle} />
              <span>Strict Policy Exclusions</span>
            </div>
            <p>
              To protect the integrity of our digital intellectual property and live competitive tournaments, the following categories are strictly exempt from refund eligibility.
            </p>
          </div>

          <div className="doc-card-grid-4">
            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-orange">
                  <FontAwesomeIcon icon={faClock} />
                </div>
                <h3>Post-7 Day Claims</h3>
              </div>
              <p>Refund inquiries submitted after the 7-calendar-day purchase window has elapsed are ineligible for automated or manual reversal.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-purple">
                  <FontAwesomeIcon icon={faGraduationCap} />
                </div>
                <h3>&gt;50% Course Completion</h3>
              </div>
              <p>Courses where more than 50% of interactive typing exercises have been completed or an official skill certificate has already been issued.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-blue">
                  <FontAwesomeIcon icon={faBan} />
                </div>
                <h3>Anti-Cheat Suspensions</h3>
              </div>
              <p>Accounts banned or disqualified due to macro injection, auto-typer software, script exploitation, or proxy test manipulation.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-green">
                  <FontAwesomeIcon icon={faKeyboard} />
                </div>
                <h3>Active Competition Rounds</h3>
              </div>
              <p>Competition entry fees once your seat is confirmed. The exceptions are automatic full refunds when a paid seat cannot be given or TypingHub cancels the competition, as set out in the Typing Competition Rules in our Terms of Service.</p>
            </div>
          </div>
        </section>

        {/* 6. Processing Times & Settlement */}
        <section className="about-section">
          <div className="about-section-head">
            <div className="section-head-title-wrap">
              <h2>
                <FontAwesomeIcon icon={faCreditCard} className="about-head-icon" />
                Processing Times &amp; Gateway Settlement
              </h2>
              <p>Refunds go back to your original payment account</p>
            </div>
            <span className="about-count-badge">Bank Timelines</span>
          </div>

          <p className="doc-prose">
            Approved refunds are initiated immediately through our payment aggregator (Razorpay) and credited back directly to the originating payment instrument:
          </p>

          <div className="doc-card-grid-4">
            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-blue">
                  <FontAwesomeIcon icon={faMobileAlt} />
                </div>
                <h3>UPI VPAs &amp; Wallets</h3>
              </div>
              <p>Reversed directly to your originating UPI ID (Google Pay, PhonePe, Paytm, BHIM) within 24 to 48 business hours upon approval.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-green">
                  <FontAwesomeIcon icon={faCreditCard} />
                </div>
                <h3>Debit &amp; Credit Cards</h3>
              </div>
              <p>Processed through Visa, Mastercard, or RuPay card networks and credited back in 3 to 5 business days subject to card-issuing bank cycles.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-orange">
                  <FontAwesomeIcon icon={faBuilding} />
                </div>
                <h3>NetBanking Accounts</h3>
              </div>
              <p>Direct IMPS/NEFT reversal to your savings or current account via Razorpay gateway settlement in 3 to 5 bank working days.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-purple">
                  <FontAwesomeIcon icon={faReceipt} />
                </div>
                <h3>Instant Credit Note</h3>
              </div>
              <p>A digital credit note and Razorpay refund reference number (ARN) are emailed to you as soon as the transaction is released.</p>
            </div>
          </div>
        </section>

        {/* 7. Dispute Resolution & How to Claim */}
        <section className="about-section">
          <div className="about-section-head">
            <div className="section-head-title-wrap">
              <h2>
                <FontAwesomeIcon icon={faHandshake} className="about-head-icon" />
                Dispute Resolution &amp; How to Claim
              </h2>
              <p>Direct contact with our dedicated billing and finance desk</p>
            </div>
            <span className="about-count-badge">Claim Checklist</span>
          </div>

          <p className="doc-prose">
            To submit a claim, please send an email to <strong>payments@typinghub.in</strong> or <strong>support@typinghub.in</strong> with the following details:
          </p>

          <div className="doc-card-grid-4">
            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-blue">
                  <FontAwesomeIcon icon={faCheckCircle} />
                </div>
                <h3>1. Account Identification</h3>
              </div>
              <p>Your registered TypingHub candidate email address, full name, and mobile number linked to the purchase.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-green">
                  <FontAwesomeIcon icon={faReceipt} />
                </div>
                <h3>2. Gateway Order ID</h3>
              </div>
              <p>Razorpay Payment ID (e.g., pay_XXXXX) or bank UPI reference number from your payment confirmation SMS/email.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-orange">
                  <FontAwesomeIcon icon={faGraduationCap} />
                </div>
                <h3>3. Package Details</h3>
              </div>
              <p>The exact name of the course module, test package, or equipment bundle you are requesting to cancel.</p>
            </div>

            <div className="doc-feature-card">
              <div className="doc-feature-top">
                <div className="doc-feature-icon icon-purple">
                  <FontAwesomeIcon icon={faHandshake} />
                </div>
                <h3>4. Reason for Cancellation</h3>
              </div>
              <p>A brief explanation of your feedback or issue so our product team can continuously improve student experience.</p>
            </div>
          </div>
        </section>
        <AdSlot kind="multiplex" />

        {/* 8. Billing Hand-off Strip */}
        <div className="home-support-strip">
          <div className="home-support-icon" aria-hidden="true">
            <FontAwesomeIcon icon={faEnvelope} />
          </div>
          <div className="home-support-copy">
            <span className="home-support-eyebrow">Finance &amp; Billing Desk</span>
            <h2>Need help with a recent payment or refund?</h2>
            <p>
              Our finance desk is available to assist you with transaction tracing, GST invoice generation, or refund status updates.
            </p>
          </div>
          <div className="home-support-actions">
            <Link to="/contact-us" className="th-btn th-btn--primary">
              <FontAwesomeIcon icon={faEnvelope} />
              <span>Contact Billing Desk</span>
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

        <TrustExploreLinks id="refund-explore-heading" />


        {/* Review Footer Note */}
        <div className="about-review-footer">
          Refund Policy reviewed on 1 October 2026 · New Delhi, India
        </div>
      </div>
    </div>
  );
};

export default RefundPolicy;
