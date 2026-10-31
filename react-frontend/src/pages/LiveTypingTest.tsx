import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faAward,
  faBell,
  faBookOpen,
  faBuilding,
  faCalendar,
  faCertificate,
  faCheckCircle,
  faClipboardCheck,
  faClock,
  faFileAlt,
  faGavel,
  faGraduationCap,
  faHourglassHalf,
  faKeyboard,
  faLandmark,
  faMapMarkedAlt,
  faPaperPlane,
  faPlay,
  faSearch,
  faShieldAlt,
  faThLarge,
  faTimes,
  faTrain
} from '@fortawesome/free-solid-svg-icons';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { faTelegram } from '@fortawesome/free-brands-svg-icons';
import SectionHead from '../components/common/SectionHead';
import FaqList from '../components/common/FaqList';
import LiveExamRequestForm from '../components/LiveExam/LiveExamRequestForm';
import { relatedGuidesForRoute } from '../data/examRelatedGuides';
import { API_CONFIG } from '../config/api';
import {
  PublicLiveExam,
  boundaryPassed,
  clockOffset,
  describeStatus,
  formatIstDate,
  formatWindow
} from '../utils/liveExamTime';
import '../styles/th-system.css';
import AdSlot from '../components/common/AdSlot';
import './LiveTypingTest.css';

const TELEGRAM_URL = 'https://t.me/TypingHubOfficial';
const PAGE_TITLE = 'Live Typing Test 2026 — Free Daily Scheduled Exam Mocks (SSC, Court & Police) | TypingHub';
const PAGE_DESCRIPTION = 'Free daily live typing test in fixed IST windows for upcoming exams (SSC, High Court, Railway, Police). Same daily passage, real exam timer, and instant TCS iON Net WPM evaluation.';

const CATEGORY_ICONS: Record<string, IconDefinition> = {
  All: faThLarge,
  Court: faGavel,
  SSC: faGraduationCap,
  Police: faShieldAlt,
  State: faMapMarkedAlt,
  Central: faBuilding,
  Railway: faTrain,
  Government: faLandmark
};

const TRUST_PERKS = [
  { icon: faClock, text: 'Fixed IST Exam Time Windows' },
  { icon: faFileAlt, text: 'Same Daily Passage for Each Exam' },
  { icon: faAward, text: 'TCS iON Standard Net WPM' }
];

const inferLiveExamCategory = (exam: PublicLiveExam): string => {
  const t = `${exam.name} ${exam.practicePath || ''}`.toLowerCase();
  if (t.includes('court') || t.includes('jca') || t.includes('spa') || t.includes('judiciary')) return 'Court';
  if (t.includes('ssc cgl') || t.includes('ssc chsl') || t.includes('ssc')) return 'SSC';
  if (t.includes('police') || t.includes('bsf') || t.includes('capf')) return 'Police';
  if (t.includes('rrb') || t.includes('railway') || t.includes('ntpc')) return 'Railway';
  if (t.includes('dsssb') || t.includes('csir') || t.includes('kvs') || t.includes('nvs') || t.includes('emrs') || t.includes('epfo') || t.includes('aiims')) return 'Central';
  if (t.includes('upsssc') || t.includes('uksssc') || t.includes('rssb') || t.includes('rsmssb') || t.includes('bssc') || t.includes('psssb') || t.includes('hprca') || t.includes('wbpsc') || t.includes('cpct')) return 'State';
  return 'Government';
};

