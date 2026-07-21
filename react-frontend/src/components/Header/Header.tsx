import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { icons } from '../../utils/fontAwesomeIcons';

import './Header.css';

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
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
            <a 
              href="https://typinghub.in" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="logo-link"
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
            <a 
              href="https://typinghub.in" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="domain-link"
            >
              TypingHub
            </a>
          </div>

          <button 
            className="mobile-menu-btn"
            onClick={toggleMenu}
            aria-label="Toggle menu"
            aria-expanded={isMenuOpen}
            type="button"
          >
            <FontAwesomeIcon 
              icon={isMenuOpen ? icons.faTimes : icons.faBars} 
              className="hamburger-icon"
            />
          </button>

          <div className={`nav-links ${isMenuOpen ? 'active' : ''}`}> 
            <Link to="/" title="Home" className={isActive('/') ? 'active' : ''} onClick={() => setIsMenuOpen(false)}>
              <FontAwesomeIcon icon={icons.faHome} className="nav-icon" />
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
              <FontAwesomeIcon icon={icons.faKeyboard} className="nav-icon" />
              <span>Typing Test</span>
            </Link>
          
            <Link to="/exam-wise-test" title="Exam Specific Tests" className={isActive('/exam-wise-test') ? 'active' : ''} onClick={() => setIsMenuOpen(false)}>
              <FontAwesomeIcon icon={icons.faFileAlt} className="nav-icon" />
              <span>Exam Wise Test</span>
            </Link>
          
            <Link to="/create-test" title="Advanced Mode" className={isActive('/create-test') ? 'active' : ''} onClick={() => setIsMenuOpen(false)}>
              <FontAwesomeIcon icon={icons.faCog} className="nav-icon" />
              <span>Advanced Mode</span>
            </Link>
          
            <Link to="/typing-course" title="Learn Typing" className={isActive('/typing-course') ? 'active' : ''} onClick={() => setIsMenuOpen(false)}>
              <FontAwesomeIcon icon={icons.faGraduationCap} className="nav-icon" />
              <span>Typing Course</span>
            </Link>

            <Link to="/products" title="TypeGear Store" className={isActive('/products') ? 'active' : ''} onClick={() => setIsMenuOpen(false)}>
              <FontAwesomeIcon icon={icons.faShoppingBag} className="nav-icon" />
              <span>TypeGear</span>
            </Link>
          </div>
        </nav>
      </header>
    </>
  );
};

export default Header; 