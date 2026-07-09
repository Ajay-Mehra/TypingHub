import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheckCircle, faUserShield, faEnvelope, faExclamationTriangle } from '@fortawesome/free-solid-svg-icons';
import { Link } from 'react-router-dom';
import './PrivacyPolicy.css';

const sidebarLinks = [
  { id: 'overview',    label: 'Overview' },
  { id: 'collection',  label: 'Information Collection' },
  { id: 'usage',       label: 'Information Usage' },
  { id: 'sharing',     label: 'Information Sharing' },
  { id: 'security',    label: 'Data Security' },
  { id: 'cookies',     label: 'Cookies & Tracking' },
  { id: 'advertising', label: 'Advertising (AdSense)' },
  { id: 'rights',      label: 'Your Rights' },
  { id: 'children',    label: "Children's Privacy" },
  { id: 'changes',     label: 'Policy Changes' },
  { id: 'contact',     label: 'Contact Us' },
];

const PrivacyPolicy: React.FC = () => {
  const [activeSection, setActiveSection] = useState('overview');

  useEffect(() => {
    window.scrollTo(0, 0);
    const handleScroll = () => {
      let found = 'overview';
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
    <div id="pp-page">
      <Helmet>
        <title>Privacy Policy — TypingHub</title>
        <meta name="description" content="Read the Privacy Policy of TypingHub. Learn how we collect, use, protect, and handle your personal data when using our typing practice platform." />
        <meta name="keywords" content="TypingHub privacy policy, privacy policy typing test, data protection, user privacy" />
        <link rel="canonical" href="https://typinghub.in/privacy-policy" />
        <meta property="og:title" content="Privacy Policy — TypingHub" />
        <meta property="og:description" content="Learn how we protect and handle your personal information at TypingHub." />
        <meta property="og:url" content="https://typinghub.in/privacy-policy" />
        <meta property="og:image" content="https://typinghub.in/images/Main_LOGO.webp" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="TypingHub" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Privacy Policy — TypingHub" />
        <meta name="twitter:description" content="Learn how we protect your privacy." />
        <meta name="twitter:image" content="https://typinghub.in/images/Main_LOGO.webp" />
      </Helmet>

      {/* Hero */}
      <div className="pp-hero">
        <div className="pp-hero-inner">
          <h1>Privacy Policy</h1>
          <p>Learn how we collect, use, and protect your personal information at TypingHub.</p>
        </div>
      </div>

      {/* Body */}
      <div className="pp-body">

        {/* Sidebar */}
        <aside className="pp-sidebar">
          <div className="pp-sidebar-card">
            <h2 className="pp-sidebar-title">Contents</h2>
            <ul className="pp-sidebar-list">
              {sidebarLinks.map(link => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    className={`pp-sidebar-link ${activeSection === link.id ? 'active' : ''}`}
                    onClick={e => { e.preventDefault(); scrollToSection(link.id); }}
                  >
                    <FontAwesomeIcon icon={faCheckCircle} className="pp-sidebar-icon" />
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Sections */}
        <div className="pp-sections">

          <section id="overview" className="pp-section">
            <h2 className="pp-section-title">Overview</h2>
            <p className="pp-body-text">At TypingHub.in, we take your privacy seriously. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website or use our services.</p>
            <h3 className="pp-sub-title">Scope</h3>
            <p className="pp-body-text">This policy applies to all information collected through:</p>
            <ul className="pp-list">
              <li>Our website (typinghub.in)</li>
              <li>Our typing tests and courses</li>
              <li>User accounts and profiles</li>
              <li>Customer support interactions</li>
            </ul>
            <div className="pp-notice">
              <div className="pp-notice-header">
                <FontAwesomeIcon icon={faExclamationTriangle} className="pp-notice-icon" />
                <h4>Your Consent</h4>
              </div>
              <p>By using our services, you consent to the collection and use of information in accordance with this policy.</p>
            </div>
          </section>

          <section id="collection" className="pp-section">
            <h2 className="pp-section-title">Information Collection</h2>
            <h3 className="pp-sub-title">Personal Information</h3>
            <p className="pp-body-text">We collect the following types of personal information:</p>
            <ul className="pp-list">
              <li>Name and email address</li>
              <li>Account credentials</li>
              <li>Profile information</li>
              <li>Payment details (for premium services)</li>
            </ul>
            <h3 className="pp-sub-title">Usage Data</h3>
            <p className="pp-body-text">We automatically collect:</p>
            <ul className="pp-list">
              <li>Typing test results and statistics</li>
              <li>Course progress and performance</li>
              <li>Device and browser information</li>
              <li>IP address and location data</li>
            </ul>
            <div className="pp-notice">
              <div className="pp-notice-header">
                <FontAwesomeIcon icon={faExclamationTriangle} className="pp-notice-icon" />
                <h4>Data Minimization</h4>
              </div>
              <p>We only collect information that is necessary to provide and improve our services.</p>
            </div>
          </section>

          <section id="usage" className="pp-section">
            <h2 className="pp-section-title">Information Usage</h2>
            <h3 className="pp-sub-title">Primary Uses</h3>
            <p className="pp-body-text">We use your information to:</p>
            <ul className="pp-list">
              <li>Provide and maintain our services</li>
              <li>Track your typing progress</li>
              <li>Generate certificates</li>
              <li>Process payments</li>
              <li>Send important notifications</li>
            </ul>
            <h3 className="pp-sub-title">Secondary Uses</h3>
            <p className="pp-body-text">Additional uses include:</p>
            <ul className="pp-list">
              <li>Improving our services</li>
              <li>Analyzing user behavior</li>
              <li>Personalizing content</li>
              <li>Preventing fraud</li>
            </ul>
            <div className="pp-notice">
              <div className="pp-notice-header">
                <FontAwesomeIcon icon={faEnvelope} className="pp-notice-icon pp-notice-icon--blue" />
                <h4>Marketing Communications</h4>
              </div>
              <p>You can opt out of marketing emails at any time through your account settings or by clicking the unsubscribe link in our emails.</p>
            </div>
          </section>

          <section id="sharing" className="pp-section">
            <h2 className="pp-section-title">Information Sharing</h2>
            <h3 className="pp-sub-title">Third-Party Service Providers</h3>
            <p className="pp-body-text">We may share information with:</p>
            <ul className="pp-list">
              <li>Payment processors</li>
              <li>Analytics providers (e.g. Google Analytics)</li>
              <li>Advertising partners (e.g. Google AdSense)</li>
              <li>Cloud storage services</li>
              <li>Customer support tools</li>
            </ul>
            <h3 className="pp-sub-title">Legal Requirements</h3>
            <p className="pp-body-text">We may disclose information:</p>
            <ul className="pp-list">
              <li>To comply with laws</li>
              <li>To respond to legal requests</li>
              <li>To protect our rights</li>
              <li>In emergency situations</li>
            </ul>
            <div className="pp-notice">
              <div className="pp-notice-header">
                <FontAwesomeIcon icon={faUserShield} className="pp-notice-icon pp-notice-icon--purple" />
                <h4>Data Protection</h4>
              </div>
              <p>We require all third-party service providers to respect the security of your personal data and treat it in accordance with applicable laws.</p>
            </div>
          </section>

          <section id="security" className="pp-section">
            <h2 className="pp-section-title">Data Security</h2>
            <h3 className="pp-sub-title">Security Measures</h3>
            <p className="pp-body-text">We implement various security measures:</p>
            <ul className="pp-list">
              <li>SSL/TLS encryption</li>
              <li>Secure data storage</li>
              <li>Regular security audits</li>
              <li>Access controls</li>
            </ul>
            <h3 className="pp-sub-title">Data Retention</h3>
            <p className="pp-body-text">We retain your information:</p>
            <ul className="pp-list">
              <li>As long as your account is active</li>
              <li>As needed to provide services</li>
              <li>As required by law</li>
            </ul>
            <div className="pp-notice">
              <div className="pp-notice-header">
                <FontAwesomeIcon icon={faExclamationTriangle} className="pp-notice-icon" />
                <h4>Security Notice</h4>
              </div>
              <p>While we implement strong security measures, no method of transmission over the internet is 100% secure.</p>
            </div>
          </section>

          <section id="cookies" className="pp-section">
            <h2 className="pp-section-title">Cookies &amp; Tracking</h2>
            <h3 className="pp-sub-title">Cookie Usage</h3>
            <p className="pp-body-text">We use cookies for:</p>
            <ul className="pp-list">
              <li>Authentication and session management</li>
              <li>Remembering your preferences</li>
              <li>Analytics and performance monitoring</li>
              <li>Advertising and ad personalization (Google AdSense)</li>
            </ul>
            <h3 className="pp-sub-title">Cookie Control</h3>
            <p className="pp-body-text">You can control cookies through:</p>
            <ul className="pp-list">
              <li>Our cookie consent banner (Accept / Decline)</li>
              <li>Your browser settings</li>
              <li>
                <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer" className="pp-link">
                  Google Ads Settings
                </a>
              </li>
              <li>
                <a href="https://optout.aboutads.info/" target="_blank" rel="noopener noreferrer" className="pp-link">
                  Digital Advertising Alliance opt-out
                </a>
              </li>
            </ul>
            <div className="pp-notice">
              <div className="pp-notice-header">
                <FontAwesomeIcon icon={faExclamationTriangle} className="pp-notice-icon" />
                <h4>Cookie Notice</h4>
              </div>
              <p>Non-essential cookies and ad scripts load only after you click Accept on our cookie banner. If you decline, ads and related tracking scripts will not load.</p>
            </div>
          </section>

          <section id="advertising" className="pp-section">
            <h2 className="pp-section-title">Advertising (Google AdSense)</h2>
            <p className="pp-body-text">
              TypingHub.in uses <strong>Google AdSense</strong> to display advertisements. Google and its partners may use cookies
              and similar technologies to serve ads based on your visits to this and other websites.
            </p>
            <h3 className="pp-sub-title">What Google May Collect</h3>
            <ul className="pp-list">
              <li>Browser type, device, and general location</li>
              <li>Pages visited and interactions with ads</li>
              <li>Ad performance and delivery data</li>
            </ul>
            <h3 className="pp-sub-title">Your Choices</h3>
            <p className="pp-body-text">You can manage or opt out of personalized advertising by visiting:</p>
            <ul className="pp-list">
              <li>
                <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer" className="pp-link">
                  Google Ad Settings
                </a>
              </li>
              <li>
                <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="pp-link">
                  Google Privacy Policy
                </a>
              </li>
              <li>
                <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer" className="pp-link">
                  How Google uses data from partner sites
                </a>
              </li>
            </ul>
            <div className="pp-notice">
              <div className="pp-notice-header">
                <FontAwesomeIcon icon={faUserShield} className="pp-notice-icon pp-notice-icon--purple" />
                <h4>Third-Party Disclaimer</h4>
              </div>
              <p>Google is a third-party vendor. We do not control the ads shown or the data Google collects. Please review Google&apos;s policies for more details.</p>
            </div>
          </section>

          <section id="rights" className="pp-section">
            <h2 className="pp-section-title">Your Rights</h2>
            <h3 className="pp-sub-title">Data Rights</h3>
            <p className="pp-body-text">You have the right to:</p>
            <ul className="pp-list">
              <li>Access your personal data</li>
              <li>Correct inaccurate data</li>
              <li>Request data deletion</li>
              <li>Restrict processing</li>
              <li>Data portability</li>
            </ul>
            <h3 className="pp-sub-title">Exercise Your Rights</h3>
            <p className="pp-body-text">To exercise these rights:</p>
            <ul className="pp-list">
              <li>Use account settings</li>
              <li>Contact our support team</li>
              <li>Submit a formal request</li>
            </ul>
            <div className="pp-notice">
              <div className="pp-notice-header">
                <FontAwesomeIcon icon={faEnvelope} className="pp-notice-icon pp-notice-icon--blue" />
                <h4>Response Time</h4>
              </div>
              <p>We will respond to all legitimate data rights requests within 30 days.</p>
            </div>
          </section>

          <section id="children" className="pp-section">
            <h2 className="pp-section-title">Children's Privacy</h2>
            <p className="pp-body-text">Our services are not intended for children under 12 years of age. We do not knowingly collect personal information from children under 12.</p>
            <h3 className="pp-sub-title">Age Restrictions</h3>
            <ul className="pp-list">
              <li>Users must be 12+ to create an account</li>
              <li>Special protections for young users</li>
            </ul>
            <div className="pp-notice">
              <div className="pp-notice-header">
                <FontAwesomeIcon icon={faUserShield} className="pp-notice-icon" />
                <h4>Parental Rights</h4>
              </div>
              <p>Parents can review, delete, or refuse further collection of their child's information by contacting us.</p>
            </div>
          </section>

          <section id="changes" className="pp-section">
            <h2 className="pp-section-title">Policy Changes</h2>
            <p className="pp-body-text">We may update this privacy policy from time to time. We will notify you of any changes by:</p>
            <ul className="pp-list">
              <li>Posting the new policy on this page</li>
              <li>Updating the "Last Updated" date</li>
              <li>Sending an email notification</li>
            </ul>
            <div className="pp-notice">
              <div className="pp-notice-header">
                <FontAwesomeIcon icon={faExclamationTriangle} className="pp-notice-icon" />
                <h4>Review Changes</h4>
              </div>
              <p>We encourage you to review this policy periodically for any changes.</p>
            </div>
          </section>

          <section id="contact" className="pp-section">
            <h2 className="pp-section-title">Contact Us</h2>
            <p className="pp-body-text">If you have any questions about this Privacy Policy, please contact us:</p>
            <ul className="pp-list">
              <li>Contact page: <Link to="/contact-us" className="pp-link">Contact Us</Link></li>
              <li>Telegram: <a href="https://t.me/TypingHubOfficial" target="_blank" rel="noopener noreferrer" className="pp-link">@TypingHubOfficial</a></li>
              <li>Instagram: <a href="https://www.instagram.com/typinghub.in/" target="_blank" rel="noopener noreferrer" className="pp-link">@typinghub.in</a></li>
            </ul>
            <div className="pp-notice">
              <div className="pp-notice-header">
                <FontAwesomeIcon icon={faUserShield} className="pp-notice-icon" />
                <h4>Privacy Requests</h4>
              </div>
              <p>For privacy-related questions or data requests, message us on Telegram or use the contact form on our Contact Us page.</p>
            </div>
            <p className="pp-last-updated">Last Updated: June 11, 2026</p>
          </section>

        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
