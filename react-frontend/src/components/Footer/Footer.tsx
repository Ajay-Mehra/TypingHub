import React from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faWhatsapp, faInstagram, faYoutube, faTelegram } from '@fortawesome/free-brands-svg-icons';

import './Footer.css';

const Footer: React.FC = () => {
  return (
    <footer id="site-footer">
      <div className="footer-container">
        {/* Column 1: Brand Info & Badges */}
        <div className="footer-section logo-section">
          <div className="logo-brand-header">
            <Link
              to="/"
              className="logo-link"
              aria-label="TypingHub homepage"
            >
              <img 
                src="/images/Main_LOGO.webp" 
                alt="TypingHub"
                width={60}
                height={60}
                loading="lazy"
                decoding="async"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = target.src.replace('.webp', '.png');
                }}
              />
            </Link>
            <div className="brand-text">
              <Link to="/" className="domain-link">
                <span className="f-typing">Typing</span>
                <span className="f-hub">Hub</span>
                <span className="f-in">.in</span>
              </Link>
              <div className="brand-subtitle">
                Typing Practice Portal
                <span className="brand-subtitle-sep" aria-hidden="true"> • </span>
                टाइपिंग अभ्यास पोर्टल
              </div>
            </div>
          </div>
          <p className="brand-desc">
            Independent typing practice for government exams. Practice SSC CGL, CHSL, RRB NTPC, Police, and Court typing tests with exam-pattern interfaces and instant speed evaluation.
          </p>
          <div className="feature-badges">
            <span className="badge-pill"><span className="badge-check">✓</span> Free Practice</span>
            <span className="badge-pill"><span className="badge-check">✓</span> Real Exam Interface</span>
            <span className="badge-pill"><span className="badge-check">✓</span> English &amp; Hindi</span>
          </div>
        </div>

        {/* Column 2: Quick Links */}
        <div className="footer-section links-section">
          <h3><span className="title-bar">|</span> QUICK LINKS</h3>
          <div className="link-container">
            <Link to="/"><span className="link-arrow">›</span> Home</Link>
            <Link to="/typing-test"><span className="link-arrow">›</span> Free Typing Test</Link>
            <Link to="/hindi-typing-test"><span className="link-arrow">›</span> Hindi Typing Test</Link>
            <Link to="/live-typing-test"><span className="link-arrow">›</span> Live Typing Test</Link>
            <Link to="/exam-wise-test"><span className="link-arrow">›</span> Exam Wise Test</Link>
            <Link to="/create-test"><span className="link-arrow">›</span> AI Custom Test</Link>
            <Link to="/typing-course"><span className="link-arrow">›</span> Government Exam Typing Course</Link>
            <Link to="/courses/complete-typing-course"><span className="link-arrow">›</span> Complete Typing Course</Link>
            <Link to="/user/dashboard" rel="nofollow"><span className="link-arrow">›</span> Candidate Dashboard</Link>
            <Link to="/certificate-verification"><span className="link-arrow">›</span> Verify Certificate</Link>
            <Link to="/typegear"><span className="link-arrow">›</span> TypeGear Store</Link>
            <Link to="/blog"><span className="link-arrow">›</span> Blog</Link>
          </div>
        </div>

        {/* Column 3: Popular Exams */}
        <div className="footer-section exams-section">
          <h3><span className="title-bar">|</span> POPULAR EXAMS</h3>
          <div className="link-container">
            <Link to="/ssc-cgl-test"><span className="link-arrow">›</span> SSC CGL DEST Test</Link>
            <Link to="/ssc-chsl-test"><span className="link-arrow">›</span> SSC CHSL Test</Link>
            <Link to="/rrb-ntpc-test"><span className="link-arrow">›</span> RRB NTPC Typing Test</Link>
            <Link to="/up-police-test"><span className="link-arrow">›</span> UP Police Typing</Link>
            <Link to="/mp-cpct-test"><span className="link-arrow">›</span> MP CPCT Typing Test</Link>
            <Link to="/bssc-inter-level-test"><span className="link-arrow">›</span> BSSC Inter Level Test</Link>
            <Link to="/supreme-court-jca-test"><span className="link-arrow">›</span> Supreme Court JCA</Link>
            <Link to="/kruti-dev-typing-test"><span className="link-arrow">›</span> Kruti Dev Typing Test</Link>
            <Link to="/mangal-typing-test"><span className="link-arrow">›</span> Mangal Typing Test</Link>
            <Link to="/10-minute-typing-test"><span className="link-arrow">›</span> 10 Minute Typing Test</Link>
          </div>
        </div>

        {/* Column 4: Important Links */}
        <div className="footer-section legal-section">
          <h3><span className="title-bar">|</span> IMPORTANT LINKS</h3>
          <div className="link-container">
            <Link to="/about-us"><span className="link-arrow">›</span> About Us</Link>
            <Link to="/declaration"><span className="link-arrow">›</span> Declaration</Link>
            <Link to="/terms-of-service"><span className="link-arrow">›</span> Terms of Service</Link>
            <Link to="/privacy-policy"><span className="link-arrow">›</span> Privacy Policy</Link>
            <Link to="/refund-policy"><span className="link-arrow">›</span> Refund Policy</Link>
            <Link to="/contact-us"><span className="link-arrow">›</span> Contact Us</Link>
            <Link to="/partners"><span className="link-arrow">›</span> Become a Partner</Link>
            <Link to="/affiliate/dashboard" rel="nofollow"><span className="link-arrow">›</span> Partner Dashboard</Link>
            <Link to="/support"><span className="link-arrow">›</span> Support TypingHub</Link>
            <Link to="/faq"><span className="link-arrow">›</span> FAQs</Link>
            <Link to="/photo-credits" rel="nofollow"><span className="link-arrow">›</span> Photo Credits</Link>
          </div>
        </div>

        {/* Column 5: Connect With Us (To the right of Important Links) */}
        <div className="footer-section social-section">
          <h3><span className="title-bar">|</span> CONNECT WITH US</h3>
          <div className="social-content">
            <p className="social-subtext">Follow us for updates &amp; notifications:</p>
            <div className="social-icons">
              <a href="https://whatsapp.com/channel/0029VbB5BgZIHphQNvybGU3V/?hl=en" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
                <FontAwesomeIcon icon={faWhatsapp} className="social-icon whatsapp" />
              </a>
              <a href="https://www.instagram.com/typinghub.in/?hl=en" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                <FontAwesomeIcon icon={faInstagram} className="social-icon instagram" />
              </a>
              <a href="https://www.youtube.com/@TypingHub-TypingPracticeforSSC" target="_blank" rel="noopener noreferrer" aria-label="YouTube">
                <FontAwesomeIcon icon={faYoutube} className="social-icon youtube" />
              </a>
              <a href="https://t.me/TypingHubOfficial" target="_blank" rel="noopener noreferrer" aria-label="Telegram">
                <FontAwesomeIcon icon={faTelegram} className="social-icon telegram" />
              </a>
            </div>
            <p className="email">
              <span className="email-label">Support Email:</span>
              <a href="mailto:support@typinghub.in">support@typinghub.in</a>
            </p>
          </div>
        </div>
      </div>

      {/* Footer Bottom Bar */}
      <div className="footer-bottom">
        <p className="footer-disclaimer" data-nosnippet="">
          <strong>Disclaimer:</strong> TypingHub is an independent practice platform, not affiliated with any government body. Check official exam notifications for final rules.
        </p>
        <p className="copyright">© 2026 TypingHub.in — All Rights Reserved</p>
      </div>
    </footer>
  );
};

export default Footer;
