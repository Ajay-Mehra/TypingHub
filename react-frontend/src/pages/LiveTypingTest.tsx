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
  faHourglassHalf,
  faBookOpen,
  faCertificate,
  faGraduationCap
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
        <meta name="description" content="Join real-time live typing tests and online typing competitions with a professional exam interface. Compete with others and track your live ranking." />
        <meta name="keywords" content="live typing test, typing competition, real-time typing, typing practice, typinghub, live typing ranking" />
        <link rel="canonical" href="https://typinghub.in/live-typing-test" />
        <meta property="og:title" content="Live Typing Test — Real-Time Typing Competition | TypingHub" />
        <meta property="og:description" content="Join real-time live typing tests and online typing competitions with a professional exam interface." />
        <meta property="og:url" content="https://typinghub.in/live-typing-test" />
        <meta name="twitter:card" content="summary" />
      </Helmet>

      <div className="live-typing-test-page">
        <div className="lt-container lt-gov-portal-wrapper">
          {/* Page Heading & Logos */}
          <div className="page-heading">
            <div className="page-heading-text">
              <h2>TypingHub Live Examinations — National Speed Assessment Portal</h2>
            </div>
            <div className="page-heading-logos">
              <div className="org-logo-item">
                <img src="/images/SSC.webp" alt="SSC" width={44} height={44}
                  onError={(e) => { (e.target as HTMLImageElement).src = '/images/SSC.png'; }} />
                <span>SSC</span>
              </div>
              <div className="org-logo-item">
                <img src="/images/RAILWAY.webp" alt="Railway" width={44} height={44}
                  onError={(e) => { (e.target as HTMLImageElement).src = '/images/RAILWAY.png'; }} />
                <span>Railway</span>
              </div>
              <div className="org-logo-item">
                <img src="/images/court.webp" alt="Court" width={44} height={44}
                  onError={(e) => { (e.target as HTMLImageElement).src = '/images/court.png'; }} />
                <span>Court</span>
              </div>
              <div className="org-logo-item">
                <img src="/images/Cbse.webp" alt="CBSE" width={44} height={44}
                  onError={(e) => { (e.target as HTMLImageElement).src = '/images/Cbse.png'; }} />
                <span>CBSE</span>
              </div>
              {/* Placeholder slots for future logos */}
              <div className="org-logo-item org-logo-placeholder">
                <div className="logo-placeholder-box" />
                <span>Soon</span>
              </div>
              <div className="org-logo-item org-logo-placeholder">
                <div className="logo-placeholder-box" />
                <span>Soon</span>
              </div>
            </div>
          </div>


          {/* 1. Upcoming Live Exams Section */}
          <div className="lt-gov-section active-exams-section">
            <h2 className="home-section-heading">
              <FontAwesomeIcon icon={faTrophy} className="home-section-icon" style={{ color: '#ea580c' }} />
              Active Live Typing Speed Exams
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
            ) : exams.length === 0 ? (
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
              <div className="lt-gov-exams-list">
                {exams.map((exam, index) => {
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
                    <div key={exam._id} className={`lt-gov-exam-row ${showJoin ? 'live' : 'closed'}`}>
                      <div className="exam-row-cell name-cell">
                        {showJoin ? (
                          <button
                            type="button"
                            className="exam-name-link-btn"
                            onClick={() => { setSelectedExam(exam); setShowTypingTest(true); }}
                            aria-label={`Start ${exam.name} live typing test`}
                          >
                            📄 {exam.name}
                          </button>
                        ) : (
                          <span className="exam-name-disabled">
                            📄 {exam.name}
                          </span>
                        )}
                      </div>

                      <div className="exam-row-cell spec-cell">
                        <FontAwesomeIcon icon={faCalendar} className="chip-icon" />
                        <strong>Official Exam Date:</strong>
                        <span>{new Date(exam.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                      </div>

                      <div className="exam-row-cell spec-cell">
                        <FontAwesomeIcon icon={faClock} className="chip-icon" />
                        <strong>Time:</strong>
                        <span>{liveTiming}</span>
                      </div>

                      <div className="exam-row-cell spec-cell">
                        <FontAwesomeIcon icon={faHourglassHalf} className="chip-icon" />
                        <strong>Duration:</strong>
                        <span>{exam.timeLimit} Min</span>
                      </div>

                      <div className="exam-row-cell actions-cell">
                        {showJoin ? (
                          <button
                            type="button"
                            className="lt-gov-btn-primary"
                            onClick={() => { setSelectedExam(exam); setShowTypingTest(true); }}
                            aria-label={`Start ${exam.name} live typing test`}
                          >
                            <FontAwesomeIcon icon={faKeyboard} /> Start Exam
                          </button>
                        ) : (
                          <span className="lt-gov-btn-disabled" aria-disabled="true">
                            <FontAwesomeIcon icon={faClock} /> Closed
                          </span>
                        )}
                        <button
                          type="button"
                          className="lt-gov-btn-share"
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
                })}
              </div>
            )}
          </div>

          <hr className="lt-gov-divider" />

          {/* 2. Related Resources & Internal Linking Section */}
          <div className="lt-gov-section related-resources-section">
            <h2 className="home-section-heading">
              <FontAwesomeIcon icon={faFileAlt} className="home-section-icon" style={{ color: '#2563eb' }} />
              Practice &amp; Learning Modules
            </h2>
            <p className="home-section-subtext">
              Access structured typing course levels, recommended hardware gear, and verify credentials.
            </p>
            
            <div className="resources-link-grid">
              <Link to="/typing-course" className="resource-link-card blue">
                <div className="card-icon blue"><FontAwesomeIcon icon={faGraduationCap} /></div>
                <h4>Typing Courses</h4>
                <p>Comprehensive preparation packages tailored for SSC CGL/CHSL, Railway, and State Exam formats.</p>
                <span className="card-action-btn blue">Explore Courses →</span>
              </Link>
              
              <Link to="/typegear" className="resource-link-card orange">
                <div className="card-icon orange"><FontAwesomeIcon icon={faKeyboard} /></div>
                <h4>TypeGear Shop</h4>
                <p>Find TCS iON exam-compatible physical mechanical keyboards and typing essential hardware accessories.</p>
                <span className="card-action-btn orange">Browse Store →</span>
              </Link>
              
              <Link to="/certificate" className="resource-link-card green">
                <div className="card-icon green"><FontAwesomeIcon icon={faCertificate} /></div>
                <h4>Typing Certificate</h4>
                <p>Unlock official speed certification assessments to verify typing performance records.</p>
                <span className="card-action-btn green">Get Certified →</span>
              </Link>
              
              <Link to="/exam-wise-test" className="resource-link-card purple">
                <div className="card-icon purple"><FontAwesomeIcon icon={faFileAlt} /></div>
                <h4>Exam Wise Tests</h4>
                <p>Simulate standard exam test modules for Junior Court Assistant, Clerk, and Stenographer mocks.</p>
                <span className="card-action-btn purple">Take Mock Tests →</span>
              </Link>
            </div>
          </div>

          <hr className="lt-gov-divider" />

          {/* 3. How It Works Section */}
          <div className="lt-gov-section how-it-works-section">
            <h2 className="home-section-heading">
              <FontAwesomeIcon icon={faClock} className="home-section-icon" style={{ color: '#16a34a' }} />
              How Live Exam Works
            </h2>
            <p className="home-section-subtext">Three simple steps to join and complete your live government typing speed evaluation.</p>

            <div className="gov-steps-cards-grid">
              <div className="gov-step-card blue">
                <span className="step-num blue">01</span>
                <h4>Select Active Exam</h4>
                <p>Select any scheduled live exam during its active window by clicking on the exam title link or the "Start Exam" button.</p>
              </div>

              <div className="gov-step-card green">
                <span className="step-num green">02</span>
                <h4>Type &amp; Qualify</h4>
                <p>Type the official exam passage accurately within the allotted duration limit. The timer starts on your first keystroke.</p>
              </div>

              <div className="gov-step-card orange">
                <span className="step-num orange">03</span>
                <h4>View Speed Report</h4>
                <p>Analyze your Gross WPM, Net WPM, accuracy percentage, and key depression count instantly calculated by SSC formula rules.</p>
              </div>
            </div>
          </div>

          <hr className="lt-gov-divider" />

          {/* 4. Video Tutorial Section */}
          <div className="lt-gov-section video-tutorial-section">
            <h2 className="home-section-heading">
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
            </div>
          </div>

          <hr className="lt-gov-divider" />

          {/* 5. Join Aspirant Community Section */}
          <div className="lt-gov-section achievements-section-clean">
            <h2 className="home-section-heading">
              <FontAwesomeIcon icon={faUsers} className="home-section-icon" style={{ color: '#2563eb' }} />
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
          </div>
        </div>
      </div>
    </>
  );
};

export default LiveTypingTest;
