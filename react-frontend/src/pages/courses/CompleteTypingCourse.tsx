import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faLock, 
  faUnlock, 
  faCheckCircle, 
  faStar,
  faTrophy,
  faGraduationCap,
  faChartLine,
  faClock,
  faSearch,
  faFilter,
  faPlay,
  faBook,
  faFire,
  faBullseye,
  faMedal,
  faAward,
  faKeyboard,
  faRocket,
  faHandPaper,
  faFingerprint,
  faChevronDown,
  faChevronUp,
  faLightbulb,
  faQuestionCircle,
  faHeadset,
  faCheck,
  faArrowRight
} from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../../contexts/AuthContext';
import { useCourse } from '../../contexts/CourseContext';
import TouchTypingSimulator from '../../components/typing/TouchTypingSimulator';
import UserAuthModal from '../../components/Auth/UserAuthModal';
import { CourseCheckoutModal } from '../../components/Checkout/CourseCheckoutModal';
import typingPostureImg from '../../assets/typing-posture-guide.png';
import fingerStretchesImg from '../../assets/finger-stretches-guide.png';
import wristPostureImg from '../../assets/wrist-posture-guide.png';
import homeRowHandImg from '../../assets/home-row-hand-guide.png';
import '../AboutUs.css'; // shared unscoped trust-chip rules
import { isPhoneViewport } from '../../utils/phoneLayout';
import './CompleteTypingCourse.css';
import { readJSON } from '../../utils/safeStorage';
import { syncCourseProgress } from '../../utils/courseProgressSync';
import { courseService } from '../../services/courseService';
import { COMPLETE_COURSE_ID, formatAccessPeriod, isSuperAdminRole, toCheckoutCourse } from '../../utils/coursePlans';
import {
  COMPLETE_COURSE_LEVELS,
  courseDifficultyForLevel,
  coursePhaseForLevel,
  toCourseDurationDisplay
} from '../../data/levels/courseLevels';

interface Level {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  duration: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  phase: number;
  phaseName: string;
  isUnlocked: boolean;
  isCompleted: boolean;
  isCurrent: boolean;
}

interface Phase {
  id: number;
  name: string;
  description: string;
  levelRange: string;
  color: string;
  targetWPM: string;
}

