import React, { lazy, memo, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import axios from 'axios';

import {
  faKeyboard,
  faFileAlt,
  faBook,
  faChalkboardTeacher,
  faStar,
  faPenToSquare,
  faRocket,
  faClipboardCheck,
  faShieldAlt,
  faAward,
  faChartBar,
  faLightbulb,
  faQuestionCircle,
  faCalendar,
  faHeadset,
  faGraduationCap,
  faLandmark,
  faUserGraduate,
  faStopwatch,
  faInfinity,
  faPause,
  faPlay
} from '@fortawesome/free-solid-svg-icons';
import { useCompetition } from '../contexts/CompetitionContext';
import { API_CONFIG } from '../config/api';
import { HOME_FEATURED_GUIDES } from '../data/examRelatedGuides';
import HeroTachometerGauge from '../components/Hero/HeroTachometerGauge';
import './Home.css';

// These dialogs are sizeable and are never visible during the initial page
// render. Keep them out of the mobile critical path and fetch them only when a
// visitor actually opens a competition action.
const CompetitionRegistrationModal = lazy(() => import('../components/Competition/CompetitionRegistrationModal'));
const CompetitionJoinModal = lazy(() => import('../components/Competition/CompetitionJoinModal'));

type TickerTone =
  | 'live'
  | 'results'
  | 'news'
  | 'important'
  | 'new'
  | 'update'
  | 'urgent'
  | 'announcement'
  | 'alert'
  | 'info'
  | 'success'
  | 'warning'
  | 'telegram';

interface HeroSlide {
  text: string;
  link?: string;
  order?: number;
  tag?: string;
  tagClass?: TickerTone;
}

interface ActiveCoupon {
  code: string;
  discountType: 'percentage' | 'flat';
  discountValue: number;
}

interface TickerItem {
  text: string;
  link?: string;
  linkText?: string;
  onClick?: () => void;
  tag?: string;
  tagClass?: TickerTone;
}

const isExternalHref = (href: string): boolean => /^https?:\/\//i.test(href);

const inferTickerTone = (link?: string, tagClass?: string): TickerTone | undefined => {
  if (tagClass) return tagClass as TickerTone;
  const target = (link || '').toLowerCase();
  if (target.includes('t.me/') || target.includes('telegram')) return 'telegram';
  return undefined;
};

const renderTickerText = (text: string) => {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, index) => {
    const marked = part.match(/^\*\*([^*]+)\*\*$/);
    if (marked) {
      return (
        <mark key={index} className="home-hero-ticker-mark">
          {marked[1]}
        </mark>
      );
    }
    return <React.Fragment key={index}>{part}</React.Fragment>;
  });
};

const TickerCta = ({ item, tabIndex }: { item: TickerItem; tabIndex?: number }) => {
  const tone = item.tagClass || 'info';
  const className = `home-hero-ticker-link tone-${tone}`;
  const label = item.linkText || 'Learn More';

  if (item.onClick) {
    return (
      <button
        type="button"
        className={`${className} home-hero-ticker-btn`}
        onClick={item.onClick}
        tabIndex={tabIndex}
      >
        {label}
      </button>
    );
  }

  if (!item.link) return null;

  if (isExternalHref(item.link)) {
    return (
      <a
        href={item.link}
        className={className}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={tabIndex}
      >
        {label}
      </a>
    );
  }

  return (
    <Link to={item.link} className={className} tabIndex={tabIndex}>
      {label}
    </Link>
  );
};

// Existing link labels, shared by every news item.
const getLinkText = (link: string): string => {
  const cleanLink = link.toLowerCase().trim();
  if (cleanLink.includes('t.me') || cleanLink.includes('telegram')) return 'Join Telegram';
  if (cleanLink.includes('/typegear')) return 'Shop Keyboards';
  if (cleanLink.includes('/typing-course')) return 'Explore Courses';
  if (cleanLink.includes('/competition-results')) return 'View Rankings';
  if (cleanLink.includes('/blog')) return 'Read Full Article';
  if (cleanLink.includes('/typing-test')) return 'Start Practice Test';
  if (cleanLink.includes('/live-typing-test')) return 'Join Live Typing Test';
  return 'View Update Details';
};

