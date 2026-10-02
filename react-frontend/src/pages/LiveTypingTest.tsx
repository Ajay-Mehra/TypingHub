import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faClock, 
  faKeyboard, 
  faFileAlt, 
  faPenToSquare, 
  faUsers,
  faTrophy,
  faAward,
  faCheckCircle,
  faExclamationTriangle,
  faShareFromSquare,
  faBell,
  faPlay,
  faCalendar,
  faHourglassHalf,
  faBookOpen,
  faCertificate,
  faGraduationCap,
  faClipboardCheck
} from '@fortawesome/free-solid-svg-icons';
import { 
  faWhatsapp, 
  faTelegram, 
  faInstagram, 
  faTwitter, 
  faYoutube 
} from '@fortawesome/free-brands-svg-icons';
import TypingEngine from '../components/common/TypingEngine';
import { relatedGuidesForRoute } from '../data/examRelatedGuides';
import '../styles/th-system.css';
import './LiveTypingTest.css';

interface LiveExam {
  _id: string;
  name: string;
  date: string; // ISO
  isLive: boolean;
  examLink?: string;
  timeLimit: number; // minutes
  startTime?: string; // HH:mm
  endTime?: string; // HH:mm
  passage?: string;
}

const formatTime = (time?: string) => {
  if (!time) return '';
  const [h, m] = time.split(':');
  const hour = parseInt(h, 10);
  const minute = parseInt(m, 10);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${minute.toString().padStart(2, '0')} ${ampm}`;
};

// Live-exam FAQ — one source for the visible list and the FAQPage schema.
const liveFaqs = [
  {
    topic: 'Joining',
    q: 'How do I join a live typing exam?',
    a: 'Every scheduled exam appears in the table below with its date, start time and duration. The Start button becomes active once the exam window opens — no registration form and no fee.'
  },
  {
    topic: 'Timing',
    q: 'What happens if I join late?',
    a: 'You can enter any time while the exam window is open, but the clock runs for the full declared duration from the moment you start. Joining late leaves you less time, so open the page a few minutes early.'
  },
  {
    topic: 'Scoring',
    q: 'How is a live exam scored?',
    a: 'Exactly like the practice test: Gross WPM, Net WPM after uncorrected mistakes, character and word accuracy, and a full and half mistake breakdown. Results are shown as soon as you submit.'
  },
  {
    topic: 'Passages',
    q: 'Is the passage the same for everyone?',
    a: 'Yes. Every candidate in a given live exam receives the identical passage, which is what makes the ranking comparable across participants.'
  },
  {
    topic: 'Attempts',
    q: 'Can I retake a live exam?',
    a: 'A live exam is a single scored attempt, the same as the real thing. If you want unlimited retries, use the free practice test — it runs on the same engine with the same scoring.'
  },
  {
    topic: 'Interruptions',
    q: 'What if my connection drops mid-exam?',
    a: 'The test runs in your browser, so a brief network drop does not stop the clock or lose your typing. Avoid refreshing or closing the tab — that ends the attempt.'
  },
  {
    topic: 'Cost',
    q: 'Is there a fee to take a live exam?',
    a: 'No. Live typing exams are free, with no registration form. You only need to open the page while an exam window is active.'
  }
];

const LiveTypingTest: React.FC = () => {
  const [exams, setExams] = useState<LiveExam[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedExam, setSelectedExam] = useState<LiveExam | null>(null);
  const [showTypingTest, setShowTypingTest] = useState<boolean>(false);

  useEffect(() => {
    let isMounted = true;
    const fetchExams = async () => {
      try {
        const res = await axios.get('/api/live-exams');
        if (!isMounted) return;
        // Backend returns only isLive:true exams, filtered by time window
        // A non-array body (proxy error page, prerender stub) must not crash the page.
        setExams(Array.isArray(res.data) ? res.data as LiveExam[] : []);
      } catch (error) {
        console.error('Error fetching live exams:', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchExams();
    // Auto-refresh every 30s so live exams appear without manual page refresh
    const interval = setInterval(fetchExams, 30000);
    return () => { isMounted = false; clearInterval(interval); };
  }, []);

  // Support browser back button to exit test mode smoothly
  useEffect(() => {
    if (showTypingTest) {
      window.history.pushState({ inTest: true }, '');
      const handlePopState = () => {
        setShowTypingTest(false);
        setSelectedExam(null);
      };
      window.addEventListener('popstate', handlePopState);
      return () => {
        window.removeEventListener('popstate', handlePopState);
      };
    }
  }, [showTypingTest]);

  const buildTestConfig = useMemo(() => {
    if (!selectedExam) return null;
    return {
      testName: selectedExam.name,
      timeLimit: selectedExam.timeLimit * 60,
      passageCategory: 'Live Typing Test',
      qualificationCriteria: { minWpm: 25, minAccuracy: 85 },
      customPassage: selectedExam.passage || 'Welcome to the live typing test! Type accurately and maintain good speed.',
      onTestComplete: (results: any) => {
        console.log('Live typing test completed:', results);
      },
    };
  }, [selectedExam]);

  const handleShareExam = async (exam: LiveExam) => {
    const examUrl = `${window.location.origin}/live-exam/${exam._id}`;
    const shareText = `Live Typing Test: ${exam.name}\nDate: ${new Date(exam.date).toLocaleDateString()}\nDuration: ${exam.timeLimit} min\n\nJoin now: ${examUrl}`;

    if (navigator.share) {
      try {
        await navigator.share({ title: `${exam.name} - Live Typing Test`, text: shareText, url: examUrl });
      } catch {
        // User cancelled share sheet
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareText);
        alert('Link copied! Share it with your friends.');
      } catch {
        window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, '_blank');
      }
    }
  };

  if (showTypingTest && selectedExam && buildTestConfig) {
    return (
      <div className="live-exam-engine-wrapper">
        <TypingEngine
          config={buildTestConfig}
          hideDurationSelector={true}
          hidePassageSelector={true}
          onTestComplete={buildTestConfig.onTestComplete}
          backButton={
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => { setShowTypingTest(false); setSelectedExam(null); }}
              style={{ fontWeight: 700 }}
            >
              Exit Exam
            </button>
          }
        />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Live Typing Test — Real-Time Typing Competition | TypingHub</title>
        <meta name="description" content="Join scheduled live typing tests on a real exam interface. Same passage for every candidate, live Net WPM and accuracy scoring, and instant results." />
        <meta name="keywords" content="live typing test, typing competition, real-time typing, typing practice, typinghub, live typing ranking" />
        <link rel="canonical" href="https://typinghub.in/live-typing-test" />
        <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="TypingHub" />
        <meta property="og:title" content="Live Typing Test — Real-Time Typing Competition | TypingHub" />
        <meta property="og:description" content="Join scheduled live typing tests on a real exam interface, with the same passage for every candidate." />
        <meta property="og:url" content="https://typinghub.in/live-typing-test" />
        <meta property="og:image" content="https://typinghub.in/images/Main_LOGO.webp" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Live Typing Test — Real-Time Typing Competition" />
        <meta name="twitter:image" content="https://typinghub.in/images/Main_LOGO.webp" />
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

      <div className="live-typing-test-page th-scope">
        <div className="lt-inner">

          {/* 1. Scheduled exams — data driven, do not change the table wiring.
             Carries the page's only h1. */}
          <section className="lt-section" aria-labelledby="lt-exams-heading">
            <h1 className="home-section-heading" id="lt-exams-heading">
              <FontAwesomeIcon icon={faAward} className="home-section-icon" aria-hidden="true" />
              Live Typing Test
            </h1>
            <p className="home-section-subtext">
              Scheduled sessions on the real exam interface. Every candidate types the same
              passage, and open exams accept entries until the window closes. Times are IST.
            </p>

            {loading ? (
              <div className="lt-skeleton-list" aria-busy="true" aria-live="polite">
                <div className="lt-skeleton-row" />
                <div className="lt-skeleton-row" />
                <div className="lt-skeleton-row" />
              </div>
            ) : exams.length === 0 ? (
              <div className="lt-empty">
                <div className="lt-empty-icon">
                  <FontAwesomeIcon icon={faClock} aria-hidden="true" />
                </div>
                <div className="lt-empty-title">No live exams are running right now</div>
                <p className="lt-empty-desc">
                  New sessions are announced on the Telegram and WhatsApp channels below. In the
                  meantime, the free practice test runs on the same engine.
                </p>
                <Link to="/typing-test" className="th-btn th-btn--sm th-btn--primary">
                  Take the practice test
                </Link>
              </div>
            ) : (
              <div className="gov-table-responsive">
                <table className="gov-exam-details-table">
                  <thead>
                    <tr>
                      <th scope="col">Examination</th>
                      <th scope="col">Official Exam Date</th>
                      <th scope="col">Active window</th>
                      <th scope="col">Duration</th>
                      <th scope="col">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {exams.map((exam, index) => {
                      // Window logic unchanged from the original implementation.
                      const now = new Date();
                      const currentMinutes = now.getHours() * 60 + now.getMinutes();
                      let showJoin = true;
                      let liveTiming = 'N/A';

                      if (exam.startTime && exam.endTime) {
                        liveTiming = `${formatTime(exam.startTime)} – ${formatTime(exam.endTime)}`;
                        const [sh, sm] = exam.startTime.split(':').map(Number);
                        const [eh, em] = exam.endTime.split(':').map(Number);
                        const startMinutes = sh * 60 + sm;
                        const endMinutes = eh * 60 + em;
                        showJoin = currentMinutes >= startMinutes && currentMinutes <= endMinutes;
                      }

                      return (
                        <tr key={exam._id} className={showJoin ? 'live-row' : 'closed-row'}>
                          <td data-label="Examination" className="exam-name-td">
                            {showJoin ? (
                              <button
                                type="button"
                                className="gov-table-link-btn"
                                onClick={() => { setSelectedExam(exam); setShowTypingTest(true); }}
                                aria-label={`Start ${exam.name} live typing test`}
                              >
                                <span className="gov-table-row-num">{index + 1}. </span>
                                {exam.name}
                              </button>
                            ) : (
                              <span className="gov-table-text-disabled">
                                <span className="gov-table-row-num">{index + 1}. </span>
                                {exam.name}
                              </span>
                            )}
                          </td>
                          <td data-label="Official Exam Date">
                            <span className="gov-table-date">
                              {new Date(exam.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </span>
                          </td>
                          <td data-label="Active window">
                            <span className="gov-table-time">{liveTiming}</span>
                          </td>
                          <td data-label="Duration">
                            <span className="gov-table-duration">{exam.timeLimit} min</span>
                          </td>
                          <td data-label="Action">
                            <div className="gov-table-actions-row">
                              {showJoin ? (
                                <button
                                  type="button"
                                  className="gov-table-btn-start"
                                  onClick={() => { setSelectedExam(exam); setShowTypingTest(true); }}
                                  aria-label={`Start ${exam.name} live typing test`}
                                >
                                  <FontAwesomeIcon icon={faPlay} aria-hidden="true" /> Start Exam
                                </button>
                              ) : (
                                <span className="gov-table-btn-closed" aria-disabled="true">
                                  <FontAwesomeIcon icon={faClock} aria-hidden="true" /> Closed
                                </span>
                              )}
                              <button
                                type="button"
                                className="gov-table-btn-share"
                                onClick={() => handleShareExam(exam)}
                                title="Share exam with friends"
                                aria-label={`Share ${exam.name} with friends`}
                              >
                                <FontAwesomeIcon icon={faShareFromSquare} aria-hidden="true" /> Share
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

          {/* 3. How it works */}
          <section className="lt-section" aria-labelledby="lt-how-heading">
            <h2 className="home-section-heading" id="lt-how-heading">
              <FontAwesomeIcon icon={faClock} className="home-section-icon" aria-hidden="true" />
              How a Live Exam Works
            </h2>
            <p className="home-section-subtext">
              Three steps from the table above to your scored result.
            </p>

            <div className="th-grid lt-steps-grid">
              <div className="th-card th-card--accent">
                <span className="lt-step-num">01</span>
                <h3>Open the exam</h3>
                <p>Press Start on any exam whose window is open. The interface loads with the passage already assigned.</p>
              </div>
              <div className="th-card th-card--accent">
                <span className="lt-step-num">02</span>
                <h3>Type the full duration</h3>
                <p>The clock runs for the declared time. Backspace behaviour and passage length follow the exam pattern.</p>
              </div>
              <div className="th-card th-card--accent">
                <span className="lt-step-num">03</span>
                <h3>Submit and review</h3>
                <p>Submit to see Net WPM, accuracy and a full versus half mistake breakdown straight away.</p>
              </div>
            </div>
          </section>

          {/* 3. Pre-exam checklist */}
          <section className="lt-section" aria-labelledby="lt-check-heading">
            <h2 className="home-section-heading" id="lt-check-heading">
              <FontAwesomeIcon icon={faKeyboard} className="home-section-icon" aria-hidden="true" />
              Check Before You Start
            </h2>
            <p className="home-section-subtext">
              Five minutes of setup is the difference between a real score and a wasted attempt.
            </p>

            <div className="th-grid lt-check-grid">
              <div className="th-card th-card--accent">
                <span className="th-pill">Keyboard</span>
                <h3>Use a full-size keyboard</h3>
                <p>The real skill test is always taken on a physical keyboard. A laptop or desktop keyboard gives you a score that actually predicts exam day.</p>
              </div>
              <div className="th-card th-card--accent">
                <span className="th-pill">Layout</span>
                <h3>Confirm your language layout</h3>
                <p>For Hindi exams, have Krutidev 010 or Mangal ready and know the mapping before the clock starts. There is no time to work it out mid-passage.</p>
              </div>
              <div className="th-card th-card--accent">
                <span className="th-pill">Environment</span>
                <h3>Close everything else</h3>
                <p>Notifications and background tabs break concentration at exactly the wrong moment. Full screen, no other windows, phone face down.</p>
              </div>
              <div className="th-card th-card--accent">
                <span className="th-pill">Timing</span>
                <h3>Open the page early</h3>
                <p>The clock runs for the full declared duration from the moment you press Start, so arriving late costs you time you cannot get back.</p>
              </div>
            </div>
          </section>

          {/* 4. How live differs from practice */}
          <section className="lt-section" aria-labelledby="lt-diff-heading">
            <h2 className="home-section-heading" id="lt-diff-heading">
              <FontAwesomeIcon icon={faClipboardCheck} className="home-section-icon" aria-hidden="true" />
              Live Exam vs Practice Test
            </h2>
            <p className="home-section-subtext">
              Same engine and same scoring. What changes is the pressure and the comparability.
            </p>

            <div className="lt-compare-wrap">
              <div className="lt-compare-scroll">
                <table className="lt-compare-table">
                  <thead>
                    <tr>
                      <th scope="col">&nbsp;</th>
                      <th scope="col">Live exam</th>
                      <th scope="col">Practice test</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="lt-compare-label">Passage</td>
                      <td>Fixed &mdash; identical for every candidate</td>
                      <td>You choose from the passage list</td>
                    </tr>
                    <tr>
                      <td className="lt-compare-label">Duration</td>
                      <td>Set by the exam, cannot be changed</td>
                      <td>You set 10 or 15 minutes</td>
                    </tr>
                    <tr>
                      <td className="lt-compare-label">Availability</td>
                      <td>Only while the window is open</td>
                      <td>Any time, unlimited attempts</td>
                    </tr>
                    <tr>
                      <td className="lt-compare-label">Attempts</td>
                      <td>One scored run</td>
                      <td>As many as you want</td>
                    </tr>
                    <tr>
                      <td className="lt-compare-label">Scoring</td>
                      <td>Gross and Net WPM, accuracy, mistake breakdown</td>
                      <td>Identical</td>
                    </tr>
                    <tr>
                      <td className="lt-compare-label">Best used for</td>
                      <td>Testing yourself under real pressure</td>
                      <td>Building speed and fixing habits</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* 5. FAQ */}
          <section className="lt-section" aria-labelledby="lt-faq-heading">
            <h2 className="home-section-heading" id="lt-faq-heading">
              <FontAwesomeIcon icon={faFileAlt} className="home-section-icon" aria-hidden="true" />
              Live Exam Questions
            </h2>
            <p className="home-section-subtext">
              What candidates ask before their first live session.
            </p>

            <div className="th-grid lt-faq-grid">
              {liveFaqs.map((faq) => (
                <div className="faq-item" key={faq.q}>
                  <div className="faq-item-body">
                    <span className="faq-item-topic">{faq.topic}</span>
                    <h3>{faq.q}</h3>
                    <p className="faq-item-answer">{faq.a}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="lt-section" aria-labelledby="lt-guides-heading">
            <h2 className="home-section-heading" id="lt-guides-heading">
              <FontAwesomeIcon icon={faBookOpen} className="home-section-icon" aria-hidden="true" />
              Guides to read before you join
            </h2>
            <p className="home-section-subtext">
              Live sessions use the same Net WPM rules as the practice engine. These articles explain the mistakes that cost a qualifying run.
            </p>
            <div className="th-grid lt-resources-grid">
              {relatedGuidesForRoute('live-typing-test').map((guide) => (
                <Link key={guide.path} to={guide.path} className="th-card th-card--accent">
                  <span className="th-pill">Guide</span>
                  <h3>{guide.title}</h3>
                  <p>{guide.sub}</p>
                </Link>
              ))}
            </div>
          </section>

          {/* 5. Onward links */}
          <section className="lt-section" aria-labelledby="lt-more-heading">
            <h2 className="home-section-heading" id="lt-more-heading">
              <FontAwesomeIcon icon={faFileAlt} className="home-section-icon" aria-hidden="true" />
              Prepare Before the Next Session
            </h2>
            <p className="home-section-subtext">
              Build speed on the practice engine, then come back for a scored run.
            </p>

            <div className="th-grid lt-resources-grid">
              <div className="th-card blue">
                <div className="th-icon blue"><FontAwesomeIcon icon={faKeyboard} aria-hidden="true" /></div>
                <h3><Link to="/typing-test">Free Practice Test</Link></h3>
                <p>The same engine, unlimited attempts, with passage and duration under your control.</p>
                <Link to="/typing-test" className="th-btn th-btn--sm th-btn--soft th-btn--block blue">Start Practising</Link>
              </div>
              <div className="th-card green">
                <div className="th-icon green"><FontAwesomeIcon icon={faFileAlt} aria-hidden="true" /></div>
                <h3><Link to="/exam-wise-test">Exam-Wise Mocks</Link></h3>
                <p>Mocks matched to SSC CGL, CHSL, RRB NTPC and court DEST patterns and timings.</p>
                <Link to="/exam-wise-test" className="th-btn th-btn--sm th-btn--soft th-btn--block green">Take Mock Tests</Link>
              </div>
              <div className="th-card purple">
                <div className="th-icon purple"><FontAwesomeIcon icon={faCertificate} aria-hidden="true" /></div>
                <h3><Link to="/certificate">Typing Certificate</Link></h3>
                <p>Clear three qualifying sessions to earn a verified PDF certificate with QR verification.</p>
                <Link to="/certificate" className="th-btn th-btn--sm th-btn--soft th-btn--block purple">Get Certified</Link>
              </div>
              <div className="th-card orange">
                <div className="th-icon orange"><FontAwesomeIcon icon={faGraduationCap} aria-hidden="true" /></div>
                <h3><Link to="/typing-course">Typing Course</Link></h3>
                <p>Structured paid lessons that take you from home row to exam speed step by step.</p>
                <Link to="/typing-course" className="th-btn th-btn--sm th-btn--soft th-btn--block orange">View Course</Link>
              </div>
            </div>
          </section>

          {/* 6. Announcement channels */}
          <section className="lt-section lt-support-strip" aria-labelledby="lt-community-heading">
            <div className="lt-support-icon" aria-hidden="true">
              <FontAwesomeIcon icon={faUsers} />
            </div>
            <div className="lt-support-copy">
              <span className="lt-support-eyebrow">Announcements</span>
              <h2 id="lt-community-heading">Know when the next live exam opens</h2>
              <p>Session schedules, passage PDFs and result announcements go out on both channels.</p>
            </div>
            <div className="lt-support-actions">
              <a
                href="https://t.me/TypingHubOfficial"
                target="_blank"
                rel="noopener noreferrer"
                className="th-btn th-btn--sm th-btn--secondary"
              >
                <FontAwesomeIcon icon={faTelegram} aria-hidden="true" /> Telegram
              </a>
              <a
                href="https://whatsapp.com/channel/0029VbB5BgZIHphQNvybGU3V/?hl=en"
                target="_blank"
                rel="noopener noreferrer"
                className="th-btn th-btn--sm th-btn--secondary"
              >
                <FontAwesomeIcon icon={faWhatsapp} aria-hidden="true" /> WhatsApp
              </a>
            </div>
          </section>

        </div>
      </div>
    </>
  );
};

export default LiveTypingTest;