const CompleteTypingCourse: React.FC = () => {
  // FAQ answers start collapsed on phones only; desktop and crawlers see them open.
  const [faqOpen] = useState(() => !isPhoneViewport());
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isCoursePurchased, isCourseExpired } = useCourse();
  const isSuperAdmin = isSuperAdminRole(user?.role);
  const isPurchased = isCoursePurchased(COMPLETE_COURSE_ID);
  const isExpired = isCourseExpired(COMPLETE_COURSE_ID);

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [catalogCourse, setCatalogCourse] = useState<any>(null);

  useEffect(() => {
    let cancelled = false;
    courseService.getAllCourses()
      .then((list) => {
        if (cancelled) return;
        const found = list.find((item) => item.courseId === COMPLETE_COURSE_ID);
        if (found) setCatalogCourse(found);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  // If user just logged in and intended this course, open checkout immediately
  useEffect(() => {
    const intended = sessionStorage.getItem('intendedCourseId');
    if (user && (intended === COMPLETE_COURSE_ID || intended === 'complete-typing') && !isPurchased) {
      sessionStorage.removeItem('intendedCourseId');
      setIsCheckoutModalOpen(true);
    }
  }, [user, isPurchased]);

  // A signed-in buyer's progress is also kept on the server; levels finished
  // on another device appear once the two copies are merged.
  const [progressVersion, setProgressVersion] = useState(0);
  useEffect(() => {
    if (!user || !(isPurchased || isSuperAdmin)) return undefined;
    let cancelled = false;
    syncCourseProgress().then((changed) => {
      if (changed && !cancelled) setProgressVersion((v) => v + 1);
    });
    return () => { cancelled = true; };
  }, [user, isPurchased, isSuperAdmin]);

  const validityMonths = Number(catalogCourse?.validityMonths || 12);
  const priceNumeric = Number(catalogCourse?.discountedPrice || 199);

  const completeCourseCheckoutData = toCheckoutCourse({
    ...(catalogCourse || {}),
    id: COMPLETE_COURSE_ID,
    title: catalogCourse?.title || 'Complete Touch Typing Course',
    description: catalogCourse?.description || 'Master touch typing with our 30-level interactive curriculum from scratch to 40+ WPM.',
    discountedPrice: priceNumeric,
    originalPrice: catalogCourse?.originalPrice || 599,
    validityMonths,
    category: catalogCourse?.category || 'Complete',
    features: catalogCourse?.features?.length
      ? catalogCourse.features
      : [
          '30 Structured Progressive Lessons',
          'Home Row to Real Exam Speed Training',
          'Muscle Memory & Finger Placement Drills',
          'TypingHub Course Completion Certificate'
        ]
  });

  const handleEnrollClick = () => {
    if (!user) {
      sessionStorage.setItem('intendedCourseId', COMPLETE_COURSE_ID);
      setIsAuthModalOpen(true);
      return;
    }
    setIsCheckoutModalOpen(true);
  };

  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  // Open ALL 6 phases by default so all 30 levels are directly visible
  const [expandedPhases, setExpandedPhases] = useState<number[]>([1, 2, 3, 4, 5, 6]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);




  // Define phases
  const phases: Phase[] = [
    {
      id: 1,
      name: 'Home Row & Top Row',
      description: 'Master home row (A S D F J K L ;) then the top row keys.',
      levelRange: 'Levels 1–6',
      color: '#2563eb',
      targetWPM: '10–14 WPM'
    },
    {
      id: 2,
      name: 'Bottom Row & Keyboard Mix',
      description: 'Learn the bottom row, then mix home, top, and bottom together.',
      levelRange: 'Levels 7–10',
      color: '#4f46e5',
      targetWPM: '12–15 WPM'
    },
    {
      id: 3,
      name: 'Number Row & First Words',
      description: 'Number keys 0–9, then first real home-row words.',
      levelRange: 'Levels 11–14',
      color: '#7c3aed',
      targetWPM: '15–18 WPM'
    },
    {
      id: 4,
      name: 'Full Keyboard Flow',
      description: 'Combine all rows to type words, sentences, and short paragraphs.',
      levelRange: 'Levels 15–20',
      color: '#0891b2',
      targetWPM: '17–25 WPM'
    },
    {
      id: 5,
      name: 'Paragraph & Speed Training',
      description: 'Build endurance on longer passages up to a 30 WPM target.',
      levelRange: 'Levels 21–25',
      color: '#059669',
      targetWPM: '25–30 WPM'
    },
    {
      id: 6,
      name: 'Real Exam Training',
      description: 'Exam-style passages at 30–35 WPM with 95% accuracy.',
      levelRange: 'Levels 26–30',
      color: '#d97706',
      targetWPM: '30–35 WPM'
    }
  ];

  // Derive the full curriculum before the first render. Starting with [] and
  // filling it in an effect pushed the visible guide down by an entire grid.
  // Access checks still decide whether stored progress may be shown.
  const { levels, stats } = useMemo(() => {
    const emptyProgress = {
      completedLevels: [] as number[],
      currentLevel: 1,
      overallProgress: 0,
      totalPracticeTime: 0,
      currentWPM: 0,
      bestAccuracy: 0,
      dailyStreak: 0
    };
    // Guest / not-enrolled browsers can still have leftover local progress
    // from a previous login. Do not paint that as "Completed" on the public page.
    const canUseProgress = isPurchased || isSuperAdmin;
    const progressData = canUseProgress
      ? (readJSON<any>('completeTypingCourseProgress', null) ?? emptyProgress)
      : emptyProgress;

    const completedSet = new Set<number>(progressData.completedLevels || []);

    const rawLevels = COMPLETE_COURSE_LEVELS.map((data, idx) => {
      const levelNum = idx + 1;
      const { phase, phaseName } = coursePhaseForLevel(levelNum);
      const json = data as {
        title: string;
        subtitle?: string;
        description?: string;
        duration: string;
      };
      return {
        title: json.title,
        subtitle: json.subtitle || json.title,
        description: json.description || json.subtitle || json.title,
        duration: toCourseDurationDisplay(json.duration),
        difficulty: courseDifficultyForLevel(levelNum),
        phase,
        phaseName
      };
    });

    const allLevels: Level[] = rawLevels.map((cfg, idx) => {
      const levelNum = idx + 1;
      const isCompleted = canUseProgress && completedSet.has(levelNum);
      // Strictly sequential: Level 1 is unlocked. Level N is unlocked ONLY IF Level N-1 is completed (or SuperAdmin).
      const isUnlocked = canUseProgress && (levelNum === 1 || completedSet.has(levelNum - 1) || isSuperAdmin);
      const isCurrent = !isCompleted && isUnlocked && (levelNum === 1 || completedSet.has(levelNum - 1));

      return {
        ...cfg,
        id: levelNum,
        isUnlocked,
        isCompleted,
        isCurrent
      };
    });

    return { levels: allLevels, stats: {
      totalLevels: 30,
      completedLevels: completedSet.size,
      currentLevel: progressData.currentLevel || (completedSet.size + 1),
      overallProgress: (completedSet.size / 30) * 100,
      totalPracticeTime: progressData.totalPracticeTime || 0,
      currentWPM: progressData.currentWPM || 0,
      bestAccuracy: progressData.bestAccuracy || 0,
      dailyStreak: progressData.dailyStreak || 0
    }};
    // progressVersion: re-read localStorage after a server sync changed it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPurchased, isSuperAdmin, progressVersion]);

  // Handle level click with locking feedback
  const handleLevelClick = (level: Level) => {
    if (!isPurchased && !isSuperAdmin) {
      handleEnrollClick();
      return;
    }
    if (level.isUnlocked) {
      navigate(`/courses/complete-typing-course/level/${level.id}`);
    } else {
      const msg = `🔒 Level ${level.id} is locked. Please complete Level ${level.id - 1} first to unlock this lesson!`;
      setToastMessage(msg);
      setTimeout(() => {
        setToastMessage(null);
      }, 3500);
    }
  };

  const togglePhase = (phaseId: number) => {
    setExpandedPhases(prev => 
      prev.includes(phaseId) 
        ? prev.filter(id => id !== phaseId) 
        : [...prev, phaseId]
    );
  };

  // Filter levels based on search and filter
  const filteredLevels = useMemo(() => {
    let filtered = levels;

    // Apply search filter
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();
      filtered = filtered.filter(level => 
        level.title.toLowerCase().includes(term) ||
        level.subtitle.toLowerCase().includes(term) ||
        level.description.toLowerCase().includes(term) ||
        `level ${level.id}`.includes(term)
      );
    }

    // Apply difficulty/completion filter
    if (activeFilter !== 'All') {
      if (activeFilter === 'Completed') {
        filtered = filtered.filter(level => level.isCompleted);
      } else if (activeFilter === 'Locked') {
        filtered = filtered.filter(level => !level.isUnlocked);
      } else if (activeFilter === 'Unlocked') {
        filtered = filtered.filter(level => level.isUnlocked && !level.isCompleted);
      } else {
        filtered = filtered.filter(level => level.difficulty === activeFilter);
      }
    }

    return filtered;
  }, [levels, searchTerm, activeFilter]);

  // FAQ data matching Home Page FAQ structure
  const faqs = [
    {
      pill: 'Touch Typing',
      q: 'What is touch typing and how does it double typing speed?',
      a: 'Touch typing is the technique of typing with all 10 fingers without looking down at the keyboard. By building tactile muscle memory on the Home Row (ASDF & JKL;), your fingers instinctively strike the correct keys, increasing typing speed from 20 WPM to 45+ WPM.'
    },
    {
      pill: 'Progression & Locking',
      q: 'How does the progressive level unlocking system work?',
      a: 'The curriculum is carefully structured in 6 phases. Level 1 is unlocked from day one. Completing each level with satisfactory accuracy automatically unlocks the next level, ensuring you build rock-solid muscle memory step by step.'
    },
    {
      pill: 'Replay & Practice',
      q: 'Can I practice already completed levels again?',
      a: 'Yes! Any level you have completed remains permanently unlocked. You can replay and practice completed levels anytime to fine-tune your speed, boost accuracy, and warm up before mock tests.'
    },
    {
      pill: 'Accuracy Focus',
      q: 'Why is 95%+ accuracy more important than raw typing speed?',
      a: 'In government typing exams (SSC CGL, CHSL, RRB, Allahabad High Court), typing errors incur heavy penalties. Speed naturally develops once correct finger pathways are mastered. Aim for 95%+ accuracy before trying to type fast.'
    },
    {
      pill: 'Daily Routine',
      q: 'How much should I practice each day to complete the course?',
      a: 'Consistent practice of 20 to 30 minutes every day (1 to 2 levels) is ideal. Muscle memory consolidates during rest periods. Following this routine, most candidates complete all 30 levels within 2 to 3 weeks.'
    },
    {
      pill: 'Certification',
      q: 'Where do I claim my TypingHub course completion certificate?',
      a: 'Upon completing all 30 levels, your verified Graduation Certificate is automatically unlocked and available in your User Dashboard under Completed Courses. You can download it as high-resolution PDF or PNG anytime.'
    }
  ];



  return (
    <>
      <Helmet>
        <title>Complete Touch Typing Course | TypingHub</title>
        <meta name="description" content="Master touch typing from scratch with our comprehensive 30-level training program. Build muscle memory, speed, and accuracy." />
        <link rel="canonical" href="https://typinghub.in/courses/complete-typing-course" />
        <meta property="og:title" content="Complete Touch Typing Course | TypingHub" />
        <meta property="og:description" content="Master touch typing from scratch with our comprehensive 30-level training program. Build muscle memory, speed, and accuracy." />
        <meta property="og:url" content="https://typinghub.in/courses/complete-typing-course" />
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="Complete Touch Typing Course | TypingHub" />
        <meta name="twitter:description" content="Master touch typing from scratch with our comprehensive 30-level training program." />
      </Helmet>

      {/* Floating Lock Toast Notification */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          top: '24px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 99999,
          background: '#0f172a',
          color: '#ffffff',
          padding: '12px 24px',
          borderRadius: '10px',
          boxShadow: '0 8px 30px rgba(0,0,0,0.35)',
          border: '1px solid #334155',
          fontSize: '14px',
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          animation: 'fadeInDown 0.25s ease'
        }}>
          <span>{toastMessage}</span>
        </div>
      )}

      <div id="complete-typing-course-page" className="complete-typing-course">
        
        {/* ── 1. Hero Header Section matching Home Page Hero ── */}
        <section className="hero-section" aria-label="Course Header">
          <div className="hero-pill-badge">
            <span className="live-dot" />
            <span>30-LEVEL INTERACTIVE TOUCH TYPING CURRICULUM</span>
          </div>

          <h1 className="hero-title">
            Master Touch Typing <span className="title-highlight">From Beginner to 40+ WPM</span>
          </h1>

          <p className="hero-subtitle">
            Structured 30-level touch typing curriculum designed for government exam aspirants and professionals. Master keyboard muscle memory step by step from home row to real exam speed.
          </p>

          {/* Single Compact Stats Pill matching Home Page */}
          <div className="course-stats-bar-wrapper">
            <div className="single-stats-pill">
              <div className="stat-segment">
                <FontAwesomeIcon icon={faChartLine} style={{ color: '#2563eb' }} />
                <span>{isPurchased || isSuperAdmin
                  ? <>Progress: <strong>{stats.completedLevels}/30</strong> ({stats.overallProgress.toFixed(0)}%)</>
                  : <>Curriculum: <strong>30 levels</strong></>}</span>
              </div>
              <div className="stat-pill-divider" />
              <div className="stat-segment">
                <FontAwesomeIcon icon={faRocket} style={{ color: '#10b981' }} />
                <span>Speed: <strong>{stats.currentWPM} WPM</strong></span>
              </div>
              <div className="stat-pill-divider" />
              <div className="stat-segment">
                <FontAwesomeIcon icon={faCheckCircle} style={{ color: '#f59e0b' }} />
                <span>Accuracy: <strong>{stats.bestAccuracy}%</strong></span>
              </div>
              <div className="stat-pill-divider" />
              <div className="stat-segment">
                <FontAwesomeIcon icon={faClock} style={{ color: '#7c3aed' }} />
                <span>Practice: <strong>{stats.totalPracticeTime} Min</strong></span>
              </div>
            </div>
          </div>

          {/* Trust Chips Row matching Home Page */}
          <div className="course-trust-chips">
            <div className="trust-chip"><FontAwesomeIcon icon={faTrophy} /> 30 Progressive Levels</div>
            <div className="trust-chip"><FontAwesomeIcon icon={faLock} /> Sequential Progression Unlocking</div>
            <div className="trust-chip"><FontAwesomeIcon icon={faBullseye} /> 95%+ Accuracy Evaluation</div>
            <div className="trust-chip"><FontAwesomeIcon icon={faMedal} /> Verified Graduation Certificate</div>
          </div>
        </section>

        {/* ── 2. Levels Curriculum Section ── */}
        <section className="course-section levels-clean-section" id="curriculum">
          {!isPurchased && (
            <div className="course-enroll-row">
              <button type="button" className="th-btn th-btn--primary" onClick={handleEnrollClick}>
                {isExpired ? `Renew • ₹${priceNumeric}` : `Enroll Now • ₹${priceNumeric} for ${formatAccessPeriod(validityMonths)}`}
              </button>
              <button type="button" className="th-btn th-btn--secondary" onClick={() => navigate('/typing-test')}>
                Try Free Speed Test
              </button>
            </div>
          )}

          {/* Search & Filter Toolbar */}
          <div className="course-toolbar-clean">
            {/* Search Input */}
            <div className="search-input-wrapper">
              <FontAwesomeIcon icon={faSearch} className="search-input-icon" />
              <input 
                type="text" 
                placeholder="Search level, key combination, or drill (e.g. Home row, Number row)..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input-field"
              />
            </div>

            {/* Filter Tabs */}
            <div className="filter-tabs-wrapper">
              {['All', 'Beginner', 'Intermediate', 'Advanced', 'Completed', 'Unlocked'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveFilter(tab)}
                  className={`filter-pill-btn ${activeFilter === tab ? 'active' : ''}`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* All 6 Phases Displayed in Clean Container */}
          <div className="phases-list-wrapper">
            {phases.map((phase) => {
              const phaseLevels = filteredLevels.filter(lvl => lvl.phase === phase.id);
              if (phaseLevels.length === 0) return null;
              
              const isExpanded = expandedPhases.includes(phase.id);
              const completedCount = phaseLevels.filter(l => l.isCompleted).length;
              const isPhaseDone = completedCount === phaseLevels.length && phaseLevels.length > 0;

              return (
                <div 
                  key={phase.id} 
                  className={`phase-container-card ${isPhaseDone ? 'phase-completed-border' : ''}`}
                >
                  {/* Phase Header Banner */}
                  <div 
                    onClick={() => togglePhase(phase.id)}
                    className={`phase-header-clean ${isPhaseDone ? 'phase-header-done' : ''}`}
                  >
                    <div className="phase-header-left">
                      <span className="phase-number-badge" style={{ background: phase.color }}>
                        Phase {phase.id}
                      </span>
                      <h3 className="phase-title-text">
                        {phase.name}
                      </h3>
                      <span className="phase-range-badge">
                        ({phase.levelRange})
                      </span>
                      <span className="phase-target-pill">
                        Target: {phase.targetWPM}
                      </span>
                      {isPhaseDone && (
                        <span className="phase-done-pill">
                          <FontAwesomeIcon icon={faCheck} /> Phase Completed
                        </span>
                      )}
                    </div>

                    <div className="phase-header-right">
                      <span className="phase-count-indicator">
                        {isPurchased || isSuperAdmin
                          ? `${completedCount}/${phaseLevels.length} Completed`
                          : `${phaseLevels.length} levels`}
                      </span>
                      <FontAwesomeIcon 
                        icon={isExpanded ? faChevronUp : faChevronDown} 
                        className="phase-chevron-icon"
                      />
                    </div>
                  </div>
                  
                  {/* Levels Grid */}
                  {isExpanded && (
                    <div className="phase-levels-body">
                      <div className="levels-grid-clean">
                        {phaseLevels.map((level) => {
                          const isLocked = !level.isUnlocked;

                          return (
                            <div 
                              key={level.id}
                              className={`level-card-clean ${level.isCompleted ? 'is-completed' : level.isCurrent ? 'is-current' : level.isUnlocked ? 'is-unlocked' : 'is-locked'}`}
                              onClick={() => handleLevelClick(level)}
                              title={isLocked ? `Complete Level ${level.id - 1} to unlock Level ${level.id}` : `Start Level ${level.id}`}
                            >
                              <div className="card-top-accent" style={{ background: phase.color }} />
                              
                              <div className="level-card-header">
                                <div className="level-badge-group">
                                  {level.isCompleted ? (
                                    <FontAwesomeIcon icon={faCheckCircle} className="status-icon completed" />
                                  ) : level.isUnlocked ? (
                                    <FontAwesomeIcon icon={faUnlock} className="status-icon unlocked" />
                                  ) : (
                                    <FontAwesomeIcon icon={faLock} className="status-icon locked" />
                                  )}
                                  <span className="level-number-pill">Level {level.id}</span>
                                </div>
                                <span className={`difficulty-pill ${level.difficulty.toLowerCase()}`}>
                                  {level.difficulty}
                                </span>
                              </div>
                              
                              <div className="level-card-content">
                                <h4 className="level-card-title">{level.title}</h4>
                                <div className="level-card-keys">
                                  <span>{level.subtitle}</span>
                                </div>
                                <p className="level-card-desc">{level.description}</p>
                              </div>
                              
                              <div className="level-card-footer">
                                <div className="level-duration-info">
                                  <FontAwesomeIcon icon={faClock} />
                                  <span>{level.duration}</span>
                                </div>
                                
                                <div className={`action-badge-btn ${level.isCompleted ? 'completed-btn' : level.isCurrent ? 'current-btn' : level.isUnlocked ? 'unlocked-btn' : 'locked-btn'}`}>
                                  {level.isCompleted ? (
                                    <>
                                      <FontAwesomeIcon icon={faCheckCircle} /> Completed
                                    </>
                                  ) : level.isCurrent ? (
                                    <>
                                      <FontAwesomeIcon icon={faPlay} /> In Progress
                                    </>
                                  ) : level.isUnlocked ? (
                                    <>
                                      <FontAwesomeIcon icon={faPlay} /> Start Lesson
                                    </>
                                  ) : (
                                    <>
                                      <FontAwesomeIcon icon={faLock} /> Locked
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* ── 3. Simulator & Ergonomics Guide Section ── */}
        <section className="course-section ergonomics-section-clean" id="ergonomics">
          <div className="section-header-clean">
            <h2 className="home-section-heading">
              <FontAwesomeIcon icon={faKeyboard} className="home-section-icon" style={{ color: '#2563eb' }} />
              Live Interactive Finger Simulator &amp; Ergonomics
            </h2>
            <p className="home-section-subtext">
              Build exact finger alignment and posture memory to maximize typing speed and prevent wrist fatigue.
            </p>
          </div>

          {/* Interactive Keyboard Simulator Component */}
          <div className="simulator-clean-wrapper">
            <TouchTypingSimulator />
          </div>

          {/* 4 Clean Ergonomics Guidance Cards matching Home Page */}
          <div className="ergo-grid-clean">
            <div className="ergo-card-clean">
              <div className="ergo-card-header">
                <span className="ergo-step-tag">POSTURE 01</span>
                <h3>Ideal Sitting Posture</h3>
              </div>
              <div className="ergo-img-box">
                <img src={typingPostureImg} alt="Sitting Posture" loading="lazy" decoding="async" />
              </div>
              <ul className="ergo-tips-list">
                <li>Keep your back upright with feet flat on the floor.</li>
                <li>Position monitor at eye level to prevent neck strain.</li>
                <li>Maintain a 90-degree bend at elbows with relaxed shoulders.</li>
              </ul>
            </div>
            
            <div className="ergo-card-clean">
              <div className="ergo-card-header">
                <span className="ergo-step-tag">ALIGNMENT 02</span>
                <h3>Home Row Placement</h3>
              </div>
              <div className="ergo-img-box">
                <img src={homeRowHandImg} alt="Home Row Hand Guide" loading="lazy" decoding="async" />
              </div>
              <ul className="ergo-tips-list">
                <li>Rest left fingers on <strong>A S D F</strong> and right on <strong>J K L ;</strong>.</li>
                <li>Feel the tactile index bumps on <strong>F</strong> and <strong>J</strong> keys.</li>
                <li>Always return fingers back to Home Row after each keystroke.</li>
              </ul>
            </div>
            
            <div className="ergo-card-clean">
              <div className="ergo-card-header">
                <span className="ergo-step-tag">WRIST CARE 03</span>
                <h3>Natural Wrist Elevation</h3>
              </div>
              <div className="ergo-img-box">
                <img src={wristPostureImg} alt="Wrist Posture" loading="lazy" decoding="async" />
              </div>
              <ul className="ergo-tips-list">
                <li>Keep wrists suspended and floating, never resting on desk edge.</li>
                <li>Avoid bending wrists up, down, or sideways while typing.</li>
                <li>Use light key taps instead of forceful finger pounding.</li>
              </ul>
            </div>
            
            <div className="ergo-card-clean">
              <div className="ergo-card-header">
                <span className="ergo-step-tag">WARMUP 04</span>
                <h3>Finger Stretches &amp; Breaks</h3>
              </div>
              <div className="ergo-img-box">
                <img src={fingerStretchesImg} alt="Finger Stretches" loading="lazy" decoding="async" />
              </div>
              <ul className="ergo-tips-list">
                <li>Perform gentle hand and finger stretches before practice.</li>
                <li>Take a 2-minute relaxation break every 20 minutes of typing.</li>
                <li>Rotate wrists and shake out fingers to release muscle tension.</li>
              </ul>
            </div>
          </div>
        </section>

        {/* ── 4. Phase-by-Phase Skill Progression Roadmap ── */}
        <section className="course-section roadmap-section-clean" id="phases-roadmap">
          <div className="section-header-clean">
            <h2 className="home-section-heading">
              <FontAwesomeIcon icon={faRocket} className="home-section-icon" style={{ color: '#2563eb' }} />
              Phase-by-Phase Skill Progression
            </h2>
            <p className="home-section-subtext">
              Your structured journey from beginner home row keys to professional typing speed.
            </p>
          </div>

          <div className="roadmap-grid-clean">
            {phases.map((phase) => (
              <div key={phase.id} className="roadmap-phase-card">
                <div className="phase-card-top">
                  <span className="phase-pill-clean" style={{ background: phase.color }}>
                    Phase {phase.id}
                  </span>
                  <span className="phase-speed-badge">Target: {phase.targetWPM}</span>
                </div>
                <h3 className="phase-card-name">{phase.name}</h3>
                <span className="phase-card-range">{phase.levelRange}</span>
                <p className="phase-card-desc">{phase.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── 5. Frequently Asked Questions (Matches Home Page .faq-grid-clean) ── */}
        <section className="course-section faq-section-clean" id="course-faqs">
          <div className="section-header-clean">
            <h2 className="home-section-heading">
              <FontAwesomeIcon icon={faQuestionCircle} className="home-section-icon" style={{ color: '#2563eb' }} />
              Frequently Asked Questions
            </h2>
            <p className="home-section-subtext">
              Everything aspirants ask us about touch typing, muscle memory, practice routines, and certification.
            </p>
          </div>

          <div className="faq-grid-clean">
            {faqs.map((faq, index) => (
              <details className="faq-item" key={index} open={faqOpen}>
                <summary className="faq-item-body">
                  <span className="faq-item-topic">{faq.pill}</span>
                  <h3>{faq.q}</h3>
                </summary>
                <p className="faq-item-answer">{faq.a}</p>
              </details>
            ))}
          </div>

          <div className="faq-more-row">
            <Link to="/faq" className="th-btn th-btn--secondary th-btn--sm">
              Read All FAQs
            </Link>
            <Link to="/blog" className="th-btn th-btn--secondary th-btn--sm">
              <FontAwesomeIcon icon={faBook} />
              Typing Guides &amp; Blog
            </Link>
          </div>
        </section>

        {/* ── 6. Support Strip / Helpdesk CTA matching Home Page ── */}
        <section className="home-support-strip" aria-labelledby="course-support-heading">
          <div className="home-support-icon">
            <FontAwesomeIcon icon={faHeadset} />
          </div>
          <div className="home-support-copy">
            <span className="home-support-eyebrow">SUPPORT</span>
            <h2 id="course-support-heading">Need help with a typing drill or certificate?</h2>
            <p>Write to us any time — our expert instructors and support team respond within one business day.</p>
          </div>
          <div className="home-support-actions">
            <Link to="/contact-us" className="th-btn th-btn--primary th-btn--sm">Contact Support</Link>
            <Link to="/user/dashboard" className="th-btn th-btn--secondary th-btn--sm">Go to Dashboard</Link>
          </div>
        </section>

      </div>

      <UserAuthModal 
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        modalType="login"
        redirectOnSuccess={false}
      />

      <CourseCheckoutModal
        isOpen={isCheckoutModalOpen}
        onClose={() => setIsCheckoutModalOpen(false)}
        course={completeCourseCheckoutData}
        onSuccess={() => {
          setIsCheckoutModalOpen(false);
        }}
      />
    </>
  );
};

export default CompleteTypingCourse;
