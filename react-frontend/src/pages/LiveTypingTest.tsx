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
  faCheckCircle,
  faExclamationTriangle,
  faShareFromSquare,
  faBell,
  faPlay,
  faCalendar,
  faHourglassHalf
} from '@fortawesome/free-solid-svg-icons';
import { 
  faWhatsapp, 
  faTelegram, 
  faInstagram, 
  faTwitter, 
  faYoutube 
} from '@fortawesome/free-brands-svg-icons';
import TypingEngine from '../components/common/TypingEngine';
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
        setExams(res.data as LiveExam[]);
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
      <>
        {/* TypingEngine renders its own .typing-test-container with zoom: 0.9 — same as TypingTest.tsx */}
        <TypingEngine
          config={buildTestConfig}
          hideDurationSelector={true}
          onTestComplete={buildTestConfig.onTestComplete}
        />

        {/* Guidelines section below — scoped under live-typing-test-page for consistent zoom */}
        <div className="live-typing-test-page" style={{ paddingTop: '0', paddingBottom: '40px' }}>
          <div className="lt-container">
            {/* Guidelines & Remember Section below active test */}
            <section className="certificate-info-section-clean" style={{ marginTop: '24px' }}>
              <h2 className="home-section-heading">
                <FontAwesomeIcon icon={faCheckCircle} className="home-section-icon" style={{ color: '#16a34a' }} />
                Live Exam Guidelines &amp; Evaluation Rules
              </h2>
              <p className="home-section-subtext">Important rules and scoring parameters calculated strictly by government exam standards.</p>

              <div className="cert-steps-grid-clean">
                <div className="cert-step-card-clean">
                  <span className="cert-step-number">RULE 01</span>
                  <h3 className="cert-step-title">Strict Exam Timer</h3>
                  <p className="cert-step-desc">The timer begins automatically upon typing your first keystroke. Ensure steady typing rhythm throughout the session.</p>
                </div>

                <div className="cert-step-card-clean">
                  <span className="cert-step-number">RULE 02</span>
                  <h3 className="cert-step-title">Gross &amp; Net WPM Formula</h3>
                  <p className="cert-step-desc">Gross WPM measures total typing speed. Net WPM deducts errors using official SSC/Railway DEST evaluation algorithms.</p>
                </div>

                <div className="cert-step-card-clean">
                  <span className="cert-step-number">RULE 03</span>
                  <h3 className="cert-step-title">Accuracy Cutoff Threshold</h3>
                  <p className="cert-step-desc">Aim for 95%+ accuracy. Excessive uncorrected mistakes reduce your Net WPM score below qualifying thresholds.</p>
                </div>
              </div>
            </section>

            {/* Aspirant Support Section */}
            <section className="achievements-section-clean" style={{ marginTop: '16px' }}>
              <h2 className="home-section-heading">
                <FontAwesomeIcon icon={faUsers} className="home-section-icon" style={{ color: '#2563eb' }} />
                Need Help During Live Exam?
              </h2>
              <p className="home-section-subtext">Contact our official community channels for immediate assistance or exam query resolution.</p>

              <div className="lt-groups-grid-clean">
                <div className="lt-group-card-clean telegram">
                  <div className="lt-group-icon-clean telegram">
                    <FontAwesomeIcon icon={faTelegram} />
                  </div>
                  <div className="lt-group-text-clean">
                    <h3>Telegram Community</h3>
                    <p>Get instant updates, passage schedule PDFs &amp; candidate support.</p>
                  </div>
                  <a href="https://t.me/TypingHubOfficial" target="_blank" rel="noopener noreferrer" className="lt-clean-join-btn telegram">
                    <FontAwesomeIcon icon={faTelegram} /> Telegram
                  </a>
                </div>

                <div className="lt-group-card-clean whatsapp">
                  <div className="lt-group-icon-clean whatsapp">
                    <FontAwesomeIcon icon={faWhatsapp} />
                  </div>
                  <div className="lt-group-text-clean">
                    <h3>WhatsApp Helpdesk</h3>
                    <p>Daily practice notifications, roll number alerts &amp; support.</p>
                  </div>
                  <a href="https://whatsapp.com/channel/0029VbB5BgZIHphQNvybGU3V/?hl=en" target="_blank" rel="noopener noreferrer" className="lt-clean-join-btn whatsapp">
                    <FontAwesomeIcon icon={faWhatsapp} /> WhatsApp
                  </a>
                </div>
              </div>
            </section>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Live Typing Test — Real-Time Typing Competition | TypingHub</title>
        <meta name="description" content="Join real-time live typing tests and online typing competitions with a professional exam interface. Compete with others and track your live ranking." />
        <meta name="keywords" content="live typing test, typing competition, real-time typing, typing practice, typinghub, live typing ranking" />
        <link rel="canonical" href="https://typinghub.in/live-typing-test" />
        <meta property="og:title" content="Live Typing Test — Real-Time Typing Competition | TypingHub" />
        <meta property="og:description" content="Join real-time live typing tests and online typing competitions with a professional exam interface." />
        <meta property="og:url" content="https://typinghub.in/live-typing-test" />
        <meta name="twitter:card" content="summary" />
      </Helmet>

      <div className="live-typing-test-page">
        <div className="lt-container">
          {/* Top Notice Section — Clean Home Page Panel */}
          <section className="lt-notice-section-clean" aria-label="Important Notice">
            <div className="lt-notice-grid-clean">
              <div className="lt-notice-box-clean live-box">
                <span className="lt-notice-badge red">LIVE TIMING WINDOW</span>
                <p className="lt-notice-text">
                  Live exams are accessible strictly during their scheduled active time window. If an exam displays <strong>“CLOSED”</strong>, please check the official schedule below.
                </p>
              </div>

              <div className="lt-notice-box-clean updates-box">
                <span className="lt-notice-badge blue">COMMUNITY ALERTS</span>
                <p className="lt-notice-text">
                  Join our official channels for live exam schedules, roll numbers, and instant result updates:
                </p>
                <div className="lt-notice-btns-row">
                  <a
                    href="https://t.me/TypingHubOfficial"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="lt-social-pill telegram"
                  >
                    <FontAwesomeIcon icon={faTelegram} /> Telegram Channel
                  </a>
                  <a
                    href="https://whatsapp.com/channel/0029VbB5BgZIHphQNvybGU3V/?hl=en"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="lt-social-pill whatsapp"
                  >
                    <FontAwesomeIcon icon={faWhatsapp} /> WhatsApp Channel
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* 1. Upcoming Live Exams Section — Upgraded Card Grid */}
          <section className="lt-section-clean" aria-labelledby="upcoming-exams">
            <h2 id="upcoming-exams" className="home-section-heading">
              <FontAwesomeIcon icon={faTrophy} className="home-section-icon" style={{ color: '#2563eb' }} />
              Live Typing Speed Exams
            </h2>
            <p className="home-section-subtext">
              Real-time government exam typing speed test simulations with instant WPM evaluation and nationwide rankings.
            </p>

            {loading ? (
              <div className="lt-skeleton-list" aria-busy="true" aria-live="polite">
                <div className="lt-skeleton-row" />
                <div className="lt-skeleton-row" />
                <div className="lt-skeleton-row" />
              </div>
            ) : (
              <div className="lt-exams-grid-clean">
                {exams.length === 0 ? (
                  <div className="lt-empty">
                    <div className="lt-empty-icon">
                      <FontAwesomeIcon icon={faExclamationTriangle} />
                    </div>
                    <div className="lt-empty-title">No Live Exams Active Right Now</div>
                    <p className="lt-empty-desc">
                      Exams are automatically enabled during their scheduled active window. Check back soon for upcoming competitions!
                    </p>
                  </div>
                ) : (
                  exams.map((exam, index) => {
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

                    const cardColors = ['blue', 'green', 'orange', 'purple', 'teal', 'indigo', 'rose', 'cyan'];
                    const currentColor = cardColors[index % cardColors.length];

                    return (
                      <div key={exam._id} className={`lt-exam-card-clean ${currentColor} ${showJoin ? 'is-live' : 'is-closed'}`}>
                        {/* Exam Title + Status Badge Right Side */}
                        <div className="lt-card-title-row">
                          <h3 className="lt-card-title">{exam.name}</h3>
                          {showJoin ? (
                            <span className="lt-status-live">LIVE</span>
                          ) : (
                            <span className="lt-status-closed">CLOSED</span>
                          )}
                        </div>

                        {/* Spec Chips List */}
                        <div className="lt-card-specs">
                          <div className="lt-spec-chip">
                            <FontAwesomeIcon icon={faCalendar} className="chip-icon" />
                            <span className="chip-label">Official Exam Date:</span>
                            <span className="chip-val">{new Date(exam.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                          </div>
                          <div className="lt-spec-chip">
                            <FontAwesomeIcon icon={faClock} className="chip-icon" />
                            <span className="chip-label">Time:</span>
                            <span className="chip-val">{liveTiming}</span>
                          </div>
                          <div className="lt-spec-chip">
                            <FontAwesomeIcon icon={faHourglassHalf} className="chip-icon" />
                            <span className="chip-label">Duration:</span>
                            <span className="chip-val">{exam.timeLimit} min</span>
                          </div>
                        </div>

                        {/* Action Buttons Row */}
                        <div className="lt-card-actions">
                          {showJoin ? (
                            <button
                              className={`lt-btn-main ${currentColor}`}
                              onClick={() => { setSelectedExam(exam); setShowTypingTest(true); }}
                              aria-label={`Start ${exam.name} live typing test`}
                            >
                              <FontAwesomeIcon icon={faKeyboard} />
                              Start Test
                            </button>
                          ) : (
                            <span className="lt-btn-disabled" aria-disabled="true">
                              <FontAwesomeIcon icon={faClock} />
                              Not Available
                            </span>
                          )}

                          <button
                            type="button"
                            className="lt-btn-share"
                            onClick={() => handleShareExam(exam)}
                            title="Share Exam with Friends"
                            aria-label={`Share ${exam.name} with friends`}
                          >
                            <FontAwesomeIcon icon={faShareFromSquare} />
                            <span>Share</span>
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* Social Notification Links */}
            <div className="lt-join-updates">
              <div className="lt-join-text">Join for live exam schedule alerts &amp; notifications:</div>
              <div className="lt-social-icons">
                <a 
                  href="https://whatsapp.com/channel/0029VbB5BgZIHphQNvybGU3V/?hl=en" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  title="WhatsApp" 
                  aria-label="Join on WhatsApp"
                  className="lt-social-icon whatsapp"
                >
                  <FontAwesomeIcon icon={faWhatsapp} />
                </a>
                <a 
                  href="https://t.me/TypingHubOfficial" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  title="Telegram" 
                  aria-label="Join on Telegram"
                  className="lt-social-icon telegram"
                >
                  <FontAwesomeIcon icon={faTelegram} />
                </a>
                <a 
                  href="https://www.instagram.com/typinghub.in/?hl=en" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  title="Instagram" 
                  aria-label="Follow on Instagram"
                  className="lt-social-icon instagram"
                >
                  <FontAwesomeIcon icon={faInstagram} />
                </a>
                <a 
                  href="https://x.com/typinghub?t=iMSzEgwq3aHVyKXyYtZ6NA&s=09" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  title="Twitter" 
                  aria-label="Follow on Twitter"
                  className="lt-social-icon twitter"
                >
                  <FontAwesomeIcon icon={faTwitter} />
                </a>
                <a 
                  href="https://www.youtube.com/@TypingHub-TypingPracticeforSSC" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  title="YouTube" 
                  aria-label="Subscribe on YouTube"
                  className="lt-social-icon youtube"
                >
                  <FontAwesomeIcon icon={faYoutube} />
                </a>
              </div>
            </div>
          </section>

          {/* 2. Why Practice Live? — Matching Home Page why-feature-pill-card */}
          <section className="why-typinghub-section" aria-labelledby="features">
            <h2 id="features" className="home-section-heading">
              <FontAwesomeIcon icon={faUsers} className="home-section-icon" style={{ color: '#1e3a8a' }} />
              Why Practice Live Exams?
            </h2>
            <p className="home-section-subtext">
              Engineered to replicate actual government exam environments, scoring formulas, and timer pressure.
            </p>
            <div className="why-grid-container">
              <div className="why-feature-pill-card">
                <span className="why-pill-badge">REAL-TIME</span>
                <h4>Real-Time Competition</h4>
                <p>Compete with aspirants nationwide under real-time exam conditions with live speed evaluations.</p>
              </div>
              <div className="why-feature-pill-card">
                <span className="why-pill-badge">ANALYTICS</span>
                <h4>Exact Exam Scoring</h4>
                <p>Get instant Net WPM, Gross WPM, accuracy %, and key depressions calculated strictly by exam rules.</p>
              </div>
              <div className="why-feature-pill-card">
                <span className="why-pill-badge">COMMUNITY</span>
                <h4>Aspirant Network</h4>
                <p>Connect with competitive exam aspirants in official Telegram and WhatsApp groups for daily mocks.</p>
              </div>
            </div>
          </section>

          {/* 3. How It Works — Matching Home Page cert-steps-grid-clean */}
          <section className="certificate-info-section-clean" aria-labelledby="how-it-works">
            <h2 id="how-it-works" className="home-section-heading">
              <FontAwesomeIcon icon={faClock} className="home-section-icon" style={{ color: '#1e3a8a' }} />
              How Live Exam Works
            </h2>
            <p className="home-section-subtext">Three simple steps to join and complete your live government typing speed evaluation.</p>

            <div className="cert-steps-grid-clean">
              <div className="cert-step-card-clean">
                <span className="cert-step-number">STEP 01</span>
                <h3 className="cert-step-title">Select Active Exam</h3>
                <p className="cert-step-desc">Select any scheduled live exam during its active window to launch the exam environment.</p>
              </div>

              <div className="cert-step-card-clean">
                <span className="cert-step-number">STEP 02</span>
                <h3 className="cert-step-title">Type &amp; Qualify</h3>
                <p className="cert-step-desc">Type the official exam passage accurately within the allotted 10 or 15-minute countdown.</p>
              </div>

              <div className="cert-step-card-clean">
                <span className="cert-step-number">STEP 03</span>
                <h3 className="cert-step-title">View Speed Report</h3>
                <p className="cert-step-desc">Analyze your Gross WPM, Net WPM, accuracy percentage, and key depression count instantly.</p>
              </div>
            </div>
          </section>

          {/* 4. Video Tutorial — Matching Home Page youtube-section-clean */}
          <section className="youtube-section-clean" aria-labelledby="video-tutorial">
            <h2 id="video-tutorial" className="home-section-heading">
              <FontAwesomeIcon icon={faPlay} className="home-section-icon" style={{ color: '#dc2626' }} />
              Live Exam Video Guide
            </h2>
            <p className="home-section-subtext">Learn how to join live typing tests, receive notifications, and master exam interface controls.</p>
            <div className="youtube-container-clean">
              <div className="video-wrapper-clean">
                <button
                  type="button"
                  className="youtube-video"
                  onClick={(e) => {
                    const container = (e.currentTarget.parentElement as HTMLElement);
                    const iframe = document.createElement('iframe');
                    iframe.src = 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1';
                    iframe.title = 'Live Exam Tutorial';
                    iframe.frameBorder = '0';
                    iframe.setAttribute('loading', 'lazy');
                    iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
                    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
                    iframe.allowFullscreen = true as any;
                    iframe.className = 'youtube-video';
                    container.innerHTML = '';
                    container.appendChild(iframe);
                  }}
                  style={{
                    backgroundImage: 'url(https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg)',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    border: 'none',
                    cursor: 'pointer',
                    width: '100%',
                    height: '100%'
                  }}
                  aria-label="Play video: Live Exam Tutorial"
                />
              </div>
              <div className="video-info-clean">
                <p>Complete walkthrough on how to get live exam notifications, join tests on time, and measure your speed under official government exam software environments.</p>
              </div>
            </div>
          </section>

          {/* 5. Explore More Practice Modules — Matching Home Page category-grid-clean */}
          <section className="exam-categories-clean" aria-labelledby="related-links">
            <h2 id="related-links" className="home-section-heading">
              <FontAwesomeIcon icon={faFileAlt} className="home-section-icon" style={{ color: '#2563eb' }} />
              Explore More Practice Modules
            </h2>
            <p className="home-section-subtext">Access targeted mock passages, custom tests, and official typing certification.</p>

            <div className="category-grid-clean">
              <div className="category-card-clean blue">
                <div className="category-icon-clean blue">
                  <FontAwesomeIcon icon={faKeyboard} />
                </div>
                <h3 className="category-title-clean">Free Typing Test</h3>
                <p className="category-desc-clean">Practice anytime with unlimited timed attempts and instant WPM analysis.</p>
                <Link to="/typing-test" className="category-btn blue">Start Free Practice →</Link>
              </div>

              <div className="category-card-clean green">
                <div className="category-icon-clean green">
                  <FontAwesomeIcon icon={faFileAlt} />
                </div>
                <h3 className="category-title-clean">Exam Wise Tests</h3>
                <p className="category-desc-clean">Passages tailored for SSC CGL, CHSL, RRB NTPC, CPCT, and Court DEST.</p>
                <Link to="/exam-wise-test" className="category-btn green">Take Exam Test →</Link>
              </div>

              <div className="category-card-clean purple">
                <div className="category-icon-clean purple">
                  <FontAwesomeIcon icon={faPenToSquare} />
                </div>
                <h3 className="category-title-clean">Create Custom Test</h3>
                <p className="category-desc-clean">Paste custom text or set tailored durations for targeted practice.</p>
                <Link to="/create-test" className="category-btn purple">Create Test →</Link>
              </div>
            </div>
          </section>

          {/* 6. Join Aspirant Community — Matching Home Page Sleek Group Cards */}
          <section className="achievements-section-clean" aria-labelledby="study-groups">
            <h2 id="study-groups" className="home-section-heading">
              <FontAwesomeIcon icon={faUsers} className="home-section-icon" style={{ color: '#16a34a' }} />
              Join Our Aspirant Community
            </h2>
            <p className="home-section-subtext">
              Get instant live exam alerts, daily passage PDFs, and notification updates directly on WhatsApp &amp; Telegram.
            </p>

            <div className="lt-groups-grid-clean">
              <div className="lt-group-card-clean whatsapp">
                <div className="lt-group-icon-clean whatsapp">
                  <FontAwesomeIcon icon={faWhatsapp} />
                </div>
                <div className="lt-group-text-clean">
                  <h3>WhatsApp Official Channel</h3>
                  <p>Daily typing test updates, instant exam notifications &amp; community support.</p>
                </div>
                <a 
                  href="https://whatsapp.com/channel/0029VbB5BgZIHphQNvybGU3V/?hl=en"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lt-clean-join-btn whatsapp"
                >
                  <FontAwesomeIcon icon={faWhatsapp} /> Join WhatsApp
                </a>
              </div>
              
              <div className="lt-group-card-clean telegram">
                <div className="lt-group-icon-clean telegram">
                  <FontAwesomeIcon icon={faTelegram} />
                </div>
                <div className="lt-group-text-clean">
                  <h3>Telegram Official Channel</h3>
                  <p>Exam passage PDFs, live competition schedules &amp; result announcements.</p>
                </div>
                <a 
                  href="https://t.me/TypingHubOfficial"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lt-clean-join-btn telegram"
                >
                  <FontAwesomeIcon icon={faTelegram} /> Join Telegram
                </a>
              </div>
            </div>
          </section>
        </div>
      </div>
    </>
  );
};

export default LiveTypingTest;
