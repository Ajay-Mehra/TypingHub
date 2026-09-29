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
  faHandshake
} from '@fortawesome/free-solid-svg-icons';
import { faTelegram } from '@fortawesome/free-brands-svg-icons';
import '../styles/th-system.css';
import '../styles/th-doc.css';

const RefundPolicy: React.FC = () => {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  const highlights = [
    { icon: faUndo, family: 'blue', title: '7-Day Refund Window', desc: 'Refunds for eligible course purchases within 7 days, subject to the exclusions below.' },
    { icon: faCreditCard, family: 'green', title: 'Original Payment Method', desc: 'Direct credit to your UPI, Debit Card, Credit Card, or NetBanking.' },
    { icon: faClock, family: 'orange', title: '3–5 Days Settlement', desc: 'Fast bank processing SLA upon request approval.' },
    { icon: faShieldAlt, family: 'purple', title: 'Transparent Guidelines', desc: 'Clear terms without hidden deductions or cancellation penalties.' },
  ];

  const processSteps = [
    { step: '01', title: 'Submit Request', desc: 'Email payments@typinghub.in with your Transaction ID, registered email & reason.', icon: faPaperPlane, family: 'blue' },
    { step: '02', title: 'Verification', desc: 'Our finance team verifies purchase timestamp, usage history & payment gateway log.', icon: faReceipt, family: 'green' },
    { step: '03', title: 'Approval Notice', desc: 'Receive instant email/SMS confirmation upon successful refund approval.', icon: faCheckCircle, family: 'orange' },
    { step: '04', title: 'Bank Credit', desc: 'Funds are credited back to your original payment method in 3–5 business days.', icon: faCreditCard, family: 'purple' },
  ];

  return (
    <div id="rp-page" className="th-scope th-doc th-doc--centered">
      <Helmet>
        <title>Refund &amp; Cancellation Policy — TypingHub</title>
        <meta name="description" content="Read the official Refund &amp; Cancellation Policy for TypingHub courses and services. Information on 7-day refund window, eligibility, and processing timelines." />
        <meta name="keywords" content="TypingHub refund policy, course cancellation, money back guarantee, typing test refunds" />
        <link rel="canonical" href="https://typinghub.in/refund-policy" />
        <meta property="og:title" content="Refund &amp; Cancellation Policy — TypingHub" />
        <meta property="og:description" content="Review the refund rules and cancellation policy for digital products on TypingHub." />
        <meta property="og:url" content="https://typinghub.in/refund-policy" />
      </Helmet>

      {/* 1. Page header */}
      <section className="doc-section doc-head">
        <h1>Refund &amp; Cancellation Policy</h1>
        <p className="doc-head-lead">
          Clear, transparent guidelines regarding refunds, course cancellations, and payment dispute
          resolution at TypingHub.in.
        </p>
        <div className="doc-meta">
          <span className="doc-meta-pill">
            <FontAwesomeIcon icon={faClock} aria-hidden="true" /> Last Updated: July 20, 2026
          </span>
          <span className="doc-meta-pill is-green">
            <FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" /> 7-Day Refund Window
          </span>
        </div>
      </section>

      {/* 2. Summary */}
      <section className="doc-section" aria-labelledby="rp-summary-heading">
        <h2 className="home-section-heading" id="rp-summary-heading">
          <FontAwesomeIcon icon={faShieldAlt} className="home-section-icon" aria-hidden="true" />
          Refund Policy at a Glance
        </h2>
        <p className="home-section-subtext">
          The four terms that decide whether and when money comes back.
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

      {/* 3. Workflow */}
      <section className="doc-section" aria-labelledby="rp-workflow-heading">
        <h2 className="home-section-heading" id="rp-workflow-heading">
          <FontAwesomeIcon icon={faClock} className="home-section-icon" aria-hidden="true" />
          Step-by-Step Refund Workflow
        </h2>
        <p className="home-section-subtext">
          Our refund resolution process is simple, fast, and completely transparent.
        </p>

        <div className="th-grid doc-grid-4">
          {processSteps.map((st, i) => (
            <div className={`th-card th-card--accent ${st.family}`} key={i}>
              <div className="th-icon">
                <FontAwesomeIcon icon={st.icon} aria-hidden="true" />
              </div>
              <span className="th-pill">Step {st.step}</span>
              <h3>{st.title}</h3>
              <p>{st.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Clause 01 */}
      <section className="doc-section" aria-labelledby="rp-c1">
        <h2 className="home-section-heading" id="rp-c1">
          <FontAwesomeIcon icon={faCheckCircle} className="home-section-icon" aria-hidden="true" />
          Eligibility for Full Refund
        </h2>
        <div className="doc-body">
          <p>
            At TypingHub.in, we strive for 100% candidate satisfaction. Candidates are eligible for a
            full refund under the following verified conditions:
          </p>
          <ul className="doc-list">
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check" aria-hidden="true" />
              <span><strong>7-Day Window:</strong> Refund request is submitted within 7 calendar days of initial purchase.</span>
            </li>
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check" aria-hidden="true" />
              <span><strong>Duplicate Charges:</strong> Technical payment gateway errors or multiple debits for a single enrollment.</span>
            </li>
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check" aria-hidden="true" />
              <span><strong>Platform Outage:</strong> Severe technical platform failure preventing access to course materials for more than 48 consecutive hours.</span>
            </li>
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check" aria-hidden="true" />
              <span><strong>Accidental Double Purchase:</strong> Candidate accidentally purchased two identical course packages.</span>
            </li>
          </ul>
        </div>
      </section>

      {/* 5. Clause 02 */}
      <section className="doc-section" aria-labelledby="rp-c2">
        <h2 className="home-section-heading" id="rp-c2">
          <FontAwesomeIcon icon={faTimesCircle} className="home-section-icon" aria-hidden="true" />
          Non-Refundable Circumstances
        </h2>
        <div className="doc-body">
          <p>Refunds will not be granted under the following circumstances:</p>

          <div className="doc-callout is-danger">
            <div className="doc-callout-head">
              <FontAwesomeIcon icon={faExclamationTriangle} aria-hidden="true" />
              <h4>Non-Refundable Policy Exceptions</h4>
            </div>
          </div>

          <ul className="doc-list is-danger">
            <li>
              <FontAwesomeIcon icon={faTimesCircle} className="doc-cross" aria-hidden="true" />
              <span>Requests submitted after the 7-day refund window has elapsed.</span>
            </li>
            <li>
              <FontAwesomeIcon icon={faTimesCircle} className="doc-cross" aria-hidden="true" />
              <span>Accounts banned or disqualified due to anti-cheating, auto-typer, or script violations.</span>
            </li>
            <li>
              <FontAwesomeIcon icon={faTimesCircle} className="doc-cross" aria-hidden="true" />
              <span>Courses where more than 50% of the lessons or practice tests have already been completed and certificates issued.</span>
            </li>
            <li>
              <FontAwesomeIcon icon={faTimesCircle} className="doc-cross" aria-hidden="true" />
              <span>Competition registration entry fees after the live competition has already commenced.</span>
            </li>
          </ul>
        </div>
      </section>

      {/* 6. Clause 03 */}
      <section className="doc-section" aria-labelledby="rp-c3">
        <h2 className="home-section-heading" id="rp-c3">
          <FontAwesomeIcon icon={faCreditCard} className="home-section-icon" aria-hidden="true" />
          Processing SLA &amp; Payment Gateway Settlement
        </h2>
        <div className="doc-body">
          <p>
            Approved refunds are initiated immediately by our billing desk and credited directly to
            your original payment method (UPI ID, Debit/Credit Card, or NetBanking bank account).
          </p>
          <div className="th-grid doc-grid-2">
            <div className="th-card th-card--accent blue">
              <div className="th-icon">
                <FontAwesomeIcon icon={faCreditCard} aria-hidden="true" />
              </div>
              <h3>UPI &amp; Wallet Refund SLA</h3>
              <p>Credited back to your UPI VPAs or wallet within 24–48 business hours upon approval.</p>
            </div>
            <div className="th-card th-card--accent green">
              <div className="th-icon">
                <FontAwesomeIcon icon={faReceipt} aria-hidden="true" />
              </div>
              <h3>Card &amp; NetBanking SLA</h3>
              <p>Processed via Razorpay gateway and credited back within 3–5 working days subject to your issuing bank&apos;s clearing cycle.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Clause 04 */}
      <section className="doc-section" aria-labelledby="rp-c4">
        <h2 className="home-section-heading" id="rp-c4">
          <FontAwesomeIcon icon={faHandshake} className="home-section-icon" aria-hidden="true" />
          Dispute Resolution &amp; How to Claim
        </h2>
        <div className="doc-body">
          <p>
            To initiate a refund request, please email our billing team at{' '}
            <strong>payments@typinghub.in</strong> or <strong>Contact@typinghub.in</strong> with the
            following details:
          </p>
          <ul className="doc-list">
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check" aria-hidden="true" />
              <span>Registered Email ID and Full Candidate Name.</span>
            </li>
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check" aria-hidden="true" />
              <span>Payment Gateway Order ID / Razorpay Payment ID.</span>
            </li>
            <li>
              <FontAwesomeIcon icon={faCheckCircle} className="doc-check" aria-hidden="true" />
              <span>Brief explanation for the refund request.</span>
            </li>
          </ul>
        </div>
      </section>

      {/* 8. Billing hand-off */}
      <section className="doc-section doc-strip" aria-labelledby="rp-billing-heading">
        <div className="doc-strip-icon" aria-hidden="true">
          <FontAwesomeIcon icon={faEnvelope} />
        </div>
        <div className="doc-strip-copy">
          <span className="doc-strip-eyebrow">Billing Desk</span>
          <h2 id="rp-billing-heading">Need help with a recent payment or refund?</h2>
          <p>
            Our finance support desk is available to assist you with transaction tracking, invoice
            copies, or refund status.
          </p>
        </div>
        <div className="doc-strip-actions">
          <Link to="/contact-us" className="th-btn th-btn--sm th-btn--primary">
            <FontAwesomeIcon icon={faEnvelope} aria-hidden="true" />
            Contact Billing Desk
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

export default RefundPolicy;
