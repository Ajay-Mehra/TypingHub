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

  // Fetch custom slides from API
  useEffect(() => {
    const fetchCustomSlides = async () => {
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
      } catch (error) {
        console.error('Error fetching custom slides:', error);
      }
    };

    fetchCustomSlides();
  }, []);

  // Build ticker items from competition status and custom slides
  const tickerItems: { tag: string; tagClass: string; text: string; onClick?: () => void; link?: string }[] = [];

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
      tagClass: '',
      text: `Weekly typing competition registration is open. Entry fee: ₹${competitionStatus?.entryFee || 0}. Maximum prize: ₹${competitionStatus?.prizes?.first || 0}. Min participants: ${competitionStatus?.minSlots || 0}.`,
      onClick: onRegisterClick
    });
  }

  if (competitionStatus?.isCompetitionActive) {
    tickerItems.push({
      tag: 'LIVE',
      tagClass: 'live',
      text: `Live competition active with ${competitionStatus?.totalRegistrations || 0} participants. Prize pool: ₹${(competitionStatus?.prizes?.first || 0) + (competitionStatus?.prizes?.second || 0) + (competitionStatus?.prizes?.third || 0)}.`,
      onClick: onJoinClick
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

  return (
    <section className="hero-section">
      <div className="hero-content">
        <div className="gov-hero-badge" aria-label="Notice">
          <span className="gov-hero-badge-hi">सूचना</span>
          <span className="gov-hero-badge-sep" aria-hidden="true">/</span>
          <span className="gov-hero-badge-en">Notice</span>
        </div>

        <h1>Free Typing Test Practice for Government Exams</h1>
        <p>
          Practice for SSC-CGL, SSC-CHSL, RRB-NTPC, Police, and other govt exams.
          <span className="gov-subline">सरकारी परीक्षाओं हेतु टाइपिंग अभ्यास</span>
        </p>
      </div>

      {/* News Ticker - slides right to left like TV news */}
      {tickerItems.length > 0 && (
        <div className="news-ticker-bar" role="marquee" aria-label="Live updates">
          <div className="news-ticker-track-wrapper">
            <div className="news-ticker-track">
              {/* Duplicate items for seamless loop */}
              {[...tickerItems, ...tickerItems].map((item, idx) => (
                item.link ? (
                  <Link key={idx} to={item.link} className="news-ticker-item">
                    <span className={`news-ticker-tag ${item.tagClass}`}>{item.tag}</span>
                    <span className="news-ticker-text">{item.text}</span>
                    <span className="news-ticker-dot" aria-hidden="true">●</span>
                  </Link>
                ) : (
                  <button key={idx} type="button" className="news-ticker-item" onClick={item.onClick}>
                    <span className={`news-ticker-tag ${item.tagClass}`}>{item.tag}</span>
                    <span className="news-ticker-text">{item.text}</span>
                    <span className="news-ticker-dot" aria-hidden="true">●</span>
                  </button>
                )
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
  '#e65100', // Advance Mode - darker orange for better contrast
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

// List Sections: Add fade-in animation
const ListSection = memo(({ title, description, items }: {
  title: string;
  description: string;
  items: string[];
}) => (
  <div className="list-section upgraded-list-section home-premium-list-section">
    <h2>{title}</h2>
    <p>{description}</p>
    <ul>
      {items.map((item, index) => (
        <li
          key={index}
          className="list-fade-in"
          style={{ animationDelay: `${index * 0.07}s` }}
        >
          <FontAwesomeIcon icon={faCheckCircle} className="list-check-icon" /> {item}
        </li>
      ))}
        </ul>
      </div>
));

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
  <section className="youtube-section">
    <div className="youtube-container">
      <h2 className="section-title">
        <FontAwesomeIcon icon={faPlay} style={{ color: '#ff0000', marginRight: '10px' }} />
        Media Section
      </h2>
      <p className="section-description">
        Official video updates and guidance for government typing exam preparation.
      </p>
      <div className="video-container">
        <div className="video-wrapper">
          <LiteYouTube videoId="dQw4w9WgXcQ" title="TypingHub Introduction Video" className="youtube-video" />
        </div>
        <div className="video-description">
          <p>Watch our comprehensive introduction to understand how TypingHub can help you excel in government typing exams.</p>
        </div>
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
    title: 'TypingHub - Free Typing Test Practice for SSC, RRB, Government Exams | Hindi & English Typing',
    description: 'Master typing for government exams with TypingHub. Free SSC-CGL, SSC-CHSL, RRB-NTPC typing tests. Practice Hindi & English typing with real exam patterns. Get typing certificates and improve speed & accuracy. 50,000+ students trust us for government exam preparation.',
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

      {/* Services / सेवाएँ */}
      <section className="gov-section gov-services">
        <div className="gov-section-header">
          <h2 className="gov-section-title">Services / सेवाएँ</h2>
          <p className="gov-section-subtitle">
            Quick access to typing tests, exam-wise practice and course resources.
            <span className="gov-section-subtitle-hi">टाइपिंग टेस्ट और अभ्यास संसाधनों तक त्वरित पहुँच</span>
          </p>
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
      <section className="gov-section gov-help">
        <div className="gov-help-box">
          <div className="gov-help-title">Helpdesk / सहायता</div>
          <div className="gov-help-text">
            If you face any issue, please use Contact Us for support.
            <span className="gov-help-text-hi">किसी भी समस्या के लिए “Contact Us” के माध्यम से सहायता लें।</span>
          </div>
        </div>
      </section>

      <div style={{ height: 0 }} />

      <section className="features-grid">
        {features.map((feature, index) => (
          <FeatureCard key={index} {...feature} />
        ))}
      </section>

      {listSections.map((section, index) => (
        <ListSection key={index} {...section} />
      ))}

      {/* YouTube / Media — after main content blocks */}
      <YouTubeSection />

      

      <section className="achievements">
        <h2 className="section-title achievements-title">
          <FontAwesomeIcon icon={faChartBar} className="title-icon" />
          Our Achievements
        </h2>
        <div className="achievements-grid">
          {achievements.map((achievement, index) => (
            <AchievementCard key={index} {...achievement} />
          ))}
      </div>
      </section>

      {/* Certificate Instructions Section */}
      <section className="certificate-info-section">
        <h2 className="section-title">Certificate Instructions</h2>
        <div className="certificate-info-card">
          <div className="certificate-step">
            <span className="step-badge">Step 1</span>
            <p className="certificate-info-line">
              Certificate pane ke liye pehle typing test complete karein.
            </p>
          </div>
          <div className="certificate-step">
            <span className="step-badge">Step 2</span>
            <p className="certificate-info-line">
              Required speed aur accuracy criteria meet hone par certificate option enable ho jayega.
            </p>
          </div>
          <div className="certificate-step">
            <span className="step-badge">Step 3</span>
            <p className="certificate-info-line">
              Uske baad certificate page se generate/download karein aur verification page par check karein.
            </p>
          </div>
          <div className="certificate-actions">
            <Link to="/certificate" className="certificate-btn">Get Certificate</Link>
            <Link to="/certificate-verification" className="certificate-btn secondary">Verify Certificate</Link>
          </div>
        </div>
      </section>

      {/* Practice Resources Section */}
      <section className="resources-section">
        <div className="resources-container">
          <div className="resources-header">
            <h2 className="section-title">Practice Resources</h2>
            <p className="resources-subtitle">Everything you need to master typing for government exams</p>
          </div>
          <div className="resources-grid">
            <div className="resource-card">
              <div className="modern-panel-icon-wrapper" style={{ background: '#1976d2' }}>
                <FontAwesomeIcon icon={faKeyboard} className="modern-panel-icon" />
              </div>
              <h3 className="resource-title">Study Materials</h3>
              <p className="resource-desc">Access comprehensive study materials designed by typing experts</p>
              <ol className="resource-features">
                <li>Detailed typing lessons</li>
                <li>Structured practice exercises</li>
                <li>Exam-pattern mock tests</li>
              </ol>
            </div>
            <div className="resource-card">
              <div className="modern-panel-icon-wrapper" style={{ background: '#2e7d32' }}>
                <FontAwesomeIcon icon={faFileAlt} className="modern-panel-icon" />
              </div>
              <h3 className="resource-title">Interactive Platform</h3>
              <p className="resource-desc">Learn with our smart, real-time typing platform</p>
              <ol className="resource-features">
                <li>Instant speed &amp; accuracy feedback</li>
                <li>Detailed progress tracking</li>
                <li>Performance analytics reports</li>
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* Exam Categories Section */}
      <section className="exam-categories">
        <h2 className="section-title">Popular Exam Categories</h2>
        <div className="category-grid">
          <div className="category-card">
            <div className="modern-panel-icon-wrapper" style={{ background: '#1976d2' }}>
              <FontAwesomeIcon icon={faKeyboard} className="modern-panel-icon" />
            </div>
            <h3 className="category-title">SSC CHSL</h3>
            <p className="category-stats">5000+ Students Enrolled</p>
            <Link to="/ssc-chsl-test" className="primary-button">Practice Now</Link>
          </div>
          <div className="category-card">
            <div className="modern-panel-icon-wrapper" style={{ background: '#2e7d32' }}>
              <FontAwesomeIcon icon={faFileAlt} className="modern-panel-icon" />
            </div>
            <h3 className="category-title">SSC CGL</h3>
            <p className="category-stats">4500+ Students Enrolled</p>
            <Link to="/ssc-cgl-test" className="primary-button">Practice Now</Link>
          </div>
          <div className="category-card">
            <div className="modern-panel-icon-wrapper" style={{ background: '#e65100' }}>
              <FontAwesomeIcon icon={faPenToSquare} className="modern-panel-icon" />
            </div>
            <h3 className="category-title">RRB NTPC</h3>
            <p className="category-stats">3800+ Students Enrolled</p>
            <Link to="/rrb-ntpc-test" className="primary-button">Practice Now</Link>
          </div>
          <div className="category-card">
            <div className="modern-panel-icon-wrapper" style={{ background: '#8e24aa' }}>
              <FontAwesomeIcon icon={faChalkboardTeacher} className="modern-panel-icon" />
            </div>
            <h3 className="category-title">Court Assistant</h3>
            <p className="category-stats">3200+ Students Enrolled</p>
            <Link to="/junior-court-assistant-test" className="primary-button">Practice Now</Link>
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

      {/* Comprehensive FAQ Section */}
      <section className="faq-section">
        <div className="faq-container">
          <div className="faq-header">
            <h2 className="section-title">Frequently Asked Questions</h2>
            <p className="faq-subtitle">Find answers to common questions about our platform</p>
          </div>
          <div className="faq-list">
            <div className="faq-item">
              <div className="faq-question-wrapper">
                <FontAwesomeIcon icon={faQuestionCircle} className="faq-question-icon" />
                <h3 className="faq-question">What is the minimum typing speed required for government exams?</h3>
              </div>
              <p className="faq-answer">
                For most government exams like SSC CGL/CHSL, the minimum requirement is 35 WPM (Words Per Minute) for English and 30 WPM for Hindi typing. However, we recommend aiming for 40+ WPM to ensure you pass comfortably.
              </p>
            </div>

            <div className="faq-item">
              <div className="faq-question-wrapper">
                <FontAwesomeIcon icon={faQuestionCircle} className="faq-question-icon" />
                <h3 className="faq-question">How accurate does my typing need to be?</h3>
              </div>
              <p className="faq-answer">
                Government exams typically allow up to 5% errors. We recommend maintaining at least 95% accuracy during practice. Our platform provides real-time accuracy feedback to help you improve.
              </p>
            </div>

            <div className="faq-item">
              <div className="faq-question-wrapper">
                <FontAwesomeIcon icon={faQuestionCircle} className="faq-question-icon" />
                <h3 className="faq-question">Which typing software is used in government exams?</h3>
              </div>
              <p className="faq-answer">
                SSC uses NIC software, while RRB uses TCS platform. Our typing tests simulate these real exam environments, so you'll be familiar with the interface when you take the actual exam.
              </p>
            </div>

            <div className="faq-item">
              <div className="faq-question-wrapper">
                <FontAwesomeIcon icon={faQuestionCircle} className="faq-question-icon" />
                <h3 className="faq-question">How long should I practice daily?</h3>
              </div>
              <p className="faq-answer">
                We recommend 30-45 minutes of daily practice. Start with 15-minute sessions and gradually increase. Consistency is more important than long, infrequent practice sessions.
              </p>
            </div>

            <div className="faq-item">
              <div className="faq-question-wrapper">
                <FontAwesomeIcon icon={faQuestionCircle} className="faq-question-icon" />
                <h3 className="faq-question">Is the typing certificate from TypingHub valid for government jobs?</h3>
              </div>
              <p className="faq-answer">
                Our certificates demonstrate your typing proficiency and can be included in your resume. However, government exams have their own typing tests that you must pass to qualify for the position.
              </p>
            </div>

            <div className="faq-item">
              <div className="faq-question-wrapper">
                <FontAwesomeIcon icon={faQuestionCircle} className="faq-question-icon" />
                <h3 className="faq-question">Can I practice Hindi typing on your platform?</h3>
              </div>
              <p className="faq-answer">
                Yes! We offer comprehensive Hindi typing practice with proper fonts (Krutidev, Mangal) that are commonly used in government exams. Our platform supports both Hindi and English typing practice.
              </p>
            </div>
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