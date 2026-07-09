import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheckCircle, faExclamationTriangle } from '@fortawesome/free-solid-svg-icons';
import './TermsOfService.css';

const sidebarLinks = [
  { id: 'acceptance',    label: 'Acceptance of Terms' },
  { id: 'services',      label: 'Services' },
  { id: 'accounts',      label: 'User Accounts' },
  { id: 'conduct',       label: 'User Conduct' },
  { id: 'content',       label: 'Content' },
  { id: 'payments',      label: 'Payments' },
  { id: 'termination',   label: 'Termination' },
  { id: 'liability',     label: 'Liability' },
  { id: 'intellectual',  label: 'Intellectual Property' },
  { id: 'modifications', label: 'Modifications' },
];

const TermsOfService: React.FC = () => {
  const [activeSection, setActiveSection] = useState('acceptance');

  useEffect(() => {
    window.scrollTo(0, 0);
    const handleScroll = () => {
      let found = 'acceptance';
      for (const link of sidebarLinks) {
        const el = document.getElementById(link.id);
        if (el && el.getBoundingClientRect().top <= 120) found = link.id;
      }
      setActiveSection(found);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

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
      <div className="tos-hero">
        <div className="tos-hero-inner">
          <h1>Terms of Service</h1>
          <p>Please read these terms carefully before using TypingHub's services.</p>
        </div>
      </div>

      {/* Body */}
      <div className="tos-body">

        {/* Sidebar */}
        <aside className="tos-sidebar">
          <div className="tos-sidebar-card">
            <h2 className="tos-sidebar-title">Contents</h2>
            <ul className="tos-sidebar-list">
              {sidebarLinks.map(link => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    className={`tos-sidebar-link ${activeSection === link.id ? 'active' : ''}`}
                    onClick={e => { e.preventDefault(); scrollToSection(link.id); }}
                  >
                    <FontAwesomeIcon icon={faCheckCircle} className="tos-sidebar-icon" />
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Content */}
        <div className="tos-sections">

          <section id="acceptance" className="tos-section">
            <h2 className="tos-section-title">Acceptance of Terms</h2>
            <p className="tos-body-text">By accessing or using TypingHub.in, you agree to be bound by these Terms of Service and all applicable laws and regulations. If you do not agree with any of these terms, you are prohibited from using or accessing this site.</p>
            <div className="tos-notice">
              <div className="tos-notice-header">
                <FontAwesomeIcon icon={faExclamationTriangle} className="tos-notice-icon" />
                <h4>Important Notice</h4>
              </div>
              <p>These terms constitute a legally binding agreement between you and TypingHub.in. Please review them carefully before proceeding.</p>
            </div>
          </section>

          <section id="services" className="tos-section">
            <h2 className="tos-section-title">Services</h2>
            <h3 className="tos-sub-title">Service Description</h3>
            <ul className="tos-list">
              <li>Online typing tests and practice sessions</li>
              <li>Typing courses and tutorials</li>
              <li>Performance tracking and analytics</li>
              <li>Typing certificates upon completion</li>
            </ul>
            <h3 className="tos-sub-title">Service Availability</h3>
            <p className="tos-body-text">While we strive to provide uninterrupted service, we do not guarantee that:</p>
            <ul className="tos-list">
              <li>The service will be available at all times</li>
              <li>The service will be error-free</li>
              <li>Any defects will be corrected immediately</li>
            </ul>
            <div className="tos-notice">
              <div className="tos-notice-header">
                <FontAwesomeIcon icon={faExclamationTriangle} className="tos-notice-icon" />
                <h4>Service Modifications</h4>
              </div>
              <p>We reserve the right to modify, suspend, or discontinue any part of our services without prior notice.</p>
            </div>
          </section>

          <section id="accounts" className="tos-section">
            <h2 className="tos-section-title">User Accounts</h2>
            <h3 className="tos-sub-title">Account Creation</h3>
            <ul className="tos-list">
              <li>You must provide accurate and complete information</li>
              <li>You are responsible for maintaining account security</li>
              <li>You must be at least 13 years of age to create an account</li>
            </ul>
            <h3 className="tos-sub-title">Account Responsibilities</h3>
            <p className="tos-body-text">You are responsible for:</p>
            <ul className="tos-list">
              <li>All activities under your account</li>
              <li>Maintaining password confidentiality</li>
              <li>Updating your account information</li>
              <li>Reporting unauthorized access</li>
            </ul>
          </section>

          <section id="conduct" className="tos-section">
            <h2 className="tos-section-title">User Conduct</h2>
            <h3 className="tos-sub-title">Prohibited Activities</h3>
            <p className="tos-body-text">You agree not to:</p>
            <ul className="tos-list">
              <li>Use automated tools or bots</li>
              <li>Attempt to manipulate test results</li>
              <li>Share account credentials</li>
              <li>Violate any applicable laws</li>
              <li>Interfere with platform security</li>
            </ul>
            <div className="tos-notice">
              <div className="tos-notice-header">
                <FontAwesomeIcon icon={faExclamationTriangle} className="tos-notice-icon" />
                <h4>Zero Tolerance Policy</h4>
              </div>
              <p>Any violation of these conduct guidelines may result in immediate account termination.</p>
            </div>
          </section>

          <section id="content" className="tos-section">
            <h2 className="tos-section-title">Content</h2>
            <h3 className="tos-sub-title">Platform Content</h3>
            <ul className="tos-list">
              <li>Protected by intellectual property rights</li>
              <li>For personal, non-commercial use only</li>
              <li>Subject to change without notice</li>
            </ul>
            <h3 className="tos-sub-title">User-Generated Content</h3>
            <p className="tos-body-text">By submitting content to our platform, you:</p>
            <ul className="tos-list">
              <li>Grant us a license to use the content</li>
              <li>Warrant that you have necessary rights</li>
              <li>Accept responsibility for the content</li>
            </ul>
          </section>

          <section id="payments" className="tos-section">
            <h2 className="tos-section-title">Payments</h2>
            <h3 className="tos-sub-title">Pricing</h3>
            <ul className="tos-list">
              <li>All prices are in Indian Rupees (INR)</li>
              <li>Prices are subject to change</li>
              <li>Applicable taxes will be added</li>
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

          <section id="termination" className="tos-section">
            <h2 className="tos-section-title">Termination</h2>
            <h3 className="tos-sub-title">Account Termination</h3>
            <p className="tos-body-text">We may terminate or suspend your account if you:</p>
            <ul className="tos-list">
              <li>Violate these terms</li>
              <li>Provide false information</li>
              <li>Engage in prohibited activities</li>
              <li>Fail to pay required fees</li>
            </ul>
            <h3 className="tos-sub-title">Effect of Termination</h3>
            <p className="tos-body-text">Upon termination:</p>
            <ul className="tos-list">
              <li>Access to services will cease</li>
              <li>Unused credits may be forfeited</li>
              <li>Content may be deleted</li>
            </ul>
          </section>

          <section id="liability" className="tos-section">
            <h2 className="tos-section-title">Liability</h2>
            <h3 className="tos-sub-title">Limitation of Liability</h3>
            <ul className="tos-list">
              <li>Indirect or consequential damages</li>
              <li>Loss of data or profits</li>
              <li>Service interruptions</li>
              <li>Third-party actions</li>
            </ul>
            <div className="tos-notice">
              <div className="tos-notice-header">
                <FontAwesomeIcon icon={faExclamationTriangle} className="tos-notice-icon" />
                <h4>Disclaimer</h4>
              </div>
              <p>Our services are provided "as is" without any warranty, express or implied.</p>
            </div>
          </section>

          <section id="intellectual" className="tos-section">
            <h2 className="tos-section-title">Intellectual Property</h2>
            <h3 className="tos-sub-title">Ownership</h3>
            <ul className="tos-list">
              <li>Platform design and layout</li>
              <li>Content and materials</li>
              <li>Logos and trademarks</li>
              <li>Software and technology</li>
            </ul>
            <h3 className="tos-sub-title">Usage Rights</h3>
            <ul className="tos-list">
              <li>Access and use services</li>
              <li>Download permitted materials</li>
              <li>Print certificates earned</li>
            </ul>
          </section>

          <section id="modifications" className="tos-section">
            <h2 className="tos-section-title">Modifications to Terms</h2>
            <p className="tos-body-text">We reserve the right to modify these terms at any time. Changes will be effective immediately upon posting to the website.</p>
            <h3 className="tos-sub-title">Notification of Changes</h3>
            <ul className="tos-list">
              <li>Major changes will be announced via email</li>
              <li>Continued use implies acceptance</li>
              <li>Regular review is recommended</li>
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
    </div>
  );
};

export default TermsOfService;
