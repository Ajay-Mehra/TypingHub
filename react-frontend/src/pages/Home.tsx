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
  faPlay,
  faArrowRight,
  faChevronLeft,
  faChevronRight,
  faClock,
  faLanguage,
  faLock,
  faUserShield,
  faQrcode,
  faCheckCircle,
  faLaptopCode,
  faBullseye,
  faUserCheck,
  faChartLine,
  faCertificate
} from '@fortawesome/free-solid-svg-icons';
import { useCompetition } from '../contexts/CompetitionContext';
import { API_CONFIG } from '../config/api';
import { HOME_FEATURED_GUIDES } from '../data/examRelatedGuides';
import ExamCardArt from '../components/common/ExamCardArt';
import { artForTestPath } from '../data/examCardArt';
import { trendRankForTestPath } from '../data/examPopularity';
import { homeExamSpotlight } from '../data/homeExamSpotlight';
import AdSlot from '../components/common/AdSlot';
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
  title?: string;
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

/* ---------------------------------------------------------------------------
   Hero slider
   Same layout language as the About Us / Declaration / Privacy heroes: a
   status pill, a left-aligned title with a highlighted phrase, one plain
   factual lead sentence (the kind search and AI answers quote), a Hindi line,
   fact chips with a green "free" chip, and a compact primary/secondary pair.
   Slide 1 carries the page's only h1 and is the first paint. Every slide sits
   in the same grid cell, so the band is as tall as the tallest slide from the
   first render and never jumps. Facts come from each exam's data file and
   the certificate test page.
   --------------------------------------------------------------------------- */
type HeroSlideTone = 'green' | 'blue' | 'orange' | 'purple' | 'teal';

interface HeroSlideLink {
  to: string;
  label: string;
  icon: IconDefinition;
}

interface HeroSlideFact {
  label: string;
  icon: IconDefinition;
}

interface HeroSlideData {
  name: string;
  tone: HeroSlideTone;
  eyebrowAccent: string;
  eyebrowText: string;
  titleLead: string;
  titleHighlight: string;
  lead: string;
  hindi: string;
  facts: HeroSlideFact[];
  freeLabel: string;
  primary: HeroSlideLink;
  secondary: HeroSlideLink;
}

const HERO_SLIDES: HeroSlideData[] = [
  {
    name: 'Government exam typing practice',
    tone: 'green',
    eyebrowAccent: 'Independent',
    eyebrowText: 'Typing Exam Simulator',
    titleLead: 'Free Typing Test Practice for ',
    titleHighlight: 'Government Exams',
    lead: 'TypingHub is an independent typing test website for Indian government exams, with free exam-pattern mocks for SSC, RRB NTPC, High Court and Police skill tests.',
    hindi: 'सरकारी परीक्षाओं हेतु टाइपिंग अभ्यास',
    facts: [
      { label: 'Real Exam Pattern', icon: faShieldAlt },
      { label: 'Hindi & English', icon: faLanguage },
      { label: 'Net WPM & Accuracy', icon: faStopwatch }
    ],
    freeLabel: '100% Free Mocks',
    primary: { to: '/typing-test', label: 'Free Typing Test', icon: faKeyboard },
    secondary: { to: '/exam-wise-test', label: 'Exam Wise Mocks', icon: faClipboardCheck }
  },
  {
    name: 'SSC CGL DEST and CHSL',
    tone: 'blue',
    eyebrowAccent: 'SSC',
    eyebrowText: 'CGL DEST & CHSL Skill Test',
    titleLead: 'SSC Typing Test for ',
    titleHighlight: 'CGL DEST & CHSL',
    lead: 'Practise the CGL DEST (about 2,000 key depressions in 15 minutes) and the CHSL LDC/JSA test (35/30 WPM in 10 minutes).',
    hindi: 'एसएससी सीजीएल डेस्ट व सीएचएसएल टाइपिंग अभ्यास',
    facts: [
      { label: 'DEST · 15 Minutes', icon: faStopwatch },
      { label: 'LDC/JSA · 10 Minutes', icon: faClock },
      { label: 'Key Depressions', icon: faKeyboard }
    ],
    freeLabel: 'Free SSC Mocks',
    primary: { to: '/ssc-cgl-test', label: 'SSC CGL DEST Test', icon: faKeyboard },
    secondary: { to: '/ssc-chsl-test', label: 'SSC CHSL Test', icon: faFileAlt }
  },
  {
    name: 'RRB NTPC',
    tone: 'orange',
    eyebrowAccent: 'Railway',
    eyebrowText: 'RRB NTPC Typing Skill Test',
    titleLead: 'RRB NTPC Typing Test in ',
    titleHighlight: 'Hindi & English',
    // The RRB mock starts with Backspace on; the exam fact and the mock's
    // switch are stated separately so neither is overclaimed.
    lead: 'The RRB NTPC CBTST is a 10-minute test at 30 WPM English or 25 WPM Hindi with Backspace off; the mock has a Backspace-off mode.',
    hindi: 'रेलवे एनटीपीसी हिंदी व अंग्रेज़ी टाइपिंग टेस्ट',
    facts: [
      { label: '10-Minute Test', icon: faClock },
      { label: 'Kruti Dev / Mangal', icon: faLanguage },
      { label: 'Backspace-Off Mode', icon: faLock }
    ],
    freeLabel: 'Free NTPC Mock',
    primary: { to: '/rrb-ntpc-test', label: 'RRB NTPC Test', icon: faKeyboard },
    secondary: { to: '/hindi-typing-test', label: 'Hindi Typing Test', icon: faLanguage }
  },
  {
    name: 'Court and police exams',
    tone: 'purple',
    eyebrowAccent: 'Courts & Police',
    eyebrowText: 'Legal & Ministerial Typing Tests',
    titleLead: 'Court & Police ',
    titleHighlight: 'Typing Test Practice',
    lead: 'TypingHub offers free mocks on legal passages for Supreme Court JCA, High Court, Delhi Police HCM and UP Police tests.',
    hindi: 'न्यायालय एवं पुलिस भर्ती टाइपिंग अभ्यास',
    facts: [
      { label: 'Legal Passages', icon: faLandmark },
      { label: 'Timed Exam Mocks', icon: faClock },
      { label: 'Police Ministerial', icon: faUserShield }
    ],
    freeLabel: 'Free Court Mocks',
    primary: { to: '/supreme-court-jca-test', label: 'Supreme Court JCA', icon: faLandmark },
    secondary: { to: '/delhi-police-hcm-test', label: 'Delhi Police HCM', icon: faShieldAlt }
  },
  {
    name: 'Free typing certificate',
    tone: 'teal',
    eyebrowAccent: 'Free',
    eyebrowText: 'TypingHub Certificate Test',
    titleLead: 'Free Typing Certificate with ',
    titleHighlight: 'QR Verification',
    lead: 'Pass three 10-minute stages (20 net WPM, 75% accuracy, 150+ words each) to get a free PDF certificate checkable by QR code.',
    hindi: 'निःशुल्क टाइपिंग प्रमाणपत्र, क्यूआर सत्यापन सहित',
    facts: [
      { label: '3 × 10-Minute Stages', icon: faStopwatch },
      { label: '20 WPM · 75% · 150 Words', icon: faKeyboard },
      { label: 'QR Verification', icon: faQrcode }
    ],
    freeLabel: 'Free PDF',
    primary: { to: '/typing-certificate-test', label: 'Certificate Test', icon: faAward },
    secondary: { to: '/certificate-verification', label: 'Verify Certificate', icon: faQrcode }
  },
  {
    name: 'Exam typing courses',
    tone: 'blue',
    eyebrowAccent: 'Courses',
    eyebrowText: '200+ Passages per Exam',
    titleLead: 'Exam Typing Courses with ',
    titleHighlight: 'Your Own Passages',
    lead: 'Every exam course has its own 200+ English passages, and 100+ Hindi where the exam has a Hindi test, sized to that exam’s real passage length.',
    hindi: 'हर परीक्षा के लिए अलग टाइपिंग कोर्स',
    facts: [
      { label: '200+ English Passages', icon: faFileAlt },
      { label: '100+ Hindi Passages', icon: faLanguage },
      { label: 'Exam-Length Timers', icon: faStopwatch }
    ],
    freeLabel: 'Free Mocks Stay Free',
    primary: { to: '/typing-course', label: 'View Courses', icon: faChalkboardTeacher },
    secondary: { to: '/live-typing-test', label: 'Live Typing Test', icon: faClock }
  }
];

