import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBars,
  faChevronDown,
  faDesktop,
  faFileAlt,
  faGraduationCap,
  faHandshake,
  faHome,
  faKeyboard,
  faShoppingBag,
  faBook,
  faTimes,
  faUser,
  faWandMagicSparkles
} from '@fortawesome/free-solid-svg-icons';
import { faTelegram, faYoutube } from '@fortawesome/free-brands-svg-icons';

import './Header.css';

// Built once: re-creating these SVG icons on every menu toggle was most of
// the tap's script time on a slow phone (INP, 15 Oct 2026).
const ICON_TELEGRAM_BUTTON = <FontAwesomeIcon icon={faTelegram} aria-hidden="true" />;
const ICON_HOME = <FontAwesomeIcon icon={faHome} className="nav-icon" aria-hidden="true" />;
const ICON_KEYBOARD = <FontAwesomeIcon icon={faKeyboard} className="nav-icon" aria-hidden="true" />;
const ICON_FILE = <FontAwesomeIcon icon={faFileAlt} className="nav-icon" aria-hidden="true" />;
const ICON_CARET = <FontAwesomeIcon icon={faChevronDown} aria-hidden="true" />;
const ICON_DESKTOP = <FontAwesomeIcon icon={faDesktop} className="nav-icon" aria-hidden="true" />;
const ICON_WAND = <FontAwesomeIcon icon={faWandMagicSparkles} className="nav-icon" aria-hidden="true" />;
const ICON_COURSE = <FontAwesomeIcon icon={faGraduationCap} className="nav-icon" aria-hidden="true" />;
const ICON_STORE = <FontAwesomeIcon icon={faShoppingBag} className="nav-icon" aria-hidden="true" />;
const ICON_MORE_CARET = <FontAwesomeIcon icon={faChevronDown} className="nav-more-caret" aria-hidden="true" />;
const ICON_BLOG = <FontAwesomeIcon icon={faBook} className="nav-icon" aria-hidden="true" />;
const ICON_YOUTUBE = <FontAwesomeIcon icon={faYoutube} className="nav-icon" aria-hidden="true" />;
const ICON_PARTNER = <FontAwesomeIcon icon={faHandshake} className="nav-icon" aria-hidden="true" />;
const ICON_USER = <FontAwesomeIcon icon={faUser} className="nav-icon" aria-hidden="true" />;
const ICON_TELEGRAM = <FontAwesomeIcon icon={faTelegram} className="nav-icon" aria-hidden="true" />;
const ICON_MENU = <FontAwesomeIcon icon={faBars} className="hamburger-icon" aria-hidden="true" />;
const ICON_CLOSE = <FontAwesomeIcon icon={faTimes} className="hamburger-icon" aria-hidden="true" />;

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  // Phones: the closed drawer is laid out (hidden) once the page is idle, so
  // the first tap on the menu button does not pay for its first layout.
  const [navPrepared, setNavPrepared] = useState(false);
  // Desktop submenus (Exam Wise Test ▾, More ▾). Hover opens them with CSS;
  // this state is for the caret/More buttons and keyboard users.
  const [openDropdown, setOpenDropdown] = useState<'exam' | 'more' | null>(null);
  const isExamMenuOpen = openDropdown === 'exam';
  const isMoreMenuOpen = openDropdown === 'more';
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
      if (current === '/exam-wise-test' || current.startsWith('/exam-wise-test/') || current.startsWith('/exams')) {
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

    // 9. Partner program
    if (path === '/partners') {
      return current === '/partners';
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
      // Clicking inside one submenu leaves it open and closes the other.
      const inside = target.closest('.nav-dropdown')?.getAttribute('data-menu');
      setOpenDropdown((open) => (open && open === inside ? open : null));
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (win.requestIdleCallback) {
      const id = win.requestIdleCallback(() => setNavPrepared(true), { timeout: 3000 });
      return () => win.cancelIdleCallback?.(id);
    }
    const id = window.setTimeout(() => setNavPrepared(true), 1500);
    return () => window.clearTimeout(id);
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

  // A route change closes the submenus (hover alone keeps them open otherwise).
  useEffect(() => {
    setOpenDropdown(null);
  }, [location.pathname]);

  useEffect(() => {
    if (!openDropdown) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenDropdown(null);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [openDropdown]);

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
            {ICON_TELEGRAM_BUTTON}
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
            {isMenuOpen ? ICON_CLOSE : ICON_MENU}
          </button>

          <div id="primary-navigation" className={`nav-links ${isMenuOpen ? 'active' : ''}${navPrepared ? ' nav-prepared' : ''}`}> 
            <Link to="/" className={isActive('/') ? 'active' : ''} aria-current={isActive('/') ? 'page' : undefined} onClick={() => setIsMenuOpen(false)}>
              {ICON_HOME}
              <span>Home</span>
            </Link>

            <Link to="/live-typing-test" data-google-vignette="false" className={`live-typing-test-btn ${isActive('/live-typing-test') ? 'active' : ''}`} aria-current={isActive('/live-typing-test') ? 'page' : undefined} onClick={() => setIsMenuOpen(false)}>
              <span className="live-badge" aria-label="Live">
                <span className="live-dot" aria-hidden="true"></span>
                LIVE
              </span>
              <span>Typing Test</span>
            </Link>

            <Link to="/typing-test" data-google-vignette="false" className={isActive('/typing-test') ? 'active' : ''} aria-current={isActive('/typing-test') ? 'page' : undefined} onClick={() => setIsMenuOpen(false)}>
              {ICON_KEYBOARD}
              <span>Typing Test</span>
            </Link>
          
            <div className={`nav-dropdown${isExamMenuOpen ? ' is-open' : ''}`} data-menu="exam">
              <Link to="/exam-wise-test" data-google-vignette="false" className={isActive('/exam-wise-test') ? 'active' : ''} aria-current={isActive('/exam-wise-test') ? 'page' : undefined} onClick={() => setIsMenuOpen(false)}>
                {ICON_FILE}
                <span>Exam Wise Test</span>
              </Link>
              <button
                type="button"
                className="nav-dropdown-toggle"
                aria-label="More exam practice"
                aria-expanded={isExamMenuOpen}
                aria-controls="nav-exam-menu"
                onClick={() => setOpenDropdown((open) => (open === 'exam' ? null : 'exam'))}
              >
                {ICON_CARET}
              </button>
              <div id="nav-exam-menu" className="nav-dropdown-menu">
                <Link to="/exam-wise-test" data-google-vignette="false" className="nav-dropdown-item nav-dropdown-item--desktop" onClick={() => setIsMenuOpen(false)}>
                  {ICON_FILE}
                  <span>All Exam Tests</span>
                </Link>
                {/* Announced only: not built yet, so it is not a link. */}
                <span className="nav-dropdown-item nav-dropdown-item--soon" aria-disabled="true">
                  {ICON_DESKTOP}
                  <span>Exam-Day Simulation</span>
                  <span className="nav-soon-badge">Coming soon</span>
                </span>
              </div>
            </div>
          
            <Link to="/create-test" data-google-vignette="false" className={isActive('/create-test') ? 'active' : ''} aria-current={isActive('/create-test') ? 'page' : undefined} onClick={() => setIsMenuOpen(false)}>
              {ICON_WAND}
              <span>AI Custom Test</span>
            </Link>
          
            <Link to="/typing-course" data-google-vignette="false" className={isActive('/typing-course') ? 'active' : ''} aria-current={isActive('/typing-course') ? 'page' : undefined} onClick={() => setIsMenuOpen(false)}>
              {ICON_COURSE}
              <span>Typing Course</span>
            </Link>

            <Link to="/typegear" className={isActive('/typegear') ? 'active' : ''} aria-current={isActive('/typegear') ? 'page' : undefined} onClick={() => setIsMenuOpen(false)}>
              {ICON_STORE}
              <span>TypeGear</span>
            </Link>

            {/* More ▾ keeps the header row short: Blog, the YouTube channel and the
                partner program. On phones its items read as ordinary drawer links. */}
            <div className={`nav-dropdown nav-dropdown--more${isMoreMenuOpen ? ' is-open' : ''}`} data-menu="more">
              <button
                type="button"
                className={`nav-more-btn${isActive('/blog') || isActive('/partners') ? ' active' : ''}`}
                aria-expanded={isMoreMenuOpen}
                aria-controls="nav-more-menu"
                onClick={() => setOpenDropdown((open) => (open === 'more' ? null : 'more'))}
              >
                <span>More</span>
                {ICON_MORE_CARET}
              </button>
              <div id="nav-more-menu" className="nav-dropdown-menu">
                <Link to="/user/dashboard" className={`nav-dropdown-item${location.pathname.startsWith('/user') ? ' active' : ''}`} aria-current={location.pathname.startsWith('/user') ? 'page' : undefined} onClick={() => setIsMenuOpen(false)}>
                  {ICON_USER}
                  <span>Candidate Dashboard</span>
                </Link>
                <Link to="/blog" className={`nav-dropdown-item${isActive('/blog') ? ' active' : ''}`} aria-current={isActive('/blog') ? 'page' : undefined} onClick={() => setIsMenuOpen(false)}>
                  {ICON_BLOG}
                  <span>Blog</span>
                </Link>
                <a
                  href="https://www.youtube.com/@TypingHub-TypingPracticeforSSC/videos"
                  className="nav-dropdown-item nav-dropdown-item--youtube"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {ICON_YOUTUBE}
                  <span>YouTube Videos</span>
                </a>
                <Link to="/partners" className={`nav-dropdown-item${isActive('/partners') ? ' active' : ''}`} aria-current={isActive('/partners') ? 'page' : undefined} onClick={() => setIsMenuOpen(false)}>
                  {ICON_PARTNER}
                  <span>Become a Partner</span>
                </Link>
              </div>
            </div>

            <a
              href="https://t.me/TypingHubOfficial"
              className="header-telegram-chip"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Join Telegram for daily passages"
              onClick={() => setIsMenuOpen(false)}
            >
              {ICON_TELEGRAM}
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
