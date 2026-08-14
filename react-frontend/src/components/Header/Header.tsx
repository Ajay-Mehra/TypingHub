import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import axios from 'axios';
import { faBullhorn } from '@fortawesome/free-solid-svg-icons';
import { icons } from '../../utils/fontAwesomeIcons';
import { API_CONFIG } from '../../config/api';
import './Header.css';

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const [competitionStatus, setCompetitionStatus] = useState<any>(null);
  const [customSlides, setCustomSlides] = useState<{ tag: string; tagClass: string; text: string; link?: string }[]>([]);

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  // Helper function to get display label from tagClass
  const getTagLabel = (tagClass: string): string => {
    const tagLabels: { [key: string]: string } = {
      '': 'Default',
      'live': 'LIVE',
      'results': 'RESULTS',
      'news': 'NEWS',
      'important': 'IMPORTANT',
      'new': 'NEW',
      'update': 'UPDATE',
      'urgent': 'URGENT',
      'announcement': 'ANNOUNCEMENT',
      'alert': 'ALERT',
      'info': 'INFO',
      'success': 'SUCCESS',
      'warning': 'WARNING'
    };
    return tagLabels[tagClass] || 'DEFAULT';
  };

  // Helper to generate descriptive SEO-friendly anchor text based on link destination
  const getLinkText = (link: string): string => {
    if (!link) return '';
    const cleanLink = link.toLowerCase().trim();
    if (cleanLink.includes('/typegear')) {
      return 'Shop Keyboards';
    }
    if (cleanLink.includes('/typing-course')) {
      return 'Explore Courses';
    }
    if (cleanLink.includes('/competition-results')) {
      return 'View Rankings';
    }
    if (cleanLink.includes('/blog')) {
      return 'Read Full Article';
    }
    if (cleanLink.includes('/typing-test')) {
      return 'Start Practice Test';
    }
    if (cleanLink.includes('/live-typing-test')) {
      return 'Join Live Typing Test';
    }
    return 'View Update Details';
  };

  // Fetch custom slides and competition status from API on mount
  useEffect(() => {
    const fetchTickerData = async () => {
      try {
        const response = await axios.get(`${API_CONFIG.BASE_URL}/hero-slides/active`);
        const activeSlides = response.data
          .sort((a: any, b: any) => a.order - b.order)
          .map((slide: any) => ({
            tag: slide.tagClass ? getTagLabel(slide.tagClass) : slide.tag,
            tagClass: slide.tagClass,
            text: slide.text,
            link: slide.link
          }));
        setCustomSlides(activeSlides);

        const compRes = await axios.get(`${API_CONFIG.BASE_URL}/competition/status`);
        if (compRes.data && compRes.data.data) {
          setCompetitionStatus(compRes.data.data);
        }
      } catch (error) {
        console.error('Error fetching ticker data in Header:', error);
      }
    };

    fetchTickerData();
  }, []);

  // Build ticker items from competition status and custom slides
  const tickerItems: { tag: string; tagClass: string; text: string; link?: string }[] = [];

  // Add custom slides first
  customSlides.forEach(slide => {
    tickerItems.push({
      tag: slide.tag,
      tagClass: slide.tagClass,
      text: slide.text,
      link: slide.link
    });
  });

  // Add competition items
  if (competitionStatus?.isRegistrationActive) {
    tickerItems.push({
      tag: 'NEW',
      tagClass: 'new',
      text: `Weekly typing competition registration is open. Entry fee: ₹${competitionStatus?.entryFee || 0}. Maximum prize: ₹${competitionStatus?.prizes?.first || 0}. Min participants: ${competitionStatus?.minSlots || 0}.`,
      link: '/'
    });
  }

  if (competitionStatus?.isCompetitionActive) {
    tickerItems.push({
      tag: 'LIVE',
      tagClass: 'live',
      text: `Live competition active with ${competitionStatus?.totalRegistrations || 0} participants. Prize pool: ₹${(competitionStatus?.prizes?.first || 0) + (competitionStatus?.prizes?.second || 0) + (competitionStatus?.prizes?.third || 0)}.`,
      link: '/'
    });
  }

  if (competitionStatus?.resultsPublished) {
    tickerItems.push({
      tag: 'RESULT',
      tagClass: 'results',
      text: `Competition results published. Total participants: ${competitionStatus?.totalParticipants || 0}. View your rank now!`,
      link: '/competition-results'
    });
  }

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
        {/* Global News Ticker Bar placed above Header nav */}
        {tickerItems.length > 0 && (
          <div className="top-global-ticker-bar" role="marquee" aria-label="Live updates">
            <div className="top-global-ticker-track-wrapper">
              <div className="top-global-ticker-track">
                {/* Duplicate items for seamless loop */}
                {[...tickerItems, ...tickerItems].map((item, idx) => (
                  <div key={idx} className="top-global-ticker-item">
                    <span className="top-global-ticker-text">{item.text}</span>
                    {item.link && (
                      <Link to={item.link} className="top-global-ticker-link">
                        {getLinkText(item.link)}
                      </Link>
                    )}
                    <span className="top-global-ticker-dot">●</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        <nav>
          <div className="nav-brand">
            <Link to="/" className="brand-logo-lockup" title="TypingHub">
              <img 
                src="/images/Main_LOGO.webp?v=2" 
                alt="TypingHub" 
                width={60}
                height={60}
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

            <Link to="/typegear" title="TypeGear Store" className={isActive('/typegear') ? 'active' : ''} onClick={() => setIsMenuOpen(false)}>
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