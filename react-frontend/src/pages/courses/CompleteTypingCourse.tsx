import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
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
  faStar as faStarIcon,
  faHandPaper,
  faFingerprint,
  faKeyboard as faTypingIcon,
  faChevronDown,
  faChevronUp,
  faLightbulb,
  faQuestionCircle
} from '@fortawesome/free-solid-svg-icons';
import { useCourse } from '../../contexts/CourseContext';
import { CourseCertificateModal } from '../../components/Certificate/CourseCertificateModal';
import TouchTypingSimulator from '../../components/typing/TouchTypingSimulator';
import typingPostureImg from '../../assets/typing-posture-guide.png';
import fingerStretchesImg from '../../assets/finger-stretches-guide.png';
import wristPostureImg from '../../assets/wrist-posture-guide.png';
import homeRowHandImg from '../../assets/home-row-hand-guide.png';
import './CompleteTypingCourse.css';
import { readJSON } from '../../utils/safeStorage';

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
}

const CompleteTypingCourse: React.FC = () => {
  const navigate = useNavigate();
  const { isCoursePurchased } = useCourse();
  const [levels, setLevels] = useState<Level[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [expandedPhases, setExpandedPhases] = useState<number[]>([1]);
  const [showCourseCertModal, setShowCourseCertModal] = useState(false);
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

  // Check if user has purchased this course
  const isPurchased = isCoursePurchased('complete-typing-course');

  // Define phases
  const phases: Phase[] = [
    {
      id: 1,
      name: 'Home Row Foundation',
      description: 'Master the home row keys and build finger muscle memory',
      levelRange: 'Level 1–6'
    },
    {
      id: 2,
      name: 'Top Row Training',
      description: 'Learn top row keys and develop typing accuracy',
      levelRange: 'Level 7–10'
    },
    {
      id: 3,
      name: 'Bottom Row Training',
      description: 'Complete keyboard coverage with bottom row mastery',
      levelRange: 'Level 11–14'
    },
    {
      id: 4,
      name: 'Full Keyboard Flow',
      description: 'Achieve smooth typing across all keyboard rows',
      levelRange: 'Level 15–20'
    },
    {
      id: 5,
      name: 'Paragraph & Speed Training',
      description: 'Build speed and confidence with longer texts',
      levelRange: 'Level 21–25'
    },
    {
      id: 6,
      name: 'Real Exam Training',
      description: 'Prepare for actual typing exams with realistic tests',
      levelRange: 'Level 26–30'
    }
  ];

  // Dev tools progress helpers
  const handleUnlockAll = () => {
    const progress = {
      completedLevels: Array.from({ length: 30 }, (_, i) => i + 1),
      currentLevel: 30,
      overallProgress: 100,
      totalPracticeTime: 120,
      currentWPM: 45,
      bestAccuracy: 98,
      dailyStreak: 5
    };
    localStorage.setItem('completeTypingCourseProgress', JSON.stringify(progress));
    window.location.reload();
  };

  const handleResetProgress = () => {
    localStorage.removeItem('completeTypingCourseProgress');
    window.location.reload();
  };

  // Initialize levels from localStorage
  useEffect(() => {
    // readJSON never throws: this runs inside a mount effect, and an
    // exception here blanked the entire course page.
    const progressData = readJSON<any>('completeTypingCourseProgress', null) ?? {
      completedLevels: [],
      currentLevel: 1,
      overallProgress: 0,
      totalPracticeTime: 0,
      currentWPM: 0,
      bestAccuracy: 0,
      dailyStreak: 0
    };

    // Define all 30 levels mapped to Phases 1-6
    const allLevels: Level[] = [
      // Phase 1 — Home Row Foundation (1-6)
      { id: 1,  title: 'Left Hand Home Row',   subtitle: 'A S D F keys',              description: 'Left hand fingers on home row — A S D F.',          duration: '6–7 min',   difficulty: 'Beginner',     phase: 1, phaseName: 'Home Row Foundation',  isUnlocked: true,                                          isCompleted: progressData.completedLevels.includes(1),  isCurrent: progressData.currentLevel === 1  },
      { id: 2,  title: 'Right Hand Home Row',  subtitle: 'J K L ; keys',              description: 'Right hand fingers on home row — J K L ;.',         duration: '6–7 min',   difficulty: 'Beginner',     phase: 1, phaseName: 'Home Row Foundation',  isUnlocked: progressData.completedLevels.includes(1) || progressData.completedLevels.includes(2), isCompleted: progressData.completedLevels.includes(2),  isCurrent: progressData.currentLevel === 2  },
      { id: 3,  title: 'Full Home Row',        subtitle: 'Both hands — ASDF JKL;',    description: 'Combine both hands on the home row.',                duration: '8–9 min',   difficulty: 'Beginner',     phase: 1, phaseName: 'Home Row Foundation',  isUnlocked: progressData.completedLevels.includes(2) || progressData.completedLevels.includes(3), isCompleted: progressData.completedLevels.includes(3),  isCurrent: progressData.currentLevel === 3  },
      { id: 4,  title: 'Top Row Left',         subtitle: 'Q W E R T keys',            description: 'Left hand top row — Q W E R T.',                    duration: '8–10 min',  difficulty: 'Beginner',     phase: 1, phaseName: 'Home Row Foundation',  isUnlocked: progressData.completedLevels.includes(3) || progressData.completedLevels.includes(4), isCompleted: progressData.completedLevels.includes(4),  isCurrent: progressData.currentLevel === 4  },
      { id: 5,  title: 'Top Row Right',        subtitle: 'Y U I O P keys',            description: 'Right hand top row — Y U I O P.',                   duration: '8–10 min',  difficulty: 'Beginner',     phase: 1, phaseName: 'Home Row Foundation',  isUnlocked: progressData.completedLevels.includes(4) || progressData.completedLevels.includes(5), isCompleted: progressData.completedLevels.includes(5),  isCurrent: progressData.currentLevel === 5  },
      { id: 6,  title: 'Full Top Row',         subtitle: 'Q to P — complete top row', description: 'Both hands on top row — Q W E R T Y U I O P.',      duration: '7–9 min',   difficulty: 'Beginner',     phase: 1, phaseName: 'Home Row Foundation',  isUnlocked: progressData.completedLevels.includes(5) || progressData.completedLevels.includes(6), isCompleted: progressData.completedLevels.includes(6),  isCurrent: progressData.currentLevel === 6  },
      
      // Phase 2 — Top Row Training (7-10)
      { id: 7,  title: 'Bottom Row Left',      subtitle: 'Z X C V B keys',            description: 'Left hand bottom row — Z X C V B.',                 duration: '8–10 min',  difficulty: 'Beginner',     phase: 2, phaseName: 'Top Row Training',      isUnlocked: progressData.completedLevels.includes(6) || progressData.completedLevels.includes(7), isCompleted: progressData.completedLevels.includes(7),  isCurrent: progressData.currentLevel === 7  },
      { id: 8,  title: 'Bottom Row Right',     subtitle: 'N M , . / keys',            description: 'Right hand bottom row — N M , . /.',                duration: '8–10 min',  difficulty: 'Beginner',     phase: 2, phaseName: 'Top Row Training',      isUnlocked: progressData.completedLevels.includes(7) || progressData.completedLevels.includes(8), isCompleted: progressData.completedLevels.includes(8),  isCurrent: progressData.currentLevel === 8  },
      { id: 9,  title: 'Full Bottom Row',      subtitle: 'Z to / — complete bottom',  description: 'Both hands on bottom row — Z X C V B N M , . /.',   duration: '7–9 min',   difficulty: 'Beginner',     phase: 2, phaseName: 'Top Row Training',      isUnlocked: progressData.completedLevels.includes(8) || progressData.completedLevels.includes(9), isCompleted: progressData.completedLevels.includes(9),  isCurrent: progressData.currentLevel === 9  },
      { id: 10, title: 'All Rows Revision',    subtitle: 'Complete keyboard practice', description: 'Mix all rows — home, top and bottom together.',      duration: '14–16 min', difficulty: 'Beginner',     phase: 2, phaseName: 'Top Row Training',      isUnlocked: progressData.completedLevels.includes(9) || progressData.completedLevels.includes(10), isCompleted: progressData.completedLevels.includes(10), isCurrent: progressData.currentLevel === 10 },

      // Phase 3 — Bottom Row Training (11-14)
      { id: 11, title: 'Number Row - Left',    subtitle: 'Learn 1 2 3 4 5 keys',      description: 'Master left-hand reaches to the number keys 1, 2, 3, 4, 5.', duration: '11–13 min', difficulty: 'Beginner',     phase: 3, phaseName: 'Bottom Row Training',   isUnlocked: progressData.completedLevels.includes(10) || progressData.completedLevels.includes(11), isCompleted: progressData.completedLevels.includes(11), isCurrent: progressData.currentLevel === 11 },
      { id: 12, title: 'Number Row - Right',   subtitle: 'Learn 6 7 8 9 0 keys',      description: 'Master right-hand reaches to the number keys 6, 7, 8, 9, 0.', duration: '11–13 min', difficulty: 'Beginner',     phase: 3, phaseName: 'Bottom Row Training',   isUnlocked: progressData.completedLevels.includes(11) || progressData.completedLevels.includes(12), isCompleted: progressData.completedLevels.includes(12), isCurrent: progressData.currentLevel === 12 },
      { id: 13, title: 'Number Row Mastery',   subtitle: 'Complete 0-9 practice',     description: 'Synthesize all numeric keys with both hands simultaneously.', duration: '12–14 min', difficulty: 'Beginner',     phase: 3, phaseName: 'Bottom Row Training',   isUnlocked: progressData.completedLevels.includes(12) || progressData.completedLevels.includes(13), isCompleted: progressData.completedLevels.includes(13), isCurrent: progressData.currentLevel === 13 },
      { id: 14, title: 'Home Row Words',       subtitle: 'Meaningful word practice',  description: 'Type real words using home row keys.',                duration: '9–10 min',  difficulty: 'Intermediate', phase: 3, phaseName: 'Bottom Row Training',   isUnlocked: progressData.completedLevels.includes(13) || progressData.completedLevels.includes(14), isCompleted: progressData.completedLevels.includes(14), isCurrent: progressData.currentLevel === 14 },

      // Phase 4 — Full Keyboard Flow (15-20)
      { id: 15, title: 'Top Row Words',        subtitle: 'wrote, quite, power...',     description: 'Words using top row keys — type, write, power.',      duration: '6–8 min',   difficulty: 'Intermediate', phase: 4, phaseName: 'Full Keyboard Flow',    isUnlocked: progressData.completedLevels.includes(14) || progressData.completedLevels.includes(15), isCompleted: progressData.completedLevels.includes(15), isCurrent: progressData.currentLevel === 15 },
      { id: 16, title: 'Bottom Row Words',     subtitle: 'move, name, combine...',    description: 'Words using bottom row keys — move, name, combine.',  duration: '9–11 min',  difficulty: 'Intermediate', phase: 4, phaseName: 'Full Keyboard Flow',    isUnlocked: progressData.completedLevels.includes(15) || progressData.completedLevels.includes(16), isCompleted: progressData.completedLevels.includes(16), isCurrent: progressData.currentLevel === 16 },
      { id: 17, title: 'Short Sentences',      subtitle: 'All rows — 15–20 words',    description: 'Short sentences using all keyboard rows.',            duration: '7–9 min',   difficulty: 'Intermediate', phase: 4, phaseName: 'Full Keyboard Flow',    isUnlocked: progressData.completedLevels.includes(16) || progressData.completedLevels.includes(17), isCompleted: progressData.completedLevels.includes(17), isCurrent: progressData.currentLevel === 17 },
      { id: 18, title: 'Numbers Integrated',   subtitle: 'Mixed text and numbers',    description: 'Practice typing sentences that include integrated numbers.', duration: '8–10 min',  difficulty: 'Intermediate', phase: 4, phaseName: 'Full Keyboard Flow',    isUnlocked: progressData.completedLevels.includes(17) || progressData.completedLevels.includes(18), isCompleted: progressData.completedLevels.includes(18), isCurrent: progressData.currentLevel === 18 },
      { id: 19, title: 'Medium Paragraphs',    subtitle: '30–40 words passages',      description: 'Longer paragraphs — 30 to 40 words.',                duration: '15–17 min', difficulty: 'Intermediate', phase: 4, phaseName: 'Full Keyboard Flow',    isUnlocked: progressData.completedLevels.includes(18) || progressData.completedLevels.includes(19), isCompleted: progressData.completedLevels.includes(19), isCurrent: progressData.currentLevel === 19 },
      { id: 20, title: 'Speed Warmup',         subtitle: '50 words — accuracy focus', description: 'A 50-word warm up passage focusing on rhythm and timing.', duration: '10–12 min', difficulty: 'Intermediate', phase: 4, phaseName: 'Full Keyboard Flow',    isUnlocked: progressData.completedLevels.includes(19) || progressData.completedLevels.includes(20), isCompleted: progressData.completedLevels.includes(20), isCurrent: progressData.currentLevel === 20 },

      // Phase 5 — Paragraph & Speed Training (21-25)
      { id: 21, title: 'Easy Passage',         subtitle: '50 words — no pressure',    description: 'Easy 50-word passage — get comfortable with engine.', duration: '8–10 min',  difficulty: 'Intermediate', phase: 5, phaseName: 'Paragraph & Speed Training', isUnlocked: progressData.completedLevels.includes(20) || progressData.completedLevels.includes(21), isCompleted: progressData.completedLevels.includes(21), isCurrent: progressData.currentLevel === 21 },
      { id: 22, title: 'Medium Passage',       subtitle: '75 words',                  description: 'Medium 75-word passage with varied vocabulary.',      duration: '9–10 min',  difficulty: 'Intermediate', phase: 5, phaseName: 'Paragraph & Speed Training', isUnlocked: progressData.completedLevels.includes(21) || progressData.completedLevels.includes(22), isCompleted: progressData.completedLevels.includes(22), isCurrent: progressData.currentLevel === 22 },
      { id: 23, title: 'Government Style',     subtitle: 'Official language text',    description: 'Govt-style formal passages — SSC/RRB vocabulary.',    duration: '9–10 min',  difficulty: 'Intermediate', phase: 5, phaseName: 'Paragraph & Speed Training', isUnlocked: progressData.completedLevels.includes(22) || progressData.completedLevels.includes(23), isCompleted: progressData.completedLevels.includes(23), isCurrent: progressData.currentLevel === 23 },
      { id: 24, title: 'Numbers and Symbols',  subtitle: 'Mixed symbols in paragraphs', description: 'Practice sentences with combined numbers and special punctuation.', duration: '8–10 min',  difficulty: 'Advanced',     phase: 5, phaseName: 'Paragraph & Speed Training', isUnlocked: progressData.completedLevels.includes(23) || progressData.completedLevels.includes(24), isCompleted: progressData.completedLevels.includes(24), isCurrent: progressData.currentLevel === 24 },
      { id: 25, title: 'Speed Target 30 WPM',  subtitle: '100 words speed milestone', description: 'Aim for 30 WPM speed mark while typing longer paragraphs.', duration: '8–10 min',  difficulty: 'Advanced',     phase: 5, phaseName: 'Paragraph & Speed Training', isUnlocked: progressData.completedLevels.includes(24) || progressData.completedLevels.includes(25), isCompleted: progressData.completedLevels.includes(25), isCurrent: progressData.currentLevel === 25 },

      // Phase 6 — Real Exam Training (26-30)
      { id: 26, title: 'Accuracy Target 95%',  subtitle: 'Error reduction focus',     description: '100 words — maintain 95%+ accuracy.',                 duration: '10–11 min', difficulty: 'Advanced',     phase: 6, phaseName: 'Real Exam Training',    isUnlocked: progressData.completedLevels.includes(25) || progressData.completedLevels.includes(26), isCompleted: progressData.completedLevels.includes(26), isCurrent: progressData.currentLevel === 26 },
      { id: 27, title: 'Govt Terminology',     subtitle: 'SSC/RRB vocabulary',        description: 'SSC and RRB style passages with official terminology.', duration: '9–10 min', difficulty: 'Advanced',     phase: 6, phaseName: 'Real Exam Training',    isUnlocked: progressData.completedLevels.includes(26) || progressData.completedLevels.includes(27), isCompleted: progressData.completedLevels.includes(27), isCurrent: progressData.currentLevel === 27 },
      { id: 28, title: 'Long Endurance',       subtitle: '150 words passage',         description: 'A 150-word long passage practice to build muscle endurance.', duration: '11–12 min', difficulty: 'Advanced',     phase: 6, phaseName: 'Real Exam Training',    isUnlocked: progressData.completedLevels.includes(27) || progressData.completedLevels.includes(28), isCompleted: progressData.completedLevels.includes(28), isCurrent: progressData.currentLevel === 28 },
      { id: 29, title: 'Full Mock Test',       subtitle: '200 words — timed',         description: '200-word timed mock test — exam simulation.',         duration: '11–12 min', difficulty: 'Advanced',     phase: 6, phaseName: 'Real Exam Training',    isUnlocked: progressData.completedLevels.includes(28) || progressData.completedLevels.includes(29), isCompleted: progressData.completedLevels.includes(29), isCurrent: progressData.currentLevel === 29 },
      { id: 30, title: 'Dynamic Practice Test', subtitle: 'Admin-assigned passages', description: 'Practice with real passages assigned by administrators — new content added regularly.', duration: '15 min',    difficulty: 'Advanced',     phase: 6, phaseName: 'Real Exam Training',    isUnlocked: progressData.completedLevels.includes(29) || progressData.completedLevels.includes(30), isCompleted: progressData.completedLevels.includes(30), isCurrent: progressData.currentLevel === 30 },
    ];

    setLevels(allLevels);

    // Expand the active phase accordion automatically by default
    const activeLevel = allLevels.find(l => l.isCurrent);
    if (activeLevel) {
      setExpandedPhases([activeLevel.phase]);
    }

    setStats({
      totalLevels: 30,
      completedLevels: progressData.completedLevels.length,
      currentLevel: progressData.currentLevel,
      overallProgress: (progressData.completedLevels.length / 30) * 100,
      totalPracticeTime: progressData.totalPracticeTime || 0,
      currentWPM: progressData.currentWPM || 0,
      bestAccuracy: progressData.bestAccuracy || 0,
      dailyStreak: progressData.dailyStreak || 0
    });
  }, [isPurchased]);

  // Handle level click
  const handleLevelClick = (level: Level) => {
    if (level.isUnlocked) {
      navigate(`/courses/complete-typing-course/level/${level.id}`);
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
    if (searchTerm) {
      filtered = filtered.filter(level => 
        level.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        level.subtitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        level.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply difficulty filter
    if (activeFilter !== 'All') {
      if (activeFilter === 'Completed') {
        filtered = filtered.filter(level => level.isCompleted);
      } else {
        filtered = filtered.filter(level => level.difficulty === activeFilter);
      }
    }

    return filtered;
  }, [levels, searchTerm, activeFilter]);

  // Redirect if course not purchased
  useEffect(() => {
    if (!isPurchased) {
      navigate('/user/dashboard');
    }
  }, [isPurchased, navigate]);

  if (!isPurchased) {
    return null; // Will redirect
  }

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

      <div className="complete-typing-course">
        {/* Header Section */}
        <header className="course-header">
          <div className="header-content">

            <h1 className="hero-title">Master Touch Typing - From Beginner to Expert</h1>

            <p className="subtitle">
              Transform your typing skills with our comprehensive 30-level program. Build speed, accuracy, and confidence to become a typing professional.
            </p>

            {/* Premium Compact Stats Bar */}
            <div className="course-stats-bar">
              <div className="trust-chip single-stats-pill">
                <div className="stat-segment">
                  <FontAwesomeIcon icon={faChartLine} style={{ color: '#2563eb' }} />
                  <span>Progress: {stats.overallProgress.toFixed(0)}%</span>
                </div>
                <div className="stat-pill-divider"></div>
                <div className="stat-segment">
                  <FontAwesomeIcon icon={faRocket} style={{ color: '#10b981' }} />
                  <span>Speed: {stats.currentWPM} WPM</span>
                </div>
                <div className="stat-pill-divider"></div>
                <div className="stat-segment">
                  <FontAwesomeIcon icon={faCheckCircle} style={{ color: '#f59e0b' }} />
                  <span>Accuracy: {stats.bestAccuracy}%</span>
                </div>
                <div className="stat-pill-divider"></div>
                <div className="stat-segment">
                  <FontAwesomeIcon icon={faClock} style={{ color: '#7c3aed' }} />
                  <span>Practice: {stats.totalPracticeTime} Min</span>
                </div>
              </div>
            </div>

            {/* Trust Chips Row matching home page */}
            <div className="course-trust-chips">
              <div className="trust-chip"><FontAwesomeIcon icon={faTrophy} /> 30 Interactive Levels</div>
              <div className="trust-chip"><FontAwesomeIcon icon={faBullseye} /> Speed &amp; Accuracy Focus</div>
              <div className="trust-chip"><FontAwesomeIcon icon={faMedal} /> Verified Certification</div>
            </div>
          </div>
        </header>

        {/* Levels & Controls Section */}
        <section className="levels-section" style={{ margin: '24px auto 0', boxSizing: 'border-box' }}>

          {/* 🎓 Prominent Graduation & Certificate Claim Banner */}
          {(stats.overallProgress >= 100 || stats.completedLevels >= 30) && (
            <div style={{
              background: 'linear-gradient(135deg, #0a192f 0%, #1e3a8a 100%)',
              borderRadius: '12px',
              padding: '24px 28px',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '16px',
              marginBottom: '24px',
              boxShadow: '0 8px 24px rgba(10, 25, 47, 0.15)',
              border: '1px solid #c5a059'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  background: 'rgba(197, 160, 89, 0.2)',
                  border: '2px solid #c5a059',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '26px',
                  color: '#c5a059',
                  flexShrink: 0
                }}>
                  <FontAwesomeIcon icon={faAward} />
                </div>
                <div>
                  <h2 style={{ color: '#ffffff', margin: 0, fontSize: '20px', fontWeight: 800 }}>
                    Official Course Certificate Ready to Download
                  </h2>
                  <p style={{ margin: '4px 0 0 0', color: '#cbd5e1', fontSize: '13.5px' }}>
                    You have mastered touch typing. Generate and download your official, verified graduation certificate.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowCourseCertModal(true)}
                style={{
                  background: 'linear-gradient(135deg, #c5a059 0%, #dfba73 100%)',
                  color: '#0a192f',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '13px 24px',
                  fontSize: '14.5px',
                  fontWeight: 700,
                  fontFamily: "'Roboto Serif', 'Georgia', serif",
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 14px rgba(197, 160, 89, 0.4)',
                  transition: 'transform 0.15s ease'
                }}
              >
                <FontAwesomeIcon icon={faGraduationCap} />
                Claim / Download Certificate ➔
              </button>
            </div>
          )}

          {/* Search & Filter Controls Bar (Enclosed inside Levels Card) */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', background: '#ffffff', padding: '14px 20px', borderRadius: '12px', border: '1px solid #cbd5e1', boxShadow: '0 2px 8px rgba(0,0,0,0.03)', marginBottom: '20px' }}>
            
            {/* Search Input */}
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', flex: 1, minWidth: '280px' }}>
              <FontAwesomeIcon icon={faSearch} style={{ position: 'absolute', left: '14px', color: '#94a3b8' }} />
              <input 
                type="text" 
                placeholder="Search levels (e.g. Home row, Left hand)..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ 
                  width: '100%', 
                  padding: '9px 16px 9px 38px', 
                  borderRadius: '8px', 
                  border: '1px solid #cbd5e1', 
                  fontSize: '13.5px', 
                  color: '#1e293b', 
                  outline: 'none',
                  fontFamily: 'inherit'
                }}
              />
            </div>

            {/* Filter Tabs */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {['All', 'Beginner', 'Intermediate', 'Advanced', 'Completed'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveFilter(tab)}
                  style={{
                    padding: '7px 14px',
                    borderRadius: '8px',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    border: '1px solid',
                    borderColor: activeFilter === tab ? '#2563eb' : '#cbd5e1',
                    background: activeFilter === tab ? '#2563eb' : '#ffffff',
                    color: activeFilter === tab ? '#ffffff' : '#475569',
                    fontFamily: 'inherit',
                    transition: 'all 0.15s ease'
                  }}
                >
                  {tab}
                </button>
              ))}
            </div>
            
            {/* Dev Mode Action Pills */}
            <div style={{ display: 'flex', gap: '8px' }}>
              <button 
                onClick={handleUnlockAll}
                title="Unlock all levels for preview and testing"
                style={{ fontSize: '11px', background: '#eff6ff', border: '1px dashed #bfdbfe', color: '#2563eb', padding: '6px 10px', borderRadius: '6px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
              >
                🔓 Unlock All
              </button>
              <button 
                onClick={handleResetProgress}
                title="Reset completion stats back to level 1"
                style={{ fontSize: '11px', background: '#fef2f2', border: '1px dashed #fca5a5', color: '#dc2626', padding: '6px 10px', borderRadius: '6px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
              >
                🔄 Reset
              </button>
            </div>
          </div>
          {phases.map((phase) => {
            // Get levels in this phase
            const phaseLevels = filteredLevels.filter(lvl => lvl.phase === phase.id);
            if (phaseLevels.length === 0) return null;
            
            const isExpanded = expandedPhases.includes(phase.id);
            
            return (
              <div key={phase.id} className="phase-accordion-group" style={{ marginBottom: '20px', background: '#ffffff', borderRadius: '12px', border: '1px solid #cbd5e1', overflow: 'hidden', boxShadow: '0 2px 6px rgba(0,0,0,0.02)' }}>
                {/* Accordion Header */}
                <div 
                  onClick={() => togglePhase(phase.id)}
                  style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center', 
                    background: '#f8fafc', 
                    padding: '14px 20px', 
                    cursor: 'pointer',
                    borderBottom: isExpanded ? '1px solid #cbd5e1' : 'none',
                    userSelect: 'none',
                    transition: 'background 0.2s'
                  }}
                  className="phase-accordion-header"
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '10px', fontWeight: 800, background: '#2563eb', color: '#fff', padding: '3px 8px', borderRadius: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Phase {phase.id}</span>
                    <strong style={{ fontSize: '16px', color: '#0f172a', fontFamily: 'Roboto Serif, serif' }}>{phase.name}</strong>
                    <span style={{ fontSize: '12.5px', color: '#64748b', fontWeight: 600 }}>({phase.levelRange})</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <span style={{ fontSize: '12.5px', color: '#64748b', fontStyle: 'italic' }}>{phase.description}</span>
                    <FontAwesomeIcon icon={isExpanded ? faChevronUp : faChevronDown} style={{ color: '#64748b', fontSize: '14px' }} />
                  </div>
                </div>
                
                {/* Accordion Content */}
                {isExpanded && (
                  <div style={{ padding: '20px' }}>
                    <div className="levels-grid">
                      {phaseLevels.map((level) => (
                        <div 
                          key={level.id}
                          className={`level-card ${level.isCompleted ? 'completed' : level.isCurrent ? 'current' : level.isUnlocked ? 'unlocked' : 'locked'}`}
                          onClick={() => handleLevelClick(level)}
                        >
                          <div className="level-header">
                            <div className="level-number">
                              {level.isCompleted ? (
                                <FontAwesomeIcon icon={faCheckCircle} className="completed-icon" />
                              ) : level.isUnlocked ? (
                                <FontAwesomeIcon icon={faUnlock} className="unlocked-icon" />
                              ) : (
                                <FontAwesomeIcon icon={faLock} className="locked-icon" />
                              )}
                              <span className="level-id">Level {level.id}</span>
                            </div>
                            <div className="difficulty-badge">
                              <span className={`difficulty-tag ${level.difficulty.toLowerCase()}`}>
                                {level.difficulty}
                              </span>
                            </div>
                          </div>
                          
                          <div className="level-content">
                            <h3 className="level-title">{level.title}</h3>
                            <p className="level-subtitle">{level.subtitle}</p>
                            <p className="level-description">{level.description}</p>
                          </div>
                          
                          <div className="level-footer">
                            <div className="level-timing">
                              <FontAwesomeIcon icon={faClock} className="timing-icon" />
                              <span className="timing-text">{level.duration}</span>
                            </div>
                            <div 
                              className={`level-btn-badge ${level.isCompleted ? 'completed-btn' : level.isCurrent ? 'current-btn' : level.isUnlocked ? 'unlocked-btn' : 'locked-btn'}`}
                            >
                              {level.isCompleted ? (
                                <>
                                  <FontAwesomeIcon icon={faCheckCircle} /> Completed
                                </>
                              ) : level.isCurrent ? (
                                <>
                                  <FontAwesomeIcon icon={faPlay} /> Continue
                                </>
                              ) : level.isUnlocked ? (
                                <>
                                  <FontAwesomeIcon icon={faPlay} /> Start
                                </>
                              ) : (
                                <>
                                  <FontAwesomeIcon icon={faLock} /> Locked
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </section>

        {/* ── Simulator & Ergonomics Guide Section (Merged) ── */}
        <section className="course-ergonomics-section" style={{ marginTop: '24px', boxSizing: 'border-box' }}>
          {/* Simulator Component */}
          <TouchTypingSimulator />

          {/* Divider */}
          <div style={{ borderTop: '1px solid rgba(226, 232, 240, 0.8)', margin: '30px 0 24px 0' }} />

          <div className="section-header-centered">
            <h2 className="section-title-accent">Proper Hand Position & Ergonomics Guide</h2>
            <p className="section-subtitle-accent">Maintain the right posture and finger alignment to maximize typing speed and avoid long-term fatigue.</p>
          </div>
          
          <div className="ergonomics-grid">
            <div className="ergo-card">
              <h4>1. Ideal Sitting Posture</h4>
              <div className="ergo-img-wrapper">
                <img src={typingPostureImg} alt="Sitting Posture" />
              </div>
              <ul>
                <li>Keep your back straight and shoulders relaxed.</li>
                <li>Maintain a 90-degree bend at your elbows.</li>
                <li>Position the screen at your eye level to prevent neck strain.</li>
              </ul>
            </div>

            <div className="ergo-card">
              <h4>2. Wrist Placement</h4>
              <div className="ergo-img-wrapper">
                <img src={wristPostureImg} alt="Wrist Placement" />
              </div>
              <ul>
                <li>Keep your wrists suspended and floating while typing.</li>
                <li>Avoid resting wrists on the desk or keyboard edges.</li>
                <li>This floats fingers naturally and prevents Carpal Tunnel Syndrome.</li>
              </ul>
            </div>

            <div className="ergo-card">
              <h4>3. Home Row Alignment</h4>
              <div className="ergo-img-wrapper">
                <img src={homeRowHandImg} alt="Home Row Alignment" />
              </div>
              <ul>
                <li>Place your left fingers on A-S-D-F and right fingers on J-K-L-;.</li>
                <li>Use physical bumps on <strong>F</strong> and <strong>J</strong> keys as anchor references.</li>
                <li>Always return your fingers to the home row after striking other keys.</li>
              </ul>
            </div>

            <div className="ergo-card">
              <h4>4. Vertical Stretch Zones</h4>
              <div className="ergo-img-wrapper">
                <img src={fingerStretchesImg} alt="Finger Stretch Zones" />
              </div>
              <ul>
                <li>Each finger strikes keys in its dedicated vertical column.</li>
                <li>Extend fingers upward for the top/number row and curl downward for the bottom row.</li>
                <li>Never cross fingers over to another finger's zone.</li>
              </ul>
            </div>
          </div>
        </section>

        {/* ── Phase Stepper / Course Roadmap ── */}
        <section className="course-phases-timeline">
          <div className="section-header-centered">
            <h2 className="section-title-accent">Complete Typing Phase-wise Roadmap</h2>
            <p className="section-subtitle-accent">Your step-by-step progress guide from absolute beginner keys to professional speed mock levels.</p>
          </div>

          <div className="phases-timeline">
            {phases.map((phase) => (
              <div key={phase.id} className="timeline-phase-card">
                <div className="phase-badge">Phase {phase.id}</div>
                <div className="phase-details">
                  <h4>{phase.name}</h4>
                  <span className="phase-range">{phase.levelRange}</span>
                  <p>{phase.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── FAQ Section (Home Page FAQ Clean Grid Style) ── */}
        <section className="faq-section-clean">
          <h2 className="home-section-heading">
            <FontAwesomeIcon icon={faQuestionCircle} className="home-section-icon" style={{ color: '#2563eb' }} />
            Frequently Asked Questions
          </h2>
          <p className="home-section-subtext">Find quick answers to common queries about touch typing, practice routines, and evaluation metrics</p>
          
          <div className="faq-grid-clean">
            <div className="faq-card-clean">
              <div className="faq-card-header">
                <span className="faq-pill">Touch Typing</span>
                <h3>What is touch typing and why should I learn it?</h3>
              </div>
              <p className="faq-answer-clean">
                Touch typing is typing without looking at the keyboard. It relies on finger muscle memory. Learning it helps you double your typing speed, reduce errors, and focus completely on the screen content rather than search-and-peck key searching.
              </p>
            </div>

            <div className="faq-card-clean">
              <div className="faq-card-header">
                <span className="faq-pill">Accuracy</span>
                <h3>Why is accuracy more important than speed at the beginning?</h3>
              </div>
              <p className="faq-answer-clean">
                Speed comes naturally as muscle memory is established. If you type fast with incorrect finger paths, you will form wrong habits that are very difficult to break. Correcting errors requires double key strokes (Backspace + Correct Key), which drops WPM. Aim for 95%+ accuracy first.
              </p>
            </div>

            <div className="faq-card-clean">
              <div className="faq-card-header">
                <span className="faq-pill">Technique</span>
                <h3>How can I stop looking at the keyboard?</h3>
              </div>
              <p className="faq-answer-clean">
                Use the physical tactile bumps on the F and J keys to anchor your index fingers. If you get lost, slide your fingers back to feel those bumps. Trust the on-screen simulator and finger guidelines instead of glancing down.
              </p>
            </div>

            <div className="faq-card-clean">
              <div className="faq-card-header">
                <span className="faq-pill">Routine</span>
                <h3>How much should I practice every day?</h3>
              </div>
              <p className="faq-answer-clean">
                Consistency is key. Practicing for 20 to 30 minutes every single day is far more effective than typing for 3 hours once a week. Muscle memory is consolidated during rest, so short daily sessions yield the fastest results.
              </p>
            </div>

            <div className="faq-card-clean">
              <div className="faq-card-header">
                <span className="faq-pill">Calculation</span>
                <h3>How are typing speeds (WPM) calculated?</h3>
              </div>
              <p className="faq-answer-clean">
                One standard word is defined as 5 key strokes (including spaces). Gross WPM is calculated as (Total Characters / 5) / Time (Minutes). Net WPM is calculated by subtracting uncorrected errors from gross words.
              </p>
            </div>
          </div>
        </section>

        {/* Motivational Banner */}
        <section className="motivational-banner">
          <div className="banner-content">
            <FontAwesomeIcon icon={faTrophy} className="banner-icon" />
            <h2>Master Touch Typing</h2>
            <p>
              Complete all 30 levels to master touch typing and unlock real exam practice. 
              Your journey to becoming a typing expert starts here!
            </p>
            <div className="banner-progress">
              <div className="mini-progress-bar">
                <div className="mini-progress-fill" style={{ width: `${stats.overallProgress}%` }}></div>
              </div>
              <span>{stats.completedLevels}/30 levels completed</span>
            </div>
          </div>
        </section>

        {/* ── Official Course Completion Certificate Modal ── */}
        <CourseCertificateModal
          isOpen={showCourseCertModal}
          onClose={() => setShowCourseCertModal(false)}
          courseData={{
            courseId: 'complete-typing-course',
            courseName: 'Complete Touch Typing Course',
            totalModules: 30,
            typingSpeed: stats.currentWPM || 35,
            accuracy: stats.bestAccuracy || 98
          }}
        />

      </div>
    </>
  );
};

export default CompleteTypingCourse;
