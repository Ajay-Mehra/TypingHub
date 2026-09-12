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
import './CompleteTypingCourse.css';
import { readJSON } from '../../utils/safeStorage';
import { courseService } from '../../services/courseService';
import { COMPLETE_COURSE_ID, formatAccessPeriod, toCheckoutCourse } from '../../utils/coursePlans';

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
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isCoursePurchased, isCourseExpired } = useCourse();
  const isSuperAdmin = user?.role === 'superadmin' || user?.role === 'admin';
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

  const validityMonths = Number(catalogCourse?.validityMonths || 12);
  const priceNumeric = Number(catalogCourse?.discountedPrice || 199);

  const completeCourseCheckoutData = toCheckoutCourse({
    ...(catalogCourse || {}),
    id: COMPLETE_COURSE_ID,
    title: catalogCourse?.title || 'Complete Touch Typing Course',
    description: catalogCourse?.description || 'Master touch typing with our 30-level interactive curriculum from scratch to 40+ WPM.',
    discountedPrice: priceNumeric,
    originalPrice: catalogCourse?.originalPrice || 499,
    validityMonths,
    category: catalogCourse?.category || 'Complete',
    features: catalogCourse?.features?.length
      ? catalogCourse.features
      : [
          '30 Structured Progressive Lessons',
          'Home Row to Real Exam Speed Training',
          'Muscle Memory & Finger Placement Drills',
          'Official Verified Graduation Certificate'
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

  const [levels, setLevels] = useState<Level[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  // Open ALL 6 phases by default so all 30 levels are directly visible
  const [expandedPhases, setExpandedPhases] = useState<number[]>([1, 2, 3, 4, 5, 6]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [stats, setStats] = useState({
    totalLevels: 30,
    completedLevels: 0,
    currentLevel: 1,
    overallProgress: 0,
    totalPracticeTime: 0,
    currentWPM: 0,
    bestAccuracy: 0,
    dailyStreak: 0
  });



  // Define phases
  const phases: Phase[] = [
    {
      id: 1,
      name: 'Home Row Foundation',
      description: 'Master the home row keys and build fundamental muscle memory',
      levelRange: 'Levels 1–6',
      color: '#2563eb',
      targetWPM: '15–20 WPM'
    },
    {
      id: 2,
      name: 'Top Row Training',
      description: 'Master upper row reaches and increase typing precision',
      levelRange: 'Levels 7–10',
      color: '#4f46e5',
      targetWPM: '20–25 WPM'
    },
    {
      id: 3,
      name: 'Bottom Row Training',
      description: 'Complete full keyboard coverage with bottom and number rows',
      levelRange: 'Levels 11–14',
      color: '#7c3aed',
      targetWPM: '25–30 WPM'
    },
    {
      id: 4,
      name: 'Full Keyboard Flow',
      description: 'Combine all rows to type complete words and sentences fluently',
      levelRange: 'Levels 15–20',
      color: '#0891b2',
      targetWPM: '30–35 WPM'
    },
    {
      id: 5,
      name: 'Paragraph & Speed Training',
      description: 'Build typing endurance and stamina with longer passages',
      levelRange: 'Levels 21–25',
      color: '#059669',
      targetWPM: '35–40 WPM'
    },
    {
      id: 6,
      name: 'Real Exam Training',
      description: 'Simulate official government typing exam conditions and high speeds',
      levelRange: 'Levels 26–30',
      color: '#d97706',
      targetWPM: '40–50+ WPM'
    }
  ];

  // Initialize levels from localStorage with strict sequential progression locking
  useEffect(() => {
    const progressData = readJSON<any>('completeTypingCourseProgress', null) ?? {
      completedLevels: [],
      currentLevel: 1,
      overallProgress: 0,
      totalPracticeTime: 0,
      currentWPM: 0,
      bestAccuracy: 0,
      dailyStreak: 0
    };

    const completedSet = new Set<number>(progressData.completedLevels || []);

    // 30 Levels Definitions
    const rawLevels = [
      // Phase 1 — Home Row Foundation (1-6)
      { title: 'Left Hand Home Row',   subtitle: 'A S D F keys',              description: 'Left hand fingers on home row — A S D F.',          duration: '6–7 min',   difficulty: 'Beginner' as const,     phase: 1, phaseName: 'Home Row Foundation' },
      { title: 'Right Hand Home Row',  subtitle: 'J K L ; keys',              description: 'Right hand fingers on home row — J K L ;.',         duration: '6–7 min',   difficulty: 'Beginner' as const,     phase: 1, phaseName: 'Home Row Foundation' },
      { title: 'Full Home Row',        subtitle: 'Both hands — ASDF JKL;',    description: 'Combine both hands on the home row.',                duration: '8–9 min',   difficulty: 'Beginner' as const,     phase: 1, phaseName: 'Home Row Foundation' },
      { title: 'Top Row Left',         subtitle: 'Q W E R T keys',            description: 'Left hand top row — Q W E R T.',                    duration: '8–10 min',  difficulty: 'Beginner' as const,     phase: 1, phaseName: 'Home Row Foundation' },
      { title: 'Top Row Right',        subtitle: 'Y U I O P keys',            description: 'Right hand top row — Y U I O P.',                   duration: '8–10 min',  difficulty: 'Beginner' as const,     phase: 1, phaseName: 'Home Row Foundation' },
      { title: 'Full Top Row',         subtitle: 'Q to P — complete top row', description: 'Both hands on top row — Q W E R T Y U I O P.',      duration: '7–9 min',   difficulty: 'Beginner' as const,     phase: 1, phaseName: 'Home Row Foundation' },
      
      // Phase 2 — Top Row Training (7-10)
      { title: 'Bottom Row Left',      subtitle: 'Z X C V B keys',            description: 'Left hand bottom row — Z X C V B.',                 duration: '8–10 min',  difficulty: 'Beginner' as const,     phase: 2, phaseName: 'Top Row Training' },
      { title: 'Bottom Row Right',     subtitle: 'N M , . / keys',            description: 'Right hand bottom row — N M , . /.',                duration: '8–10 min',  difficulty: 'Beginner' as const,     phase: 2, phaseName: 'Top Row Training' },
      { title: 'Full Bottom Row',      subtitle: 'Z to / — complete bottom',  description: 'Both hands on bottom row — Z X C V B N M , . /.',   duration: '7–9 min',   difficulty: 'Beginner' as const,     phase: 2, phaseName: 'Top Row Training' },
      { title: 'All Rows Revision',    subtitle: 'Complete keyboard practice', description: 'Mix all rows — home, top and bottom together.',      duration: '14–16 min', difficulty: 'Beginner' as const,     phase: 2, phaseName: 'Top Row Training' },

      // Phase 3 — Bottom Row Training (11-14)
      { title: 'Number Row - Left',    subtitle: 'Learn 1 2 3 4 5 keys',      description: 'Master left-hand reaches to the number keys 1, 2, 3, 4, 5.', duration: '11–13 min', difficulty: 'Beginner' as const,     phase: 3, phaseName: 'Bottom Row Training' },
      { title: 'Number Row - Right',   subtitle: 'Learn 6 7 8 9 0 keys',      description: 'Master right-hand reaches to the number keys 6, 7, 8, 9, 0.', duration: '11–13 min', difficulty: 'Beginner' as const,     phase: 3, phaseName: 'Bottom Row Training' },
      { title: 'Number Row Mastery',   subtitle: 'Complete 0-9 practice',     description: 'Synthesize all numeric keys with both hands simultaneously.', duration: '12–14 min', difficulty: 'Beginner' as const,     phase: 3, phaseName: 'Bottom Row Training' },
      { title: 'Home Row Words',       subtitle: 'Meaningful word practice',  description: 'Type real words using home row keys.',                duration: '9–10 min',  difficulty: 'Intermediate' as const, phase: 3, phaseName: 'Bottom Row Training' },

      // Phase 4 — Full Keyboard Flow (15-20)
      { title: 'Top Row Words',        subtitle: 'wrote, quite, power...',     description: 'Words using top row keys — type, write, power.',      duration: '6–8 min',   difficulty: 'Intermediate' as const, phase: 4, phaseName: 'Full Keyboard Flow' },
      { title: 'Bottom Row Words',     subtitle: 'move, name, combine...',    description: 'Words using bottom row keys — move, name, combine.',  duration: '9–11 min',  difficulty: 'Intermediate' as const, phase: 4, phaseName: 'Full Keyboard Flow' },
      { title: 'Short Sentences',      subtitle: 'All rows — 15–20 words',    description: 'Short sentences using all keyboard rows.',            duration: '7–9 min',   difficulty: 'Intermediate' as const, phase: 4, phaseName: 'Full Keyboard Flow' },
      { title: 'Numbers Integrated',   subtitle: 'Mixed text and numbers',    description: 'Practice typing sentences that include integrated numbers.', duration: '8–10 min',  difficulty: 'Intermediate' as const, phase: 4, phaseName: 'Full Keyboard Flow' },
      { title: 'Medium Paragraphs',    subtitle: '30–40 words passages',      description: 'Longer paragraphs — 30 to 40 words.',                duration: '15–17 min', difficulty: 'Intermediate' as const, phase: 4, phaseName: 'Full Keyboard Flow' },
      { title: 'Speed Warmup',         subtitle: '50 words — accuracy focus', description: 'A 50-word warm up passage focusing on rhythm and timing.', duration: '10–12 min', difficulty: 'Intermediate' as const, phase: 4, phaseName: 'Full Keyboard Flow' },

      // Phase 5 — Paragraph & Speed Training (21-25)
      { title: 'Easy Passage',         subtitle: '50 words — no pressure',    description: 'Easy 50-word passage — get comfortable with engine.', duration: '8–10 min',  difficulty: 'Intermediate' as const, phase: 5, phaseName: 'Paragraph & Speed Training' },
      { title: 'Medium Passage',       subtitle: '75 words',                  description: 'Medium 75-word passage with varied vocabulary.',      duration: '9–10 min',  difficulty: 'Intermediate' as const, phase: 5, phaseName: 'Paragraph & Speed Training' },
      { title: 'Government Style',     subtitle: 'Official language text',    description: 'Govt-style formal passages — SSC/RRB vocabulary.',    duration: '9–10 min',  difficulty: 'Intermediate' as const, phase: 5, phaseName: 'Paragraph & Speed Training' },
      { title: 'Numbers and Symbols',  subtitle: 'Mixed symbols in paragraphs', description: 'Practice sentences with combined numbers and special punctuation.', duration: '8–10 min',  difficulty: 'Advanced' as const,     phase: 5, phaseName: 'Paragraph & Speed Training' },
      { title: 'Speed Target 30 WPM',  subtitle: '100 words speed milestone', description: 'Aim for 30 WPM speed mark while typing longer paragraphs.', duration: '8–10 min',  difficulty: 'Advanced' as const,     phase: 5, phaseName: 'Paragraph & Speed Training' },

      // Phase 6 — Real Exam Training (26-30)
      { title: 'Accuracy Target 95%',  subtitle: 'Error reduction focus',     description: '100 words — maintain 95%+ accuracy.',                 duration: '10–11 min', difficulty: 'Advanced' as const,     phase: 6, phaseName: 'Real Exam Training' },
      { title: 'Govt Terminology',     subtitle: 'SSC/RRB vocabulary',        description: 'SSC and RRB style passages with official terminology.', duration: '9–10 min', difficulty: 'Advanced' as const,     phase: 6, phaseName: 'Real Exam Training' },
      { title: 'Long Endurance',       subtitle: '150 words passage',         description: 'A 150-word long passage practice to build muscle endurance.', duration: '11–12 min', difficulty: 'Advanced' as const,     phase: 6, phaseName: 'Real Exam Training' },
      { title: 'Full Mock Test',       subtitle: '200 words — timed',         description: '200-word timed mock test — exam simulation.',         duration: '11–12 min', difficulty: 'Advanced' as const,     phase: 6, phaseName: 'Real Exam Training' },
      { title: 'Dynamic Practice Test', subtitle: 'Admin-assigned passages', description: 'Practice with real passages assigned by administrators — new content added regularly.', duration: '15 min',    difficulty: 'Advanced' as const,     phase: 6, phaseName: 'Real Exam Training' }
    ];

    const allLevels: Level[] = rawLevels.map((cfg, idx) => {
      const levelNum = idx + 1;
      const isCompleted = completedSet.has(levelNum);
      // Strictly sequential: Level 1 is unlocked. Level N is unlocked ONLY IF Level N-1 is completed (or SuperAdmin).
      const isUnlocked = levelNum === 1 || completedSet.has(levelNum - 1) || isSuperAdmin;
      const isCurrent = !isCompleted && isUnlocked && (levelNum === 1 || completedSet.has(levelNum - 1));

      return {
        ...cfg,
        id: levelNum,
        isUnlocked,
        isCompleted,
        isCurrent
      };
    });

    setLevels(allLevels);

    setStats({
      totalLevels: 30,
      completedLevels: completedSet.size,
      currentLevel: progressData.currentLevel || (completedSet.size + 1),
      overallProgress: (completedSet.size / 30) * 100,
      totalPracticeTime: progressData.totalPracticeTime || 0,
      currentWPM: progressData.currentWPM || 0,
      bestAccuracy: progressData.bestAccuracy || 0,
      dailyStreak: progressData.dailyStreak || 0
    });
  }, [isPurchased, isSuperAdmin]);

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
      q: 'Where do I claim my official course completion certificate?',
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
                <span>Progress: <strong>{stats.completedLevels}/30</strong> ({stats.overallProgress.toFixed(0)}%)</span>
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
            <div className="course-locked-banner" style={{
              position: 'relative',
              background: 'radial-gradient(900px 240px at 50% -10%, rgba(37, 99, 235, 0.12) 0%, rgba(37, 99, 235, 0) 70%), linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)',
              border: '1px solid #cfdcf3',
              borderTop: 'none',
              borderRadius: '16px',
              padding: '40px 28px 36px 28px',
              textAlign: 'center',
              marginBottom: '32px',
              boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04), 0 16px 32px -20px rgba(15, 23, 42, 0.25)',
              overflow: 'hidden'
            }}>
              {/* Top brand accent bar matching Home page */}
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '4px',
                background: 'linear-gradient(90deg, #1e3a8a 0%, #2563eb 35%, #60a5fa 55%, #2563eb 75%, #1e3a8a 100%)'
              }} />

              {/* Top Pill Badge with Live Indicator Dot */}
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
                marginBottom: '14px',
                padding: '4px 14px',
                fontSize: '11.5px',
                fontWeight: 700,
                letterSpacing: '0.4px',
                textTransform: 'uppercase',
                color: '#1e3a8a',
                background: 'linear-gradient(135deg, rgba(239, 246, 255, 0.95) 0%, rgba(240, 253, 244, 0.85) 100%)',
                border: '1px solid #bfdbfe',
                borderRadius: '999px',
                boxShadow: '0 2px 6px -1px rgba(37, 99, 235, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.9)'
              }}>
                <span style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '50%',
                  background: '#16a34a',
                  boxShadow: '0 0 6px #22c55e'
                }} />
                <span>30-LEVEL INTERACTIVE TOUCH TYPING CURRICULUM</span>
              </div>

              {/* Main Course Heading */}
              <h2 style={{
                fontFamily: "'Montserrat', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
                fontSize: 'clamp(23px, 3.2vw, 32px)',
                fontWeight: 800,
                lineHeight: 1.25,
                color: '#0f172a',
                letterSpacing: '-0.5px',
                margin: '0 0 10px 0'
              }}>
                Complete Touch Typing{' '}
                <span style={{
                  background: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 50%, #1d4ed8 100%)',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  WebkitTextFillColor: 'transparent'
                }}>
                  Online Course
                </span>
              </h2>

              {/* Subtitle Description */}
              <p style={{
                fontSize: '15px',
                lineHeight: 1.6,
                color: '#475569',
                maxWidth: '680px',
                margin: '0 auto 20px auto'
              }}>
                Enroll now to unlock all 30 structured lessons, tactile muscle memory guides, real-time error analysis, and earn your verified Graduation Certificate with lifetime access.
              </p>

              {/* Trust Chips Row matching Home Page */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexWrap: 'wrap',
                gap: '10px',
                marginBottom: '28px'
              }}>
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '4px 12px',
                  fontSize: '12px',
                  fontWeight: 700,
                  color: '#1e3a8a',
                  background: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  borderRadius: '999px'
                }}>
                  <span>🏆 30 Progressive Levels</span>
                </div>
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '4px 12px',
                  fontSize: '12px',
                  fontWeight: 700,
                  color: '#1e3a8a',
                  background: '#eff6ff',
                  border: '1px solid #bfdbfe',
                  borderRadius: '999px'
                }}>
                  <span>⌨️ Muscle Memory Drills</span>
                </div>
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '4px 12px',
                  fontSize: '12px',
                  fontWeight: 700,
                  color: '#1e3a8a',
                  background: '#fef3c7',
                  border: '1px solid #fde68a',
                  borderRadius: '999px'
                }}>
                  <span>🎯 95%+ Accuracy Standard</span>
                </div>
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '4px 12px',
                  fontSize: '12px',
                  fontWeight: 700,
                  color: '#1e3a8a',
                  background: '#faf5ff',
                  border: '1px solid #e9d5ff',
                  borderRadius: '999px'
                }}>
                  <span>📜 Verified Certificate</span>
                </div>
              </div>

              {/* CTA Buttons styled with Home page button system */}
              <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' }}>
                <button 
                  onClick={handleEnrollClick}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    height: '46px',
                    padding: '0 32px',
                    fontSize: '15px',
                    fontWeight: 700,
                    color: '#ffffff',
                    background: 'linear-gradient(180deg, #2a4ba8 0%, #1e3a8a 100%)',
                    border: '1px solid #1a327a',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    boxShadow: '0 2px 4px rgba(15, 23, 42, 0.16), 0 10px 22px -8px rgba(30, 58, 138, 0.75), inset 0 1px 0 rgba(255, 255, 255, 0.25)',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.background = 'linear-gradient(180deg, #2f5fd0 0%, #1d4ed8 100%)';
                    e.currentTarget.style.borderColor = '#1d4ed8';
                    e.currentTarget.style.boxShadow = '0 4px 8px rgba(15, 23, 42, 0.18), 0 16px 28px -8px rgba(29, 78, 216, 0.85)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.background = 'linear-gradient(180deg, #2a4ba8 0%, #1e3a8a 100%)';
                    e.currentTarget.style.borderColor = '#1a327a';
                    e.currentTarget.style.boxShadow = '0 2px 4px rgba(15, 23, 42, 0.16), 0 10px 22px -8px rgba(30, 58, 138, 0.75)';
                  }}
                >
                  <span>{isExpired ? `🔄 Renew • ₹${priceNumeric}` : `⚡ Enroll Now • ₹${priceNumeric} for ${formatAccessPeriod(validityMonths)}`}</span>
                </button>
                
                <button 
                  onClick={() => navigate('/typing-test')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    height: '46px',
                    padding: '0 26px',
                    fontSize: '15px',
                    fontWeight: 700,
                    color: '#1e3a8a',
                    background: 'linear-gradient(180deg, #ffffff 0%, #f6f9ff 100%)',
                    border: '1px solid #93a3b8',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    boxShadow: '0 1px 2px rgba(15, 23, 42, 0.06), inset 0 1px 0 #ffffff',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.borderColor = '#5b86d6';
                    e.currentTarget.style.color = '#1d4ed8';
                    e.currentTarget.style.background = 'linear-gradient(180deg, #f4f8ff 0%, #e8f0ff 100%)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.borderColor = '#93a3b8';
                    e.currentTarget.style.color = '#1e3a8a';
                    e.currentTarget.style.background = 'linear-gradient(180deg, #ffffff 0%, #f6f9ff 100%)';
                  }}
                >
                  <span>Try Free Speed Test</span>
                </button>
              </div>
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
                        {completedCount}/{phaseLevels.length} Completed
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
                <img src={typingPostureImg} alt="Sitting Posture" />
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
                <img src={homeRowHandImg} alt="Home Row Hand Guide" />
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
                <img src={wristPostureImg} alt="Wrist Posture" />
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
                <img src={fingerStretchesImg} alt="Finger Stretches" />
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
              <div className="faq-item" key={index}>
                <div className="faq-item-body">
                  <span className="faq-item-topic">{faq.pill}</span>
                  <h3>{faq.q}</h3>
                  <p className="faq-item-answer">{faq.a}</p>
                </div>
              </div>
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
            <span className="home-support-eyebrow">24/7 HELPDESK</span>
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
