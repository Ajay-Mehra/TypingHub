import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBars,
  faChevronDown,
  faDesktop,
  faFileAlt,
  faGraduationCap,
  faHome,
  faKeyboard,
  faShoppingBag,
  faBook,
  faTimes,
  faWandMagicSparkles
} from '@fortawesome/free-solid-svg-icons';
import { faTelegram } from '@fortawesome/free-brands-svg-icons';

import './Header.css';

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  // Exam Wise Test ▾ submenu (desktop). Hover opens it with CSS; this state
  // is for the caret button and keyboard users.
  const [isExamMenuOpen, setIsExamMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const location = useLocation();

  const isActive = (path: string) => {
    const current = location.pathname;

    // 1. Home
    if (path === '/') {
      return current === '/';
    }

    // 2. LIVE Typing Test & Competitions
    if (path === '/live-typing-test') {
      return (
        current === '/live-typing-test' ||
        current.startsWith('/live-exam') ||
        current.startsWith('/competition')
      );
    }

    // 3. Exam Wise Test (matches /exam-wise-test and all 26+ specific exam tests like /ssc-cgl-test, /delhi-police-hcm-test, etc.)
    if (path === '/exam-wise-test') {
      if (current === '/exam-wise-test' || current.startsWith('/exam-wise-test/') || current.startsWith('/exams') || current === '/exam-day-simulation') {
        return true;
      }
      // Any specific government exam test ending with -test, except /create-test, /typing-test, and /live-typing-test
      if (
        current.endsWith('-test') &&
        current !== '/typing-test' &&
        current !== '/live-typing-test' &&
        !current.startsWith('/create-test')
      ) {
        return true;
      }
      return false;
    }

    // 4. Typing Test (General Typing Practice)
    if (path === '/typing-test') {
      return (
        current === '/typing-test' ||
        current.startsWith('/typing-test/') ||
        current === '/typing-engine-practice' ||
        current === '/typing-level-practice'
      );
    }

    // 5. AI Custom Test (Create Custom Test)
    if (path === '/create-test') {
      return (
        current === '/create-test' ||
        current.startsWith('/create-test/') ||
        current.startsWith('/advanced')
      );
    }

    // 6. Typing Course (Catalog, Courses, Level runner, and User Dashboard)
    if (path === '/typing-course') {
      return (
        current === '/typing-course' ||
        current.startsWith('/typing-course/') ||
        current.startsWith('/courses') ||
        current.startsWith('/user')
      );
    }

    // 7. TypeGear (Store & Products)
    if (path === '/typegear') {
      return (
        current === '/typegear' ||
        current.startsWith('/typegear/') ||
        current.startsWith('/products') ||
        current.startsWith('/product') ||
        current.startsWith('/typing-essential') ||
        current.startsWith('/store')
      );
    }

    // 8. Blog (index and articles)
    if (path === '/blog') {
      return current === '/blog' || current.startsWith('/blog/');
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
      if (!target.closest('.nav-dropdown')) {
        setIsExamMenuOpen(false);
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

  // A route change closes the submenu (hover alone keeps it open otherwise).
  useEffect(() => {
    setIsExamMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!isExamMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsExamMenuOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isExamMenuOpen]);

  // Keyboard users need a way out that does not require finding the toggle again.
  useEffect(() => {
    if (!isMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isMenuOpen]);

  useEffect(() => {
    if (!isMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.body.classList.add('nav-open');
    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.classList.remove('nav-open');
    };
  }, [isMenuOpen]);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <>
      <header>
        <nav>
          <div className="nav-brand">
            <Link to="/" className="brand-logo-lockup">
              <img 
                src="/images/Main_LOGO.webp" 
                alt="TypingHub" 
                width={60}
                height={60}
                {...{ fetchpriority: 'high' }}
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

          <a
            href="https://t.me/TypingHubOfficial"
            className="header-telegram-mobile"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Join Telegram for daily passages"
          >
            <FontAwesomeIcon icon={faTelegram} aria-hidden="true" />
          </a>

          <button 
            className="mobile-menu-btn"
            onClick={toggleMenu}
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMenuOpen}
            aria-controls="primary-navigation"
            ref={menuButtonRef}
            type="button"
          >
            <FontAwesomeIcon 
              icon={isMenuOpen ? faTimes : faBars}
              className="hamburger-icon"
              aria-hidden="true"
            />
          </button>

          <div id="primary-navigation" className={`nav-links ${isMenuOpen ? 'active' : ''}`}> 
            <Link to="/" className={isActive('/') ? 'active' : ''} aria-current={isActive('/') ? 'page' : undefined} onClick={() => setIsMenuOpen(false)}>
              <FontAwesomeIcon icon={faHome} className="nav-icon" aria-hidden="true" />
              <span>Home</span>
            </Link>

            <Link to="/live-typing-test" className={`live-typing-test-btn ${isActive('/live-typing-test') ? 'active' : ''}`} aria-current={isActive('/live-typing-test') ? 'page' : undefined} onClick={() => setIsMenuOpen(false)}>
              <span className="live-badge" aria-label="Live">
                <span className="live-dot" aria-hidden="true"></span>
                LIVE
              </span>
              <span>Typing Test</span>
            </Link>

            <Link to="/typing-test" className={isActive('/typing-test') ? 'active' : ''} aria-current={isActive('/typing-test') ? 'page' : undefined} onClick={() => setIsMenuOpen(false)}>
              <FontAwesomeIcon icon={faKeyboard} className="nav-icon" aria-hidden="true" />
              <span>Typing Test</span>
            </Link>
          
            <div className={`nav-dropdown${isExamMenuOpen ? ' is-open' : ''}`}>
              <Link to="/exam-wise-test" className={isActive('/exam-wise-test') ? 'active' : ''} aria-current={isActive('/exam-wise-test') ? 'page' : undefined} onClick={() => setIsMenuOpen(false)}>
                <FontAwesomeIcon icon={faFileAlt} className="nav-icon" aria-hidden="true" />
                <span>Exam Wise Test</span>
              </Link>
              <button
                type="button"
                className="nav-dropdown-toggle"
                aria-label="More exam practice"
                aria-expanded={isExamMenuOpen}
                aria-controls="nav-exam-menu"
                onClick={() => setIsExamMenuOpen((open) => !open)}
              >
                <FontAwesomeIcon icon={faChevronDown} aria-hidden="true" />
              </button>
              <div id="nav-exam-menu" className="nav-dropdown-menu">
                <Link to="/exam-wise-test" className="nav-dropdown-item nav-dropdown-item--desktop" onClick={() => setIsMenuOpen(false)}>
                  <FontAwesomeIcon icon={faFileAlt} className="nav-icon" aria-hidden="true" />
                  <span>All Exam Tests</span>
                </Link>
                <Link
                  to="/exam-day-simulation"
                  className={`nav-dropdown-item${isActive('/exam-day-simulation') ? ' active' : ''}`}
                  aria-current={isActive('/exam-day-simulation') ? 'page' : undefined}
                  onClick={() => { setIsMenuOpen(false); setIsExamMenuOpen(false); }}
                >
                  <FontAwesomeIcon icon={faDesktop} className="nav-icon" aria-hidden="true" />
                  <span>Exam-Day Simulation</span>
                </Link>
              </div>
            </div>
          
            <Link to="/create-test" className={isActive('/create-test') ? 'active' : ''} aria-current={isActive('/create-test') ? 'page' : undefined} onClick={() => setIsMenuOpen(false)}>
              <FontAwesomeIcon icon={faWandMagicSparkles} className="nav-icon" aria-hidden="true" />
              <span>AI Custom Test</span>
            </Link>
          
            <Link to="/typing-course" className={isActive('/typing-course') ? 'active' : ''} aria-current={isActive('/typing-course') ? 'page' : undefined} onClick={() => setIsMenuOpen(false)}>
              <FontAwesomeIcon icon={faGraduationCap} className="nav-icon" aria-hidden="true" />
              <span>Typing Course</span>
            </Link>

            <Link to="/typegear" className={isActive('/typegear') ? 'active' : ''} aria-current={isActive('/typegear') ? 'page' : undefined} onClick={() => setIsMenuOpen(false)}>
              <FontAwesomeIcon icon={faShoppingBag} className="nav-icon" aria-hidden="true" />
              <span>TypeGear</span>
            </Link>

            <Link to="/blog" className={isActive('/blog') ? 'active' : ''} aria-current={isActive('/blog') ? 'page' : undefined} onClick={() => setIsMenuOpen(false)}>
              <FontAwesomeIcon icon={faBook} className="nav-icon" aria-hidden="true" />
              <span>Blog</span>
            </Link>

            <a
              href="https://t.me/TypingHubOfficial"
              className="header-telegram-chip"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Join Telegram for daily passages"
              onClick={() => setIsMenuOpen(false)}
            >
              <FontAwesomeIcon icon={faTelegram} className="nav-icon" aria-hidden="true" />
              <span className="header-telegram-chip-short">Telegram</span>
              <span className="header-telegram-chip-full">Join Telegram</span>
            </a>
          </div>
        </nav>
      </header>
      {isMenuOpen && (
        <button
          type="button"
          className="nav-backdrop"
          aria-label="Close menu"
          onClick={() => setIsMenuOpen(false)}
        />
      )}
    </>
  );
};

export default Header;
