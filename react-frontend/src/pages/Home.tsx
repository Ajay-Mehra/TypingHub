import React, { memo, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import axios from 'axios';

import { 
  faKeyboard, 
  faFileAlt, 
  faCheckCircle,
  faBook,
  faChalkboardTeacher,
  faStar,
  faPenToSquare,
  faRocket,
  faSearch,
  faClipboardCheck,
  faHeadset,
  faShieldAlt,
  faGlobe,
  faAward,
  faUserGraduate,
  faHandshake,
  faChartBar,
  faSmile,
  faHeart,
  faLaptop,
  faLightbulb,
  faPlay,
  faQuestionCircle,
  faCalendar
} from '@fortawesome/free-solid-svg-icons';
import { useCompetition } from '../contexts/CompetitionContext';
import CompetitionRegistrationModal from '../components/Competition/CompetitionRegistrationModal';
import CompetitionJoinModal from '../components/Competition/CompetitionJoinModal';
import { API_CONFIG } from '../config/api';
import './Home.css';
 

// Memoized components for better performance
const HeroSection = memo(({ onRegisterClick, onJoinClick, competitionStatus }: {
  onRegisterClick: () => void;
  onJoinClick: () => void;
  competitionStatus: any;
}) => {
  const [customSlides, setCustomSlides] = useState<{ tag: string; tagClass: string; text: string; link?: string }[]>([]);
  const [activeCoupons, setActiveCoupons] = useState<any[]>([]);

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

  // Fetch custom slides and coupons from API on mount
  useEffect(() => {
    const fetchTickerData = async () => {
      try {
        // 1. Fetch Custom Hero Slides
        const slidesResponse = await axios.get(`${API_CONFIG.BASE_URL}/hero-slides/active`);
        const activeSlides = slidesResponse.data
          .sort((a: any, b: any) => a.order - b.order)
          .map((slide: any) => ({
            tag: slide.tagClass ? getTagLabel(slide.tagClass) : slide.tag,
            tagClass: slide.tagClass,
            text: slide.text,
            link: slide.link
          }));
        setCustomSlides(activeSlides);
      } catch (error) {
        console.error('Error fetching custom slides in Home:', error);
      }

      try {
        // 2. Fetch Active Coupons
        const couponsResponse = await axios.get(`${API_CONFIG.BASE_URL}/courses/coupons/active`);
        if (Array.isArray(couponsResponse.data)) {
          setActiveCoupons(couponsResponse.data);
        }
      } catch (error) {
        console.error('Error fetching active coupons in Home:', error);
      }
    };

    fetchTickerData();
  }, []);

  // Build ticker items from custom slides, active coupons, and competition status
  const tickerItems: { tag: string; tagClass: string; text: string; link?: string; linkText?: string; onClick?: () => void }[] = [];

  // Add custom slides (News Manager)
  customSlides.forEach(slide => {
    tickerItems.push({
      tag: slide.tag,
      tagClass: slide.tagClass,
      text: slide.text,
      link: slide.link,
      linkText: slide.link ? getLinkText(slide.link) : undefined
    });
  });

  // Add active coupons (Coupon Manager)
  activeCoupons.forEach(coupon => {
    const discountText = coupon.discountType === 'percentage' 
      ? `${coupon.discountValue}%` 
      : `₹${coupon.discountValue}`;
    tickerItems.push({
      tag: 'OFFER',
      tagClass: 'success',
      text: `Special Offer: Get ${discountText} discount on Typing Courses! Use promo code ${coupon.code} at checkout.`,
      link: '/typing-course',
      linkText: 'Claim Coupon'
    });
  });

  // Add competition items (Competition Manager)
  if (competitionStatus?.isRegistrationActive) {
    tickerItems.push({
      tag: 'NEW',
      tagClass: 'new',
      text: `Weekly typing competition registration is open. Entry fee: ₹${competitionStatus?.entryFee || 0}. Maximum prize: ₹${competitionStatus?.prizes?.first || 0}. Min participants: ${competitionStatus?.minSlots || 0}.`,
      linkText: 'Register Now',
      onClick: onRegisterClick
    });
  }

  if (competitionStatus?.isCompetitionActive) {
    tickerItems.push({
      tag: 'LIVE',
      tagClass: 'live',
      text: `Live competition active with ${competitionStatus?.totalRegistrations || 0} participants. Prize pool: ₹${(competitionStatus?.prizes?.first || 0) + (competitionStatus?.prizes?.second || 0) + (competitionStatus?.prizes?.third || 0)}.`,
      linkText: 'Join Test',
      onClick: onJoinClick
    });
  }

  if (competitionStatus?.resultsPublished) {
    tickerItems.push({
      tag: 'RESULT',
      tagClass: 'results',
      text: `Competition results published. Total participants: ${competitionStatus?.totalParticipants || 0}. View your rank now!`,
      link: '/competition-results',
      linkText: 'View Leaderboard'
    });
  }

  return (
    <section className="hero-section">
      <div className="hero-content">
        <h1>Free Typing Test Practice for Government Exams</h1>
        <p>
          Practice for SSC-CGL, SSC-CHSL, RRB-NTPC, Police, and other govt exams.
          <span className="gov-subline">सरकारी परीक्षाओं हेतु टाइपिंग अभ्यास</span>
        </p>

        <div className="home-hero-trust-row" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', flexWrap: 'wrap', marginTop: '12px', marginBottom: '8px' }}>
          <div className="trust-chip" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#ffffff', border: '1px solid #cbd5e1', padding: '4px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 600, color: '#334155', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}><FontAwesomeIcon icon={faShieldAlt} style={{ color: '#2563eb' }} /> 100% Real Exam Pattern</div>
          <div className="trust-chip" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#ffffff', border: '1px solid #cbd5e1', padding: '4px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 600, color: '#334155', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}><FontAwesomeIcon icon={faKeyboard} style={{ color: '#2563eb' }} /> Hindi &amp; English Fonts</div>
          <div className="trust-chip" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#ffffff', border: '1px solid #cbd5e1', padding: '4px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 600, color: '#334155', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}><FontAwesomeIcon icon={faAward} style={{ color: '#2563eb' }} /> Instant Live Evaluation</div>
        </div>
      </div>

      {/* Home Hero Ticker Bar (Placed outside hero-content to occupy full screen width) */}
      {tickerItems.length > 0 && (
        <div className="home-hero-ticker-bar" role="marquee" aria-label="Live updates">
          <div className="home-hero-ticker-track-wrapper">
            <div className="home-hero-ticker-track">
              {/* Duplicate items for seamless loop */}
              {[...tickerItems, ...tickerItems].map((item, idx) => (
                <div key={idx} className="home-hero-ticker-item">
                  <span className="home-hero-ticker-text">{item.text}</span>
                  {item.link ? (
                    <Link to={item.link} className="home-hero-ticker-link">
                      {item.linkText || 'Click Here'}
                    </Link>
                  ) : item.onClick ? (
                    <button 
                      type="button" 
                      onClick={item.onClick} 
                      className="home-hero-ticker-link"
                      style={{ background: 'none', border: 'none', padding: 0, font: 'inherit', cursor: 'pointer' }}
                    >
                      {item.linkText}
                    </button>
                  ) : null}
                  <span className="home-hero-ticker-dot">●</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
});

// Panel Items: Add gradient backgrounds, scale/shadow on hover, and a 'New' badge for the first card.
const cardAccents = [
  '#1976d2', // Typing Test
  '#2e7d32', // Exam Wise Test - darker green for better contrast
  '#c2410c', // Advance Mode - darker orange for better contrast
  '#8e24aa'  // Typing Course
];
const PanelItem = memo(({ icon, title, description, link, linkText, isNew, accentColor, tag }: {
  icon: any;
  title: string;
  description: string;
  link: string;
  linkText: string;
  isNew?: boolean;
  accentColor: string;
  tag: string;
}) => {
  let btnIcon = faKeyboard;
  if (title === 'Exam Wise Test') btnIcon = faFileAlt;
  else if (title === 'Advance Mode') btnIcon = faPenToSquare;
  else if (title === 'Typing Course') btnIcon = faChalkboardTeacher;
  return (
    <div className="modern-panel-card">
      <div className="modern-panel-icon-wrapper" style={{ background: accentColor }}>
        <FontAwesomeIcon icon={icon} className="modern-panel-icon" />
      </div>
      <h2 className="modern-panel-title">{title}</h2>
      <p className="modern-panel-desc">{description}</p>
      <div className="modern-panel-footer">
        <span className="modern-panel-tag">{tag}</span>
        <Link to={link} className="modern-panel-btn" style={{ background: accentColor }}>
          <FontAwesomeIcon icon={btnIcon} />
          {linkText}
        </Link>
      </div>
    </div>
  );
});

// Upgraded Rich List Section Component
const ListSection = memo(({ title, description, items }: {
  title: string;
  description: string;
  items: string[];
}) => {
  let sectionIcon = faCheckCircle;
  if (title.includes('Why')) sectionIcon = faRocket;
  else if (title.includes('Overview')) sectionIcon = faClipboardCheck;
  else if (title.includes('Tips')) sectionIcon = faLightbulb;
  else if (title.includes('Updates')) sectionIcon = faCalendar;
  else if (title.includes('Stories')) sectionIcon = faStar;

  return (
    <div className="list-section upgraded-list-section home-premium-list-section">
      <h2 className="home-section-heading">
        <FontAwesomeIcon icon={sectionIcon} className="home-section-icon" />
        {title}
      </h2>
      <p className="home-section-subtext">{description}</p>
      <div className="home-list-cards-grid">
        {items.map((item, index) => (
          <div
            key={index}
            className="home-list-card-item list-fade-in"
            style={{ animationDelay: `${index * 0.06}s` }}
          >
            <div className="home-list-card-badge">
              <FontAwesomeIcon icon={faCheckCircle} />
            </div>
            <span className="home-list-card-text">{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
});

// Features Grid: Add accent bar and elevation
const FeatureCard = memo(({ icon, title, description }: {
  icon: any;
  title: string;
  description: string;
}) => (
  <div className="feature-card upgraded-feature-card">
    <div className="feature-accent-bar"></div>
    <div className="feature-icon">
      <FontAwesomeIcon icon={icon} />
    </div>
    <h3 className="feature-title">{title}</h3>
    <p className="feature-description">{description}</p>
  </div>
));



// Achievements: Animated counters, icon glow
const AchievementCard = memo(({ icon, number, text }: {
  icon: any;
  number: string;
  text: string;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current) {
      ref.current.classList.add('animate-counter');
    }
  }, []);
  return (
    <div className="achievement-card upgraded-achievement-card">
      <div className="achievement-icon">
        <FontAwesomeIcon icon={icon} />
      </div>
      <div className="achievement-number" ref={ref}>{number}</div>
      <div className="achievement-text">{text}</div>
    </div>
  );
});

// Lightweight YouTube: click-to-load to avoid heavy script on initial load
const LiteYouTube: React.FC<{ videoId: string; title: string; className?: string }> = ({ videoId, title, className }) => {
  const [activated, setActivated] = useState(false);
  const thumb = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
  return (
    <div className={className} style={{ position: 'relative', width: '100%', borderRadius: 12, overflow: 'hidden', background: '#000' }}>
      {activated ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`}
          title={title}
          frameBorder="0"
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          style={{ width: '100%', height: '100%', border: 'none', display: 'block' }}
        />
      ) : (
        <button
          type="button"
          onClick={() => setActivated(true)}
          aria-label={`Play video: ${title}`}
          style={{
            display: 'block',
            position: 'relative',
            width: '100%',
            height: '100%',
            minHeight: 0,
            backgroundImage: `url(${thumb})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            border: 'none',
            cursor: 'pointer'
          }}
        >
          <span style={{
            position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)',
            width: 68, height: 48, background: 'rgba(0,0,0,0.6)', borderRadius: 8,
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <svg viewBox="0 0 68 48" width="68" height="48" aria-hidden="true">
              <path d="M66.52 7.74a8 8 0 0 0-5.64-5.66C56.69 1 34 1 34 1s-22.69 0-26.88 1.08A8 8 0 0 0 1.48 7.74 83 83 0 0 0 0 24a83 83 0 0 0 1.48 16.26 8 8 0 0 0 5.64 5.66C11.31 47 34 47 34 47s22.69 0 26.88-1.08a8 8 0 0 0 5.64-5.66A83 83 0 0 0 68 24a83 83 0 0 0-1.48-16.26Z" fill="#212121" fillOpacity="0.8"/>
              <path d="M45 24 27 14v20" fill="#fff"/>
            </svg>
          </span>
        </button>
      )}
    </div>
  );
};

// YouTube Section: uses LiteYouTube to defer heavy scripts until interaction
const YouTubeSection = memo(() => (
  <section className="youtube-section-clean">
    <h2 className="home-section-heading">
      <FontAwesomeIcon icon={faPlay} className="home-section-icon" style={{ color: '#dc2626' }} />
      Exam Video Guide &amp; Media Instructions
    </h2>
    <p className="home-section-subtext">Watch our comprehensive video guide to master government typing exam software and passage techniques.</p>
    
    <div className="youtube-container-clean">
      <div className="video-wrapper-clean">
        <LiteYouTube videoId="dQw4w9WgXcQ" title="TypingHub Introduction Video" className="youtube-video" />
      </div>
      <div className="video-info-clean">
        <p>Watch our official introduction to understand how TypingHub helps you clear SSC, RRB, and state government typing tests.</p>
      </div>
    </div>
  </section>
));

const Home: React.FC = () => {
  const { competitionStatus, fetchCompetitionStatus } = useCompetition();
  const [isRegistrationModalOpen, setIsRegistrationModalOpen] = useState(false);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  // Debug logging to see when competitionStatus changes - REMOVED to prevent noise
  // useEffect(() => {
  //   console.log('Home: competitionStatus changed:', competitionStatus);
  //   console.log('Home: resultsPublished value:', competitionStatus?.resultsPublished);
  // }, [competitionStatus]);

  // Refresh competition status when component mounts
  useEffect(() => {
    fetchCompetitionStatus();
  }, [fetchCompetitionStatus]);

  // Force refresh when competition status changes - REMOVED to prevent infinite loop
  // useEffect(() => {
  //   if (competitionStatus) {
  //     setRefreshKey(prev => prev + 1);
  //   }
  // }, [competitionStatus?.resultsPublished]);

  const handleRegisterClick = () => {
    setIsRegistrationModalOpen(true);
  };

  const handleJoinClick = () => {
    setIsJoinModalOpen(true);
  };

  const handleJoinSuccess = (data: any) => {
    // Navigation is now handled in the modal
    console.log('Joined competition:', data);
  };

  // SEO data
  const seoData = {
    title: 'Official TypingHub - Typing Tests for Government Exams',
    description: 'Official TypingHub - Master typing for government exams. Free SSC-CGL, SSC-CHSL, RRB-NTPC typing tests. Practice Hindi & English typing with real exam patterns. Get typing certificates and improve speed & accuracy. 50,000+ students trust us for government exam preparation.',
    canonicalUrl: 'https://typinghub.in',
    ogImage: 'https://typinghub.in/images/Main_LOGO.webp',
    language: 'en',
    region: 'IN'
  };

  // JSON-LD structured data
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "TypingHub",
    "url": "https://typinghub.in",
    "description": "Free typing practice platform for government exam aspirants. Master typing for SSC, RRB, and other government exams with our comprehensive typing tests and resources.",
    "applicationCategory": "EducationalApplication",
    "operatingSystem": "Web",
    "browserRequirements": "Requires JavaScript. Requires HTML5.",
    "datePublished": "2024-01-01",
    "dateModified": new Date().toISOString().split('T')[0],
    "author": {
      "@type": "Organization",
      "name": "TypingHub",
      "url": "https://typinghub.in"
    },
    "publisher": {
      "@type": "Organization",
      "name": "TypingHub",
      "url": "https://typinghub.in",
      "logo": {
        "@type": "ImageObject",
        "url": "https://typinghub.in/images/Main_LOGO.webp"
      }
    },
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "INR",
      "availability": "https://schema.org/InStock"
    },
    "featureList": [
      "SSC-CGL Typing Test",
      "SSC-CHSL Typing Test", 
      "RRB-NTPC Typing Test",
      "Police Typing Test",
      "Hindi Typing Practice",
      "English Typing Practice",
      "Real-time Speed Analysis",
      "Real-time Accuracy Analysis",
      "Free Typing Certificate",
      "Exam Pattern Mock Tests",
      "Custom Typing Tests",
      "Typing Course Training",
      "Government Exam Preparation",
      "CPCT Typing Test",
      "Banking Typing Test",
      "Court Typing Test"
    ],
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.8",
      "ratingCount": "1000",
      "bestRating": "5",
      "worstRating": "1"
    },
    "audience": {
      "@type": "Audience",
      "audienceType": "Government exam aspirants, students preparing for SSC, RRB, Police exams"
    },
    "educationalLevel": "Intermediate",
    "educationalUse": "Practice, Assessment, Training",
    "inLanguage": ["en", "hi"],
    "isAccessibleForFree": true,
    "learningResourceType": "Interactive Resource",
    "teaches": "Typing Skills, Speed Typing, Accuracy Typing, Government Exam Preparation"
  };

  // Panel items data
  const panelItems = [
    {
      icon: faKeyboard,
      title: 'Typing Test',
      description: 'Free mock typing tests for all government exams like SSC-CGL,RRB-NTPC, etc.',
      link: '/typing-test',
      linkText: 'Take Test',
      tag: 'POPULAR'
    },
    {
      icon: faFileAlt,
      title: 'Exam Wise Test',
      description: 'Mock tests for SSC-CGL, SSC-CHSL, RRB-NTPC and other govt exams.',
      link: '/exam-wise-test',
      linkText: 'Explore Exams',
      tag: 'EXAM READY'
    },
    {
      icon: faPenToSquare,
      title: 'Advance Mode',
      description: 'Create your own custom typing tests for practice and we also provide Mock.',
      link: '/create-test',
      linkText: 'Create Test',
      tag: 'CUSTOM'
    },
    {
      icon: faChalkboardTeacher,
      title: 'Typing Course',
      description: 'Learn typing techniques from our expert instructors.',
      link: '/typing-course',
      linkText: 'Join Course',
      tag: 'PREMIUM'
    }
  ];

  // List sections data
  const listSections = [
    {
      title: 'Why Use Our Typing Test?',
      description: 'TypingHub offers an exam-like environment to prepare for SSC, RRB, CPCT, and other government typing tests. Our platform mimics the SSC-NIC software used in exams, providing real-time feedback on speed, accuracy, and errors to help you qualify for posts like Tax Assistant, LDC, and Junior Clerk.',
      items: [
        'Real Exam Pattern Based',
        'Hindi & English Typing',
        'Instant Speed & Accuracy Report',
        'Free Certificate Option',
        'Mobile Friendly Interface'
      ]
    },
    {
      title: 'Government Typing Test Overview',
      description: 'Typing tests are a crucial part of SSC and Railway recruitment for clerical and data entry posts. Below are key details to help you prepare effectively.',
      items: [
        'SSC CGL/CHSL: 2000 key depressions in 15 min (35 WPM English, 30 WPM Hindi)',
        'RRB NTPC: 30-35 WPM, Hindi typing in Devlys 010 or Mangal font',
        'Accuracy Matters: Up to 5% errors allowed; practice for 95%+ accuracy',
        'Exam Software: SSC uses NIC software; RRB tests via TCS platform'
      ]
    },
    {
      title: 'Expert Preparation Tips for Typing Tests',
      description: 'Boost your typing skills with these expert tips tailored for government exams.',
      items: [
        'Practice daily with SSC/Railway mock tests to hit 35 WPM.',
        'Disable backspace in custom tests to simulate real exam conditions.',
        'Learn Hindi fonts (Krutidev/Mangal) for RRB and SSC Hindi tests.',
        'Focus on accuracy first, then speed, to minimize errors.'
      ]
    },
    {
      title: 'Latest Government Exam Updates 2025-26',
      description: 'Stay updated with the latest changes in government typing test patterns and requirements.',
      items: [
        'SSC CGL 2025: Computer-based typing test with NIC software',
        'RRB NTPC 2025: Updated Hindi typing requirements with Devlys font',
        'Police Exams: State-specific typing speed requirements vary',
        'CPCT: Centralized typing test for multiple government departments'
      ]
    },
    {
      title: 'Success Stories & Testimonials',
      description: 'Real success stories from students who cleared government typing tests using our platform.',
      items: [
        'Rahul cleared SSC CGL typing with 42 WPM using our practice tests',
        'Priya achieved 38 WPM in Hindi typing for RRB NTPC',
        'Amit improved from 25 to 35 WPM in just 2 weeks',
        'Over 5000+ students cleared typing tests in 2023'
      ]
    }
  ];

  // New Features Data
  const features = [
    {
      icon: faAward,
      title: 'Exam-Like Environment',
      description: 'Practice in conditions that perfectly match SSC, RRB, and other government exam environments.'
    },
    {
      icon: faQuestionCircle,
      title: '24/7 Support',
      description: 'Get help anytime with our dedicated support team and comprehensive learning resources.'
    },
    {
      icon: faShieldAlt,
      title: 'Secure Platform',
      description: 'Your practice data is safe with our secure, reliable, and fast testing platform.'
    }
  ];

  



  // Achievements Data
  const achievements = [
    {
      icon: faUserGraduate,
      number: "50,000+",
      text: "Successful Students"
    },
    {
      icon: faAward,
      number: "95%",
      text: "Success Rate"
    },
    {
      icon: faHandshake,
      number: "100+",
      text: "Partner Institutes"
    },
    {
      icon: faGlobe,
      number: "24/7",
      text: "Available Support"
    }
  ];

  return (
    <div id="home-page">
      <Helmet>
        <title>{seoData.title}</title>
        <meta name="description" content={seoData.description} />
        <meta name="keywords" content="typing test, typing practice, government exam typing, SSC CGL typing, SSC CHSL typing, RRB NTPC typing, typing speed, typing course, Hindi typing, English typing, keyboard practice" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1" />
        <meta name="language" content={seoData.language} />
        <meta name="geo.region" content={seoData.region} />
        <meta name="geo.placename" content="India" />
        <meta name="author" content="TypingHub" />
        <meta name="copyright" content="TypingHub" />
        
        {/* Canonical and alternate languages */}
        <link rel="canonical" href={seoData.canonicalUrl} />
        <link rel="alternate" hrefLang="en" href={seoData.canonicalUrl} />
        <link rel="alternate" hrefLang="hi" href={`${seoData.canonicalUrl}/hi`} />
        
        {/* Open Graph Meta Tags */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content={seoData.title} />
        <meta property="og:description" content={seoData.description} />
        <meta property="og:image" content={seoData.ogImage} />
        <meta property="og:url" content={seoData.canonicalUrl} />
        <meta property="og:site_name" content="TypingHub" />
        <meta property="og:locale" content="en_US" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        
        {/* Twitter Card Meta Tags */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={seoData.title} />
        <meta name="twitter:description" content={seoData.description} />
        <meta name="twitter:image" content={seoData.ogImage} />
        <meta name="twitter:site" content="@typinghub" />
        
        {/* Additional SEO Meta Tags */}
        <meta name="theme-color" content="#1976d2" />
        <meta name="msapplication-TileColor" content="#1976d2" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="TypingHub" />
        
        {/* Structured Data */}
        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
      </Helmet>

      <HeroSection 
        onRegisterClick={handleRegisterClick}
        onJoinClick={handleJoinClick}
        competitionStatus={competitionStatus}
      />

      {/* Services */}
      <section className="gov-section gov-services">
        <div className="gov-services-bar">
          <span className="gov-services-bar-icon">💼</span>
          <div className="gov-services-bar-content">
            <span className="gov-services-bar-title">Services:</span>
            <span className="gov-services-bar-desc">
              Quick access to typing tests, exam-wise practice and course resources.
            </span>
            <span className="gov-services-bar-desc-hi">
              टाइपिंग टेस्ट और अभ्यास संसाधनों तक त्वरित पहुँच
            </span>
          </div>
        </div>

        <div
          className="user-dashboard-courses-modern four-col-layout dashboard-cards-spacing"
          style={{ margin: '20px auto 0 auto', maxWidth: 1400 }}
        >
          {panelItems.map((item, idx) => (
            <PanelItem key={item.title} {...item} isNew={idx === 0} accentColor={cardAccents[idx % cardAccents.length]} />
          ))}
        </div>
      </section>

      {/* Security / Help note */}
      <section className="gov-section gov-help-bar-wrap">
        <div className="gov-help-bar">
          <span className="gov-help-bar-icon">📞</span>
          <div className="gov-help-bar-content">
            <span className="gov-help-bar-title">Helpdesk:</span>
            <span className="gov-help-bar-desc">
              If you face any issue, please use <Link to="/contact-us">Contact Us</Link> for support.
            </span>
            <span className="gov-help-bar-desc-hi">
              किसी भी समस्या के लिए “Contact Us” के माध्यम से सहायता लें।
            </span>
          </div>
        </div>
      </section>

      <div style={{ height: 0 }} />

      <section className="features-grid">
        {features.map((feature, index) => (
          <FeatureCard key={index} {...feature} />
        ))}
      </section>

      {/* 1. Why Use Our Typing Test? — Custom Distinct Section */}
      <section className="why-typinghub-section">
        <h2 className="home-section-heading">
          <FontAwesomeIcon icon={faRocket} className="home-section-icon" style={{ color: '#1e3a8a' }} />
          Why Use Our Typing Test?
        </h2>
        <p className="home-section-subtext">
          TypingHub offers an exam-like environment mimicking official SSC-NIC &amp; TCS software used in government clerical recruitment exams.
        </p>

        <div className="why-grid-container">
          <div className="why-feature-pill-card">
            <span className="why-pill-badge">EXAM MATCH</span>
            <h3>Real Exam Pattern Based</h3>
            <p>Exact time limits, font layouts &amp; passage length matching SSC &amp; Railway tests.</p>
          </div>
          <div className="why-feature-pill-card">
            <span className="why-pill-badge">DUAL FONT</span>
            <h3>Hindi &amp; English Typing</h3>
            <p>Practice English QWERTY or Hindi Krutidev 010 &amp; Mangal Inscript/Remington.</p>
          </div>
          <div className="why-feature-pill-card">
            <span className="why-pill-badge">ANALYTICS</span>
            <h3>Instant Speed &amp; Accuracy</h3>
            <p>Real-time calculation of Gross WPM, Net WPM, accuracy %, and key depressions.</p>
          </div>
          <div className="why-feature-pill-card">
            <span className="why-pill-badge">CREDENTIAL</span>
            <h3>Free Verified Certificate</h3>
            <p>Qualify 3 exam stages to download official PDF certificates with QR verification.</p>
          </div>
        </div>
      </section>

      {/* 2. Government Typing Test Overview — Specs Board */}
      <section className="exam-overview-section">
        <h2 className="home-section-heading">
          <FontAwesomeIcon icon={faClipboardCheck} className="home-section-icon" style={{ color: '#1e3a8a' }} />
          Government Typing Test Specifications
        </h2>
        <p className="home-section-subtext">Key qualifying parameters and speed criteria for major government recruitment exams.</p>

        <div className="overview-specs-grid">
          <div className="overview-spec-box">
            <div className="spec-tag">SSC CGL / CHSL</div>
            <h3>2,000 Key Depressions</h3>
            <p>15-Minute session (35 WPM English / 30 WPM Hindi) on official NIC software interface.</p>
          </div>
          <div className="overview-spec-box">
            <div className="spec-tag">RRB NTPC</div>
            <h3>30–35 WPM Requirement</h3>
            <p>10-Minute session in TCS software environment supporting Devlys 010 &amp; Mangal fonts.</p>
          </div>
          <div className="overview-spec-box">
            <div className="spec-tag">ACCURACY MARGIN</div>
            <h3>Max 5% Mistakes Allowed</h3>
            <p>Strict evaluation cutoff. We recommend maintaining 95%+ accuracy in practice.</p>
          </div>
          <div className="overview-spec-box">
            <div className="spec-tag">EXAM SOFTWARE</div>
            <h3>NIC &amp; TCS Simulation</h3>
            <p>Identical layout, font sizing, line spacing, and backspace behavior as actual exams.</p>
          </div>
        </div>
      </section>

      {/* 3. Expert Preparation Tips — Numbered Guide */}
      <section className="expert-tips-section">
        <h2 className="home-section-heading">
          <FontAwesomeIcon icon={faLightbulb} className="home-section-icon" style={{ color: '#1e3a8a' }} />
          Expert Preparation Tips for Typing Tests
        </h2>
        <p className="home-section-subtext">Proven strategies to increase WPM speed and minimize mistakes during government exams.</p>

        <div className="tips-steps-grid">
          <div className="tip-step-card">
            <div className="tip-step-num">01</div>
            <h3>Daily Timed Practice</h3>
            <p>Practice daily with 10-15 minute mock passages to build muscle memory and reach 35+ WPM consistently.</p>
          </div>
          <div className="tip-step-card">
            <div className="tip-step-num">02</div>
            <h3>Simulate Exam Pressure</h3>
            <p>Disable backspace in custom practice tests to simulate real exam conditions and reduce accidental mistakes.</p>
          </div>
          <div className="tip-step-card">
            <div className="tip-step-num">03</div>
            <h3>Master Hindi Fonts</h3>
            <p>Learn Krutidev 010 or Mangal (Inscript/Remington) font mappings thoroughly for RRB and state Hindi tests.</p>
          </div>
          <div className="tip-step-card">
            <div className="tip-step-num">04</div>
            <h3>Accuracy Before Speed</h3>
            <p>Focus on 95%+ accuracy first. Speed naturally follows once finger positioning becomes second nature.</p>
          </div>
        </div>
      </section>

      {/* 4. Latest Government Exam Updates 2025-26 */}
      <section className="exam-updates-section">
        <h2 className="home-section-heading">
          <FontAwesomeIcon icon={faCalendar} className="home-section-icon" style={{ color: '#1e3a8a' }} />
          Latest Government Exam Updates 2025–26
        </h2>
        <p className="home-section-subtext">Recent notifications and pattern updates for upcoming government typing tests.</p>

        <div className="updates-board-grid">
          <div className="update-item-card">
            <div className="update-year-badge">2025 NOTIFICATION</div>
            <h3>SSC CGL 2025</h3>
            <p>Computer-based Data Entry Speed Test (DEST) mandatory for Tax Assistant and Executive posts on NIC software.</p>
          </div>
          <div className="update-item-card">
            <div className="update-year-badge">2025 NOTIFICATION</div>
            <h3>RRB NTPC 2025</h3>
            <p>Updated Hindi typing specifications supporting both Devlys 010 and Mangal font options via TCS exam portal.</p>
          </div>
          <div className="update-item-card">
            <div className="update-year-badge">STATE EXAMS</div>
            <h3>Police &amp; Court Clerk</h3>
            <p>State-specific typing test speed requirements ranging from 30 WPM to 40 WPM with strict accuracy cutoffs.</p>
          </div>
          <div className="update-item-card">
            <div className="update-year-badge">STATE CERTIFICATION</div>
            <h3>CPCT Assessment</h3>
            <p>Centralized typing proficiency test scorecards recognized across multiple state government departments.</p>
          </div>
        </div>
      </section>

      {/* 5. Success Stories & Testimonials */}
      <section className="testimonials-section">
        <h2 className="home-section-heading">
          <FontAwesomeIcon icon={faStar} className="home-section-icon" style={{ color: '#1e3a8a' }} />
          Success Stories &amp; Testimonials
        </h2>
        <p className="home-section-subtext">Real success stories from aspirants who qualified government typing tests using TypingHub.</p>

        <div className="testimonials-grid">
          <div className="testimonial-card">
            <div className="testimonial-header">
              <div className="avatar-circle">R</div>
              <div>
                <h3>Rahul Sharma</h3>
                <span className="testimonial-tag">SSC CGL Qualified</span>
              </div>
              <span className="wpm-badge">42 WPM</span>
            </div>
            <p className="testimonial-quote">"TypingHub's NIC software simulation helped me clear the SSC CGL DEST effortlessly on my first attempt!"</p>
          </div>

          <div className="testimonial-card">
            <div className="testimonial-header">
              <div className="avatar-circle">P</div>
              <div>
                <h3>Priya Verma</h3>
                <span className="testimonial-tag">RRB NTPC Qualified</span>
              </div>
              <span className="wpm-badge">38 WPM</span>
            </div>
            <p className="testimonial-quote">"Practicing Mangal font Hindi passages here gave me immense confidence for RRB NTPC typing test."</p>
          </div>

          <div className="testimonial-card">
            <div className="testimonial-header">
              <div className="avatar-circle">A</div>
              <div>
                <h3>Amit Kumar</h3>
                <span className="testimonial-tag">Court DEST Qualified</span>
              </div>
              <span className="wpm-badge">+10 WPM</span>
            </div>
            <p className="testimonial-quote">"My speed jumped from 25 to 35 WPM within just 2 weeks of consistent daily mock tests!"</p>
          </div>

          <div className="testimonial-card">
            <div className="testimonial-header">
              <div className="avatar-circle">5K</div>
              <div>
                <h3>5,000+ Candidates</h3>
                <span className="testimonial-tag">Pan-India Aspirants</span>
              </div>
              <span className="wpm-badge">QUALIFIED</span>
            </div>
            <p className="testimonial-quote">"Over 5,000 students successfully cleared official government typing tests in 2024-25."</p>
          </div>
        </div>
      </section>

      {/* YouTube / Media — after main content blocks */}
      <YouTubeSection />

      

      {/* Our Achievements — Upgraded */}
      <section className="achievements-section-clean">
        <h2 className="home-section-heading">
          <FontAwesomeIcon icon={faChartBar} className="home-section-icon" style={{ color: '#2563eb' }} />
          Our Platform Achievements
        </h2>
        <p className="home-section-subtext">Empowering thousands of aspirants across India with real exam-pattern typing practice &amp; verified certification.</p>
        <div className="achievements-grid-clean">
          <div className="achievement-card-clean blue">
            <span className="achievement-pill blue">PAN-INDIA REACH</span>
            <div className="achievement-number-clean">50,000+</div>
            <div className="achievement-text-clean">Active Exam Aspirants</div>
          </div>
          <div className="achievement-card-clean green">
            <span className="achievement-pill green">VERIFIED SUCCESS</span>
            <div className="achievement-number-clean">95%</div>
            <div className="achievement-text-clean">DEST Qualifying Rate</div>
          </div>
          <div className="achievement-card-clean orange">
            <span className="achievement-pill orange">INSTITUTE TRUST</span>
            <div className="achievement-number-clean">100+</div>
            <div className="achievement-text-clean">Coaching Partners</div>
          </div>
          <div className="achievement-card-clean purple">
            <span className="achievement-pill purple">ALWAYS ONLINE</span>
            <div className="achievement-number-clean">24/7</div>
            <div className="achievement-text-clean">Free Unlimited Practice</div>
          </div>
        </div>
      </section>

      {/* Certificate Instructions Section — Official & Clean */}
      <section className="certificate-info-section-clean">
        <h2 className="home-section-heading">
          <FontAwesomeIcon icon={faAward} className="home-section-icon" style={{ color: '#1e3a8a' }} />
          Official Typing Certification Instructions
        </h2>
        <p className="home-section-subtext">Complete 3 qualifying 10-minute exam sessions to generate your official verified typing speed certificate.</p>
        
        <div className="cert-steps-grid-clean">
          <div className="cert-step-card-clean">
            <span className="cert-step-number">STEP 01</span>
            <h3 className="cert-step-title">3 Exam Sessions</h3>
            <p className="cert-step-desc">Complete 3 separate 10-minute exam sessions to verify consistent typing speed &amp; accuracy across passages.</p>
          </div>

          <div className="cert-step-card-clean">
            <span className="cert-step-number">STEP 02</span>
            <h3 className="cert-step-title">Qualification Criteria</h3>
            <p className="cert-step-desc">Achieve a minimum speed of <strong>20 WPM</strong>, <strong>75% Accuracy</strong>, and <strong>150 typed words</strong> per stage.</p>
          </div>

          <div className="cert-step-card-clean">
            <span className="cert-step-number">STEP 03</span>
            <h3 className="cert-step-title">Instant Verified Certificate</h3>
            <p className="cert-step-desc">After passing all 3 sessions, enter candidate details to download your official PDF certificate with QR verification.</p>
          </div>
        </div>

        <div className="cert-actions-clean">
          <Link to="/typing-certificate-test" className="cert-main-btn">Start Certificate Test</Link>
          <Link to="/certificate" className="cert-sec-btn">View Progress Tracker</Link>
          <Link to="/certificate-verification" className="cert-sec-btn">Verify Online</Link>
        </div>
      </section>

      {/* Practice Resources Section — Upgraded & Rich Data */}
      <section className="resources-section-clean">
        <h2 className="home-section-heading">
          <FontAwesomeIcon icon={faBook} className="home-section-icon" style={{ color: '#2563eb' }} />
          Practice Resources &amp; Exam Tools
        </h2>
        <p className="home-section-subtext">Comprehensive mock tests, real-time diagnostic analytics, and official verification for government exam candidates.</p>
        
        <div className="resources-grid-clean cols-3">
          <div className="resource-card-clean">
            <span className="resource-badge-pill blue">Exam Mock Tests</span>
            <h3 className="resource-title-clean">SSC &amp; RRB Exam Patterns</h3>
            <p className="resource-desc-clean">10 &amp; 15-min mock passages for SSC CGL, CHSL, RRB NTPC &amp; Court DEST tests with NIC/TCS software simulation.</p>
            <Link to="/exam-wise-test" className="resource-action-btn blue">Explore Exam Tests →</Link>
          </div>

          <div className="resource-card-clean">
            <span className="resource-badge-pill green">Diagnostic Engine</span>
            <h3 className="resource-title-clean">Real-Time Performance Analytics</h3>
            <p className="resource-desc-clean">Instant Gross WPM, Net WPM, accuracy %, and key depression count with detailed error breakdown after every session.</p>
            <Link to="/typing-test" className="resource-action-btn green">Start Free Practice →</Link>
          </div>

          <div className="resource-card-clean">
            <span className="resource-badge-pill purple">Skill Verification</span>
            <h3 className="resource-title-clean">Official Typing Certification</h3>
            <p className="resource-desc-clean">Pass 3 qualified 10-min exam stages (20 WPM, 75% accuracy) to earn a verified PDF certificate with QR code.</p>
            <Link to="/typing-certificate-test" className="resource-action-btn purple">Get Certified Now →</Link>
          </div>
        </div>
      </section>

      {/* Exam Categories Section — Upgraded & Rich Data */}
      <section className="exam-categories-clean">
        <h2 className="home-section-heading">
          <FontAwesomeIcon icon={faKeyboard} className="home-section-icon" style={{ color: '#2563eb' }} />
          Popular Government Exam Categories
        </h2>
        <p className="home-section-subtext">Passage patterns and mock typing software tailored for top government recruitment exams.</p>
        
        <div className="category-grid-clean">
          <div className="category-card-clean blue">
            <div className="category-icon-clean blue">
              <FontAwesomeIcon icon={faKeyboard} />
            </div>
            <h3 className="category-title-clean">SSC CHSL Typing Test</h3>
            <p className="category-desc-clean">2,000 Key Depressions in 15 Minutes based on official SSC NIC software pattern.</p>
            <Link to="/ssc-chsl-test" className="category-btn blue">Start SSC CHSL Mock →</Link>
          </div>

          <div className="category-card-clean green">
            <div className="category-icon-clean green">
              <FontAwesomeIcon icon={faFileAlt} />
            </div>
            <h3 className="category-title-clean">SSC CGL DEST Test</h3>
            <p className="category-desc-clean">Computer-based Data Entry Speed Test for Tax Assistant &amp; Executive posts.</p>
            <Link to="/ssc-cgl-test" className="category-btn green">Start SSC CGL Mock →</Link>
          </div>

          <div className="category-card-clean orange">
            <div className="category-icon-clean orange">
              <FontAwesomeIcon icon={faPenToSquare} />
            </div>
            <h3 className="category-title-clean">RRB NTPC Typing Test</h3>
            <p className="category-desc-clean">TCS exam environment with Krutidev 010 &amp; Mangal font support for Hindi &amp; English.</p>
            <Link to="/rrb-ntpc-test" className="category-btn orange">Start RRB NTPC Mock →</Link>
          </div>

          <div className="category-card-clean purple">
            <div className="category-icon-clean purple">
              <FontAwesomeIcon icon={faChalkboardTeacher} />
            </div>
            <h3 className="category-title-clean">Court Assistant DEST</h3>
            <p className="category-desc-clean">High accuracy legal passage typing test for High Court &amp; District Court clerks.</p>
            <Link to="/junior-court-assistant-test" className="category-btn purple">Start Court DEST Mock →</Link>
          </div>
        </div>
      </section>

      {/* Pro Tips Section */}
      <section className="typing-tips">
        <div className="tips-container">
          <div className="tips-header">
            <h2 className="section-title">Pro Typing Tips</h2>
            <p className="tips-subtitle">Expert guidance to boost your typing skills</p>
          </div>
          <div className="tips-grid">
            <div className="tip-card">
              <div className="tip-icon-wrapper">
                <FontAwesomeIcon icon={faUserGraduate} className="tip-icon" />
              </div>
              <h3 className="tip-title">Maintain Proper Posture</h3>
              <p className="tip-description">Keep your back straight, feet flat on the floor, and wrists elevated while typing to prevent fatigue and improve speed.</p>
            </div>
            <div className="tip-card">
              <div className="tip-icon-wrapper">
                <FontAwesomeIcon icon={faCheckCircle} className="tip-icon" />
              </div>
              <h3 className="tip-title">Focus on Accuracy First</h3>
              <p className="tip-description">Start slow and focus on accuracy. Speed will naturally improve as you develop muscle memory and confidence.</p>
            </div>
            <div className="tip-card">
              <div className="tip-icon-wrapper">
                <FontAwesomeIcon icon={faCalendar} className="tip-icon" />
              </div>
              <h3 className="tip-title">Consistent Daily Practice</h3>
              <p className="tip-description">Practice consistently for at least 15-20 minutes daily. Regular short sessions are more effective than occasional long ones.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions — Upgraded */}
      <section className="faq-section-clean">
        <h2 className="home-section-heading">
          <FontAwesomeIcon icon={faQuestionCircle} className="home-section-icon" style={{ color: '#2563eb' }} />
          Frequently Asked Questions
        </h2>
        <p className="home-section-subtext">Find quick answers to common queries about government typing tests and certification</p>
        
        <div className="faq-grid-clean">
          <div className="faq-card-clean">
            <div className="faq-card-header">
              <span className="faq-pill">WPM Speed</span>
              <h3>What is the minimum typing speed required for government exams?</h3>
            </div>
            <p className="faq-answer-clean">
              For most government exams like SSC CGL/CHSL, the minimum requirement is 35 WPM for English and 30 WPM for Hindi typing. Aiming for 40+ WPM ensures a comfortable margin during live exams.
            </p>
          </div>

          <div className="faq-card-clean">
            <div className="faq-card-header">
              <span className="faq-pill">Accuracy</span>
              <h3>How accurate does my typing need to be?</h3>
            </div>
            <p className="faq-answer-clean">
              Government exams typically allow up to 5% errors (95%+ accuracy required). TypingHub tracks real-time accuracy and error percentages to ensure your accuracy stays above qualifying benchmarks.
            </p>
          </div>

          <div className="faq-card-clean">
            <div className="faq-card-header">
              <span className="faq-pill">Exam Software</span>
              <h3>Which typing software is used in government exams?</h3>
            </div>
            <p className="faq-answer-clean">
              SSC exams use NIC software while RRB tests are conducted on TCS platforms. TypingHub accurately simulates both software environments so you feel confident on exam day.
            </p>
          </div>

          <div className="faq-card-clean">
            <div className="faq-card-header">
              <span className="faq-pill">Practice Routine</span>
              <h3>How long should I practice daily?</h3>
            </div>
            <p className="faq-answer-clean">
              We recommend 30-45 minutes of daily practice split into 10-15 minute sessions. Consistent daily practice builds muscle memory much faster than long sporadic sessions.
            </p>
          </div>

          <div className="faq-card-clean">
            <div className="faq-card-header">
              <span className="faq-pill">Certificate</span>
              <h3>Is the typing certificate from TypingHub valid?</h3>
            </div>
            <p className="faq-answer-clean">
              Our verified certificates validate your typing speed and accuracy for job applications, resumes, and skill verification. Official exam authorities conduct their own final qualifying tests.
            </p>
          </div>

          <div className="faq-card-clean">
            <div className="faq-card-header">
              <span className="faq-pill">Hindi Typing</span>
              <h3>Can I practice Hindi typing on your platform?</h3>
            </div>
            <p className="faq-answer-clean">
              Yes! TypingHub provides full Hindi typing support in both Krutidev 010 and Mangal (Inscript/Remington) fonts, fully aligned with SSC and RRB NTPC exam specifications.
            </p>
          </div>
        </div>
      </section>

      {/* Competition Modals */}
      <CompetitionRegistrationModal 
        isOpen={isRegistrationModalOpen}
        onClose={() => setIsRegistrationModalOpen(false)}
      />
      
      <CompetitionJoinModal 
        isOpen={isJoinModalOpen}
        onClose={() => setIsJoinModalOpen(false)}
        onJoinSuccess={handleJoinSuccess}
      />
    </div>
  );
};

export default Home; 