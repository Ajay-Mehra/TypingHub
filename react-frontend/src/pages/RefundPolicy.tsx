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
  faEnvelope
} from '@fortawesome/free-solid-svg-icons';
import './RefundPolicy.css';

const RefundPolicy: React.FC = () => {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div id="rp-page">
      <Helmet>
        <title>Refund &amp; Cancellation Policy — TypingHub</title>
        <meta name="description" content="Read the official Refund &amp; Cancellation Policy for TypingHub courses and services. Information on 7-day money-back guarantee, eligibility, and processing timelines." />
        <meta name="keywords" content="TypingHub refund policy, course cancellation, money back guarantee, typing test refunds" />
        <link rel="canonical" href="https://typinghub.in/refund-policy" />
        <meta property="og:title" content="Refund &amp; Cancellation Policy — TypingHub" />
        <meta property="og:description" content="Review the refund rules and cancellation policy for digital products on TypingHub." />
        <meta property="og:url" content="https://typinghub.in/refund-policy" />
        <meta property="og:image" content="https://typinghub.in/images/Main_LOGO.webp" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="TypingHub" />
      </Helmet>

      {/* Hero */}
      <section className="rp-hero">
        <div className="rp-hero-inner">
          <h1>Refund &amp; Cancellation Policy</h1>
          <p>Clear, transparent guidelines regarding refunds, course cancellations, and payment disputes at TypingHub.</p>
        </div>
      </section>

      {/* Content */}
      <div className="rp-content">
        <section className="rp-section">
          <div className="rp-section-header">
            <div className="rp-section-icon" style={{ background: '#1976d2' }}>
              <FontAwesomeIcon icon={faUndo} />
            </div>
            <h2 className="rp-section-title">Overview &amp; 7-Day Guarantee</h2>
          </div>
          <p className="rp-body-text">
            At TypingHub.in, we aim for complete student satisfaction with our typing courses and preparation tools. We offer a <strong>7-day money-back guarantee</strong> on paid course enrollments subject to the terms below.
          </p>
          <div className="rp-notice">
            <div className="rp-notice-header">
              <FontAwesomeIcon icon={faClock} className="rp-notice-icon" />
              <h4>7-Day Refund Window</h4>
            </div>
            <p>Refund requests must be submitted within 7 calendar days of your initial purchase date.</p>
          </div>
        </section>

        <section className="rp-section">
          <div className="rp-section-header">
            <div className="rp-section-icon" style={{ background: '#2e7d32' }}>
              <FontAwesomeIcon icon={faCheckCircle} />
            </div>
            <h2 className="rp-section-title">Eligibility for Refund</h2>
          </div>
          <p className="rp-body-text">You are eligible for a full or partial refund under the following conditions:</p>
          <ul className="rp-list">
            <li><FontAwesomeIcon icon={faCheckCircle} className="rp-list-icon" /> Request submitted within 7 days of course purchase.</li>
            <li><FontAwesomeIcon icon={faCheckCircle} className="rp-list-icon" /> Technical errors or payment gateway failures resulting in duplicate charges.</li>
            <li><FontAwesomeIcon icon={faCheckCircle} className="rp-list-icon" /> Platform unavailability preventing access to purchased materials for more than 48 hours.</li>
          </ul>
        </section>

        <section className="rp-section">
          <div className="rp-section-header">
            <div className="rp-section-icon" style={{ background: '#e65100' }}>
              <FontAwesomeIcon icon={faExclamationTriangle} />
            </div>
            <h2 className="rp-section-title">Non-Refundable Circumstances</h2>
          </div>
          <p className="rp-body-text">Refunds will NOT be granted if:</p>
          <ul className="rp-list">
            <li><FontAwesomeIcon icon={faCheckCircle} className="rp-list-icon" /> The refund request is submitted after 7 days from the purchase date.</li>
            <li><FontAwesomeIcon icon={faCheckCircle} className="rp-list-icon" /> More than 50% of course modules or practice levels have been completed.</li>
            <li><FontAwesomeIcon icon={faCheckCircle} className="rp-list-icon" /> Account suspension or termination due to violations of our <Link to="/terms-of-service" className="rp-link">Terms of Service</Link> (such as automated bot usage or account sharing).</li>
            <li><FontAwesomeIcon icon={faCheckCircle} className="rp-list-icon" /> Purchases made through third-party affiliate store links (e.g. Amazon, Flipkart, Meesho) — these are governed by the respective retailer&apos;s return policy.</li>
          </ul>
        </section>

        <section className="rp-section">
          <div className="rp-section-header">
            <div className="rp-section-icon" style={{ background: '#8e24aa' }}>
              <FontAwesomeIcon icon={faCreditCard} />
            </div>
            <h2 className="rp-section-title">Processing &amp; Timelines</h2>
          </div>
          <p className="rp-body-text">
            Once approved, refunds are credited directly back to your original payment method (Credit Card, Debit Card, Net Banking, or UPI). Processing times typically range from <strong>5 to 7 business days</strong> depending on your financial institution.
          </p>
        </section>

        <section className="rp-section">
          <div className="rp-section-header">
            <div className="rp-section-icon" style={{ background: '#1976d2' }}>
              <FontAwesomeIcon icon={faEnvelope} />
            </div>
            <h2 className="rp-section-title">How to Request a Refund</h2>
          </div>
          <p className="rp-body-text">To request a refund, please contact us with your Transaction ID and Registered Email:</p>
          <ul className="rp-list">
            <li><FontAwesomeIcon icon={faCheckCircle} className="rp-list-icon" /> Email: <a href="mailto:payments@typinghub.in" className="rp-link">payments@typinghub.in</a></li>
            <li><FontAwesomeIcon icon={faCheckCircle} className="rp-list-icon" /> Support Desk: <Link to="/contact-us" className="rp-link">Contact Us</Link></li>
            <li><FontAwesomeIcon icon={faCheckCircle} className="rp-list-icon" /> Telegram: <a href="https://t.me/TypingHubOfficial" target="_blank" rel="noopener noreferrer" className="rp-link">@TypingHubOfficial</a></li>
          </ul>
          <p className="rp-last-updated">Last Updated: July 20, 2026</p>
        </section>
      </div>
    </div>
  );
};

export default RefundPolicy;