// Memoized components for better performance
const HeroSection = memo(({ onRegisterClick, onJoinClick, competitionStatus }: {
  onRegisterClick: () => void;
  onJoinClick: () => void;
  competitionStatus: ReturnType<typeof useCompetition>['competitionStatus'];
}) => {
  const [customSlides, setCustomSlides] = useState<HeroSlide[]>([]);
  const [activeCoupons, setActiveCoupons] = useState<ActiveCoupon[]>([]);
  const [tickerPaused, setTickerPaused] = useState(false);
  const tickerGroupRef = useRef<HTMLDivElement>(null);
  const tickerTrackRef = useRef<HTMLDivElement>(null);

  // Fetch custom slides and coupons from API on mount immediately so links appear without delay
  useEffect(() => {
    let isMounted = true;
    const fetchTickerData = async () => {
      try {
        const [slidesResponse, couponsResponse] = await Promise.all([
          axios.get<HeroSlide[]>(`${API_CONFIG.BASE_URL}/hero-slides/active`).catch(() => null),
          axios.get<ActiveCoupon[]>(`${API_CONFIG.BASE_URL}/courses/coupons/active`).catch(() => null)
        ]);

        if (isMounted && slidesResponse && Array.isArray(slidesResponse.data)) {
          const activeSlides = [...slidesResponse.data]
            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
          setCustomSlides(activeSlides);
        }

        if (isMounted && couponsResponse && Array.isArray(couponsResponse.data)) {
          setActiveCoupons(couponsResponse.data);
        }
      } catch (error) {
        // silent fallback
      }
    };

    fetchTickerData();

    return () => {
      isMounted = false;
    };
  }, []);

  // Build ticker items from custom slides, active coupons, and competition status
  const tickerItems = useMemo(() => {
    const items: TickerItem[] = [];

    // Add custom slides (News & Announcements → Hero News & Slides)
    customSlides.forEach(slide => {
      items.push({
        text: slide.text,
        link: slide.link,
        linkText: slide.link ? getLinkText(slide.link) : undefined,
        tag: slide.tag,
        tagClass: inferTickerTone(slide.link, slide.tagClass)
      });
    });

    // Add active coupons (Coupon Manager)
    activeCoupons.forEach(coupon => {
      const discountText = coupon.discountType === 'percentage'
        ? `${coupon.discountValue}%`
        : `₹${coupon.discountValue}`;
      items.push({
        text: `Special Offer: Get ${discountText} discount on Typing Courses! Use promo code **${coupon.code}** at checkout.`,
        link: '/typing-course',
        linkText: 'Claim Coupon',
        tag: 'OFFER',
        tagClass: 'success'
      });
    });

    // Add competition items (Competition Manager)
    if (competitionStatus?.isRegistrationActive) {
      items.push({
        text: `Weekly typing competition registration is open. Entry fee: ₹${competitionStatus?.entryFee || 0}. Maximum prize: ₹${competitionStatus?.prizes?.first || 0}. Min participants: ${competitionStatus?.minSlots || 0}.`,
        linkText: 'Register Now',
        onClick: onRegisterClick,
        tag: 'OPEN',
        tagClass: 'important'
      });
    }

    if (competitionStatus?.isCompetitionActive) {
      items.push({
        text: `Live competition active with ${competitionStatus?.totalRegistrations || 0} participants. Prize pool: ₹${(competitionStatus?.prizes?.first || 0) + (competitionStatus?.prizes?.second || 0) + (competitionStatus?.prizes?.third || 0)}.`,
        linkText: 'Join Test',
        onClick: onJoinClick,
        tag: 'LIVE',
        tagClass: 'live'
      });
    }

    if (competitionStatus?.resultsPublished) {
      items.push({
        text: `Competition results published. Total participants: ${competitionStatus?.totalParticipants || 0}. View your rank now!`,
        link: '/competition-results',
        linkText: 'View Leaderboard',
        tag: 'RESULTS',
        tagClass: 'results'
      });
    }

    return items;
  }, [customSlides, activeCoupons, competitionStatus, onRegisterClick, onJoinClick]);

  const hasTicker = tickerItems.length > 0;

  useEffect(() => {
    const group = tickerGroupRef.current;
    if (!group || !hasTicker) return;

    // Keep a readable, constant speed even as news/coupons or fonts change.
    // Both equal-width groups form one loop; only the first is measured.
    const updateDuration = () => {
      const seconds = Math.max(25, group.scrollWidth / 48);
      tickerTrackRef.current?.style.setProperty('--ticker-duration', `${seconds}s`);
    };
    updateDuration();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(updateDuration);
    observer.observe(group);
    return () => observer.disconnect();
  }, [hasTicker, tickerItems]);

  return (
    <section className="hero-section">
      {/* Live WPM Speed Tachometer — Idea 4: Interactive Speedometer Gauge */}
      <div className="hero-tachometer-wrapper">
        <HeroTachometerGauge />
      </div>

      <div className="hero-content">
        <div className="hero-top-badge">
          <span className="hero-badge-indicator">
            <span className="hero-badge-dot"></span>
            <span className="hero-badge-ring"></span>
          </span>
          <span className="hero-badge-text">
            <span className="hero-badge-accent">Independent</span> Typing Exam Simulator &amp; Speed Test
          </span>
        </div>

        <h1>
          Free Typing Test Practice for <span className="hero-title-highlight">Government Exams</span>
        </h1>
        <p>
          Practice for SSC-CGL, SSC-CHSL, RRB-NTPC, Police, and other govt exams.
          <span className="gov-subline">सरकारी परीक्षाओं हेतु टाइपिंग अभ्यास</span>
        </p>

        <div className="home-hero-trust-row">
          <span className="trust-chip">
            <FontAwesomeIcon icon={faShieldAlt} aria-hidden="true" /> Real Exam Pattern
          </span>
          <span className="trust-chip">
            <FontAwesomeIcon icon={faKeyboard} aria-hidden="true" /> Hindi &amp; English
          </span>
          <span className="trust-chip trust-chip--live">
            <span className="live-pulse-dot" aria-hidden="true"></span>
            <FontAwesomeIcon icon={faAward} aria-hidden="true" /> Live Evaluation
          </span>
        </div>
      </div>

      {/* Hero ticker. The bar is always rendered so its 34px band is reserved at
          first paint — the items arrive from the API afterwards and must not
          push the rest of the page down (cumulative layout shift). */}
      <div
        className={`home-hero-ticker-bar${hasTicker ? '' : ' is-empty'}${tickerPaused ? ' is-paused' : ''}`}
        {...(hasTicker
          ? { role: 'region', 'aria-label': 'Latest updates' }
          : { 'aria-hidden': true })}
      >
        {hasTicker && (
          <button
            type="button"
            className="home-hero-ticker-toggle"
            onClick={() => setTickerPaused(prev => !prev)}
            aria-label={tickerPaused ? 'Resume scrolling updates' : 'Pause scrolling updates'}
            aria-pressed={tickerPaused}
            title={tickerPaused ? 'Resume updates' : 'Pause updates'}
          >
            <FontAwesomeIcon icon={tickerPaused ? faPlay : faPause} aria-hidden="true" />
          </button>
        )}
        <div className="home-hero-ticker-track-wrapper">
          <div className="home-hero-ticker-track" ref={tickerTrackRef}>
            {/* Equal groups make the loop seamless. Duplicate links remain
                clickable, but do not repeat in screen-reader or keyboard order. */}
            {[false, true].map(isClone => (
              <div
                key={String(isClone)}
                className="home-hero-ticker-group"
                ref={isClone ? undefined : tickerGroupRef}
                aria-hidden={isClone || undefined}
              >
                {tickerItems.map((item, idx) => (
                  <div
                    key={`${idx}-${item.text}`}
                    className={`home-hero-ticker-item${item.tagClass ? ` tone-${item.tagClass}` : ''}`}
                  >
                    {item.tag ? (
                      <span className={`home-hero-ticker-tag ${item.tagClass || 'info'}`}>
                        {item.tag}
                      </span>
                    ) : null}
                    <span className="home-hero-ticker-text">{renderTickerText(item.text)}</span>
                    <TickerCta item={item} tabIndex={isClone ? -1 : undefined} />
                    <span className="home-hero-ticker-dot" aria-hidden="true" />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
});

// Services / quick-access cards
const panelAccents = ['blue', 'green', 'orange', 'purple'] as const;

const PanelItem = memo(({ icon, title, description, link, linkText, accent, tag }: {
  icon: IconDefinition;
  title: string;
  description: string;
  link: string;
  linkText: string;
  accent: (typeof panelAccents)[number];
  tag: string;
}) => {
  let btnIcon = faKeyboard;
  if (title === 'Exam Wise Test') btnIcon = faFileAlt;
  else if (title === 'Advance Mode') btnIcon = faPenToSquare;
  else if (title === 'Typing Course') btnIcon = faChalkboardTeacher;
  return (
    <Link to={link} className={`th-card modern-panel-card ${accent}`}>
      <div className="modern-panel-icon-wrapper">
        <FontAwesomeIcon icon={icon} className="modern-panel-icon" aria-hidden="true" />
      </div>
      <h3 className="modern-panel-title">{title}</h3>
      <p className="modern-panel-desc">{description}</p>
      <div className="modern-panel-footer">
        <span className="modern-panel-tag">{tag}</span>
        <span className="th-btn th-btn--sm modern-panel-btn">
          <FontAwesomeIcon icon={btnIcon} aria-hidden="true" />
          {linkText}
        </span>
      </div>
    </Link>
  );
});

const Home: React.FC = () => {
  const { competitionStatus } = useCompetition();
  const [isRegistrationModalOpen, setIsRegistrationModalOpen] = useState(false);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [renderDeferredContent, setRenderDeferredContent] = useState(() => (
    // Production HTML contains the full desktop page. A tiny parser-time
    // script in index.html compacts the deferred block on mobile before first
    // paint, so this viewport check exactly matches the DOM on both paths.
    typeof window === 'undefined' || !window.matchMedia('(max-width: 900px)').matches
  ));
  const deferredContentMarkerRef = useRef<HTMLDivElement | null>(null);

  // Mobile only needs the hero and primary practice tools for its first paint.
  // Mount the remaining sections shortly before they enter the viewport (or
  // after a quiet fallback delay) instead of constructing 500+ off-screen DOM
  // nodes during the LCP task. Desktop keeps the existing eager render.
  useEffect(() => {
    if (renderDeferredContent) return;

    let observer: IntersectionObserver | undefined;
    const reveal = () => setRenderDeferredContent(true);
    const marker = deferredContentMarkerRef.current;

    const media = window.matchMedia('(max-width: 900px)');
    if ('IntersectionObserver' in window && marker) {
      observer = new IntersectionObserver((entries) => {
        if (entries.some(entry => entry.isIntersecting)) reveal();
      }, { rootMargin: '200px 0px' });
      observer.observe(marker);
    }

    const handleViewportChange = (event: MediaQueryListEvent) => {
      if (!event.matches) reveal();
    };
    media.addEventListener('change', handleViewportChange);

    const timerId = window.setTimeout(reveal, 8000);
    return () => {
      observer?.disconnect();
      media.removeEventListener('change', handleViewportChange);
      window.clearTimeout(timerId);
    };
  }, [renderDeferredContent]);

  // Stable identities so memo(HeroSection) can genuinely skip re-renders
  const handleRegisterClick = useCallback(() => {
    setIsRegistrationModalOpen(true);
  }, []);

  const handleJoinClick = useCallback(() => {
    setIsJoinModalOpen(true);
  }, []);

  const handleJoinSuccess = (_data: any) => {
    // Navigation is handled inside the modal
  };

  // Date this page's content was last reviewed. Bump it when the copy,
  // exam specifications or FAQ answers below actually change — do NOT wire it
  // to new Date(), which tells Google the page changes every single day.
  const contentReviewedOn = '2026-09-13';
  const contentReviewedLabel = new Date(`${contentReviewedOn}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC'
  });

  // SEO data
  const seoData = {
    title: 'Official TypingHub - Typing Tests for Government Exams',
    description: 'Official TypingHub - Master typing for government exams. Free SSC-CGL, SSC-CHSL, RRB-NTPC typing tests. Practice Hindi & English typing with real exam patterns. Get typing certificates and improve speed & accuracy.',
    canonicalUrl: 'https://typinghub.in/',
    ogImage: 'https://typinghub.in/images/Main_LOGO.webp',
    language: 'en',
    region: 'IN'
  };

  // FAQ content — single source of truth for the visible cards AND the FAQPage schema
  const faqs = [
    {
      pill: 'WPM Speed',
      q: 'What is the minimum typing speed required for government exams?',
      a: 'SSC CHSL LDC/JSA is typically 35 WPM English or 30 WPM Hindi in 10 minutes. SSC CGL DEST is about 2000 key depressions in 15 minutes (closer to 27 WPM), not a 35 WPM clerk paper. Always read the notice you applied under.'
    },
    {
      pill: 'Accuracy',
      q: 'How accurate does my typing need to be?',
      a: 'Government exams typically allow up to 5% errors, so 95%+ accuracy is required. TypingHub tracks real-time accuracy and error percentages so your accuracy stays above qualifying benchmarks.'
    },
    {
      pill: 'Exam Software',
      q: 'Which typing software is used in government exams?',
      a: 'SSC exams use NIC software while RRB tests are conducted on TCS platforms. TypingHub simulates both software environments, including layout, font sizing and backspace behaviour, so you feel confident on exam day.'
    },
    {
      pill: 'Practice Routine',
      q: 'How long should I practice typing every day?',
      a: 'We recommend 30 to 45 minutes of daily practice split into 10-15 minute sessions. Consistent daily practice builds muscle memory much faster than long sporadic sessions.'
    },
    {
      pill: 'Certificate',
      q: 'Is the typing certificate from TypingHub valid?',
      a: 'Our verified certificates validate your typing speed and accuracy for job applications, resumes and skill verification, and every certificate carries a QR code for online verification. Official exam authorities still conduct their own final qualifying tests.'
    },
    {
      pill: 'Hindi Typing',
      q: 'Can I practice Hindi typing on your platform?',
      a: 'Yes. TypingHub provides full Hindi typing support in both Krutidev 010 and Mangal (Inscript and Remington) fonts, aligned with SSC and RRB NTPC exam specifications.'
    },
    {
      pill: 'Pricing',
      q: 'Is TypingHub free to use?',
      a: 'All typing tests, exam-wise mock tests, custom test creation and the certificate test are free to use with unlimited attempts. Paid structured typing courses are optional for candidates who want guided lesson plans.'
    },
    {
      pill: 'Devices',
      q: 'Can I practice typing tests on a mobile phone?',
      a: 'The platform works on mobile browsers for reading and reviewing results, but government typing tests are conducted on a physical keyboard. For realistic practice we strongly recommend a laptop or desktop with a full-size keyboard.'
    },
    {
      pill: 'Backspace',
      q: 'Should I practice with the backspace key disabled?',
      a: 'Several government typing tests restrict or disable backspace, so correcting a mistake mid-passage is not always possible. Practising at least a few sessions per week with backspace disabled in Advance Mode trains you to keep going instead of stopping to fix errors, which is exactly the habit the real test rewards.'
    }
  ];

  // Popular exam categories — internal links to the dedicated exam pages
  const examCategories = [
    {
      accent: 'blue',
      icon: faKeyboard,
      title: 'SSC CHSL Typing Test',
      desc: '10 minutes at 35 WPM English or 30 WPM Hindi for LDC/JSA. DEO posts use a longer 15-minute slot.',
      link: '/ssc-chsl-test',
      cta: 'Start SSC CHSL Mock'
    },
    {
      accent: 'green',
      icon: faFileAlt,
      title: 'SSC CGL DEST Test',
      desc: 'Computer-based Data Entry Speed Test for Tax Assistant and Executive posts.',
      link: '/ssc-cgl-test',
      cta: 'Start SSC CGL Mock'
    },
    {
      accent: 'orange',
      icon: faPenToSquare,
      title: 'RRB NTPC Typing Test',
      desc: 'TCS exam environment with Krutidev 010 and Mangal font support for Hindi and English.',
      link: '/rrb-ntpc-test',
      cta: 'Start RRB NTPC Mock'
    },
    {
      accent: 'purple',
      icon: faLandmark,
      title: 'Court Assistant DEST',
      desc: 'High-accuracy legal passage typing test for High Court and District Court clerks.',
      link: '/junior-court-assistant-test',
      cta: 'Start Court DEST Mock'
    },
    {
      accent: 'blue',
      icon: faShieldAlt,
      title: 'UP Police Typing Test',
      desc: 'Computer operator and clerk grade typing practice as per UP Police recruitment norms.',
      link: '/up-police-test',
      cta: 'Start UP Police Mock'
    },
    {
      accent: 'green',
      icon: faClipboardCheck,
      title: 'MP CPCT Typing Test',
      desc: 'Centralised proficiency test practice in both Hindi and English CPCT patterns.',
      link: '/mp-cpct-test',
      cta: 'Start CPCT Mock'
    },
    {
      accent: 'orange',
      icon: faGraduationCap,
      title: 'KVS / NVS Typing Test',
      desc: 'Junior Secretariat Assistant typing practice for KVS and NVS recruitment.',
      link: '/kvs-nvs-test',
      cta: 'Start KVS / NVS Mock'
    },
    {
      accent: 'purple',
      icon: faFileAlt,
      title: 'EPFO SSA Typing Test',
      desc: 'Social Security Assistant computer skill test practice with real passage length.',
      link: '/epfo-ssa-test',
      cta: 'Start EPFO SSA Mock'
    }
  ];

  // Panel items data
  const panelItems = [
    {
      icon: faKeyboard,
      title: 'Typing Test',
      description: 'Free mock typing tests for SSC-CGL, RRB-NTPC and every other govt exam.',
      link: '/typing-test',
      linkText: 'Take Test',
      tag: 'POPULAR'
    },
    {
      icon: faFileAlt,
      title: 'Exam Wise Test',
      description: 'Free exam-wise mocks that follow each exam’s own pattern and timing.',
      link: '/exam-wise-test',
      linkText: 'View Exams',
      tag: 'EXAM READY'
    },
    {
      icon: faPenToSquare,
      title: 'Advance Mode',
      description: 'Free — build your own test with your own passage, timer and rules.',
      link: '/create-test',
      linkText: 'Create Test',
      tag: 'CUSTOM'
    },
    {
      icon: faChalkboardTeacher,
      title: 'Typing Course',
      description: 'Structured paid lessons that take you from home row to exam speed.',
      link: '/typing-course',
      linkText: 'View Course',
      tag: 'PAID'
    }
  ];

  // JSON-LD structured data
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "TypingHub",
    "url": seoData.canonicalUrl,
    "description": "Free typing practice platform for government exam aspirants. Master typing for SSC, RRB, and other government exams with our comprehensive typing tests and resources.",
    "applicationCategory": "EducationalApplication",
    "operatingSystem": "Web",
    "browserRequirements": "Requires JavaScript. Requires HTML5.",
    "datePublished": "2024-01-01",
    "dateModified": contentReviewedOn,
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

  // ItemList schema for the exam-category cards — every target route is live
  const examListData = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": "Popular Government Exam Typing Tests",
    "itemListElement": examCategories.map((cat, i) => ({
      "@type": "ListItem",
      "position": i + 1,
      "name": cat.title,
      "url": `https://typinghub.in${cat.link}`
    }))
  };

  // FAQPage schema generated from the FAQ cards rendered below
  const faqStructuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map(f => ({
      "@type": "Question",
      "name": f.q,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": f.a
      }
    }))
  };

  return (
    <div id="home-page">
      <Helmet>
        <title>{seoData.title}</title>
        <meta name="description" content={seoData.description} />
        <meta name="keywords" content="typing test, typing practice, government exam typing, SSC CGL typing, SSC CHSL typing, RRB NTPC typing, typing speed, typing course, Hindi typing, English typing, keyboard practice" />
        <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1" />
        <meta name="language" content={seoData.language} />
        <meta name="geo.region" content={seoData.region} />
        <meta name="geo.placename" content="India" />
        <meta name="author" content="TypingHub" />
        <meta name="copyright" content="TypingHub" />

        {/* Canonical and alternate languages */}
        <link rel="canonical" href={seoData.canonicalUrl} />
        <link rel="alternate" hrefLang="en-IN" href={seoData.canonicalUrl} />
        <link rel="alternate" hrefLang="x-default" href={seoData.canonicalUrl} />

        {/* Open Graph Meta Tags */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content={seoData.title} />
        <meta property="og:description" content={seoData.description} />
        <meta property="og:image" content={seoData.ogImage} />
        <meta property="og:url" content={seoData.canonicalUrl} />
        <meta property="og:site_name" content="TypingHub" />
        <meta property="og:locale" content="en_IN" />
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
        <script type="application/ld+json">
          {JSON.stringify(examListData)}
        </script>
        <script type="application/ld+json">
          {JSON.stringify(faqStructuredData)}
        </script>
      </Helmet>

      <HeroSection
        onRegisterClick={handleRegisterClick}
        onJoinClick={handleJoinClick}
        competitionStatus={competitionStatus}
      />

      {/* 1. Practice tools — primary entry points */}
      <section className="home-section services-section" aria-labelledby="home-tools-heading">
        <h2 className="home-section-heading" id="home-tools-heading">
          <FontAwesomeIcon icon={faRocket} className="home-section-icon" aria-hidden="true" />
          Typing Practice Tools
        </h2>
        <p className="home-section-subtext">
          Free mock tests, exam-wise practice and paid structured courses.
        </p>

        <div className="services-grid">
          {panelItems.map((item, idx) => (
            <PanelItem key={item.title} {...item} accent={panelAccents[idx % panelAccents.length]} />
          ))}
        </div>
      </section>

      {!renderDeferredContent && (
        <div ref={deferredContentMarkerRef} className="home-deferred-content-marker" aria-hidden="true" />
      )}

      {renderDeferredContent && (
        <div className="home-deferred-sections">
          {/* 5. Popular exam categories — internal links to every exam page */}
          <section className="home-section exam-categories-clean" aria-labelledby="home-exams-heading">
        <h2 className="home-section-heading" id="home-exams-heading">
          <FontAwesomeIcon icon={faKeyboard} className="home-section-icon" aria-hidden="true" />
          Government Exam Typing Tests
        </h2>
        <p className="home-section-subtext">Pick your exam and practise on a mock built to that exam’s own pattern.</p>

        <div className="category-grid-clean">
          {examCategories.map(cat => (
            <Link key={cat.link} to={cat.link} className={`th-card category-card-clean ${cat.accent}`}>
              <div className={`th-icon ${cat.accent}`}>
                <FontAwesomeIcon icon={cat.icon} aria-hidden="true" />
              </div>
              <h3 className="category-title-clean">{cat.title}</h3>
              <p className="category-desc-clean">{cat.desc}</p>
              <span className={`th-btn th-btn--sm th-btn--soft th-btn--block ${cat.accent}`}>
                {cat.cta}
              </span>
            </Link>
          ))}
        </div>
          </section>

      {/* Reserved ad slot 1 — hidden until AdSense approval; see Home.css §6.10 */}
      <div className="home-ad-slot" aria-hidden="true" />

      {/* 2. Why Use Our Typing Test? */}
      <section className="home-section why-typinghub-section" aria-labelledby="home-why-heading">
        <h2 className="home-section-heading" id="home-why-heading">
          <FontAwesomeIcon icon={faShieldAlt} className="home-section-icon" aria-hidden="true" />
          Why Use Our Typing Test?
        </h2>
        <p className="home-section-subtext">
          The same exam environment as the official SSC-NIC and TCS software.
        </p>

        <div className="why-grid-container">
          <div className="th-card th-card--accent why-feature-pill-card">
            <span className="th-pill">EXAM MATCH</span>
            <h3>Real Exam Pattern Based</h3>
            <p>Exact time limits, font layouts and passage length matching SSC and Railway tests.</p>
          </div>
          <div className="th-card th-card--accent why-feature-pill-card">
            <span className="th-pill">DUAL FONT</span>
            <h3>Hindi &amp; English Typing</h3>
            <p>Practice English QWERTY or Hindi Krutidev 010 and Mangal Inscript / Remington.</p>
          </div>
          <div className="th-card th-card--accent why-feature-pill-card">
            <span className="th-pill">ANALYTICS</span>
            <h3>Instant Speed &amp; Accuracy</h3>
            <p>Real-time calculation of Gross WPM, Net WPM, accuracy % and key depressions.</p>
          </div>
          <div className="th-card th-card--accent why-feature-pill-card">
            <span className="th-pill">CREDENTIAL</span>
            <h3>Free Verified Certificate</h3>
            <p>Qualify 3 exam stages to download a verified PDF certificate with QR code verification.</p>
          </div>
          <div className="th-card th-card--accent why-feature-pill-card">
            <span className="th-pill">SUPPORT</span>
            <h3>Guided Help When Stuck</h3>
            <p>Written guides, blog lessons and email support to fix your weakest typing habits.</p>
          </div>
          <div className="th-card th-card--accent why-feature-pill-card">
            <span className="th-pill">NO SIGN-UP</span>
            <h3>Unlimited Free Practice</h3>
            <p>Every mock test runs in your browser with no installation and no attempt limits.</p>
          </div>
        </div>
      </section>

      {/* 3. Government Typing Test Specifications */}
      <section className="home-section exam-overview-section" aria-labelledby="home-specs-heading">
        <h2 className="home-section-heading" id="home-specs-heading">
          <FontAwesomeIcon icon={faClipboardCheck} className="home-section-icon" aria-hidden="true" />
          Typing Test Specifications
        </h2>
        <p className="home-section-subtext">Qualifying speed, duration and accuracy limits for each major recruitment exam.</p>

        <div className="overview-specs-grid">
          <div className="th-card th-card--accent overview-spec-box">
            <span className="th-pill">SSC CGL DEST</span>
            <h3>2,000 Key Depressions</h3>
            <p>15-minute qualifying DEST. CHSL LDC/JSA is a different 10-minute 35/30 WPM paper.</p>
          </div>
          <div className="th-card th-card--accent overview-spec-box">
            <span className="th-pill">RRB NTPC</span>
            <h3>30 / 25 WPM Requirement</h3>
            <p>10-minute CBTST. English 30 WPM or Hindi 25 WPM; Backspace is typically locked in the live railway test.</p>
          </div>
          <div className="th-card th-card--accent overview-spec-box">
            <span className="th-pill">ACCURACY MARGIN</span>
            <h3>Full &amp; Half Mistakes</h3>
            <p>Errors are weighted, not just counted, and most posts allow mistakes on roughly 5% of the passage.</p>
          </div>
          <div className="th-card th-card--accent overview-spec-box">
            <span className="th-pill">EXAM SOFTWARE</span>
            <h3>NIC &amp; TCS Simulation</h3>
            <p>Practice timers, fonts, and Backspace-on/off modes that follow those exam families. This is not official NIC or TCS software.</p>
          </div>
        </div>
      </section>

      {/* 6. Expert Preparation Tips */}
      <section className="home-section expert-tips-section" aria-labelledby="home-tips-heading">
        <h2 className="home-section-heading" id="home-tips-heading">
          <FontAwesomeIcon icon={faLightbulb} className="home-section-icon" aria-hidden="true" />
          Expert Preparation Tips
        </h2>
        <p className="home-section-subtext">Six habits that raise WPM and cut mistakes before exam day.</p>

        <div className="tips-steps-grid">
          <div className="th-card tip-step-card">
            <div className="tip-step-num">01</div>
            <h3>Daily Timed Practice</h3>
            <p>Practice daily with 10-15 minute mock passages to build muscle memory and reach 35+ WPM consistently.</p>
          </div>
          <div className="th-card tip-step-card">
            <div className="tip-step-num">02</div>
            <h3>Simulate Exam Pressure</h3>
            <p>Disable backspace in custom practice tests to simulate real exam conditions and reduce accidental mistakes.</p>
          </div>
          <div className="th-card tip-step-card">
            <div className="tip-step-num">03</div>
            <h3>Master Hindi Fonts</h3>
            <p>Learn Krutidev 010 or Mangal (Inscript / Remington) font mappings thoroughly for RRB and state Hindi tests.</p>
          </div>
          <div className="th-card tip-step-card">
            <div className="tip-step-num">04</div>
            <h3>Accuracy Before Speed</h3>
            <p>Focus on 95%+ accuracy first. Speed follows naturally once finger positioning becomes second nature.</p>
          </div>
          <div className="th-card tip-step-card">
            <div className="tip-step-num">05</div>
            <h3>Fix Your Posture</h3>
            <p>Keep your back straight, feet flat and wrists elevated. Good posture prevents fatigue in long 15-minute passages.</p>
          </div>
          <div className="th-card tip-step-card">
            <div className="tip-step-num">06</div>
            <h3>Review Every Error</h3>
            <p>Check the error breakdown after each test and re-drill the specific keys and words you keep missing.</p>
          </div>
        </div>
      </section>

      {/* 7. Certificate instructions */}
      <section className="home-section certificate-info-section-clean" aria-labelledby="home-cert-heading">
        <h2 className="home-section-heading" id="home-cert-heading">
          <FontAwesomeIcon icon={faAward} className="home-section-icon" aria-hidden="true" />
          Typing Certification
        </h2>
        <p className="home-section-subtext">Clear three 10-minute sessions to unlock your verified speed certificate.</p>

        <div className="cert-steps-grid-clean">
          <div className="th-card cert-step-card-clean">
            <div className="cert-step-num">01</div>
            <h3 className="cert-step-title">3 Exam Sessions</h3>
            <p className="cert-step-desc">Complete 3 separate 10-minute exam sessions to verify consistent typing speed and accuracy across different passages.</p>
          </div>

          <div className="th-card cert-step-card-clean">
            <div className="cert-step-num">02</div>
            <h3 className="cert-step-title">Qualification Criteria</h3>
            <p className="cert-step-desc">Achieve a minimum speed of <strong>20 WPM</strong>, <strong>75% accuracy</strong> and <strong>150 typed words</strong> per stage.</p>
          </div>

          <div className="th-card cert-step-card-clean">
            <div className="cert-step-num">03</div>
            <h3 className="cert-step-title">Instant Verified Certificate</h3>
            <p className="cert-step-desc">After passing all 3 sessions, enter your candidate details to download a verified PDF certificate with a QR verification code.</p>
          </div>
        </div>

        <p className="home-disclaimer-note">
          <strong>Please note:</strong> TypingHub is an independent practice platform and is not
          affiliated with SSC, RRB, or any government recruitment body. A TypingHub certificate
          records your measured speed and accuracy on this platform — it is not a government-issued
          credential and does not replace the official skill test conducted by the exam authority.
        </p>

        <div className="cert-actions-clean">
          <Link to="/typing-certificate-test" className="th-btn th-btn--primary">Start Certificate Test</Link>
          <Link to="/certificate" className="th-btn th-btn--secondary">View Progress Tracker</Link>
          <Link to="/certificate-verification" className="th-btn th-btn--secondary">Verify Certificate Online</Link>
        </div>
      </section>

      {/* 8. Latest Government Exam Updates */}
      <section className="home-section exam-updates-section" aria-labelledby="home-updates-heading">
        <h2 className="home-section-heading" id="home-updates-heading">
          <FontAwesomeIcon icon={faCalendar} className="home-section-icon" aria-hidden="true" />
          Exam Updates 2025–26
        </h2>
        <p className="home-section-subtext">
          Recent notifications and pattern changes.
          <span className="home-section-reviewed">{`Last reviewed: ${contentReviewedLabel}`}</span>
        </p>

        <div className="updates-board-grid">
          <div className="th-card th-card--accent update-item-card">
            <span className="th-pill">2025 NOTIFICATION</span>
            <h3>SSC CGL 2025</h3>
            <p>Computer-based Data Entry Speed Test (DEST) mandatory for Tax Assistant and Executive posts on NIC software.</p>
          </div>
          <div className="th-card th-card--accent update-item-card">
            <span className="th-pill">2025 NOTIFICATION</span>
            <h3>RRB NTPC 2025</h3>
            <p>Updated Hindi typing specifications supporting both Devlys 010 and Mangal font options via the TCS exam portal.</p>
          </div>
          <div className="th-card th-card--accent update-item-card">
            <span className="th-pill">STATE EXAMS</span>
            <h3>Police &amp; Court Clerk</h3>
            <p>State-specific typing speed requirements ranging from 30 WPM to 40 WPM with strict accuracy cutoffs.</p>
          </div>
          <div className="th-card th-card--accent update-item-card">
            <span className="th-pill">STATE CERTIFICATION</span>
            <h3>CPCT Assessment</h3>
            <p>Centralised typing proficiency test scorecards recognised across multiple state government departments.</p>
          </div>
        </div>
      </section>

      {/* 9. What you practise — factual cards, not named quotes */}
      <section className="home-section testimonials-section" aria-labelledby="home-stories-heading">
        <h2 className="home-section-heading" id="home-stories-heading">
          <FontAwesomeIcon icon={faStar} className="home-section-icon" aria-hidden="true" />
          What You Practise Here
        </h2>
        <p className="home-section-subtext">Exam rules this site actually trains, not quotes from unnamed candidates.</p>

        <div className="testimonials-grid">
          <figure className="th-card th-card--accent testimonial-card">
            <div className="testimonial-head">
              <span className="th-pill">SSC CGL DEST</span>
              <span className="wpm-badge"><span className="eval-num">15</span> min</span>
            </div>
            <blockquote className="testimonial-quote">
              About 2000 key depressions in 15 minutes. DEST is qualifying only — it does not add CGL merit marks.
            </blockquote>
            <figcaption className="testimonial-footer">
              <span className="avatar-circle">C</span>
              <span className="testimonial-meta">
                <span className="testimonial-name">SSC CGL</span>
                <span className="testimonial-tag">Tax Assistant DEST pattern</span>
              </span>
            </figcaption>
          </figure>

          <figure className="th-card th-card--accent testimonial-card">
            <div className="testimonial-head">
              <span className="th-pill">RRB NTPC CBTST</span>
              <span className="wpm-badge"><span className="eval-num">10</span> min</span>
            </div>
            <blockquote className="testimonial-quote">
              30 WPM English or 25 WPM Hindi. Live railway CBTST disables Backspace — practise without editing keys.
            </blockquote>
            <figcaption className="testimonial-footer">
              <span className="avatar-circle">R</span>
              <span className="testimonial-meta">
                <span className="testimonial-name">RRB NTPC</span>
                <span className="testimonial-tag">Kruti Dev / Mangal, Remington Gail</span>
              </span>
            </figcaption>
          </figure>

          <figure className="th-card th-card--accent testimonial-card">
            <div className="testimonial-head">
              <span className="th-pill">COURT DEST</span>
              <span className="wpm-badge"><span className="eval-num">10</span> min</span>
            </div>
            <blockquote className="testimonial-quote">
              Legal English at about 35 WPM on the SCI JCA page, or 30/25 WPM on district clerk pages. Read that court&rsquo;s notice.
            </blockquote>
            <figcaption className="testimonial-footer">
              <span className="avatar-circle">J</span>
              <span className="testimonial-meta">
                <span className="testimonial-name">Courts</span>
                <span className="testimonial-tag">JCA, High Court, district clerk</span>
              </span>
            </figcaption>
          </figure>
        </div>

      </section>

      {/* 10. Platform achievements */}
      <section className="home-section achievements-section-clean" aria-labelledby="home-achievements-heading">
        <h2 className="home-section-heading" id="home-achievements-heading">
          <FontAwesomeIcon icon={faChartBar} className="home-section-icon" aria-hidden="true" />
          Our Platform Achievements
        </h2>
        <p className="home-section-subtext">Exam-pattern practice and verified certification, used across India.</p>

        <div className="achievements-grid-clean">
          <div className="th-card th-card--accent achievement-card-clean blue">
            <div className="th-icon blue"><FontAwesomeIcon icon={faUserGraduate} aria-hidden="true" /></div>
            <div className="achievement-number-clean">30</div>
            <div className="achievement-text-clean">Interactive Course Levels</div>
            <span className="achievement-foot">Home row to exam speed</span>
          </div>
          <div className="th-card th-card--accent achievement-card-clean green">
            <div className="th-icon green"><FontAwesomeIcon icon={faClipboardCheck} aria-hidden="true" /></div>
            <div className="achievement-number-clean">20+</div>
            <div className="achievement-text-clean">Exam Patterns Covered</div>
            <span className="achievement-foot">SSC, RRB, Police, Courts</span>
          </div>
          <div className="th-card th-card--accent achievement-card-clean orange">
            <div className="th-icon orange"><FontAwesomeIcon icon={faStopwatch} aria-hidden="true" /></div>
            <div className="achievement-number-clean">10 min</div>
            <div className="achievement-text-clean">Real Exam-Duration Sessions</div>
            <span className="achievement-foot">Same as the live test</span>
          </div>
          <div className="th-card th-card--accent achievement-card-clean purple">
            <div className="th-icon purple"><FontAwesomeIcon icon={faInfinity} aria-hidden="true" /></div>
            <div className="achievement-number-clean">Free</div>
            <div className="achievement-text-clean">Unlimited Core Practice</div>
            <span className="achievement-foot">No attempt cap on mocks</span>
          </div>
        </div>

        <p className="home-rating-line">
          {`Counts on this page are what the platform actually offers today, not unverified user totals. Last reviewed: ${contentReviewedLabel}.`}
        </p>
      </section>

      {/* 11. FAQ */}
      <section className="home-section faq-section-clean" aria-labelledby="home-faq-heading">
        <h2 className="home-section-heading" id="home-faq-heading">
          <FontAwesomeIcon icon={faQuestionCircle} className="home-section-icon" aria-hidden="true" />
          Frequently Asked Questions
        </h2>
        <p className="home-section-subtext">The questions aspirants ask us most about speed, accuracy and certificates.</p>

        <div className="faq-grid-clean">
          {faqs.map((faq) => (
            <div className="faq-item" key={faq.q}>
              <div className="faq-item-body">
                <span className="faq-item-topic">{faq.pill}</span>
                <h3>{faq.q}</h3>
                <p className="faq-item-answer">{faq.a}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Keep this a div: prerender counts every #home-page <section> and requires exactly 12. */}
        <div className="home-guides-block" role="region" aria-labelledby="home-guides-heading">
          <h3 className="home-guides-heading" id="home-guides-heading">Exam guides for SSC, CHSL and RRB</h3>
          <p className="home-section-subtext">Read the scoring rules, then sit the matching mock. These are the same articles linked from each exam page.</p>
          <div className="home-guides-grid">
            {HOME_FEATURED_GUIDES.map((guide, idx) => (
              <Link
                key={guide.path}
                to={guide.path}
                className={`th-card category-card-clean ${panelAccents[idx % panelAccents.length]}`}
              >
                <div className={`th-icon ${panelAccents[idx % panelAccents.length]}`}>
                  <FontAwesomeIcon icon={faBook} aria-hidden="true" />
                </div>
                <h3 className="category-title-clean">{guide.title}</h3>
                <p className="category-desc-clean">{guide.sub}</p>
                <span className={`th-btn th-btn--sm th-btn--soft th-btn--block ${panelAccents[idx % panelAccents.length]}`}>
                  Read guide
                </span>
              </Link>
            ))}
          </div>
        </div>

        <div className="faq-more-row">
          <Link to="/faq" className="th-btn th-btn--secondary th-btn--sm">Read All FAQs</Link>
          <Link to="/blog" className="th-btn th-btn--secondary th-btn--sm">
            <FontAwesomeIcon icon={faBook} aria-hidden="true" />
            Typing Guides &amp; Blog
          </Link>
        </div>
      </section>

      {/* Reserved ad slot 3 — hidden until AdSense approval; see Home.css §6.10 */}
      <div className="home-ad-slot" aria-hidden="true" />

      {/* 12. Support strip */}
          <section className="home-section home-support-strip" aria-labelledby="home-support-heading">
        <div className="home-support-icon" aria-hidden="true">
          <FontAwesomeIcon icon={faHeadset} />
        </div>
        <div className="home-support-copy">
          <span className="home-support-eyebrow">Helpdesk</span>
          <h2 id="home-support-heading">Need help with a test or certificate?</h2>
          <p>Write to us any time — our team replies within one working day.</p>
        </div>
        <div className="home-support-actions">
          <Link to="/contact-us" className="th-btn th-btn--primary th-btn--sm">Contact Us</Link>
          <Link to="/about-us" className="th-btn th-btn--secondary th-btn--sm">About TypingHub</Link>
        </div>
          </section>
        </div>
      )}

      {/* Competition modals load on demand; the visible UI and behaviour stay unchanged. */}
      <Suspense fallback={null}>
        {isRegistrationModalOpen && (
          <CompetitionRegistrationModal
            isOpen
            onClose={() => setIsRegistrationModalOpen(false)}
          />
        )}

        {isJoinModalOpen && (
          <CompetitionJoinModal
            isOpen
            onClose={() => setIsJoinModalOpen(false)}
            onJoinSuccess={handleJoinSuccess}
          />
        )}
      </Suspense>
    </div>
  );
};

export default Home;