// Live-test FAQ — one source for the visible list and the FAQPage schema.
const liveFaqs = [
  {
    topic: 'About',
    q: 'What is the Live Typing Test?',
    a: 'When an exam\'s typing test is coming up, a free test for that exam opens here every day in a fixed time window (IST), until the last day shown for it. Open this page during the window and press Start. There is no sign-up and no fee.'
  },
  {
    topic: 'Timing',
    q: 'When is a live test open?',
    a: 'Each exam lists its daily window in IST and the last day it runs. Before the window the page counts down to the opening time. After the window closes, the test opens again the next day until its last day.'
  },
  {
    topic: 'Scoring',
    q: 'How is a live test scored?',
    a: 'With the same engine and report as the practice test: Gross and Net WPM, accuracy, and the full and half mistake breakdown. The report opens as soon as you submit or the timer runs out.'
  },
  {
    topic: 'Results',
    q: 'Is there a ranking or leaderboard?',
    a: 'No. Your report is shown only to you, in your browser. It is not saved on our server or compared with anyone else\'s result.'
  },
  {
    topic: 'Passages',
    q: 'Is the passage the same for everyone?',
    a: 'On a given day, everyone who opens the same exam\'s live test gets the same passage. The passage can change from one day to the next.'
  },
  {
    topic: 'Attempts',
    q: 'Can I attempt it more than once?',
    a: 'Yes, while the window is open. The timer always runs for the full duration set for that exam, so start early enough to finish before the window closes.'
  },
  {
    topic: 'Requests',
    q: 'My exam is not listed. What can I do?',
    a: 'Send the exam name through the request form on this page, with the expected typing test date and the notification link if you have them. Requests are reviewed by the TypingHub team; a scheduled test appears on this page and on the Telegram channel.'
  },
  {
    topic: 'Cost',
    q: 'Is there a fee?',
    a: 'No. Live typing tests are free and need no registration.'
  }
];

