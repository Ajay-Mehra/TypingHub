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
  faBell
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

  const buildTestConfig = useMemo(() => {
    if (!selectedExam) return null;
    return {
      testName: selectedExam.name,
      timeLimit: selectedExam.timeLimit * 60,
      passageCategory: 'Live Typing Test',
      qualificationCriteria: { minWpm: 25, minAccuracy: 85 },
      customPassage: selectedExam.passage || 'Welcome to the live typing test! Type accurately and maintain good speed.',
      onTestComplete: (results: any) => {
        setShowTypingTest(false);
        setSelectedExam(null);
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
      <div className="lt-fullscreen">
        <TypingEngine
          config={buildTestConfig}
          hideDurationSelector={true}
          onTestComplete={buildTestConfig.onTestComplete}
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
        <div className="lt-container">
          {/* Desktop-only: Government-style notice board (replaces sliding banner) */}
          <section className="lt-notice-board" aria-label="Important notice">
            <div className="lt-notice-title">
              <span className="lt-notice-title-hi">महत्वपूर्ण सूचना</span>
              <span className="lt-notice-title-sep" aria-hidden="true">/</span>
              <span className="lt-notice-title-en">Important Notice</span>
            </div>

            <div className="lt-notice-list">
              <div className="lt-notice-item">
                <span className="lt-notice-tag">LIVE</span>
                <span className="lt-notice-text">
                  Live exams only show during the active time window. If you see “CLOSED”, check the timing and try again.
                </span>
              </div>

              <div className="lt-notice-item">
                <span className="lt-notice-tag updates">UPDATES</span>
                <span className="lt-notice-text">
                  For exam notifications and updates, join our community:
                  {' '}
                  <a
                    href="https://t.me/TypingHubOfficial"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="lt-notice-link"
                  >
                    Telegram
                  </a>
                  {' '}•{' '}
                  <a
                    href="https://whatsapp.com/channel/0029VbB5BgZIHphQNvybGU3V/?hl=en"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="lt-notice-link"
                  >
                    WhatsApp
                  </a>
                </span>
              </div>
            </div>
          </section>

          {/* Upcoming Live Exams */}
          <section className="lt-section" aria-labelledby="upcoming-exams">
            <h2 id="upcoming-exams" className="lt-section-title">Upcoming Exams</h2>

            {loading ? (
              <div className="lt-skeleton-list" aria-busy="true" aria-live="polite">
                <div className="lt-skeleton-row" />
                <div className="lt-skeleton-row" />
                <div className="lt-skeleton-row" />
              </div>
            ) : (
              <div className="lt-exams">
                {exams.length === 0 ? (
                  <div className="lt-empty">
                    <FontAwesomeIcon icon={faExclamationTriangle} style={{ fontSize: '24px', marginBottom: '10px', color: '#f39c12' }} />
                    <div>No live exams at the moment.</div>
                    <div style={{ fontSize: '14px', marginTop: '8px', color: '#999' }}>
                      Check back later for upcoming competitions!
                    </div>
                  </div>
                ) : (
                  exams.map((exam) => {
                    const now = new Date();
                    const currentMinutes = now.getHours() * 60 + now.getMinutes();
                    let showJoin = true;
                    let liveTiming = 'N/A';
                    
                    if (exam.startTime && exam.endTime) {
                      liveTiming = `${formatTime(exam.startTime)} - ${formatTime(exam.endTime)}`;
                      const [sh, sm] = exam.startTime.split(':').map(Number);
                      const [eh, em] = exam.endTime.split(':').map(Number);
                      const startMinutes = sh * 60 + sm;
                      const endMinutes = eh * 60 + em;
                      showJoin = currentMinutes >= startMinutes && currentMinutes <= endMinutes;
                    }

                    return (
                      <div 
                        key={exam._id} 
                        className="lt-exam-card"
                      >
                        <div className="lt-exam-main">
                          <div className="lt-exam-name-wrapper">
                            <div className="lt-exam-name">
                              {exam.name}
                            </div>
                            <span className="lt-exam-status">
                              {showJoin ? (
                                <span className="lt-status-live">
                                  LIVE
                                </span>
                              ) : (
                                <span className="lt-status-closed">
                                  CLOSED
                                </span>
                              )}
                            </span>
                          </div>
                          
                          <div className="lt-exam-details">
                            <div className="lt-exam-detail">
                              <span className="label">Official Exam Date:</span>
                              <span className="value">{new Date(exam.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                            </div>
                            <div className="lt-exam-detail">
                              <span className="label">Time:</span>
                              <span className="value">{liveTiming}</span>
                            </div>
                            <div className="lt-exam-detail">
                              <span className="label">Duration:</span>
                              <span className="value">{exam.timeLimit} min</span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="lt-exam-actions">
                          {showJoin ? (
                            <button
                              className="lt-start-btn"
                              onClick={() => { setSelectedExam(exam); setShowTypingTest(true); }}
                              aria-label={`Start ${exam.name} live typing test`}
                            >
                              <FontAwesomeIcon icon={faKeyboard} />
                              Start Test
                            </button>
                          ) : (
                            <span className="lt-start-btn-disabled" aria-disabled="true">
                              <FontAwesomeIcon icon={faClock} />
                              Not Available
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* Join for more updates section */}
            <div className="lt-join-updates">
              <div className="lt-join-text">Join for more updates:</div>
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

          {/* Features */}
          <section className="lt-section" aria-labelledby="features">
            <h2 id="features" className="lt-section-title">Why Practice Live?</h2>
            <div className="lt-grid features">
              <div className="lt-card">
                <div className="icon trophy-icon"><FontAwesomeIcon icon={faTrophy} /></div>
                <div className="title">Real-Time Competition</div>
                <div className="desc">Compete with users worldwide with live leaderboards and instant results.</div>
              </div>
              <div className="lt-card">
                <div className="icon check-circle-icon"><FontAwesomeIcon icon={faCheckCircle} /></div>
                <div className="title">Private Results</div>
                <div className="desc">See your WPM, accuracy, and performance privately with detailed analytics.</div>
              </div>
              <div className="lt-card">
                <div className="icon users-icon"><FontAwesomeIcon icon={faUsers} /></div>
                <div className="title">Community</div>
                <div className="desc">Join Telegram and WhatsApp groups for updates, tips, and community support.</div>
              </div>
            </div>
          </section>

          {/* How it works */}
          <section className="lt-section" aria-labelledby="how-it-works">
            <h2 id="how-it-works" className="lt-section-title">How It Works</h2>
            <div className="lt-grid steps">
              <div className="lt-card">
                <div className="icon clock-icon"><FontAwesomeIcon icon={faClock} /></div>
                <div className="title">1. Join Exam</div>
                <div className="desc">Select any live exam during the active window and get ready to compete.</div>
              </div>
              <div className="lt-card">
                <div className="icon keyboard-icon"><FontAwesomeIcon icon={faKeyboard} /></div>
                <div className="title">2. Type & Compete</div>
                <div className="desc">Type the passage within the time limit with real-time performance tracking.</div>
              </div>
              <div className="lt-card">
                <div className="icon trophy-icon"><FontAwesomeIcon icon={faTrophy} /></div>
                <div className="title">3. Get Results</div>
                <div className="desc">View speed, accuracy, and key metrics instantly with detailed feedback.</div>
              </div>
            </div>
          </section>

          {/* Video Tutorial */}
          <section className="lt-section" aria-labelledby="video-tutorial">
            <h2 id="video-tutorial" className="lt-section-title">Live Exam Guide</h2>
            <p className="lt-section-subtitle">Learn how to join live exams, get notifications, and participate in real-time competitions.</p>
            <div className="lt-video-container">
              <div className="lt-video-wrapper">
                {/* Click-to-load YouTube thumbnail to defer heavy scripts */}
                <button
                  type="button"
                  className="lt-video"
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
                    iframe.className = 'lt-video';
                    container.innerHTML = '';
                    container.appendChild(iframe);
                  }}
                  style={{
                    backgroundImage: 'url(https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg)',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                  aria-label="Play video: Live Exam Tutorial"
                />
              </div>
              <div className="lt-video-info">
                <h3 className="lt-video-title">How to Join Live Typing Exams</h3>
                <p className="lt-video-desc">
                  Complete guide on how to get live exam notifications, join competitions on time, and participate in real-time typing tests with other users.
                </p>
              </div>
            </div>
          </section>

          {/* Related Links */}
          <section className="lt-section" aria-labelledby="related-links">
            <h2 id="related-links" className="lt-section-title">Explore More</h2>
            <div className="lt-grid features">
              <Link to="/typing-test" className="lt-card" aria-label="Free Typing Test">
                <div className="icon keyboard-icon"><FontAwesomeIcon icon={faKeyboard} /></div>
                <div className="title">Free Typing Test</div>
                <div className="desc">Practice anytime, any device with unlimited attempts.</div>
              </Link>
              <Link to="/exam-wise-test" className="lt-card" aria-label="Exam Wise Tests">
                <div className="icon file-icon"><FontAwesomeIcon icon={faFileAlt} /></div>
                <div className="title">Exam Wise Tests</div>
                <div className="desc">Mock tests specifically designed for popular government exams.</div>
              </Link>
              <Link to="/create-test" className="lt-card" aria-label="Create Custom Test">
                <div className="icon pen-icon"><FontAwesomeIcon icon={faPenToSquare} /></div>
                <div className="title">Create Custom Test</div>
                <div className="desc">Build personalized tests tailored to your specific needs.</div>
              </Link>
            </div>
          </section>

          {/* Study Groups Section - Detailed */}
          <section className="lt-section lt-study-groups-section" aria-labelledby="study-groups">
            <h2 id="study-groups" className="lt-section-title">Join Our Study Groups</h2>
            <p className="lt-section-subtitle">
              Connect with fellow aspirants, get exam updates, and share study tips in our active community groups.
            </p>
            <ul className="lt-groups-top-points">
              <li>Daily updates</li>
              <li>Peer support</li>
              <li>Practice resources</li>
            </ul>
            
            <div className="lt-groups-grid">
              <div className="lt-group-card whatsapp-group">
                <div className="lt-group-icon">
                  <FontAwesomeIcon icon={faWhatsapp} />
                </div>
                <div className="lt-group-content">
                  <h3>WhatsApp Study Group</h3>
                  <p>Instant updates, daily practice reminders, and quick doubt solving with fellow aspirants.</p>
                  <ul className="lt-group-features">
                    <li><FontAwesomeIcon icon={faCheckCircle} /> Daily exam updates</li>
                    <li><FontAwesomeIcon icon={faCheckCircle} /> Expert guidance</li>
                    <li><FontAwesomeIcon icon={faCheckCircle} /> Study material</li>
                    <li><FontAwesomeIcon icon={faCheckCircle} /> Exam notifications</li>
                    <li><FontAwesomeIcon icon={faCheckCircle} /> Practice tests</li>
                    <li><FontAwesomeIcon icon={faCheckCircle} /> Career guidance</li>
                  </ul>
                  <a 
                    href="https://whatsapp.com/channel/0029VbB5BgZIHphQNvybGU3V/?hl=en"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="lt-join-btn whatsapp-btn"
                  >
                    <FontAwesomeIcon icon={faWhatsapp} />
                    Join WhatsApp Group
                  </a>
                </div>
              </div>
              
              <div className="lt-group-card telegram-group">
                <div className="lt-group-icon">
                  <FontAwesomeIcon icon={faTelegram} />
                </div>
                <div className="lt-group-content">
                  <h3>Telegram Study Channel</h3>
                  <p>Comprehensive study materials, exam notifications, and detailed guides on our Telegram channel.</p>
                  <ul className="lt-group-features">
                    <li><FontAwesomeIcon icon={faCheckCircle} /> Daily exam updates</li>
                    <li><FontAwesomeIcon icon={faCheckCircle} /> Expert guidance</li>
                    <li><FontAwesomeIcon icon={faCheckCircle} /> Study material</li>
                    <li><FontAwesomeIcon icon={faCheckCircle} /> Exam notifications</li>
                    <li><FontAwesomeIcon icon={faCheckCircle} /> Practice tests</li>
                    <li><FontAwesomeIcon icon={faCheckCircle} /> Career guidance</li>
                  </ul>
                  <a 
                    href="https://t.me/TypingHubOfficial"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="lt-join-btn telegram-btn"
                  >
                    <FontAwesomeIcon icon={faTelegram} />
                    Join Telegram Channel
                  </a>
                </div>
              </div>
            </div>

            <div className="lt-groups-info">
              <div className="lt-info-card">
                <div className="lt-info-icon">
                  <FontAwesomeIcon icon={faUsers} />
                </div>
                <h4>5000+ Active Members</h4>
                <p>Join thousands of aspirants preparing for government exams</p>
              </div>
              <div className="lt-info-card">
                <div className="lt-info-icon">
                  <FontAwesomeIcon icon={faClock} />
                </div>
                <h4>24/7 Support</h4>
                <p>Get help anytime from our community and experts</p>
              </div>
              <div className="lt-info-card">
                <div className="lt-info-icon">
                  <FontAwesomeIcon icon={faBell} />
                </div>
                <h4>Instant Updates</h4>
                <p>Never miss important exam notifications and deadlines</p>
              </div>
            </div>
          </section>

          {/* Social - Other Platforms */}
          <section className="lt-section" aria-labelledby="social-links">
            <h2 id="social-links" className="lt-section-title">Follow Us On Social Media</h2>
            <p className="lt-section-subtitle" style={{ textAlign: 'center' }}>
              Stay connected on Instagram, Twitter, and YouTube for updates and tips!
            </p>
            <div className="lt-social-icons">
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
          </section>
        </div>
      </div>
    </>
  );
};

export default LiveTypingTest;
