import React, { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faCheckCircle, 
  faExclamationTriangle,
  faFileContract,
  faCog,
  faUserCheck,
  faShieldAlt,
  faFileAlt,
  faCreditCard,
  faUserSlash,
  faExclamationCircle,
  faCopyright,
  faEdit
} from '@fortawesome/free-solid-svg-icons';
import './TermsOfService.css';

const TermsOfService: React.FC = () => {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div id="tos-page">
      <Helmet>
        <title>Terms of Service — TypingHub</title>
        <meta name="description" content="Review the Terms of Service for using TypingHub. Information on user accounts, platform usage, intellectual property, and guidelines." />
        <meta name="keywords" content="TypingHub terms of service, terms and conditions, platform guidelines" />
        <link rel="canonical" href="https://typinghub.in/terms-of-service" />
        <meta property="og:title" content="Terms of Service — TypingHub" />
        <meta property="og:description" content="Review the terms and conditions for using the TypingHub platform." />
        <meta property="og:url" content="https://typinghub.in/terms-of-service" />
        <meta property="og:image" content="https://typinghub.in/images/Main_LOGO.webp" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="TypingHub" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Terms of Service — TypingHub" />
        <meta name="twitter:description" content="Terms of service and user guidelines." />
        <meta name="twitter:image" content="https://typinghub.in/images/Main_LOGO.webp" />
      </Helmet>

      {/* Hero */}
      <section className="tos-hero">
        <div className="tos-hero-inner">
          <h1>Terms of Service</h1>
          <p>Please read these terms carefully before using TypingHub's services.</p>
        </div>
      </section>

      {/* Content */}
      <div className="tos-content">

          <section className="tos-section">
            <div className="tos-section-header">
              <div className="tos-section-icon" style={{ background: '#7c3aed' }}>
                <FontAwesomeIcon icon={faFileContract} />
              </div>
              <h2 className="tos-section-title">Acceptance of Terms</h2>
            </div>
            <p className="tos-body-text">By accessing or using TypingHub.in, you agree to be bound by these Terms of Service and all applicable laws and regulations. If you do not agree with any of these terms, you are prohibited from using or accessing this site.</p>
            <div className="tos-notice">
              <div className="tos-notice-header">
                <FontAwesomeIcon icon={faExclamationTriangle} className="tos-notice-icon" />
                <h4>Important Notice</h4>
              </div>
              <p>These terms constitute a legally binding agreement between you and TypingHub.in. Please review them carefully before proceeding.</p>
            </div>
          </section>

          <section className="tos-section">
            <div className="tos-section-header">
              <div className="tos-section-icon" style={{ background: '#2e7d32' }}>
                <FontAwesomeIcon icon={faCog} />
              </div>
              <h2 className="tos-section-title">Services</h2>
            </div>
            <h3 className="tos-sub-title">Service Description</h3>
            <ul className="tos-list">
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Online typing tests and practice sessions</li>
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Typing courses and tutorials</li>
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Performance tracking and analytics</li>
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Typing certificates upon completion</li>
            </ul>
            <h3 className="tos-sub-title">Service Availability</h3>
            <p className="tos-body-text">While we strive to provide uninterrupted service, we do not guarantee that:</p>
            <ul className="tos-list">
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> The service will be available at all times</li>
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> The service will be error-free</li>
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Any defects will be corrected immediately</li>
            </ul>
            <div className="tos-notice">
              <div className="tos-notice-header">
                <FontAwesomeIcon icon={faExclamationTriangle} className="tos-notice-icon" />
                <h4>Service Modifications</h4>
              </div>
              <p>We reserve the right to modify, suspend, or discontinue any part of our services without prior notice.</p>
            </div>
          </section>

          <section className="tos-section">
            <div className="tos-section-header">
              <div className="tos-section-icon" style={{ background: '#1976d2' }}>
                <FontAwesomeIcon icon={faUserCheck} />
              </div>
              <h2 className="tos-section-title">User Accounts</h2>
            </div>
            <h3 className="tos-sub-title">Account Creation</h3>
            <ul className="tos-list">
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> You must provide accurate and complete information</li>
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> You are responsible for maintaining account security</li>
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> You must be at least 13 years of age to create an account</li>
            </ul>
            <h3 className="tos-sub-title">Account Responsibilities</h3>
            <p className="tos-body-text">You are responsible for:</p>
            <ul className="tos-list">
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> All activities under your account</li>
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Maintaining password confidentiality</li>
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Updating your account information</li>
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Reporting unauthorized access</li>
            </ul>
          </section>

          <section className="tos-section">
            <div className="tos-section-header">
              <div className="tos-section-icon" style={{ background: '#e65100' }}>
                <FontAwesomeIcon icon={faShieldAlt} />
              </div>
              <h2 className="tos-section-title">User Conduct</h2>
            </div>
            <h3 className="tos-sub-title">Prohibited Activities</h3>
            <p className="tos-body-text">You agree not to:</p>
            <ul className="tos-list">
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Use automated tools or bots</li>
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Attempt to manipulate test results</li>
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Share account credentials</li>
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Violate any applicable laws</li>
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Interfere with platform security</li>
            </ul>
            <div className="tos-notice">
              <div className="tos-notice-header">
                <FontAwesomeIcon icon={faExclamationTriangle} className="tos-notice-icon" />
                <h4>Zero Tolerance Policy</h4>
              </div>
              <p>Any violation of these conduct guidelines may result in immediate account termination.</p>
            </div>
          </section>

          <section className="tos-section">
            <div className="tos-section-header">
              <div className="tos-section-icon" style={{ background: '#8e24aa' }}>
                <FontAwesomeIcon icon={faFileAlt} />
              </div>
              <h2 className="tos-section-title">Content</h2>
            </div>
            <h3 className="tos-sub-title">Platform Content</h3>
            <ul className="tos-list">
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Protected by intellectual property rights</li>
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> For personal, non-commercial use only</li>
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Subject to change without notice</li>
            </ul>
            <h3 className="tos-sub-title">User-Generated Content</h3>
            <p className="tos-body-text">By submitting content to our platform, you:</p>
            <ul className="tos-list">
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Grant us a license to use the content</li>
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Warrant that you have necessary rights</li>
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Accept responsibility for the content</li>
            </ul>
          </section>

          <section className="tos-section">
            <div className="tos-section-header">
              <div className="tos-section-icon" style={{ background: '#1976d2' }}>
                <FontAwesomeIcon icon={faCreditCard} />
              </div>
              <h2 className="tos-section-title">Payments</h2>
            </div>
            <h3 className="tos-sub-title">Pricing</h3>
            <ul className="tos-list">
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> All prices are in Indian Rupees (INR)</li>
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Prices are subject to change</li>
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Applicable taxes will be added</li>
            </ul>
            <h3 className="tos-sub-title">Refunds</h3>
            <div className="tos-notice">
              <div className="tos-notice-header">
                <FontAwesomeIcon icon={faExclamationTriangle} className="tos-notice-icon" />
                <h4>Refund Policy</h4>
              </div>
              <p>Refunds are processed according to our refund policy, available upon request. Generally, refunds are only provided for technical issues preventing service access.</p>
            </div>
          </section>

          <section className="tos-section">
            <div className="tos-section-header">
              <div className="tos-section-icon" style={{ background: '#d32f2f' }}>
                <FontAwesomeIcon icon={faUserSlash} />
              </div>
              <h2 className="tos-section-title">Termination</h2>
            </div>
            <h3 className="tos-sub-title">Account Termination</h3>
            <p className="tos-body-text">We may terminate or suspend your account if you:</p>
            <ul className="tos-list">
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Violate these terms</li>
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Provide false information</li>
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Engage in prohibited activities</li>
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Fail to pay required fees</li>
            </ul>
            <h3 className="tos-sub-title">Effect of Termination</h3>
            <p className="tos-body-text">Upon termination:</p>
            <ul className="tos-list">
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Access to services will cease</li>
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Unused credits may be forfeited</li>
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Content may be deleted</li>
            </ul>
          </section>

          <section className="tos-section">
            <div className="tos-section-header">
              <div className="tos-section-icon" style={{ background: '#2e7d32' }}>
                <FontAwesomeIcon icon={faExclamationCircle} />
              </div>
              <h2 className="tos-section-title">Liability</h2>
            </div>
            <h3 className="tos-sub-title">Limitation of Liability</h3>
            <ul className="tos-list">
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Indirect or consequential damages</li>
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Loss of data or profits</li>
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Service interruptions</li>
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Third-party actions</li>
            </ul>
            <div className="tos-notice">
              <div className="tos-notice-header">
                <FontAwesomeIcon icon={faExclamationTriangle} className="tos-notice-icon" />
                <h4>Disclaimer</h4>
              </div>
              <p>Our services are provided "as is" without any warranty, express or implied.</p>
            </div>
          </section>

          <section className="tos-section">
            <div className="tos-section-header">
              <div className="tos-section-icon" style={{ background: '#7c3aed' }}>
                <FontAwesomeIcon icon={faCopyright} />
              </div>
              <h2 className="tos-section-title">Intellectual Property</h2>
            </div>
            <h3 className="tos-sub-title">Ownership</h3>
            <ul className="tos-list">
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Platform design and layout</li>
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Content and materials</li>
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Logos and trademarks</li>
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Software and technology</li>
            </ul>
            <h3 className="tos-sub-title">Usage Rights</h3>
            <ul className="tos-list">
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Access and use services</li>
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Download permitted materials</li>
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Print certificates earned</li>
            </ul>
          </section>

          <section className="tos-section">
            <div className="tos-section-header">
              <div className="tos-section-icon" style={{ background: '#e65100' }}>
                <FontAwesomeIcon icon={faEdit} />
              </div>
              <h2 className="tos-section-title">Modifications to Terms</h2>
            </div>
            <p className="tos-body-text">We reserve the right to modify these terms at any time. Changes will be effective immediately upon posting to the website.</p>
            <h3 className="tos-sub-title">Notification of Changes</h3>
            <ul className="tos-list">
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Major changes will be announced via email</li>
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Continued use implies acceptance</li>
              <li><FontAwesomeIcon icon={faCheckCircle} className="tos-list-icon" /> Regular review is recommended</li>
            </ul>
            <div className="tos-notice">
              <div className="tos-notice-header">
                <FontAwesomeIcon icon={faExclamationTriangle} className="tos-notice-icon" />
                <h4>Your Responsibility</h4>
              </div>
              <p>It is your responsibility to review these terms periodically for changes.</p>
            </div>
            <p className="tos-last-updated">Last Updated: March 15, 2024</p>
          </section>

        </div>
    </div>
  );
};

export default TermsOfService;