const LiveTypingTest: React.FC = () => {
  const [exams, setExams] = useState<PublicLiveExam[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadFailed, setLoadFailed] = useState<boolean>(false);
  const [offset, setOffset] = useState<number>(0);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const refetching = useRef(false);

  // Search & Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeLang, setActiveLang] = useState<'All' | 'English' | 'Hindi'>('All');
  const [onlyOpenNow, setOnlyOpenNow] = useState(false);
  const [trustIndex, setTrustIndex] = useState(0);
  const scheduleTableRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const trustTimer = setInterval(() => {
      setTrustIndex(prev => (prev + 1) % TRUST_PERKS.length);
    }, 3000);
    return () => clearInterval(trustTimer);
  }, []);

  const categories = useMemo(() => ['All', 'Court', 'SSC', 'Police', 'State', 'Central', 'Railway', 'Government'], []);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: exams.length };
    for (const cat of categories) {
      if (cat === 'All') continue;
      counts[cat] = exams.filter(e => inferLiveExamCategory(e) === cat).length;
    }
    return counts;
  }, [exams, categories]);

  const openNowCount = useMemo(() => exams.filter(e => e.status === 'live').length, [exams]);

  const filteredExams = useMemo(() => {
    return exams.filter(exam => {
      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase();
        const matchesName = exam.name.toLowerCase().includes(term);
        const matchesLang = exam.language.toLowerCase().includes(term);
        const matchesCat = inferLiveExamCategory(exam).toLowerCase().includes(term);
        if (!matchesName && !matchesLang && !matchesCat) return false;
      }
      if (activeCategory !== 'All' && inferLiveExamCategory(exam) !== activeCategory) {
        return false;
      }
      if (activeLang !== 'All' && exam.language !== activeLang) {
        return false;
      }
      if (onlyOpenNow && exam.status !== 'live') {
        return false;
      }
      return true;
    });
  }, [exams, searchTerm, activeCategory, activeLang, onlyOpenNow]);

  const hasActiveFilters = Boolean(searchTerm.trim() || activeCategory !== 'All' || activeLang !== 'All' || onlyOpenNow);

  const resetFilters = () => {
    setSearchTerm('');
    setActiveCategory('All');
    setActiveLang('All');
    setOnlyOpenNow(false);
  };

  const fetchExams = useCallback(async () => {
    if (refetching.current) return;
    refetching.current = true;
    try {
      const res = await axios.get(`${API_CONFIG.BASE_URL}/live-exams`);
      const data = res.data || {};
      setExams(Array.isArray(data.exams) ? data.exams as PublicLiveExam[] : []);
      setOffset(clockOffset(data.serverNow));
      setLoadFailed(false);
    } catch {
      setLoadFailed(true);
    } finally {
      refetching.current = false;
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchExams();
    const interval = setInterval(fetchExams, 60000);
    return () => clearInterval(interval);
  }, [fetchExams]);

  const needsClock = exams.some(e => e.status === 'live' || e.status === 'later-today');
  useEffect(() => {
    if (!needsClock) return undefined;
    const tick = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(tick);
  }, [needsClock]);

  const serverNow = nowMs + offset;
  useEffect(() => {
    if (exams.some(e => boundaryPassed(e, serverNow))) fetchExams();
  }, [exams, serverNow, fetchExams]);

  const handleShare = async (exam: PublicLiveExam) => {
    const url = `${window.location.origin}/live-exam/${exam._id}`;
    const text = `${exam.name} live typing test on TypingHub\nDaily window: ${formatWindow(exam)} IST\nDuration: ${exam.timeLimit} min\n${url}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: `${exam.name} — Live Typing Test`, text, url });
      } catch {
        // Share sheet dismissed
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      alert('Link copied.');
    } catch {
      window.open(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(`${exam.name} live typing test`)}`, '_blank', 'noopener');
    }
  };

  return (
    <>
      <Helmet>
        <title>{PAGE_TITLE}</title>
        <meta name="description" content={PAGE_DESCRIPTION} />
        <meta name="keywords" content="live typing test, daily typing test, SSC typing test practice, free typing test, typinghub" />
        <link rel="canonical" href="https://typinghub.in/live-typing-test" />
        <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="TypingHub" />
        <meta property="og:title" content={PAGE_TITLE} />
        <meta property="og:description" content={PAGE_DESCRIPTION} />
        <meta property="og:url" content="https://typinghub.in/live-typing-test" />
        <meta property="og:image" content="https://typinghub.in/images/og/live-typing-test.jpg" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={PAGE_TITLE} />
        <meta name="twitter:description" content={PAGE_DESCRIPTION} />
        <meta name="twitter:image" content="https://typinghub.in/images/og/live-typing-test.jpg" />
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: liveFaqs.map(f => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: { '@type': 'Answer', text: f.a }
            }))
          })}
        </script>
      </Helmet>

      {/* Store Header Strip - Matches Exam Wise Test & Typing Course bar */}
      <div className="lt-store-header-wrap">
        <div className="lt-top-bar">
          <div className="lt-top-bar-inner">
            <div className="lt-location-box">
              <FontAwesomeIcon icon={faClock} className="lt-location-icon" aria-hidden="true" />
              <div className="lt-location-text">
                <span className="lt-subtext">Government Exam Standards</span>
                <strong className="lt-maintext">Daily Live Timed Tests</strong>
              </div>
            </div>

            <form
              className="lt-search-container"
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                scheduleTableRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            >
              <select
                className="lt-category-dropdown"
                value={activeCategory}
                onChange={(e) => setActiveCategory(e.target.value)}
                aria-label="Select exam category"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>
                    {cat === 'All' ? 'All Exams' : `${cat} (${categoryCounts[cat] || 0})`}
                  </option>
                ))}
              </select>

              <input
                type="text"
                className="lt-search-input"
                placeholder="Search live tests — SSC CGL, High Court, Delhi Police, DSSSB..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                aria-label="Search live tests by name or category"
              />

              {searchTerm && (
                <button
                  type="button"
                  className="lt-clear-search"
                  onClick={() => setSearchTerm('')}
                  aria-label="Clear search keyword"
                >
                  <FontAwesomeIcon icon={faTimes} aria-hidden="true" />
                </button>
              )}

              <button type="submit" className="lt-search-submit-btn" aria-label="Search">
                <FontAwesomeIcon icon={faSearch} aria-hidden="true" />
              </button>
            </form>

            <div className="lt-top-bar-trust" aria-live="polite">
              <FontAwesomeIcon icon={TRUST_PERKS[trustIndex].icon} className="lt-trust-icon" aria-hidden="true" />
              <span className="lt-trust-text">{TRUST_PERKS[trustIndex].text}</span>
            </div>
          </div>
        </div>

        {/* Subbar with Category Pills & Quick Filter Toggles */}
        <div className="lt-subbar-nav">
          <div className="lt-subbar-inner">
            <div className="lt-category-pill-list">
              {categories.map(cat => {
                const Icon = CATEGORY_ICONS[cat] || faThLarge;
                const count = categoryCounts[cat] || 0;
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    className={`lt-subbar-pill ${isActive ? 'active' : ''}`}
                    onClick={() => setActiveCategory(cat)}
                  >
                    <FontAwesomeIcon icon={Icon} className="lt-subbar-icon" aria-hidden="true" />
                    <span>{cat}</span>
                    <span className="lt-pill-count">{count}</span>
                  </button>
                );
              })}
            </div>

            <div className="lt-subbar-quick-filters">
              {/* Open Now Live Toggle */}
              <button
                type="button"
                className={`lt-quick-pill lt-quick-pill--live ${onlyOpenNow ? 'active' : ''}`}
                onClick={() => setOnlyOpenNow(prev => !prev)}
                title="Filter tests open right now"
              >
                <span className="lt-live-dot" aria-hidden="true"></span>
                <span>Open Now</span>
                <span className="lt-pill-count">{openNowCount}</span>
              </button>

              {/* Language Pills */}
              <div className="lt-lang-filter-group" role="group" aria-label="Filter by language">
                {(['All', 'English', 'Hindi'] as const).map(lang => (
                  <button
                    key={lang}
                    type="button"
                    className={`lt-lang-pill ${activeLang === lang ? 'active' : ''}`}
                    onClick={() => setActiveLang(lang)}
                  >
                    {lang === 'All' ? 'All Lang' : lang}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="live-typing-test-page lt-page--list th-scope">
        <div className="lt-inner">

          {/* 1. Today's and upcoming live tests. Carries the page's only h1. */}
          <section className="lt-section" aria-labelledby="lt-exams-heading" ref={scheduleTableRef}>
            <SectionHead
              as="h1"
              id="lt-exams-heading"
              icon={faAward}
              badge="Daily Scheduled Mock Tests"
              title="Live Typing Test"
              sub="Attempt free daily typing mocks under authentic exam clocks. Practice on identical passages with official Net WPM, accuracy, and TCS iON half/full mistake evaluation."
            />

            {/* Filter status banner when search or category filter is active */}
            {hasActiveFilters && (
              <div className="lt-filter-status-bar">
                <span>
                  Showing <strong>{filteredExams.length}</strong> of {exams.length} live tests
                  {activeCategory !== 'All' && ` in ${activeCategory}`}
                  {activeLang !== 'All' && ` (${activeLang})`}
                  {onlyOpenNow && ' (Open Now)'}
                  {searchTerm && ` matching "${searchTerm}"`}
                </span>
                <button type="button" className="lt-filter-reset-btn" onClick={resetFilters}>
                  Clear all filters
                </button>
              </div>
            )}

            {loading ? (
              <div className="lt-skeleton-list" aria-busy="true" aria-live="polite">
                {Array.from({ length: 5 }, (_, i) => <div key={i} className="lt-skeleton-row" />)}
              </div>
            ) : exams.length === 0 ? (
              <div className="lt-empty">
                <div className="lt-empty-icon">
                  <FontAwesomeIcon icon={faCalendar} aria-hidden="true" />
                </div>
                <div className="lt-empty-title">
                  {loadFailed ? 'The schedule could not be loaded' : 'No live test is scheduled right now'}
                </div>
                <p className="lt-empty-desc">
                  {loadFailed
                    ? 'Please refresh the page in a moment. The practice tests below work in the meantime.'
                    : 'New live tests are posted on Telegram when they open. Until then, the practice tests use the same engine, or you can ask for your exam below.'}
                </p>
                <div className="lt-empty-actions">
                  <Link to="/typing-test" className="th-btn th-btn--sm th-btn--primary">Take the practice test</Link>
                  <Link to="/exam-wise-test" className="th-btn th-btn--sm th-btn--secondary">Exam-wise tests</Link>
                  <a href="#lt-request-heading" className="th-btn th-btn--sm th-btn--secondary">Request your exam</a>
                </div>
              </div>
            ) : filteredExams.length === 0 ? (
              <div className="lt-empty lt-empty--no-match">
                <div className="lt-empty-icon">
                  <FontAwesomeIcon icon={faSearch} aria-hidden="true" />
                </div>
                <div className="lt-empty-title">No live tests match your search</div>
                <p className="lt-empty-desc">
                  Try clearing your search term, switching categories, or clearing active language filters.
                </p>
                <div className="lt-empty-actions">
                  <button type="button" className="th-btn th-btn--sm th-btn--primary" onClick={resetFilters}>
                    Clear filters &amp; show all tests
                  </button>
                </div>
              </div>
            ) : (
              <div className="gov-table-responsive">
                <table className="gov-exam-details-table">
                  <thead>
                    <tr>
                      <th scope="col">Exam</th>
                      <th scope="col">Daily window (IST)</th>
                      <th scope="col">Duration</th>
                      <th scope="col">Last day</th>
                      <th scope="col">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredExams.map((exam, index) => {
                      const open = exam.status === 'live';
                      return (
                        <tr key={exam._id} className={open ? 'live-row' : 'closed-row'}>
                          <td data-label="Exam" className="exam-name-td">
                            {open ? (
                              <Link to={`/live-exam/${exam._id}`} className="gov-table-link-btn">{`${index + 1}. ${exam.name}`}</Link>
                            ) : (
                              <span className="gov-table-text-disabled">{`${index + 1}. ${exam.name}`}</span>
                            )}
                            <span className={`lt-status lt-status--${exam.status}`}>
                              {`${exam.language}${exam.backspaceAllowed === false ? ' · Backspace off' : ''} · ${describeStatus(exam, serverNow)}`}
                            </span>
                          </td>
                          <td data-label="Daily window">
                            <span className="gov-table-time">{formatWindow(exam)}</span>
                          </td>
                          <td data-label="Duration">
                            <span className="gov-table-duration">{`${exam.timeLimit} min`}</span>
                          </td>
                          <td data-label="Last day">
                            <span className="gov-table-date">{formatIstDate(exam.endDate)}</span>
                          </td>
                          <td data-label="Action">
                            <div className="gov-table-actions-row">
                              {open ? (
                                <Link
                                  to={`/live-exam/${exam._id}`}
                                  className="gov-table-btn-start"
                                  aria-label={`Start the ${exam.name} live typing test`}
                                >
                                  <FontAwesomeIcon icon={faPlay} aria-hidden="true" /> Start test
                                </Link>
                              ) : (
                                <span className="gov-table-btn-closed" aria-disabled="true">
                                  <FontAwesomeIcon icon={faClock} aria-hidden="true" />
                                  {exam.status === 'upcoming' ? ' Not started' : exam.status === 'later-today' ? ' Opens later' : ' Closed today'}
                                </span>
                              )}
                              <button
                                type="button"
                                className="gov-table-btn-share"
                                onClick={() => handleShare(exam)}
                                aria-label={`Share the ${exam.name} live typing test`}
                              >
                                Share
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* 2. How it works */}
          <section className="lt-section" aria-labelledby="lt-how-heading">
            <SectionHead as="h2" id="lt-how-heading" icon={faClock} title="How the Live Test Works" sub="Three steps from the schedule above to your report." badge="3 Steps" />

            <div className="th-grid lt-steps-grid">
              <div className="th-card th-feature-card blue">
                <span className="lt-step-num">01</span>
                <span className="th-pill">Window</span>
                <h3>Check today&apos;s window</h3>
                <p>Each exam shows its daily time window in IST and the last day it runs. Closed tests show when they open next.</p>
              </div>
              <div className="th-card th-feature-card green">
                <span className="lt-step-num">02</span>
                <span className="th-pill">Timer</span>
                <h3>Type for the set duration</h3>
                <p>Press Start while the window is open. The timer runs for the duration set for that exam, on the day&apos;s passage.</p>
              </div>
              <div className="th-card th-feature-card purple">
                <span className="lt-step-num">03</span>
                <span className="th-pill">Report</span>
                <h3>See your report</h3>
                <p>Net WPM, accuracy and the full and half mistake breakdown appear as soon as you finish, only to you.</p>
              </div>
            </div>
          </section>
          <AdSlot kind="in-article" />

          {/* 3. Pre-test checklist */}
          <section className="lt-section" aria-labelledby="lt-check-heading">
            <SectionHead as="h2" id="lt-check-heading" icon={faKeyboard} title="Check Before You Start" sub="Five minutes of setup is the difference between a useful score and a wasted attempt." badge="Before You Start" />

            <div className="th-grid lt-check-grid">
              <div className="th-card th-feature-card blue">
                <div className="th-icon blue"><FontAwesomeIcon icon={faKeyboard} aria-hidden="true" /></div>
                <span className="th-pill">Keyboard</span>
                <h3>Use a full-size keyboard</h3>
                <p>The real skill test is taken on a physical keyboard. A laptop or desktop keyboard gives you a score that reflects exam day.</p>
              </div>
              <div className="th-card th-feature-card green">
                <div className="th-icon green"><FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" /></div>
                <span className="th-pill">Layout</span>
                <h3>Confirm your language layout</h3>
                <p>For Hindi tests, have your keyboard layout set up and know the mapping before the clock starts.</p>
              </div>
              <div className="th-card th-feature-card orange">
                <div className="th-icon orange"><FontAwesomeIcon icon={faBell} aria-hidden="true" /></div>
                <span className="th-pill">Environment</span>
                <h3>Close everything else</h3>
                <p>Notifications and background tabs break concentration at exactly the wrong moment. Full screen, no other windows.</p>
              </div>
              <div className="th-card th-feature-card purple">
                <div className="th-icon purple"><FontAwesomeIcon icon={faHourglassHalf} aria-hidden="true" /></div>
                <span className="th-pill">Timing</span>
                <h3>Start well before closing</h3>
                <p>The timer runs for the full duration from the moment you press Start, so leave enough of the window to finish.</p>
              </div>
            </div>
          </section>

          {/* 4. How live differs from practice */}
          <AdSlot kind="display" />

          <section className="lt-section" aria-labelledby="lt-diff-heading">
            <SectionHead as="h2" id="lt-diff-heading" icon={faFileAlt} title="Live Tests and Practice Tests: What Differs" sub="Both use the same engine and scoring. The differences are about realistic exam pressure." badge="Comparison" />

            <div className="th-grid lt-diff-grid">
              <div className="th-card th-feature-card blue">
                <div className="th-icon blue"><FontAwesomeIcon icon={faCalendar} aria-hidden="true" /></div>
                <span className="th-pill">Schedule</span>
                <h3>Fixed time window</h3>
                <p>A live test is open only during its daily window. The practice test is open 24/7. Having to show up at a set time mirrors the routine of exam day.</p>
              </div>
              <div className="th-card th-feature-card green">
                <div className="th-icon green"><FontAwesomeIcon icon={faClock} aria-hidden="true" /></div>
                <span className="th-pill">Timer</span>
                <h3>Set duration</h3>
                <p>Live tests run for the exact duration set for that exam (such as 10 or 15 minutes). The practice test lets you choose from 1 to 15 minutes.</p>
              </div>
              <div className="th-card th-feature-card purple">
                <div className="th-icon purple"><FontAwesomeIcon icon={faFileAlt} aria-hidden="true" /></div>
                <span className="th-pill">Content</span>
                <h3>Same passage for everyone</h3>
                <p>Everyone taking that exam&apos;s live test on a given day gets the same passage. The practice test draws randomly from the full question bank.</p>
              </div>
              <div className="th-card th-feature-card orange">
                <div className="th-icon orange"><FontAwesomeIcon icon={faClipboardCheck} aria-hidden="true" /></div>
                <span className="th-pill">Lock-in</span>
                <h3>No restarts</h3>
                <p>Once you press Start, the clock runs. The practice test can be reset at any time; the live test is an attempt under real discipline.</p>
              </div>
            </div>
          </section>

          {/* 5. Request an exam */}
          <section className="lt-section" aria-labelledby="lt-request-heading">
            <SectionHead as="h2" id="lt-request-heading" icon={faPaperPlane} title="Request a Live Test for Your Exam" sub="Is your exam's typing test coming up and not listed above? Tell us the exam. Requests are reviewed by the TypingHub team and are not published." badge="Free" />
            <LiveExamRequestForm />
          </section>

          {/* 6. FAQ */}
          <AdSlot kind="display" />

          <section className="lt-section" aria-labelledby="lt-faq-heading">
            <SectionHead as="h2" id="lt-faq-heading" icon={faFileAlt} title="Live Test Questions" sub="What candidates ask before their first live test." badge={`${liveFaqs.length} Questions`} />

            <FaqList items={liveFaqs} />
          </section>

          <section className="lt-section" aria-labelledby="lt-guides-heading">
            <SectionHead as="h2" id="lt-guides-heading" icon={faBookOpen} title="Guides to read before you start" sub="Live tests use the same Net WPM rules as the practice engine. These articles explain the mistakes that cost a qualifying run." badge="Exam Guides" />
            <div className="th-grid lt-resources-grid">
              {relatedGuidesForRoute('live-typing-test').map((guide) => (
                <Link key={guide.path} to={guide.path} className="th-card th-feature-card blue">
                  <div className="th-icon blue"><FontAwesomeIcon icon={faBookOpen} aria-hidden="true" /></div>
                  <span className="th-pill">Guide</span>
                  <h3>{guide.title}</h3>
                  <p>{guide.sub}</p>
                </Link>
              ))}
            </div>
          </section>

          {/* 7. Onward links */}
          <section className="lt-section" aria-labelledby="lt-more-heading">
            <SectionHead as="h2" id="lt-more-heading" icon={faFileAlt} title="Practise Between Live Tests" sub="Build speed on the practice engine any time, then take the day's live test in its window." badge="Practice Tools" />

            <div className="th-grid lt-resources-grid">
              <div className="th-card th-feature-card blue">
                <div className="th-icon blue"><FontAwesomeIcon icon={faKeyboard} aria-hidden="true" /></div>
                <span className="th-pill">Free</span>
                <h3><Link to="/typing-test">Free Practice Test</Link></h3>
                <p>The same engine with no time window, with passage and duration under your control.</p>
                <Link to="/typing-test" className="th-btn th-btn--sm th-btn--soft th-btn--block blue">Start Practising</Link>
              </div>
              <div className="th-card th-feature-card green">
                <div className="th-icon green"><FontAwesomeIcon icon={faFileAlt} aria-hidden="true" /></div>
                <span className="th-pill">Exam Mocks</span>
                <h3><Link to="/exam-wise-test">Exam-Wise Mocks</Link></h3>
                <p>Mocks matched to SSC CGL, CHSL, RRB NTPC and court typing-test patterns and timings.</p>
                <Link to="/exam-wise-test" className="th-btn th-btn--sm th-btn--soft th-btn--block green">Take Mock Tests</Link>
              </div>
              <div className="th-card th-feature-card purple">
                <div className="th-icon purple"><FontAwesomeIcon icon={faCertificate} aria-hidden="true" /></div>
                <span className="th-pill">Certificate</span>
                <h3><Link to="/certificate">Typing Certificate</Link></h3>
                <p>Clear three qualifying sessions to earn a verified PDF certificate with QR verification.</p>
                <Link to="/certificate" className="th-btn th-btn--sm th-btn--soft th-btn--block purple">Get Certified</Link>
              </div>
              <div className="th-card th-feature-card orange">
                <div className="th-icon orange"><FontAwesomeIcon icon={faGraduationCap} aria-hidden="true" /></div>
                <span className="th-pill">Paid</span>
                <h3><Link to="/typing-course">Typing Course</Link></h3>
                <p>Structured paid lessons that take you from home row to exam speed step by step.</p>
                <Link to="/typing-course" className="th-btn th-btn--sm th-btn--soft th-btn--block orange">View Course</Link>
              </div>
            </div>
          </section>
          <AdSlot kind="multiplex" />

          {/* 8. Telegram announcements */}
          <section className="lt-section lt-support-strip" aria-labelledby="lt-community-heading">
            <div className="lt-support-icon" aria-hidden="true">
              <FontAwesomeIcon icon={faTelegram} />
            </div>
            <div className="lt-support-copy">
              <span className="lt-support-eyebrow">Announcements</span>
              <h2 id="lt-community-heading">Know when the next live exam opens</h2>
              <p>Every morning at 09:00 AM IST, the TypingHub Telegram channel posts the day&apos;s full live exam schedule and time windows.</p>
            </div>
            <div className="lt-support-actions">
              <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer" className="th-btn th-btn--sm th-btn--primary">
                <FontAwesomeIcon icon={faTelegram} aria-hidden="true" /> Join on Telegram
              </a>
            </div>
          </section>

        </div>
      </div>
    </>
  );
};

export default LiveTypingTest;
