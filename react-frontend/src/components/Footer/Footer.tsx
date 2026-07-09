import React from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faWhatsapp, faInstagram, faTwitter, faYoutube, faTelegram } from '@fortawesome/free-brands-svg-icons';

import './Footer.css';

const Footer: React.FC = () => {
  return (
    <footer>
      <div className="footer-container">
        <div className="footer-section logo-section">
          <a
            href="https://typinghub.in"
            target="_blank"
            rel="noopener noreferrer"
            className="logo-link"
            aria-label="TypingHub homepage"
          >
            <img 
              src="/images/Main_LOGO.webp" 
              alt="TypingHub Logo"
              width={70}
              height={70}
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = target.src.replace('.webp', '.png');
              }}
            />
          </a>
          <div className="brand-text">
            <a 
              href="https://typinghub.in" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="domain-link"
            >
              TypingHub.in
            </a>
            <div className="brand-subtitle">
              Typing Practice Portal
              <span className="brand-subtitle-sep" aria-hidden="true"> • </span>
              टाइपिंग अभ्यास पोर्टल
            </div>
          </div>
        </div>
        
        <div className="footer-section legal-section">
          <h3>Legal</h3>
          <div className="link-container">
            <Link to="/about-us">About Us</Link>
            <Link to="/declaration">Declaration</Link>
            <Link to="/terms-of-service">Terms of Service</Link>
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/contact-us">Contact Us</Link>
            <Link to="/blog">Blog</Link>
            <Link to="/faqs">FAQs</Link>
          </div>
        </div>

        <div className="footer-section links-section">
          <h3>Quick Links</h3>
          <div className="link-container">
            <Link to="/typing-test">Typing Test</Link>
            <Link to="/live-typing-test">Live Typing Test</Link>
            <Link to="/exam-wise-test">Exam Wise Test</Link>
            <Link to="/create-test">Create Own Test</Link>
            <Link to="/typing-course">Typing Course</Link>
            <Link to="/typing-essential">Typing Essential</Link>
          </div>
        </div>

        <div className="footer-section social-section">
          <h3>Social Contacts</h3>
          <div className="link-container">
            <p>Connect for Exams & Typing Updates</p>
            <div className="social-icons">
              <a href= "https://whatsapp.com/channel/0029VbB5BgZIHphQNvybGU3V/?hl=en" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
                <FontAwesomeIcon icon={faWhatsapp} className="social-icon whatsapp" />
              </a>
              <a href="https://www.instagram.com/typinghub.in/?hl=en" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                <FontAwesomeIcon icon={faInstagram} className="social-icon instagram" />
              </a>
              <a href="https://x.com/typinghub?t=iMSzEgwq3aHVyKXyYtZ6NA&s=09" target="_blank" rel="noopener noreferrer" aria-label="Twitter">
                <FontAwesomeIcon icon={faTwitter} className="social-icon twitter" />
              </a>
              <a href="https://www.youtube.com/@TypingHub-TypingPracticeforSSC" target="_blank" rel="noopener noreferrer" aria-label="YouTube">
                <FontAwesomeIcon icon={faYoutube} className="social-icon youtube" />
              </a>
              <a href="https://t.me/TypingHubOfficial"  target="_blank" rel="noopener noreferrer" aria-label="Telegram">
                <FontAwesomeIcon icon={faTelegram} className="social-icon telegram" />
              </a>
            </div>
            <p className="email">
              <a href="mailto:Contact@TypingHub.in">Contact@TypingHub.in</a>
            </p>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <p className="footer-disclaimer">
          यह एक निजी अभ्यास प्लेटफ़ॉर्म है, किसी सरकारी संस्था से संबद्ध नहीं है।
        </p>
        <p className="copyright">Copyright © 2025 TypingHub.in. All Rights Reserved.</p>
      </div>
    </footer>
  );
};

export default Footer; 