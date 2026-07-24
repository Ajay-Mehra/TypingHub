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
  faKeyboard as faTypingIcon
} from '@fortawesome/free-solid-svg-icons';
import { useCourse } from '../../contexts/CourseContext';
import './CompleteTypingCourse.css';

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

  // Initialize levels from localStorage
  useEffect(() => {
    const savedProgress = localStorage.getItem('completeTypingCourseProgress');
    const progressData = savedProgress ? JSON.parse(savedProgress) : {
      // During development: all levels unlocked by default
      completedLevels: Array.from({ length: 29 }, (_, i) => i + 1), // 1–29 completed → all 30 unlocked
      currentLevel: 1,
      overallProgress: 0,
      totalPracticeTime: 0,
      currentWPM: 0,
      bestAccuracy: 0,
      dailyStreak: 0
    };

    // DEV: ensure all levels are unlocked even if old progress exists
    if (progressData.completedLevels.length < 29) {
      progressData.completedLevels = Array.from({ length: 29 }, (_, i) => i + 1);
    }

    // Define all 30 levels
    const allLevels: Level[] = [
      // Phase 1 — Virtual Keyboard (1-10): Finger placement row by row
      { id: 1,  title: 'Left Hand Home Row',   subtitle: 'A S D F keys',              description: 'Left hand fingers on home row — A S D F.',          duration: '6–7 min',   difficulty: 'Beginner',     phase: 1, phaseName: 'Virtual Keyboard',      isUnlocked: true,                                          isCompleted: progressData.completedLevels.includes(1),  isCurrent: progressData.currentLevel === 1  },
      { id: 2,  title: 'Right Hand Home Row',  subtitle: 'J K L ; keys',              description: 'Right hand fingers on home row — J K L ;.',         duration: '6–7 min',   difficulty: 'Beginner',     phase: 1, phaseName: 'Virtual Keyboard',      isUnlocked: progressData.completedLevels.includes(1),  isCompleted: progressData.completedLevels.includes(2),  isCurrent: progressData.currentLevel === 2  },
      { id: 3,  title: 'Full Home Row',        subtitle: 'Both hands — ASDF JKL;',    description: 'Combine both hands on the home row.',                duration: '8–9 min',   difficulty: 'Beginner',     phase: 1, phaseName: 'Virtual Keyboard',      isUnlocked: progressData.completedLevels.includes(2),  isCompleted: progressData.completedLevels.includes(3),  isCurrent: progressData.currentLevel === 3  },
      { id: 4,  title: 'Top Row Left',         subtitle: 'Q W E R T keys',            description: 'Left hand top row — Q W E R T.',                    duration: '8–10 min',  difficulty: 'Beginner',     phase: 1, phaseName: 'Virtual Keyboard',      isUnlocked: progressData.completedLevels.includes(3),  isCompleted: progressData.completedLevels.includes(4),  isCurrent: progressData.currentLevel === 4  },
      { id: 5,  title: 'Top Row Right',        subtitle: 'Y U I O P keys',            description: 'Right hand top row — Y U I O P.',                   duration: '8–10 min',  difficulty: 'Beginner',     phase: 1, phaseName: 'Virtual Keyboard',      isUnlocked: progressData.completedLevels.includes(4),  isCompleted: progressData.completedLevels.includes(5),  isCurrent: progressData.currentLevel === 5  },
      { id: 6,  title: 'Full Top Row',         subtitle: 'Q to P — complete top row', description: 'Both hands on top row — Q W E R T Y U I O P.',      duration: '7–9 min',   difficulty: 'Beginner',     phase: 1, phaseName: 'Virtual Keyboard',      isUnlocked: progressData.completedLevels.includes(5),  isCompleted: progressData.completedLevels.includes(6),  isCurrent: progressData.currentLevel === 6  },
      { id: 7,  title: 'Bottom Row Left',      subtitle: 'Z X C V B keys',            description: 'Left hand bottom row — Z X C V B.',                 duration: '8–10 min',  difficulty: 'Beginner',     phase: 1, phaseName: 'Virtual Keyboard',      isUnlocked: progressData.completedLevels.includes(6),  isCompleted: progressData.completedLevels.includes(7),  isCurrent: progressData.currentLevel === 7  },
      { id: 8,  title: 'Bottom Row Right',     subtitle: 'N M , . / keys',            description: 'Right hand bottom row — N M , . /.',                duration: '8–10 min',  difficulty: 'Beginner',     phase: 1, phaseName: 'Virtual Keyboard',      isUnlocked: progressData.completedLevels.includes(7),  isCompleted: progressData.completedLevels.includes(8),  isCurrent: progressData.currentLevel === 8  },
      { id: 9,  title: 'Full Bottom Row',      subtitle: 'Z to / — complete bottom',  description: 'Both hands on bottom row — Z X C V B N M , . /.',   duration: '7–9 min',   difficulty: 'Beginner',     phase: 1, phaseName: 'Virtual Keyboard',      isUnlocked: progressData.completedLevels.includes(8),  isCompleted: progressData.completedLevels.includes(9),  isCurrent: progressData.currentLevel === 9  },
      { id: 10, title: 'All Rows Revision',    subtitle: 'Complete keyboard practice', description: 'Mix all rows — home, top and bottom together.',      duration: '14–16 min', difficulty: 'Beginner',     phase: 1, phaseName: 'Virtual Keyboard',      isUnlocked: progressData.completedLevels.includes(9),  isCompleted: progressData.completedLevels.includes(10), isCurrent: progressData.currentLevel === 10 },

      // Phase 2 — Highlighted Passage (11-20): Words, sentences, numbers
      { id: 11, title: 'Capital Letters',      subtitle: 'Shift key practice',        description: 'Practice Shift key for capital letters.',            duration: '11–13 min', difficulty: 'Beginner',     phase: 2, phaseName: 'Highlighted Passage',   isUnlocked: progressData.completedLevels.includes(10), isCompleted: progressData.completedLevels.includes(11), isCurrent: progressData.currentLevel === 11 },
      { id: 12, title: 'Numbers Row',          subtitle: '1 2 3 4 5 6 7 8 9 0',       description: 'Learn number keys and basic symbols.',               duration: '11–13 min', difficulty: 'Beginner',     phase: 2, phaseName: 'Highlighted Passage',   isUnlocked: progressData.completedLevels.includes(11), isCompleted: progressData.completedLevels.includes(12), isCurrent: progressData.currentLevel === 12 },
      { id: 13, title: 'Punctuation',          subtitle: '. , ! ? : ; practice',      description: 'Common punctuation marks — . , ! ? : ;',             duration: '12–14 min', difficulty: 'Beginner',     phase: 2, phaseName: 'Highlighted Passage',   isUnlocked: progressData.completedLevels.includes(12), isCompleted: progressData.completedLevels.includes(13), isCurrent: progressData.currentLevel === 13 },
      { id: 14, title: 'Home Row Words',       subtitle: 'Meaningful word practice',  description: 'Type real words using home row keys.',                duration: '9–10 min',  difficulty: 'Intermediate', phase: 2, phaseName: 'Highlighted Passage',   isUnlocked: progressData.completedLevels.includes(13), isCompleted: progressData.completedLevels.includes(14), isCurrent: progressData.currentLevel === 14 },
      { id: 15, title: 'Top Row Words',        subtitle: 'wrote, quite, power...',     description: 'Words using top row keys — type, write, power.',      duration: '6–8 min',   difficulty: 'Intermediate', phase: 2, phaseName: 'Highlighted Passage',   isUnlocked: progressData.completedLevels.includes(14), isCompleted: progressData.completedLevels.includes(15), isCurrent: progressData.currentLevel === 15 },
      { id: 16, title: 'Bottom Row Words',     subtitle: 'move, name, combine...',    description: 'Words using bottom row keys — move, name, combine.',  duration: '9–11 min',  difficulty: 'Intermediate', phase: 2, phaseName: 'Highlighted Passage',   isUnlocked: progressData.completedLevels.includes(15), isCompleted: progressData.completedLevels.includes(16), isCurrent: progressData.currentLevel === 16 },
      { id: 17, title: 'Short Sentences',      subtitle: 'All rows — 15–20 words',    description: 'Short sentences using all keyboard rows.',            duration: '7–9 min',   difficulty: 'Intermediate', phase: 2, phaseName: 'Highlighted Passage',   isUnlocked: progressData.completedLevels.includes(16), isCompleted: progressData.completedLevels.includes(17), isCurrent: progressData.currentLevel === 17 },
      { id: 18, title: 'Numbers in Sentences', subtitle: 'Mixed text and numbers',    description: 'Type sentences that include numbers.',               duration: '8–10 min',  difficulty: 'Intermediate', phase: 2, phaseName: 'Highlighted Passage',   isUnlocked: progressData.completedLevels.includes(17), isCompleted: progressData.completedLevels.includes(18), isCurrent: progressData.currentLevel === 18 },
      { id: 19, title: 'Medium Paragraphs',    subtitle: '30–40 words passages',      description: 'Longer paragraphs — 30 to 40 words.',                duration: '15–17 min', difficulty: 'Intermediate', phase: 2, phaseName: 'Highlighted Passage',   isUnlocked: progressData.completedLevels.includes(18), isCompleted: progressData.completedLevels.includes(19), isCurrent: progressData.currentLevel === 19 },
      { id: 20, title: 'Speed Challenge',      subtitle: '50 words — accuracy focus', description: '50-word passage — focus on accuracy and rhythm.',     duration: '10–12 min', difficulty: 'Intermediate', phase: 2, phaseName: 'Highlighted Passage',   isUnlocked: progressData.completedLevels.includes(19), isCompleted: progressData.completedLevels.includes(20), isCurrent: progressData.currentLevel === 20 },

      // Phase 3 — Full Typing Engine (21-30): Real exam simulation
      { id: 21, title: 'Easy Passage',         subtitle: '50 words — no pressure',    description: 'Easy 50-word passage — get comfortable with engine.', duration: '8–10 min',  difficulty: 'Intermediate', phase: 3, phaseName: 'Full Typing Engine',    isUnlocked: progressData.completedLevels.includes(20), isCompleted: progressData.completedLevels.includes(21), isCurrent: progressData.currentLevel === 21 },
      { id: 22, title: 'Medium Passage',       subtitle: '75 words',                  description: 'Medium 75-word passage with varied vocabulary.',      duration: '9–10 min',  difficulty: 'Intermediate', phase: 3, phaseName: 'Full Typing Engine',    isUnlocked: progressData.completedLevels.includes(21), isCompleted: progressData.completedLevels.includes(22), isCurrent: progressData.currentLevel === 22 },
      { id: 23, title: 'Government Style',     subtitle: 'Official language text',    description: 'Govt-style formal passages — SSC/RRB vocabulary.',    duration: '9–10 min',  difficulty: 'Intermediate', phase: 3, phaseName: 'Full Typing Engine',    isUnlocked: progressData.completedLevels.includes(22), isCompleted: progressData.completedLevels.includes(23), isCurrent: progressData.currentLevel === 23 },
      { id: 24, title: 'Numbers + Special',    subtitle: 'Mixed content',             description: 'Numbers and special characters in passages.',         duration: '8–10 min',  difficulty: 'Advanced',     phase: 3, phaseName: 'Full Typing Engine',    isUnlocked: progressData.completedLevels.includes(23), isCompleted: progressData.completedLevels.includes(24), isCurrent: progressData.currentLevel === 24 },
      { id: 25, title: 'Speed Target 25 WPM',  subtitle: '100 words',                 description: '100-word passage — target 25 WPM.',                   duration: '8–10 min',  difficulty: 'Advanced',     phase: 3, phaseName: 'Full Typing Engine',    isUnlocked: progressData.completedLevels.includes(24), isCompleted: progressData.completedLevels.includes(25), isCurrent: progressData.currentLevel === 25 },
      { id: 26, title: 'Accuracy Target 95%',  subtitle: 'Error reduction focus',     description: '100 words — maintain 95%+ accuracy.',                 duration: '10–11 min', difficulty: 'Advanced',     phase: 3, phaseName: 'Full Typing Engine',    isUnlocked: progressData.completedLevels.includes(25), isCompleted: progressData.completedLevels.includes(26), isCurrent: progressData.currentLevel === 26 },
      { id: 27, title: 'Govt Terminology',     subtitle: 'SSC/RRB vocabulary',        description: 'SSC and RRB style passages with official terminology.', duration: '9–10 min', difficulty: 'Advanced',     phase: 3, phaseName: 'Full Typing Engine',    isUnlocked: progressData.completedLevels.includes(26), isCompleted: progressData.completedLevels.includes(27), isCurrent: progressData.currentLevel === 27 },
      { id: 28, title: 'Long Passage',         subtitle: '150 words',                 description: '150-word passage — build endurance.',                 duration: '11–12 min', difficulty: 'Advanced',     phase: 3, phaseName: 'Full Typing Engine',    isUnlocked: progressData.completedLevels.includes(27), isCompleted: progressData.completedLevels.includes(28), isCurrent: progressData.currentLevel === 28 },
      { id: 29, title: 'Full Mock Test',       subtitle: '200 words — timed',         description: '200-word timed mock test — exam simulation.',         duration: '11–12 min', difficulty: 'Advanced',     phase: 3, phaseName: 'Full Typing Engine',    isUnlocked: progressData.completedLevels.includes(28), isCompleted: progressData.completedLevels.includes(29), isCurrent: progressData.currentLevel === 29 },
      { id: 30, title: 'Dynamic Practice Test', subtitle: 'Admin-assigned passages', description: 'Practice with real passages assigned by administrators — new content added regularly.', duration: '15 min',    difficulty: 'Advanced',     phase: 3, phaseName: 'Full Typing Engine',    isUnlocked: progressData.completedLevels.includes(29), isCompleted: progressData.completedLevels.includes(30), isCurrent: progressData.currentLevel === 30 },
    ];

    setLevels(allLevels);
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

  // Redirect if course not purchased - Temporarily disabled for testing
  // useEffect(() => {
  //   if (!isPurchased) {
  //     navigate('/user/dashboard');
  //   }
  // }, [isPurchased, navigate]);

  // if (!isPurchased) {
  //   return null; // Will redirect
  // }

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

        
        
        {/* Levels Section */}
        <section className="levels-section">
          <div className="levels-grid">
            {levels.map((level) => (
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
                  <button 
                    className={`level-btn ${level.isCompleted ? 'completed-btn' : level.isCurrent ? 'current-btn' : level.isUnlocked ? 'unlocked-btn' : 'locked-btn'}`}
                    disabled={!level.isUnlocked}
                  >
                    {level.isCompleted ? (
                      <>
                        <FontAwesomeIcon icon={faCheckCircle} />
                        Completed
                      </>
                    ) : level.isCurrent ? (
                      <>
                        <FontAwesomeIcon icon={faPlay} />
                        Continue
                      </>
                    ) : level.isUnlocked ? (
                      <>
                        <FontAwesomeIcon icon={faPlay} />
                        Start
                      </>
                    ) : (
                      <>
                        <FontAwesomeIcon icon={faLock} />
                        Locked
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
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
      </div>
    </>
  );
};

export default CompleteTypingCourse;
