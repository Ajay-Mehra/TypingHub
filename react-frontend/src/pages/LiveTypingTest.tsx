import React, { useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faAward,
  faBell,
  faBookOpen,
  faCalendar,
  faCertificate,
  faCheckCircle,
  faClipboardCheck,
  faClock,
  faFileAlt,
  faGraduationCap,
  faHourglassHalf,
  faKeyboard,
  faPaperPlane,
  faPlay
} from '@fortawesome/free-solid-svg-icons';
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

  const fetchExams = useCallback(async () => {
    if (refetching.current) return;
    refetching.current = true;
    try {
      const res = await axios.get(`${API_CONFIG.BASE_URL}/live-exams`);
      const data = res.data || {};
      // A non-list body (proxy error page, prerender stub) must not crash the page.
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

  // A one-second clock for the countdowns, only while one is on screen.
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

      <div className="live-typing-test-page lt-page--list th-scope">
        <div className="lt-inner">

          {/* 1. Today's and upcoming live tests. Carries the page's only h1. */}
          <section className="lt-section" aria-labelledby="lt-exams-heading">
            <SectionHead
              as="h1"
              id="lt-exams-heading"
              icon={faAward}
              title="Live Typing Test"
              sub="A free timed test for exams whose typing test is coming up. Each one opens every day in a fixed window until its last day. Attempt it and see your report straight away."
            />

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
                    {exams.map((exam, index) => {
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
            <SectionHead as="h2" id="lt-diff-heading" icon={faClipboardCheck} title="Live Test vs Practice Test" sub="Same engine and same scoring. What changes is the fixed time window and the exam's own settings." badge="Live vs Practice" />

            <div className="lt-compare-wrap">
              <div className="lt-compare-scroll">
                <table className="lt-compare-table">
                  <thead>
                    <tr>
                      <th scope="col">&nbsp;</th>
                      <th scope="col">Live test</th>
                      <th scope="col">Practice test</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="lt-compare-label">Passage</td>
                      <td>Set for the day, the same for everyone that day</td>
                      <td>You choose from the passage list</td>
                    </tr>
                    <tr>
                      <td className="lt-compare-label">Duration</td>
                      <td>Set for the exam</td>
                      <td>You choose the duration</td>
                    </tr>
                    <tr>
                      <td className="lt-compare-label">Availability</td>
                      <td>Daily window in IST, until the exam&apos;s last day</td>
                      <td>Any time</td>
                    </tr>
                    <tr>
                      <td className="lt-compare-label">Scoring</td>
                      <td>Gross and Net WPM, accuracy, mistake breakdown</td>
                      <td>Identical</td>
                    </tr>
                    <tr>
                      <td className="lt-compare-label">Results</td>
                      <td>Shown only to you, no ranking</td>
                      <td>Shown only to you, no ranking</td>
                    </tr>
                    <tr>
                      <td className="lt-compare-label">Best used for</td>
                      <td>A daily timed check before your exam</td>
                      <td>Building speed and fixing habits</td>
                    </tr>
                  </tbody>
                </table>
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
              <p>When a live test opens, the TypingHub Telegram channel posts the exam, its time window and the link.</p>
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
