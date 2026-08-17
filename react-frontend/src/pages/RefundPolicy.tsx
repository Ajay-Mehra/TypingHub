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
  faGavel,
  faHandshake
} from '@fortawesome/free-solid-svg-icons';
import { faTelegram } from '@fortawesome/free-brands-svg-icons';
import './RefundPolicy.css';

const RefundPolicy: React.FC = () => {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  const highlights = [
    { icon: faUndo, color: '#1976d2', title: '7-Day Refund Window', desc: 'No questions asked refund for eligible course purchases within 7 days.' },
    { icon: faCreditCard, color: '#2e7d32', title: 'Original Payment Method', desc: 'Direct credit to your UPI, Debit Card, Credit Card, or NetBanking.' },
    { icon: faClock, color: '#e65100', title: '3–5 Days Settlement', desc: 'Fast bank processing SLA upon request approval.' },
    { icon: faShieldAlt, color: '#8e24aa', title: 'Transparent Guidelines', desc: 'Clear terms without hidden deductions or cancellation penalties.' },
  ];

  const processSteps = [
    { step: '01', title: 'Submit Request', desc: 'Email payments@typinghub.in with your Transaction ID, registered email & reason.', icon: faPaperPlane },
    { step: '02', title: 'Verification', desc: 'Our finance team verifies purchase timestamp, usage history & payment gateway log.', icon: faReceipt },
    { step: '03', title: 'Approval Notice', desc: 'Receive instant email/SMS confirmation upon successful refund approval.', icon: faCheckCircle },
    { step: '04', title: 'Bank Credit', desc: 'Funds are credited back to your original payment method in 3–5 business days.', icon: faCreditCard },
  ];

  return (
    <div id="rp-page">
      <Helmet>
        <title>Refund &amp; Cancellation Policy — TypingHub</title>
        <meta name="description" content="Read the official Refund &amp; Cancellation Policy for TypingHub courses and services. Information on 7-day money-back guarantee, eligibility, and processing timelines." />
        <meta name="keywords" content="TypingHub refund policy, course cancellation, money back guarantee, typing test refunds" />
        <link rel="canonical" href="https://typinghub.in/refund-policy/" />
        <meta property="og:title" content="Refund &amp; Cancellation Policy — TypingHub" />
        <meta property="og:description" content="Review the refund rules and cancellation policy for digital products on TypingHub." />
        <meta property="og:url" content="https://typinghub.in/refund-policy/" />
      </Helmet>

      {/* ── Hero Banner ── */}
      <section className="rp-hero-banner">
        <div className="rp-hero-container">
          <h1>Refund &amp; Cancellation Policy</h1>
          <p>Clear, transparent guidelines regarding refunds, course cancellations, and payment dispute resolution at TypingHub.in.</p>
          <div className="rp-meta-row">
            <span className="rp-meta-tag"><FontAwesomeIcon icon={faClock} /> Last Updated: July 20, 2026</span>
            <span className="rp-meta-tag rp-meta-tag--green"><FontAwesomeIcon icon={faCheckCircle} /> 7-Day Refund Guarantee</span>
          </div>
        </div>
      </section>

      {/* ── Main Container ── */}
      <div className="rp-wrapper">

        {/* 4-Grid Summary */}
        <div className="rp-grid-4">
          {highlights.map((h, i) => (
            <div key={i} className="rp-hl-card" style={{ borderTopColor: h.color }}>
              <div className="rp-hl-icon" style={{ background: `${h.color}15`, color: h.color }}>
                <FontAwesomeIcon icon={h.icon} />
              </div>
              <div className="rp-hl-info">
                <h3>{h.title}</h3>
                <p>{h.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* 4-Step Refund Workflow */}
        <div className="rp-workflow-box">
          <div className="rp-wf-header">
            <h2><FontAwesomeIcon icon={faClock} style={{ color: '#2e7d32', marginRight: 8 }} /> Step-by-Step Refund Workflow</h2>
            <p>Our refund resolution process is simple, fast, and completely transparent:</p>
          </div>
          <div className="rp-wf-grid">
            {processSteps.map((s, i) => (
              <div key={i} className="rp-wf-card">
                <div className="rp-wf-num">{s.step}</div>
                <div className="rp-wf-icon">
                  <FontAwesomeIcon icon={s.icon} />
                </div>
                <h4>{s.title}</h4>
                <p>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Policy Cards Stack */}
        <div className="rp-policy-stack">

          {/* Section 1 */}
          <article className="rp-policy-card">
            <header className="rp-card-head">
              <div className="rp-head-left">
                <span className="rp-index">01</span>
                <h2><FontAwesomeIcon icon={faCheckCircle} style={{ color: '#16a34a', marginRight: 8 }} /> Eligibility for Full Refund</h2>
              </div>
              <span className="rp-tag rp-tag--success">Eligible Conditions</span>
            </header>
            <div className="rp-card-body">
              <p>
                At TypingHub.in, we strive for 100% candidate satisfaction. Candidates are eligible for a full refund under the following verified conditions:
              </p>
              <ul className="rp-list">
                <li><FontAwesomeIcon icon={faCheckCircle} className="rp-check-icon" /> <span><strong>7-Day Window:</strong> Refund request is submitted within 7 calendar days of initial purchase.</span></li>
                <li><FontAwesomeIcon icon={faCheckCircle} className="rp-check-icon" /> <span><strong>Duplicate Charges:</strong> Technical payment gateway errors or multiple debits for a single enrollment.</span></li>
                <li><FontAwesomeIcon icon={faCheckCircle} className="rp-check-icon" /> <span><strong>Platform Outage:</strong> Severe technical platform failure preventing access to course materials for more than 48 consecutive hours.</span></li>
                <li><FontAwesomeIcon icon={faCheckCircle} className="rp-check-icon" /> <span><strong>Accidental Double Purchase:</strong> Candidate accidentally purchased two identical course packages.</span></li>
              </ul>
            </div>
          </article>

          {/* Section 2 */}
          <article className="rp-policy-card">
            <header className="rp-card-head">
              <div className="rp-head-left">
                <span className="rp-index">02</span>
                <h2><FontAwesomeIcon icon={faTimesCircle} style={{ color: '#dc2626', marginRight: 8 }} /> Non-Refundable Circumstances</h2>
              </div>
              <span className="rp-tag rp-tag--danger">Exceptions</span>
            </header>
            <div className="rp-card-body">
              <p>
                Refunds will not be granted under the following circumstances:
              </p>
              <div className="rp-warning-box">
                <h4>Non-Refundable Policy Exceptions</h4>
                <ul className="rp-list rp-list--danger">
                  <li><FontAwesomeIcon icon={faTimesCircle} className="rp-cross-icon" /> <span>Requests submitted after the 7-day refund window has elapsed.</span></li>
                  <li><FontAwesomeIcon icon={faTimesCircle} className="rp-cross-icon" /> <span>Accounts banned or disqualified due to anti-cheating, auto-typer, or script violations.</span></li>
                  <li><FontAwesomeIcon icon={faTimesCircle} className="rp-cross-icon" /> <span>Courses where more than 50% of the lessons or practice tests have already been completed and certificates issued.</span></li>
                  <li><FontAwesomeIcon icon={faTimesCircle} className="rp-cross-icon" /> <span>Competition registration entry fees after the live competition has already commenced.</span></li>
                </ul>
              </div>
            </div>
          </article>

          {/* Section 3 */}
          <article className="rp-policy-card">
            <header className="rp-card-head">
              <div className="rp-head-left">
                <span className="rp-index">03</span>
                <h2><FontAwesomeIcon icon={faCreditCard} style={{ color: '#1976d2', marginRight: 8 }} /> Processing SLA &amp; Payment Gateway Settlement</h2>
              </div>
              <span className="rp-tag">Bank Settlement</span>
            </header>
            <div className="rp-card-body">
              <p>
                Approved refunds are initiated immediately by our billing desk and credited directly to your original payment method (UPI ID, Debit/Credit Card, or NetBanking bank account).
              </p>
              <div className="rp-sub-grid">
                <div className="rp-sub-box">
                  <FontAwesomeIcon icon={faCreditCard} className="rp-sub-icon" style={{ color: '#1976d2' }} />
                  <h4>UPI &amp; Wallet Refund SLA</h4>
                  <p>Credited back to your UPI VPAs or wallet within 24–48 business hours upon approval.</p>
                </div>
                <div className="rp-sub-box">
                  <FontAwesomeIcon icon={faReceipt} className="rp-sub-icon" style={{ color: '#2e7d32' }} />
                  <h4>Card &amp; NetBanking SLA</h4>
                  <p>Processed via Razorpay gateway and credited back within 3–5 working days subject to your issuing bank's clearing cycle.</p>
                </div>
              </div>
            </div>
          </article>

          {/* Section 4 */}
          <article className="rp-policy-card">
            <header className="rp-card-head">
              <div className="rp-head-left">
                <span className="rp-index">04</span>
                <h2><FontAwesomeIcon icon={faHandshake} style={{ color: '#8e24aa', marginRight: 8 }} /> Dispute Resolution &amp; How to Claim</h2>
              </div>
              <span className="rp-tag">Claim Process</span>
            </header>
            <div className="rp-card-body">
              <p>
                To initiate a refund request, please email our billing team at <strong>payments@typinghub.in</strong> or <strong>Contact@typinghub.in</strong> with the following details:
              </p>
              <ul className="rp-list">
                <li><FontAwesomeIcon icon={faCheckCircle} className="rp-check-icon" /> <span>Registered Email ID and Full Candidate Name.</span></li>
                <li><FontAwesomeIcon icon={faCheckCircle} className="rp-check-icon" /> <span>Payment Gateway Order ID / Razorpay Payment ID.</span></li>
                <li><FontAwesomeIcon icon={faCheckCircle} className="rp-check-icon" /> <span>Brief explanation for the refund request.</span></li>
              </ul>
            </div>
          </article>

        </div>

        {/* Billing Support Banner */}
        <div className="rp-billing-banner">
          <div className="rp-banner-left">
            <div className="rp-banner-icon">
              <FontAwesomeIcon icon={faEnvelope} />
            </div>
            <div className="rp-banner-text">
              <h3>Need Help with a Recent Payment or Refund?</h3>
              <p>Our finance support desk is available to assist you with transaction tracking, invoice copies, or refund status.</p>
            </div>
          </div>
          <div className="rp-banner-actions">
            <Link to="/contact-us" className="rp-btn rp-btn-primary">
              <FontAwesomeIcon icon={faEnvelope} /> Contact Billing Desk
            </Link>
            <a href="https://t.me/TypingHubOfficial" target="_blank" rel="noopener noreferrer" className="rp-btn rp-btn-telegram">
              <FontAwesomeIcon icon={faTelegram} /> Telegram Support <FontAwesomeIcon icon={faExternalLinkAlt} style={{ fontSize: 11 }} />
            </a>
          </div>
        </div>

      </div>
    </div>
  );
};

export default RefundPolicy;