const HERO_SLIDE_COUNT = HERO_SLIDES.length;

const HeroSlider = memo(() => {
  const [active, setActive] = useState(0);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [reverse, setReverse] = useState(false);
  const [hasMoved, setHasMoved] = useState(false);
  // Off for the first render so the prerendered markup and hydration match.
  const [autoplay, setAutoplay] = useState(false);
  const [paused, setPaused] = useState(false);
  // Keyboard focus inside the carousel stops rotation (APG carousel pattern)
  const [focusPaused, setFocusPaused] = useState(false);
  const activeRef = useRef(0);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    // Automated browsers (the prerender snapshot, regression checks) keep the
    // first slide so the captured HTML always matches the first client render.
    if (typeof window === 'undefined' || navigator.webdriver) return undefined;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setAutoplay(!reduceMotion.matches);
    sync();
    reduceMotion.addEventListener?.('change', sync);
    return () => reduceMotion.removeEventListener?.('change', sync);
  }, []);

  const goTo = useCallback((target: number, backwards?: boolean) => {
    const current = activeRef.current;
    const next = ((target % HERO_SLIDE_COUNT) + HERO_SLIDE_COUNT) % HERO_SLIDE_COUNT;
    if (next === current) return;
    activeRef.current = next;
    setReverse(backwards ?? next < current);
    setLeaving(current);
    setActive(next);
    setHasMoved(true);
  }, []);

  const goNext = useCallback(() => goTo(activeRef.current + 1, false), [goTo]);
  const goPrev = useCallback(() => goTo(activeRef.current - 1, true), [goTo]);

  // Arrow keys only steer the slides from the controls. On a slide's own link
  // they would move that link out of view while it still has focus.
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (!(event.target as HTMLElement).closest('.hero-slider-controls')) return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      goNext();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goPrev();
    }
  };

  const handleFocus = (event: React.FocusEvent<HTMLDivElement>) => {
    let keyboard = false;
    try {
      keyboard = (event.target as HTMLElement).matches(':focus-visible');
    } catch {
      keyboard = false;
    }
    if (keyboard) setFocusPaused(true);
  };

  const handleBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocusPaused(false);
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    swipeStart.current = event.pointerType === 'mouse' ? null : { x: event.clientX, y: event.clientY };
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const handleSlideAnimationEnd = (index: number) => (event: React.AnimationEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget || index === activeRef.current) return;
    setLeaving(prev => (prev === index ? null : prev));
  };

  const running = autoplay && !paused && !focusPaused;

  return (
    <div
      className={`hero-slider${autoplay ? ' is-autoplay' : ''}${paused ? ' is-paused' : ''}${focusPaused ? ' is-focus-paused' : ''}`}
      role="region"
      aria-roledescription="carousel"
      aria-label="TypingHub highlights"
      onKeyDown={handleKeyDown}
      onFocus={handleFocus}
      onBlur={handleBlur}
    >
      {/* Controls come first in the DOM so the rotation control is the first
          thing a keyboard or screen-reader user reaches (APG carousel).
          CSS keeps them top-right on wide screens and below the slide on
          phones. */}
      <div className="hero-slider-controls">
        {/* Always rendered so the pill never changes width after hydration;
            hidden and inert until autoplay actually runs. */}
        <button
          type="button"
          className={`hero-slider-toggle${autoplay ? '' : ' is-idle'}`}
          onClick={() => setPaused(prev => !prev)}
          aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
          title={paused ? 'Play slideshow' : 'Pause slideshow'}
          aria-hidden={autoplay ? undefined : true}
          tabIndex={autoplay ? undefined : -1}
          disabled={!autoplay}
        >
          <FontAwesomeIcon icon={paused ? faPlay : faPause} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="hero-slider-arrow"
          onClick={goPrev}
          aria-controls="home-hero-slides"
          aria-label="Previous slide"
        >
          <FontAwesomeIcon icon={faChevronLeft} aria-hidden="true" />
        </button>
        <div className="hero-slider-dots" role="group" aria-label="Choose a slide">
          {HERO_SLIDES.map((slide, index) => (
            <button
              key={slide.name}
              type="button"
              className={`hero-slider-dot${index === active ? ' is-active' : ''}`}
              onClick={() => goTo(index)}
              aria-controls="home-hero-slides"
              aria-label={`Slide ${index + 1} of ${HERO_SLIDE_COUNT}: ${slide.name}`}
              aria-current={index === active ? 'true' : undefined}
            >
              <span className="hero-slider-dot-track">
                <span
                  className="hero-slider-dot-fill"
                  onAnimationEnd={(event) => {
                    if (event.target === event.currentTarget && index === activeRef.current) goNext();
                  }}
                />
              </span>
            </button>
          ))}
        </div>
        <button
          type="button"
          className="hero-slider-arrow"
          onClick={goNext}
          aria-controls="home-hero-slides"
          aria-label="Next slide"
        >
          <FontAwesomeIcon icon={faChevronRight} aria-hidden="true" />
        </button>
      </div>

      <div
        id="home-hero-slides"
        className={`hero-slides${hasMoved ? ' has-moved' : ''}${reverse ? ' is-reverse' : ''}`}
        aria-live={running ? 'off' : 'polite'}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => { swipeStart.current = null; }}
      >
        {HERO_SLIDES.map((slide, index) => {
          const isActive = index === active;
          const isMain = index === 0;
          const Title = isMain ? 'h1' : 'h2';
          let className = `hero-slide tone-${slide.tone}${isMain ? ' is-main' : ''}`;
          if (isActive) className += ' is-active';
          else if (index === leaving) className += ' is-leaving';
          return (
            <div
              key={slide.name}
              className={className}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${HERO_SLIDE_COUNT}: ${slide.name}`}
              // Slide 1 holds the page's h1, which stays in the accessibility
              // tree on every slide; only its links drop out of the tab order.
              aria-hidden={isActive || isMain ? undefined : true}
              onAnimationEnd={handleSlideAnimationEnd(index)}
            >
              <div className="hero-slide-body">
                <div className="hero-slide-top">
                  <div className="hero-top-badge">
                    <span className="hero-badge-indicator">
                      <span className="hero-badge-dot"></span>
                      <span className="hero-badge-ring"></span>
                    </span>
                    <span className="hero-badge-text">
                      {/* One text node per run: the prerender snapshot is
                          serialised from a live DOM, where " " + {text} would
                          merge into one node and break hydration. */}
                      <span className="hero-badge-accent">{slide.eyebrowAccent}</span>{` ${slide.eyebrowText}`}
                    </span>
                  </div>
                  <p className="hero-slide-hindi gov-subline" lang="hi">{slide.hindi}</p>
                </div>

                <Title className="hero-slide-title">
                  {slide.titleLead}<span className="hero-title-highlight">{slide.titleHighlight}</span>
                </Title>
                <p className="hero-slide-lead">{slide.lead}</p>

                <div className="hero-slide-row" aria-hidden={isActive ? undefined : true}>
                  <div className="hero-slide-actions">
                    <Link to={slide.primary.to} className="th-btn th-btn--primary" tabIndex={isActive ? undefined : -1}>
                      <FontAwesomeIcon icon={slide.primary.icon} aria-hidden="true" />
                      <span>{slide.primary.label}</span>
                      <FontAwesomeIcon icon={faArrowRight} className="hero-btn-arrow" aria-hidden="true" />
                    </Link>
                    <Link to={slide.secondary.to} className="th-btn th-btn--secondary" tabIndex={isActive ? undefined : -1}>
                      <FontAwesomeIcon icon={slide.secondary.icon} aria-hidden="true" />
                      <span>{slide.secondary.label}</span>
                    </Link>
                  </div>
                  <ul className="hero-slide-facts">
                    {slide.facts.map(fact => (
                      <li key={fact.label} className="trust-chip">
                        <FontAwesomeIcon icon={fact.icon} aria-hidden="true" />{` ${fact.label}`}
                      </li>
                    ))}
                    <li className="trust-chip trust-chip--free">
                      <FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" />{` ${slide.freeLabel}`}
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
});

/* Right-hand typing mascot (wide screens). Replaces the old speed gauge: the
   TypingHub logo itself "types" — a keystroke bob, keycaps flying up from its
   laptop and a line below that types real exam targets letter by letter.
   Animations are transform/opacity only; the typing line is a short timer
   writing into one span (no React re-renders, no page-wide key listener).
   Everything is skipped for automated browsers (prerender), phones/tablets
   (the scene is hidden there) and reduced-motion users. */
const HERO_TYPING_PHRASES = [
  'CHSL LDC/JSA · 35 WPM in 10 min',
  'CGL DEST · 2,000 keys in 15 min',
  'RRB NTPC · 30 WPM in 10 min',
  'Supreme Court JCA · 35 WPM',
  'asdf jkl; · home row drill'
];

const HERO_FLYING_KEYS: Array<{ key: string; x: number; dx: number; r: number; delay: number; accent?: boolean }> = [
  { key: 'A', x: -34, dx: -26, r: -14, delay: 0 },
  { key: 'S', x: -18, dx: -12, r: 8, delay: 0.45, accent: true },
  { key: 'D', x: -4, dx: -4, r: -6, delay: 0.9 },
  { key: 'J', x: 10, dx: 8, r: 10, delay: 1.35, accent: true },
  { key: 'K', x: 24, dx: 18, r: -8, delay: 1.8 },
  { key: 'L', x: 36, dx: 28, r: 14, delay: 2.25 }
];

// Part of the snapshot and of the first client render, so on desktop the logo
// paints with the hero instead of after the bundle (it was the desktop LCP
// element, ~0.9 s after first paint). CSS hides it at <=1200px; the logo is the
// header's preloaded file. Only the typed line waits for mount (below).
const HeroTypingMascot = memo(() => {
  const typedRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = typedRef.current;
    if (!el || typeof window === 'undefined' || navigator.webdriver) return undefined;
    const wide = window.matchMedia('(min-width: 1201px)');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer: number | undefined;
    let phrase = 0;
    let pos = 0;
    let deleting = false;

    const stop = () => {
      if (timer !== undefined) window.clearTimeout(timer);
      timer = undefined;
    };

    const tick = () => {
      const text = HERO_TYPING_PHRASES[phrase];
      if (!deleting) {
        pos += 1;
        el.textContent = text.slice(0, pos);
        if (pos >= text.length) {
          deleting = true;
          timer = window.setTimeout(tick, 1600);
          return;
        }
        timer = window.setTimeout(tick, 70 + Math.random() * 70);
        return;
      }
      pos -= 1;
      el.textContent = text.slice(0, pos);
      if (pos <= 0) {
        deleting = false;
        phrase = (phrase + 1) % HERO_TYPING_PHRASES.length;
        timer = window.setTimeout(tick, 380);
        return;
      }
      timer = window.setTimeout(tick, 28);
    };

    const sync = () => {
      stop();
      if (!wide.matches || reduceMotion.matches || document.hidden) {
        el.textContent = HERO_TYPING_PHRASES[phrase];
        pos = el.textContent.length;
        deleting = true;
        return;
      }
      tick();
    };

    sync();
    wide.addEventListener?.('change', sync);
    reduceMotion.addEventListener?.('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      stop();
      wide.removeEventListener?.('change', sync);
      reduceMotion.removeEventListener?.('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  return (
    <div className="hero-mascot" aria-hidden="true">
      <div className="hero-mascot-stage">
        <span className="hero-mascot-glow" />
        <img
          className="hero-mascot-logo"
          src="/images/Main_LOGO.webp"
          alt=""
          width={118}
          height={118}
          decoding="async"
        />
        <span className="hero-mascot-screen" />
        {HERO_FLYING_KEYS.map(k => (
          <span
            key={k.key}
            className={`hero-mascot-key${k.accent ? ' is-accent' : ''}`}
            style={{
              '--key-x': `${k.x}px`,
              '--key-dx': `${k.dx}px`,
              '--key-r': `${k.r}deg`,
              '--key-delay': `${k.delay}s`
            } as React.CSSProperties}
          >
            {k.key}
          </span>
        ))}
      </div>
      <div className="hero-mascot-line">
        <span className="hero-mascot-prompt">›</span>
        <span className="hero-mascot-typed" ref={typedRef} />
        <span className="hero-mascot-caret" />
      </div>
    </div>
  );
});

// Memoized components for better performance
const HeroSection = memo(({ onRegisterClick, onJoinClick, competitionStatus }: {
  onRegisterClick: () => void;
  onJoinClick: () => void;
  competitionStatus: ReturnType<typeof useCompetition>['competitionStatus'];
}) => {
  const [customSlides, setCustomSlides] = useState<HeroSlide[]>([]);
  const [activeCoupons, setActiveCoupons] = useState<ActiveCoupon[]>([]);
  const [examSpotlight, setExamSpotlight] = useState(homeExamSpotlight);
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
    // Independent of news/coupons: a slow live schedule must not delay them.
    axios.get(`${API_CONFIG.BASE_URL}/live-exams`, { timeout: 6000 })
      .then(response => {
        if (isMounted) setExamSpotlight(homeExamSpotlight(response.data));
      })
      .catch(() => { /* The timeless practice links remain available. */ });

    return () => {
      isMounted = false;
    };
  }, []);

  // SSC practice and the live schedule lead; admin news/coupons follow.
  const tickerItems = useMemo(() => {
    const items: TickerItem[] = [...examSpotlight];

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
        text: `${coupon.title || 'Special Offer'}: Get ${discountText} discount on Typing Courses! Use promo code **${coupon.code}** at checkout.`,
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
  }, [examSpotlight, customSlides, activeCoupons, competitionStatus, onRegisterClick, onJoinClick]);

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
      <div className="hero-content">
        <HeroSlider />
        <HeroTypingMascot />
      </div>

      {/* The fixed ticker band starts with stable exam links. The API fills in
          live times and news without pushing the rest of the page down. */}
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
  else if (title === 'AI Custom Test') btnIcon = faPenToSquare;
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

/**
 * FAQ cards as native disclosures. Every answer is open in the prerendered
 * snapshot (crawlers and desktop see the full text, and hydration matches);
 * on phones the answers collapse after mount so the section stays short.
 * The FAQ is far below the fold, so the collapse does not shift visible content.
 */
const HomeFaqList: React.FC<{ faqs: Array<{ q: string; a: string; pill: string }> }> = ({ faqs }) => {
  const gridRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!gridRef.current || !window.matchMedia('(max-width: 576px)').matches) return;
    gridRef.current.querySelectorAll('details').forEach((item) => { item.open = false; });
  }, []);
  return (
    <div className="faq-grid-clean" ref={gridRef}>
      {faqs.map((faq) => (
        <details className="faq-item" key={faq.q} open>
          <summary className="faq-item-body">
            <span className="faq-item-topic">{faq.pill}</span>
            <h3>{faq.q}</h3>
          </summary>
          <p className="faq-item-answer">{faq.a}</p>
        </details>
      ))}
    </div>
  );
};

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
    ogImage: 'https://typinghub.in/images/og/home.jpg',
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
      a: 'Aim for 95% or better accuracy during practice, but check the error limit for your exam, post and category. Each recruiting authority defines its own scoring rules. TypingHub reports practice speed and accuracy; these are not an official qualifying result.'
    },
    {
      pill: 'Exam Software',
      q: 'Which typing software is used in government exams?',
      a: 'The recruiting authority specifies the software and controls for each exam. TypingHub provides its own timed practice interface with font and backspace settings. Check your exam instructions and any official mock test before test day.'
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
      a: 'Yes. Every exam test that has a Hindi typing test offers Hindi in its Language menu, typed on Remington GAIL (the Krutidev 010 keys) or Mangal Inscript in Unicode, the Mangal font SSC requires from its 2026 notices. The Hindi Typing Test page lists the Hindi rules for each exam.'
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
      a: 'Several government typing tests restrict or disable backspace, so correcting a mistake mid-passage is not always possible. Practising at least a few sessions per week with backspace disabled in AI Custom Test trains you to keep going instead of stopping to fix errors, which is exactly the habit the real test rewards.'
    }
  ];

  // Popular exam categories — internal links to the dedicated exam pages
  const examCategoryList = [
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
      title: 'Supreme Court JCA Typing',
      desc: 'English legal passage typing at 35 WPM in 10 minutes, mistakes up to 3%, per the SCI notice.',
      link: '/supreme-court-jca-test',
      cta: 'Start Supreme Court JCA Mock'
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

  // Most-searched first (data/examPopularity.ts); colours keep alternating.
  const ACCENTS = ['blue', 'green', 'orange', 'purple'];
  const examCategories = [...examCategoryList]
    .sort((a, b) => trendRankForTestPath(a.link) - trendRankForTestPath(b.link))
    .map((cat, i) => ({ ...cat, accent: ACCENTS[i % ACCENTS.length] }));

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
      title: 'AI Custom Test',
      description: 'Free — let AI write a passage or paste your own, then set the timer and rules.',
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

      {/* Desktop banner under the hero ticker (phones get an Auto ad here). */}
      <AdSlot kind="top-banner" />

      {/* 1. Practice tools — primary entry points */}
      <section className="home-section services-section" aria-labelledby="home-tools-heading">
        <div className="about-section-head">
          <div className="section-head-title-wrap">
            <h2 id="home-tools-heading">
              <FontAwesomeIcon icon={faRocket} className="about-head-icon" aria-hidden="true" />
              Typing Practice Tools
            </h2>
            <p>Free mock tests, exam-wise practice and paid structured courses.</p>
          </div>
          <span className="about-count-badge">4 Core Practice Modules</span>
        </div>

        {/* Exclude ad-intent annotations from card layouts. In-page Auto ad
            placement exclusions are managed separately in AdSense. */}
        <div className="services-grid google-anno-skip">
          {panelItems.map((item, idx) => (
            <PanelItem key={item.title} {...item} accent={panelAccents[idx % panelAccents.length]} />
          ))}
        </div>
      </section>

      {/* Fixed ad slots sit between sections only (AdSlot). */}
      <AdSlot kind="display" />

      {!renderDeferredContent && (
        <div ref={deferredContentMarkerRef} className="home-deferred-content-marker" aria-hidden="true" />
      )}

      {renderDeferredContent && (
        <div className="home-deferred-sections">
          {/* 5. Popular exam categories — internal links to every exam page */}
          <section className="home-section exam-categories-clean" aria-labelledby="home-exams-heading">
        <div className="about-section-head">
          <div className="section-head-title-wrap">
            <h2 id="home-exams-heading">
              <FontAwesomeIcon icon={faKeyboard} className="about-head-icon" aria-hidden="true" />
              Government Exam Typing Tests
            </h2>
            <p>Pick your exam and practise on a mock built to that exam’s own pattern.</p>
          </div>
          <span className="about-count-badge">8 Official Exam Patterns</span>
        </div>

        <div className="category-grid-clean google-anno-skip">
          {examCategories.map(cat => (
            <Link key={cat.link} to={cat.link} className={`th-card category-card-clean has-exam-art ${cat.accent}`}>
              <ExamCardArt scene={artForTestPath(cat.link)} />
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
        <div className="about-section-head">
          <div className="section-head-title-wrap">
            <h2 id="home-why-heading">
              <FontAwesomeIcon icon={faShieldAlt} className="about-head-icon" aria-hidden="true" />
              Why Use Our Typing Test?
            </h2>
            <p>Timed typing practice with passage, font and backspace controls.</p>
          </div>
          <span className="about-count-badge">6 Platform Advantages</span>
        </div>

        <div className="why-grid-container google-anno-skip">
          <div className="th-card why-feature-card">
            <div className="why-feature-top">
              <div className="why-icon-tile icon-blue">
                <FontAwesomeIcon icon={faShieldAlt} />
              </div>
              <span className="why-tag">Exam Match</span>
            </div>
            <h3>Real Exam Pattern Simulation</h3>
            <p>Passages, timers and backspace restrictions strictly calibrated to SSC, Railway, and Court exams.</p>
          </div>

          <div className="th-card why-feature-card">
            <div className="why-feature-top">
              <div className="why-icon-tile icon-green">
                <FontAwesomeIcon icon={faKeyboard} />
              </div>
              <span className="why-tag">Bilingual</span>
            </div>
            <h3>Hindi &amp; English Typing Engines</h3>
            <p>Practice standard English QWERTY or Hindi Krutidev 010, Mangal Inscript and Remington GAIL.</p>
          </div>

          <div className="th-card why-feature-card">
            <div className="why-feature-top">
              <div className="why-icon-tile icon-orange">
                <FontAwesomeIcon icon={faChartBar} />
              </div>
              <span className="why-tag">Diagnostics</span>
            </div>
            <h3>Real-Time Keystroke Forensics</h3>
            <p>Instant precision calculation of Gross WPM, Net WPM, accuracy % and full/half mistake penalties.</p>
          </div>

          <div className="th-card why-feature-card">
            <div className="why-feature-top">
              <div className="why-icon-tile icon-purple">
                <FontAwesomeIcon icon={faQrcode} />
              </div>
              <span className="why-tag">Credential</span>
            </div>
            <h3>Free QR-Verified Certificates</h3>
            <p>Qualify 3 exam stages to download cryptographic PDF credentials with public verification links.</p>
          </div>

          <div className="th-card why-feature-card">
            <div className="why-feature-top">
              <div className="why-icon-tile icon-teal">
                <FontAwesomeIcon icon={faHeadset} />
              </div>
              <span className="why-tag">Candidate Desk</span>
            </div>
            <h3>Candidate Desk &amp; Error Guides</h3>
            <p>Step-by-step diagnostic articles and candidate support replying within 24 business hours.</p>
          </div>

          <div className="th-card why-feature-card">
            <div className="why-feature-top">
              <div className="why-icon-tile icon-indigo">
                <FontAwesomeIcon icon={faLaptopCode} />
              </div>
              <span className="why-tag">Universal</span>
            </div>
            <h3>Unlimited Free Core Practice</h3>
            <p>Every mock test and speed drill runs in your browser with zero installation and no attempt limits.</p>
          </div>
        </div>
      </section>

      {/* 3. Government Typing Test Specifications */}
      <section className="home-section exam-overview-section" aria-labelledby="home-specs-heading">
        <div className="about-section-head">
          <div className="section-head-title-wrap">
            <h2 id="home-specs-heading">
              <FontAwesomeIcon icon={faClipboardCheck} className="about-head-icon" aria-hidden="true" />
              Typing Test Specifications
            </h2>
            <p>Qualifying speed, duration and accuracy limits for each major recruitment exam.</p>
          </div>
          <span className="about-count-badge">4 Official Benchmarks</span>
        </div>

        <div className="overview-specs-grid">
          <div className="th-card spec-benchmark-card">
            <div className="spec-card-head">
              <span className="spec-board-label">SSC CGL / CHSL DEST</span>
              <span className="spec-metric-pill">2,000 KDPH</span>
            </div>
            <h3 className="spec-card-title">Staff Selection Commission</h3>
            <p className="spec-card-desc">15-minute qualifying DEST requiring 2,000 keystrokes (~27 WPM). CHSL LDC/JSA requires 35 WPM English or 30 WPM Hindi.</p>
            <div className="spec-card-meta">
              <span className="spec-meta-tag"><FontAwesomeIcon icon={faClock} /> 15 Min Session</span>
              <span className="spec-meta-tag"><FontAwesomeIcon icon={faCheckCircle} /> Qualifying Only</span>
            </div>
          </div>

          <div className="th-card spec-benchmark-card">
            <div className="spec-card-head">
              <span className="spec-board-label">RRB NTPC CBTST</span>
              <span className="spec-metric-pill">30 / 25 WPM</span>
            </div>
            <h3 className="spec-card-title">Railway Recruitment Board</h3>
            <p className="spec-card-desc">10-minute CBTST in English (30 WPM) or Hindi (25 WPM). In the live railway test, the Backspace key is strictly locked.</p>
            <div className="spec-card-meta">
              <span className="spec-meta-tag"><FontAwesomeIcon icon={faClock} /> 10 Min Session</span>
              <span className="spec-meta-tag"><FontAwesomeIcon icon={faKeyboard} /> Backspace Locked</span>
            </div>
          </div>

          <div className="th-card spec-benchmark-card">
            <div className="spec-card-head">
              <span className="spec-board-label">ACCURACY TOLERANCE</span>
              <span className="spec-metric-pill">5% Penalty Cap</span>
            </div>
            <h3 className="spec-card-title">Full &amp; Half Mistake Deductions</h3>
            <p className="spec-card-desc">Errors are categorised into full omissions/substitutions and half punctuation mistakes, evaluated strictly against official board math.</p>
            <div className="spec-card-meta">
              <span className="spec-meta-tag"><FontAwesomeIcon icon={faChartBar} /> Formula Standard</span>
              <span className="spec-meta-tag"><FontAwesomeIcon icon={faShieldAlt} /> Zero Random Scoring</span>
            </div>
          </div>

          <div className="th-card spec-benchmark-card">
            <div className="spec-card-head">
              <span className="spec-board-label">ENVIRONMENT REPLICA</span>
              <span className="spec-metric-pill">TCS iON Standard</span>
            </div>
            <h3 className="spec-card-title">Exam Software Simulation</h3>
            <p className="spec-card-desc">Accurate word-wrap, scrolling restrictions, timer countdowns, and bilingual layout toggles matching national testing centres.</p>
            <div className="spec-card-meta">
              <span className="spec-meta-tag"><FontAwesomeIcon icon={faLaptopCode} /> CBT Simulation</span>
              <span className="spec-meta-tag"><FontAwesomeIcon icon={faAward} /> Independent Platform</span>
            </div>
          </div>
        </div>
      </section>

      <AdSlot kind="display" />

      {/* 6. Expert Preparation Tips */}
      <section className="home-section expert-tips-section" aria-labelledby="home-tips-heading">
        <div className="about-section-head">
          <div className="section-head-title-wrap">
            <h2 id="home-tips-heading">
              <FontAwesomeIcon icon={faLightbulb} className="about-head-icon" aria-hidden="true" />
              Expert Preparation Tips
            </h2>
            <p>Six habits that raise WPM and cut mistakes before exam day.</p>
          </div>
          <span className="about-count-badge">6 Daily Habits · 35+ WPM</span>
        </div>

        <div className="tips-steps-grid">
          <div className="th-card expert-tip-item-card">
            <div className="tip-card-top">
              <div className="tip-icon-tile icon-blue">
                <FontAwesomeIcon icon={faStopwatch} />
              </div>
              <span className="tip-focus-pill pill-blue">Daily Routine</span>
            </div>
            <h3>Daily Timed Practice</h3>
            <p>Practice daily with 10-15 minute mock passages to build muscle memory and reach 35+ WPM consistently.</p>
          </div>

          <div className="th-card expert-tip-item-card">
            <div className="tip-card-top">
              <div className="tip-icon-tile icon-orange">
                <FontAwesomeIcon icon={faLock} />
              </div>
              <span className="tip-focus-pill pill-orange">Exam Pressure</span>
            </div>
            <h3>Simulate Exam Conditions</h3>
            <p>Disable backspace in custom practice tests to simulate real exam conditions and reduce accidental mistakes.</p>
          </div>

          <div className="th-card expert-tip-item-card">
            <div className="tip-card-top">
              <div className="tip-icon-tile icon-green">
                <FontAwesomeIcon icon={faLanguage} />
              </div>
              <span className="tip-focus-pill pill-green">Font Mappings</span>
            </div>
            <h3>Master Hindi Layouts</h3>
            <p>Learn Krutidev 010 or Mangal (Inscript / Remington) font mappings thoroughly for RRB and state Hindi tests.</p>
          </div>

          <div className="th-card expert-tip-item-card">
            <div className="tip-card-top">
              <div className="tip-icon-tile icon-purple">
                <FontAwesomeIcon icon={faBullseye} />
              </div>
              <span className="tip-focus-pill pill-purple">Target 95%+</span>
            </div>
            <h3>Accuracy Before Speed</h3>
            <p>Focus on 95%+ accuracy first. Speed follows naturally once finger positioning becomes second nature.</p>
          </div>

          <div className="th-card expert-tip-item-card">
            <div className="tip-card-top">
              <div className="tip-icon-tile icon-teal">
                <FontAwesomeIcon icon={faUserCheck} />
              </div>
              <span className="tip-focus-pill pill-teal">Ergonomics</span>
            </div>
            <h3>Maintain Proper Posture</h3>
            <p>Keep your back straight, feet flat and wrists elevated. Good posture prevents fatigue in long 15-minute passages.</p>
          </div>

          <div className="th-card expert-tip-item-card">
            <div className="tip-card-top">
              <div className="tip-icon-tile icon-indigo">
                <FontAwesomeIcon icon={faChartLine} />
              </div>
              <span className="tip-focus-pill pill-indigo">Diagnostics</span>
            </div>
            <h3>Review Every Mistake</h3>
            <p>Check the error breakdown after each test and re-drill the specific keys and words you keep missing.</p>
          </div>
        </div>
      </section>

      {/* 7. Certificate instructions */}
      <section className="home-section certificate-info-section-clean" aria-labelledby="home-cert-heading">
        <div className="about-section-head">
          <div className="section-head-title-wrap">
            <h2 id="home-cert-heading">
              <FontAwesomeIcon icon={faAward} className="about-head-icon" aria-hidden="true" />
              Typing Certification
            </h2>
            <p>Clear three 10-minute sessions to unlock your verified speed certificate.</p>
          </div>
          <span className="about-count-badge">3 Exam Sessions · Verified PDF</span>
        </div>

        <div className="cert-steps-grid-clean">
          <div className="th-card cert-step-card-clean">
            <div className="cert-card-top">
              <div className="cert-icon-tile icon-blue">
                <FontAwesomeIcon icon={faStopwatch} />
              </div>
              <span className="cert-stage-pill pill-blue">Stage 1 · Sessions</span>
            </div>
            <h3 className="cert-step-title">3 Timed Exam Sessions</h3>
            <p className="cert-step-desc">Complete 3 separate 10-minute exam sessions to verify consistent typing speed and accuracy across different passages.</p>
          </div>

          <div className="th-card cert-step-card-clean">
            <div className="cert-card-top">
              <div className="cert-icon-tile icon-green">
                <FontAwesomeIcon icon={faCheckCircle} />
              </div>
              <span className="cert-stage-pill pill-green">Stage 2 · Benchmarks</span>
            </div>
            <h3 className="cert-step-title">Qualification Criteria</h3>
            <p className="cert-step-desc">Achieve a minimum speed of <strong>20 WPM</strong>, <strong>75% accuracy</strong> and <strong>150 typed words</strong> per session.</p>
          </div>

          <div className="th-card cert-step-card-clean">
            <div className="cert-card-top">
              <div className="cert-icon-tile icon-purple">
                <FontAwesomeIcon icon={faCertificate} />
              </div>
              <span className="cert-stage-pill pill-purple">Stage 3 · Credential</span>
            </div>
            <h3 className="cert-step-title">Instant QR Certificate</h3>
            <p className="cert-step-desc">After passing all 3 sessions, enter your candidate details to download a verified PDF certificate with a public QR verification code.</p>
          </div>
        </div>

        <p className="home-disclaimer-note">
          <strong>Please note:</strong> TypingHub is an independent practice platform and is not
          affiliated with SSC, RRB, or any government recruitment body. A TypingHub certificate
          records your measured speed and accuracy on this platform — it is not a government-issued
          credential and does not replace the official skill test conducted by the exam authority.
        </p>

        <div className="cert-actions-clean">
          <Link to="/typing-certificate-test" className="about-btn about-btn-primary">
            <FontAwesomeIcon icon={faAward} />
            <span>Start Certificate Test</span>
            <FontAwesomeIcon icon={faArrowRight} className="btn-arrow" />
          </Link>
          <Link to="/certificate" className="about-btn about-btn-secondary">
            <span>View Progress Tracker</span>
          </Link>
          <Link to="/certificate-verification" className="about-btn about-btn-secondary">
            <span>Verify Certificate Online</span>
          </Link>
        </div>
      </section>
      <AdSlot kind="in-article" />

      {/* 8. Latest Government Exam Updates */}
      <section className="home-section exam-updates-section" aria-labelledby="home-updates-heading">
        <div className="about-section-head">
          <div className="section-head-title-wrap">
            <h2 id="home-updates-heading">
              <FontAwesomeIcon icon={faCalendar} className="about-head-icon" aria-hidden="true" />
              Exam Updates 2025–26
            </h2>
            <p>
              Recent notifications and pattern changes.
              <span className="home-section-reviewed">{`Last reviewed: ${contentReviewedLabel}`}</span>
            </p>
          </div>
          <span className="about-count-badge">Active Notifications</span>
        </div>

        <div className="updates-board-grid">
          <div className="th-card update-bulletin-card">
            <div className="bulletin-card-head">
              <span className="bulletin-board-chip chip-blue">SSC Tier-II</span>
              <span className="bulletin-status-pill">Active Pattern</span>
            </div>
            <h3 className="bulletin-title">SSC CGL DEST Evaluation Rules</h3>
            <p className="bulletin-desc">
              15-minute qualifying DEST with ~2,000 key depressions. Error deductions are calculated per official Staff Selection Commission mistake weighting.
            </p>
            <div className="bulletin-foot">
              <span className="bulletin-foot-note"><FontAwesomeIcon icon={faCalendar} /> 2025–26 Recruitment Cycle</span>
            </div>
          </div>

          <div className="th-card update-bulletin-card">
            <div className="bulletin-card-head">
              <span className="bulletin-board-chip chip-green">RRB NTPC</span>
              <span className="bulletin-status-pill">TCS Layout</span>
            </div>
            <h3 className="bulletin-title">Railway CBTST Typing Format</h3>
            <p className="bulletin-desc">
              10-minute session in English (30 WPM) or Hindi (25 WPM) with Devlys 010 and Mangal fonts. Backspace editing key is disabled on live test screens.
            </p>
            <div className="bulletin-foot">
              <span className="bulletin-foot-note"><FontAwesomeIcon icon={faCalendar} /> Updated Guidelines</span>
            </div>
          </div>

          <div className="th-card update-bulletin-card">
            <div className="bulletin-card-head">
              <span className="bulletin-board-chip chip-orange">High Courts</span>
              <span className="bulletin-status-pill">State Quotas</span>
            </div>
            <h3 className="bulletin-title">Judicial &amp; Police Clerical Norms</h3>
            <p className="bulletin-desc">
              State-specific qualifying requirements ranging from 30 to 40 WPM with strict accuracy cutoffs (90%–95%) on judicial and legal terminology passages.
            </p>
            <div className="bulletin-foot">
              <span className="bulletin-foot-note"><FontAwesomeIcon icon={faCalendar} /> Court Recruitment SLA</span>
            </div>
          </div>

          <div className="th-card update-bulletin-card">
            <div className="bulletin-card-head">
              <span className="bulletin-board-chip chip-purple">State CPCT</span>
              <span className="bulletin-status-pill">Scorecard Valid</span>
            </div>
            <h3 className="bulletin-title">CPCT Assessment Standardization</h3>
            <p className="bulletin-desc">
              Centralised typing proficiency scorecards recognised across state secretariats, revenue boards, and departmental promotion examinations.
            </p>
            <div className="bulletin-foot">
              <span className="bulletin-foot-note"><FontAwesomeIcon icon={faCalendar} /> National Standard</span>
            </div>
          </div>
        </div>
      </section>

      {/* Section 9 was What You Practise Here, removed per candidate review */}

      {/* 10. Platform achievements */}
      <section className="home-section achievements-section-clean" aria-labelledby="home-achievements-heading">
        <div className="about-section-head">
          <div className="section-head-title-wrap">
            <h2 id="home-achievements-heading">
              <FontAwesomeIcon icon={faChartBar} className="about-head-icon" aria-hidden="true" />
              Our Platform Achievements
            </h2>
            <p>Exam-pattern practice and verified certification, used across India.</p>
          </div>
          <span className="about-count-badge">Platform Metrics</span>
        </div>

        <div className="master-kpi-grid">
          <div className="kpi-card kpi-blue">
            <div className="kpi-icon-tile">
              <FontAwesomeIcon icon={faUserGraduate} />
            </div>
            <div className="kpi-body">
              <span className="kpi-label">Interactive Course Levels</span>
              <div className="kpi-value">30</div>
              <span className="kpi-sub">Home row to exam speed</span>
            </div>
          </div>
          <div className="kpi-card kpi-green">
            <div className="kpi-icon-tile">
              <FontAwesomeIcon icon={faClipboardCheck} />
            </div>
            <div className="kpi-body">
              <span className="kpi-label">Exam Patterns Covered</span>
              <div className="kpi-value">20+</div>
              <span className="kpi-sub">SSC, RRB, Police, Courts</span>
            </div>
          </div>
          <div className="kpi-card kpi-orange">
            <div className="kpi-icon-tile">
              <FontAwesomeIcon icon={faStopwatch} />
            </div>
            <div className="kpi-body">
              <span className="kpi-label">Real Exam Sessions</span>
              <div className="kpi-value">10 Min</div>
              <span className="kpi-sub">Same as the live test</span>
            </div>
          </div>
          <div className="kpi-card kpi-purple">
            <div className="kpi-icon-tile">
              <FontAwesomeIcon icon={faInfinity} />
            </div>
            <div className="kpi-body">
              <span className="kpi-label">Universal Core Access</span>
              <div className="kpi-value">100% Free</div>
              <span className="kpi-sub">No attempt cap on mocks</span>
            </div>
          </div>
        </div>

        <p className="home-rating-line">
          {`Counts on this page are what the platform actually offers today, not unverified user totals. Last reviewed: ${contentReviewedLabel}.`}
        </p>
      </section>

      <AdSlot kind="display" />

      {/* 11. FAQ */}
      <section className="home-section faq-section-clean" aria-labelledby="home-faq-heading">
        <div className="about-section-head">
          <div className="section-head-title-wrap">
            <h2 id="home-faq-heading">
              <FontAwesomeIcon icon={faQuestionCircle} className="about-head-icon" aria-hidden="true" />
              Frequently Asked Questions
            </h2>
            <p>The questions aspirants ask us most about speed, accuracy and certificates.</p>
          </div>
          <span className="about-count-badge">{`${faqs.length} Key Questions`}</span>
        </div>

        <HomeFaqList faqs={faqs} />

        <div className="faq-more-row">
          <Link to="/faq" className="about-btn about-btn-secondary">
            <span>Read All FAQs</span>
            <FontAwesomeIcon icon={faChevronRight} className="btn-arrow" />
          </Link>
        </div>
      </section>

      {/* 11. Exam Guides — Standalone institutional section matching AboutUs architecture */}
      <section className="home-section home-guides-section" aria-labelledby="home-guides-heading">
        <div className="about-section-head">
          <div className="section-head-title-wrap">
            <h2 id="home-guides-heading">
              <FontAwesomeIcon icon={faBook} className="about-head-icon" aria-hidden="true" />
              Exam Guides for SSC, CHSL and RRB
            </h2>
            <p>Read official scoring rules, keyboard requirements and preparation strategies.</p>
          </div>
          <span className="about-count-badge">4 Featured Guides</span>
        </div>

        <div className="home-guides-grid google-anno-skip">
          {HOME_FEATURED_GUIDES.map((guide, idx) => {
            const guideMeta = [
              { label: 'SSC CGL DEST', time: '5 min read', tone: 'pill-blue' },
              { label: 'SSC CHSL', time: '4 min read', tone: 'pill-green' },
              { label: 'RRB NTPC', time: '6 min read', tone: 'pill-orange' },
              { label: 'Exam Strategy', time: '4 min read', tone: 'pill-purple' }
            ];
            const meta = guideMeta[idx % guideMeta.length];
            return (
              <Link
                key={guide.path}
                to={guide.path}
                className="th-card home-guide-card"
              >
                <div className="guide-card-head">
                  <span className={`guide-category-pill ${meta.tone}`}>{meta.label}</span>
                  <span className="guide-read-time">
                    <FontAwesomeIcon icon={faClock} />
                    {meta.time}
                  </span>
                </div>
                <h3 className="home-guide-title">{guide.title}</h3>
                <p className="home-guide-desc">{guide.sub}</p>
                <span className="about-btn about-btn-secondary home-guide-btn">
                  <span>Read guide</span>
                  <FontAwesomeIcon icon={faArrowRight} className="btn-arrow" />
                </span>
              </Link>
            );
          })}
        </div>

        <div className="guides-more-row">
          <Link to="/blog" className="about-btn about-btn-secondary">
            <FontAwesomeIcon icon={faBook} />
            <span>Browse All Exam Guides &amp; Blog</span>
            <FontAwesomeIcon icon={faArrowRight} className="btn-arrow" />
          </Link>
        </div>
      </section>
      <AdSlot kind="multiplex" />

      {/* Reserved ad slot 3 — hidden until AdSense approval; see Home.css §6.10 */}
      <div className="home-ad-slot" aria-hidden="true" />

      {/* 12. Support strip */}
      <section className="home-section home-support-strip" aria-labelledby="home-support-heading">
        <div className="home-support-icon" aria-hidden="true">
          <FontAwesomeIcon icon={faHeadset} />
        </div>
        <div className="home-support-copy">
          <span className="home-support-eyebrow">Candidate Desk</span>
          <h2 id="home-support-heading">Need help with a test or certificate?</h2>
          <p>Write to us any time — our team replies within 24 business hours.</p>
        </div>
        <div className="home-support-actions">
          <Link to="/contact-us" className="about-btn about-btn-primary">
            <FontAwesomeIcon icon={faHeadset} />
            <span>Contact Us</span>
            <FontAwesomeIcon icon={faArrowRight} className="btn-arrow" />
          </Link>
          <Link to="/about-us" className="about-btn about-btn-secondary">
            <span>About TypingHub</span>
          </Link>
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
