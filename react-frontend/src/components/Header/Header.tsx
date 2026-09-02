import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBars,
  faCog,
  faFileAlt,
  faGraduationCap,
  faHome,
  faKeyboard,
  faShoppingBag,
  faTimes
} from '@fortawesome/free-solid-svg-icons';

import './Header.css';

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

  const isActive = (path: string) => {
    const current = location.pathname;
    if (path === '/') {
      return current === '/';
    }
    if (path === '/typing-course') {
      return current.startsWith('/typing-course') || current.startsWith('/courses');
    }
    if (path === '/exam-wise-test') {
      return current.startsWith('/exam-wise-test') || current.startsWith('/exams');
    }
    if (path === '/live-typing-test') {
      return current.startsWith('/live-typing-test');
    }
    if (path === '/typing-test') {
      return current === '/typing-test' || (current.startsWith('/typing-test/') && !current.startsWith('/live-typing-test'));
    }
    if (path === '/create-test') {
      return current.startsWith('/create-test') || current.startsWith('/advanced');
    }
    if (path === '/typegear') {
      return current.startsWith('/typegear') || current.startsWith('/store');
    }
    return current.startsWith(path);
  };

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.mobile-menu-btn') && !target.closest('.nav-links')) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close menu on window resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 900) {
        setIsMenuOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <>
      <header>
        <nav>
          <div className="nav-brand">
            <Link to="/" className="brand-logo-lockup" title="TypingHub">
              <img 
                src="/images/Main_LOGO.webp" 
                alt="TypingHub" 
                width={60}
                height={60}
                fetchPriority="high"
                decoding="async"
                className="header-logo-img"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = target.src.replace('.webp', '.png');
                }}
              />
              <span className="brand-domain-link">
                <span className="b-typing">Typing</span>
                <span className="b-hub">Hub</span>
                <span className="b-in">.in</span>
              </span>
            </Link>
          </div>

          <button 
            className="mobile-menu-btn"
            onClick={toggleMenu}
            aria-label="Toggle menu"
            aria-expanded={isMenuOpen}
            type="button"
          >
            <FontAwesomeIcon 
              icon={isMenuOpen ? faTimes : faBars}
              className="hamburger-icon"
            />
          </button>

          <div className={`nav-links ${isMenuOpen ? 'active' : ''}`}> 
            <Link to="/" title="Home" className={isActive('/') ? 'active' : ''} onClick={() => setIsMenuOpen(false)}>
              <FontAwesomeIcon icon={faHome} className="nav-icon" />
              <span>Home</span>
            </Link>

            <Link to="/live-typing-test" className={`live-typing-test-btn ${isActive('/live-typing-test') ? 'active' : ''}`} onClick={() => setIsMenuOpen(false)}>
              <span className="live-badge" aria-label="Live">
                <span className="live-dot" aria-hidden="true"></span>
                LIVE
              </span>
              <span>Typing Test</span>
            </Link>

            <Link to="/typing-test" title="Take a Typing Test" className={isActive('/typing-test') ? 'active' : ''} onClick={() => setIsMenuOpen(false)}>
              <FontAwesomeIcon icon={faKeyboard} className="nav-icon" />
              <span>Typing Test</span>
            </Link>
          
            <Link to="/exam-wise-test" title="Exam Specific Tests" className={isActive('/exam-wise-test') ? 'active' : ''} onClick={() => setIsMenuOpen(false)}>
              <FontAwesomeIcon icon={faFileAlt} className="nav-icon" />
              <span>Exam Wise Test</span>
            </Link>
          
            <Link to="/create-test" title="Advanced Mode" className={isActive('/create-test') ? 'active' : ''} onClick={() => setIsMenuOpen(false)}>
              <FontAwesomeIcon icon={faCog} className="nav-icon" />
              <span>Advanced Mode</span>
            </Link>
          
            <Link to="/typing-course" title="Learn Typing" className={isActive('/typing-course') ? 'active' : ''} onClick={() => setIsMenuOpen(false)}>
              <FontAwesomeIcon icon={faGraduationCap} className="nav-icon" />
              <span>Typing Course</span>
            </Link>

            <Link to="/typegear" title="TypeGear Store" className={isActive('/typegear') ? 'active' : ''} onClick={() => setIsMenuOpen(false)}>
              <FontAwesomeIcon icon={faShoppingBag} className="nav-icon" />
              <span>TypeGear</span>
            </Link>
          </div>
        </nav>
      </header>
    </>
  );
};

export default Header;
