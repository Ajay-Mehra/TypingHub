import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faTrophy, faRotateLeft, faArrowRight, faClock } from '@fortawesome/free-solid-svg-icons';
import KeyboardFingerChart from '../../components/typing/KeyboardFingerChart';
import TypingEngine from '../../components/common/TypingEngine';
import { API_CONFIG } from '../../config/api';
import './CompleteTypingCourseLevel.css';

interface LevelData {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  duration: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  phase: number;
  phaseName: string;
  targetWPM?: number;
  targetAccuracy?: number;
  practiceText?: string[];
  practice?: string[];
  allowedKeys?: string[];
  isDynamic?: boolean;
}

interface Passage {
  _id: string;
  title: string;
  content: string;
  testTypes?: string[];
}

const CompleteTypingCourseLevel: React.FC = () => {
  const { levelId } = useParams<{ levelId: string }>();
  const navigate = useNavigate();
  const levelNumber = parseInt(levelId || '1');
  
  const [levelData, setLevelData] = useState<LevelData | null>(null);
  const [typedText, setTypedText] = useState('');
  const [currentCharIndex, setCurrentCharIndex] = useState(0);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [errors, setErrors] = useState(0);
  const [totalChars, setTotalChars] = useState(0);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [endTime, setEndTime] = useState<number | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [charStatus, setCharStatus] = useState<{[key: number]: 'correct' | 'wrong' | 'pending'}>({});
  const [textOffset, setTextOffset] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const textContainerRef = useRef<HTMLDivElement>(null);
  const currentCharRef = useRef<HTMLSpanElement>(null);

  // Helper function to parse duration string to seconds
  const parseDuration = (duration: string): number => {
    if (!duration) return 600; // Default 10 minutes
    
    // Handle range format: "5-7 min" → average = 6 min
    if (duration.includes('-')) {
      const parts = duration.split('-');
      const min1 = parseInt(parts[0].trim());
      const min2 = parseInt(parts[1].replace('min', '').trim());
      const avgMinutes = Math.round((min1 + min2) / 2);
      return avgMinutes * 60;
    } else {
      // Handle fixed format: "15 min" → 15 min
      const minutes = parseInt(duration.replace('min', '').trim());
      return minutes * 60;
    }
  };

  const loadLevelData = async (id: number) => {
    try {
      // Import the JSON file dynamically
      const levelModule = await import(`../../data/levels/level${id}.json`);
      const data = levelModule.default || levelModule;
      
      // Check if this is Level 30 (dynamic passage level)
      if (id === 30 && data.isDynamic) {
        // Fetch passages from API for Level 30
        await fetchDynamicPassages(data);
      } else {
        // Transform the JSON data to match our interface
        const transformedData = {
          ...data,
          id: data.level || id,
          subtitle: `Practice ${data.title}`,
          description: data.description || `Master ${data.title} with ${data.duration} of focused practice`,
          phase: Math.ceil(id / 5),
          phaseName: `Phase ${Math.ceil(id / 5)}`,
          practice: data.practice || []
        };
        
        setLevelData(transformedData);
        
        // Set initial practice text and show finger guide for early levels
        if (data.practice && data.practice.length > 0) {
          setCurrentWordIndex(0);
          setCurrentCharIndex(0);
          setCharStatus({});
        }
      }
    } catch (error) {
      console.error('Failed to load level data:', error);
      // Fallback to old method
      const fallbackData = {
        id,
        title: `Level ${id} Title`,
        subtitle: `Subtitle for Level ${id}`,
        description: `This is a description for Level ${id}`,
        duration: `${10 + Math.floor(Math.random() * 10)}–${20 + Math.floor(Math.random() * 10)} min`,
        difficulty: id <= 10 ? 'Beginner' as const : id <= 20 ? 'Intermediate' as const : 'Advanced' as const,
        phase: Math.ceil(id / 5),
        phaseName: `Phase ${Math.ceil(id / 5)}`,
        targetWPM: 15 + (id * 2),
        targetAccuracy: 90,
        practice: [
          'Type this text to practice your typing skills. Focus on accuracy and proper finger placement.',
          'Practice makes perfect. Keep your fingers on the home row and type without looking.',
          'The quick brown fox jumps over the lazy dog. This pangram helps practice all letters.'
        ],
        allowedKeys: ['all']
      };
      setLevelData(fallbackData);
    }
  };

  const fetchDynamicPassages = async (baseData: any) => {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/passages/test/Complete Typing Course`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch passages');
      }
      
      const passages: Passage[] = await response.json();
      
      if (!passages || passages.length === 0) {
        // No passages assigned yet - show message
        const transformedData = {
          ...baseData,
          id: 30,
          subtitle: `Practice ${baseData.title}`,
          description: 'No passages assigned yet. Please contact administrator.',
          phase: 6,
          phaseName: 'Phase 6',
          practice: ['No passages have been assigned to Level 30 yet. Please contact your administrator to assign passages for practice.']
        };
        setLevelData(transformedData);
        return;
      }
      
      // Randomly select one passage for variety
      const randomPassage = passages[Math.floor(Math.random() * passages.length)];
      
      // Transform the dynamic data
      const transformedData = {
        ...baseData,
        id: 30,
        subtitle: `Practice ${randomPassage.title}`,
        description: baseData.description || `Dynamic typing practice with admin-assigned content`,
        phase: 6,
        phaseName: 'Phase 6',
        practice: [randomPassage.content]
      };
      
      setLevelData(transformedData);
      setCurrentWordIndex(0);
      setCurrentCharIndex(0);
      setCharStatus({});
      
    } catch (error) {
      console.error('Error fetching dynamic passages:', error);
      
      // Fallback message
      const transformedData = {
        ...baseData,
        id: 30,
        subtitle: `Practice ${baseData.title}`,
        description: 'Error loading passages. Please try again.',
        phase: 6,
        phaseName: 'Phase 6',
        practice: ['Unable to load passages at this time. Please refresh the page or contact administrator.']
      };
      setLevelData(transformedData);
    }
  };

  useEffect(() => {
    loadLevelData(levelNumber);
  }, [levelNumber]);

  useEffect(() => {
    // Auto-focus textarea
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  }, []);


  const handleBackToCourse = () => {
    navigate('/courses/complete-typing-course');
  };

  const updateTypedText = (newTypedText: string) => {
    setTypedText(newTypedText);

    if (!startTime && newTypedText.length > 0) {
      setStartTime(Date.now());
    }

    if (levelData?.practice && levelData.practice.length > 0) {
      const fullPracticeText = levelData.practice.join(' ');
      const newCharStatus: {[key: number]: 'correct' | 'wrong' | 'pending'} = {};

      for (let i = 0; i < fullPracticeText.length; i++) {
        if (i < newTypedText.length) {
          newCharStatus[i] = newTypedText[i] === fullPracticeText[i] ? 'correct' : 'wrong';
        } else {
          newCharStatus[i] = 'pending';
        }
      }

      const wrongCount = Object.values(newCharStatus).filter(status => status === 'wrong').length;
      setCharStatus(newCharStatus);
      setErrors(wrongCount);
      setCurrentCharIndex(newTypedText.length);
      setTotalChars(newTypedText.length);

      if (newTypedText === fullPracticeText) {
        setIsCompleted(true);
        setEndTime(Date.now());
      }
    }
  };

  const handleTypingChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (!isRunning || isPaused) return;
    updateTypedText(e.target.value);
  };

  const getKeyIdForCharacter = (char: string): string | null => {
    const normalized = char.toLowerCase();
    const keyMap: { [key: string]: string } = {
      'a': 'a', 'b': 'b', 'c': 'c', 'd': 'd', 'e': 'e', 'f': 'f', 'g': 'g', 'h': 'h', 'i': 'i', 'j': 'j', 'k': 'k', 'l': 'l', 'm': 'm', 'n': 'n', 'o': 'o', 'p': 'p', 'q': 'q', 'r': 'r', 's': 's', 't': 't', 'u': 'u', 'v': 'v', 'w': 'w', 'x': 'x', 'y': 'y', 'z': 'z',
      '1': '1', '2': '2', '3': '3', '4': '4', '5': '5', '6': '6', '7': '7', '8': '8', '9': '9', '0': '0',
      ' ': ' ', '!': '1', '@': '2', '#': '3', '$': '4', '%': '5', '^': '6', '&': '7', '*': '8', '(':'9', ')':'0',
      '-': 'minus', '=': 'equals', '[': 'bracket-left', ']': 'bracket-right', '\\': 'backslash',
      ';': 'semicolon', "'": 'quote', ',': 'comma', '.': 'period', '/': 'slash', '`': 'backtick',
      '"': 'quote', ':': 'semicolon', '+': 'equals', '?': 'slash', '_': 'minus', '{': 'bracket-left', '}': 'bracket-right', '|': 'backslash', '~': 'backtick', '<': 'comma', '>': 'period'
    };

    return keyMap[normalized] || null;
  };

  const handleVirtualKeyboardPress = (key: string) => {
    if (!textareaRef.current) return;

    const textarea = textareaRef.current;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const currentValue = textarea.value;
    let newValue = currentValue;
    let newCursorPos = start;

    if (key === 'Backspace') {
      if (start > 0) {
        newValue = currentValue.slice(0, start - 1) + currentValue.slice(end);
        newCursorPos = start - 1;
      }
    } else if (key === 'Tab') {
      newValue = currentValue.slice(0, start) + '\t' + currentValue.slice(end);
      newCursorPos = start + 1;
    } else if (key === 'Enter') {
      newValue = currentValue.slice(0, start) + '\n' + currentValue.slice(end);
      newCursorPos = start + 1;
    } else if (key === 'space' || key === ' ') {
      newValue = currentValue.slice(0, start) + ' ' + currentValue.slice(end);
      newCursorPos = start + 1;
    } else {
      const valueMap: { [key: string]: string } = {
        'quote': "'",
        'backslash': '\\',
        'bracket-left': '[',
        'bracket-right': ']',
        'semicolon': ';',
        'comma': ',',
        'period': '.',
        'slash': '/',
        'minus': '-',
        'equals': '=',
        'backtick': '`'
      };
      const insertValue = valueMap[key] || key;
      if (insertValue.length === 1) {
        newValue = currentValue.slice(0, start) + insertValue + currentValue.slice(end);
        newCursorPos = start + 1;
      }
    }

    updateTypedText(newValue);
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.selectionStart = newCursorPos;
        textareaRef.current.selectionEnd = newCursorPos;
        textareaRef.current.focus();
      }
    }, 0);
  };

  const calculateWPM = () => {
    if (!startTime) return 0;
    const end = endTime || Date.now();
    const timeInMinutes = (end - startTime) / 60000;
    if (timeInMinutes === 0) return 0;
    const wordsTyped = totalChars / 5; // Standard: 5 chars = 1 word
    return Math.round(wordsTyped / timeInMinutes);
  };

  const calculateAccuracy = () => {
    if (totalChars === 0) return 100;
    const correctChars = Object.values(charStatus).filter(status => status === 'correct').length;
    return Math.round((correctChars / totalChars) * 100);
  };

  const calculateTime = () => {
    if (!startTime) return '0s';
    const end = endTime || Date.now();
    const seconds = Math.round((end - startTime) / 1000);
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  };

  const handleRetry = () => {
    setTypedText('');
    setCurrentCharIndex(0);
    setCurrentWordIndex(0);
    setCharStatus({});
    setErrors(0);
    setTotalChars(0);
    setStartTime(null);
    setEndTime(null);
    setIsCompleted(false);
    setTextOffset(0);
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  const startTest = () => {
    handleRetry();
    setIsRunning(true);
    setIsPaused(false);
    setStartTime(Date.now());
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  const pauseTest = () => {
    setIsPaused(true);
  };

  const resumeTest = () => {
    setIsPaused(false);
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  const restartTest = () => {
    setIsRunning(false);
    setIsPaused(false);
    handleRetry();
  };

  const submitTest = () => {
    setIsRunning(false);
    setIsPaused(false);
    setIsCompleted(true);
  };

  const handleNextLevel = () => {
    const nextLevel = levelNumber + 1;
    // Save progress to localStorage
    const savedProgress = localStorage.getItem('completeTypingCourseProgress');
    const progressData = savedProgress ? JSON.parse(savedProgress) : {
      completedLevels: [],
      currentLevel: 1,
      overallProgress: 0,
      totalPracticeTime: 0,
      currentWPM: 0,
      bestAccuracy: 0,
      dailyStreak: 0
    };
    
    if (!progressData.completedLevels.includes(levelNumber)) {
      progressData.completedLevels.push(levelNumber);
    }
    progressData.currentLevel = nextLevel;
    progressData.overallProgress = (progressData.completedLevels.length / 30) * 100;
    localStorage.setItem('completeTypingCourseProgress', JSON.stringify(progressData));
    
    navigate(`/courses/complete-typing-course/level/${nextLevel}`);
  };

  const handleTypingEngineComplete = (results: any) => {
    // Save results and show completion
    setIsCompleted(true);
    
    // Update stats based on TypingEngine results
    setErrors(results.mistakes || 0);
    setTotalChars(results.totalWords * 5 || 0); // Approximate
    
    // Save progress
    const savedProgress = localStorage.getItem('completeTypingCourseProgress');
    const progressData = savedProgress ? JSON.parse(savedProgress) : {
      completedLevels: [],
      currentLevel: 1,
      overallProgress: 0,
      totalPracticeTime: 0,
      currentWPM: 0,
      bestAccuracy: 0,
      dailyStreak: 0
    };
    
    if (!progressData.completedLevels.includes(levelNumber)) {
      progressData.completedLevels.push(levelNumber);
    }
    
    // Update best stats
    if (results.netSpeed > progressData.currentWPM) {
      progressData.currentWPM = results.netSpeed;
    }
    if (results.accuracy > progressData.bestAccuracy) {
      progressData.bestAccuracy = results.accuracy;
    }
    
    localStorage.setItem('completeTypingCourseProgress', JSON.stringify(progressData));
  };

  // Auto-focus textarea on mount and when level changes
  useEffect(() => {
    if (textareaRef.current && !isCompleted) {
      textareaRef.current.focus();
    }
  }, [levelData, isCompleted]);

  // Keep focus on textarea when clicking anywhere in typing area
  useEffect(() => {
    const handleGlobalClick = (e: MouseEvent) => {
      const typingArea = document.querySelector('.typing-area');
      if (typingArea && typingArea.contains(e.target as Node)) {
        if (textareaRef.current && !isCompleted) {
          textareaRef.current.focus();
        }
      }
    };

    document.addEventListener('click', handleGlobalClick);
    return () => document.removeEventListener('click', handleGlobalClick);
  }, [isCompleted]);

  // Auto-scroll to keep current character centered (Modern typing tutor style)
  useEffect(() => {
    if (currentCharRef.current && textContainerRef.current) {
      const charElement = currentCharRef.current;
      const containerElement = textContainerRef.current;
      
      // Get positions
      const charRect = charElement.getBoundingClientRect();
      const containerRect = containerElement.getBoundingClientRect();
      
      // Calculate the center of the container
      const containerCenter = containerRect.width / 2;
      
      // Calculate current char position relative to container
      const charPositionInContainer = charRect.left - containerRect.left;
      
      // Calculate required scroll offset to center the character
      const scrollOffset = charPositionInContainer - containerCenter + (charRect.width / 2);
      
      // Only start scrolling when character reaches center (scrollOffset > 0)
      // Before center is reached, keep offset at 0 (text stays at left)
      setTextOffset(Math.max(0, scrollOffset));
    }
  }, [currentCharIndex]);

  if (!levelData) {
    return (
      <div style={{ padding: 40, textAlign: 'center', fontFamily: 'Roboto Serif, serif', color: '#475569', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div>Loading level {levelNumber}...</div>
      </div>
    );
  }

  const fullPracticeText = levelData.practice ? levelData.practice.join(' ') : '';
  const progressPct = fullPracticeText.length > 0
    ? Math.round((typedText.length / fullPracticeText.length) * 100)
    : 0;

  return (
    <>
      <Helmet>
        <title>{`Level ${levelData.id}: ${levelData.title} — Complete Typing Course | TypingHub`}</title>
        <meta name="description" content={levelData.description} />
        <link rel="canonical" href={`https://typinghub.in/courses/complete-typing-course/level/${levelId}`} />
      </Helmet>

      <div className="typing-course-level">

        {/* ── Top Nav — Hide for Level 14+ ── */}
        {levelNumber <= 13 && (
          <nav className="level-nav level-card">
            <div className="level-nav-left">
              <button className="level-back-btn" onClick={() => navigate('/courses/complete-typing-course')}>
                ⬅ Back to Course
              </button>
              <div className="level-breadcrumb">
                <span>Complete Typing</span>
                <span>›</span>
                <strong>Level {levelData.id} — {levelData.title}</strong>
              </div>
            </div>
            <div className="level-nav-right">
              <span className="level-phase-badge">⌨️ Phase 1 — Virtual Keyboard</span>
              <span className="level-counter-pill">Level {levelData.id} / 30</span>
            </div>
          </nav>
        )}

        {/* ── Level Info Card — Hide for Level 14+ ── */}
        {levelNumber <= 13 && (
          <div className="level-info-card level-card">
            <div className="level-info-title-group">
              <div className="level-info-number">📌 Level {levelData.id}</div>
              <h1 className="level-info-title">{levelData.title}</h1>
              <span className="level-info-divider">—</span>
              <p className="level-info-subtitle">{levelData.subtitle || levelData.description}</p>
            </div>
            <div className="level-info-stats">
              <span className="level-stat-badge">
                <FontAwesomeIcon icon={faClock} /> {levelData.duration}
              </span>
              <span className="level-stat-badge">🎯 {(levelData as any).targetWPM || 10} WPM</span>
              <span className="level-stat-badge">✓ {(levelData as any).targetAccuracy || 70}% accuracy</span>
            </div>
          </div>
        )}

        {/* ── 60/40 Body ── */}
        <div className={`level-body ${levelNumber >= 14 ? 'typing-engine-mode' : ''}`}>

          {levelNumber <= 13 ? (
            /* ══════════════════════════════════════════════════════════
               LEVELS 1-13: Virtual Keyboard Mode (60/40 Layout)
               ══════════════════════════════════════════════════════════ */
            <>
              {/* ── LEFT — Typing + Keyboard ── */}
              <div className="level-left">

                {/* Typing Section */}
                <section className="typing-section level-card">
                  <div className="typing-area">
                    <div className="typing-container" ref={textContainerRef}>
                      <div className="text-display" onClick={() => textareaRef.current?.focus()}>
                        <div 
                          className="text-content-wrapper"
                          style={{ transform: `translateX(-${textOffset}px)`, transition: 'transform 0.15s ease-out' }}
                        >
                          <div className="text-flow">
                            {fullPracticeText.split('').map((char: string, index: number) => (
                              <span
                                key={index}
                                ref={index === currentCharIndex ? currentCharRef : null}
                                className={`char ${
                                  charStatus[index] === 'correct' ? 'correct' :
                                  charStatus[index] === 'wrong'   ? 'wrong'   :
                                  index === currentCharIndex      ? 'current' : 'pending'
                                }`}
                              >
                                {char === ' ' ? '\u00A0' : char}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                      <textarea
                        ref={textareaRef}
                        className="typing-input-hidden"
                        value={typedText}
                        onChange={handleTypingChange}
                        autoFocus
                      />
                    </div>
                    {/* Progress */}
                    <div>
                      <div className="level-progress-track">
                        <div className="level-progress-fill" style={{ width: `${progressPct}%` }} />
                      </div>
                    </div>
                  </div>
                </section>

                <div className="keyboard-section level-card">
                  <KeyboardFingerChart
                    showLegend={levelNumber <= 10}
                    highlightedKey={getKeyIdForCharacter(fullPracticeText[currentCharIndex] || ' ') }
                    onKeyPress={handleVirtualKeyboardPress}
                  />
                  
                  {/* Control Buttons */}
                  <div className="control-buttons-section">
                    <button 
                      className="control-btn control-btn-start" 
                      onClick={startTest}
                      disabled={isRunning}
                    >
                      Start
                    </button>

                    {isRunning && !isPaused && (
                      <button className="control-btn control-btn-pause" onClick={pauseTest}>
                        Pause
                      </button>
                    )}

                    {isRunning && isPaused && (
                      <button className="control-btn control-btn-resume" onClick={resumeTest}>
                        Resume
                      </button>
                    )}

                    <button 
                      className="control-btn control-btn-restart" 
                      onClick={restartTest}
                      disabled={!isRunning && !startTime}
                    >
                      Restart
                    </button>

                    {isRunning && (
                      <button className="control-btn control-btn-submit" onClick={submitTest}>
                        Submit
                      </button>
                    )}

                    {isCompleted && (
                      <button 
                        className="control-btn control-btn-report" 
                        onClick={() => {/* Show report logic */}}
                      >
                        Report
                      </button>
                    )}
                  </div>
                </div>

              </div>{/* end level-left */}

              {/* ── RIGHT — Stats + Instructions ── */}
              <div className="level-right">

                {/* Live Stats - Course Card Style */}
                <div className="level-card level-stats-wrapper">
                  <div className="level-live-stats">
                    <div className="level-live-stat">
                      <div className="level-live-stat-info">
                        <div className="level-live-stat-label">WPM</div>
                        <div className="level-live-stat-value">{calculateWPM()}</div>
                      </div>
                    </div>
                    <div className="level-live-stat">
                      <div className="level-live-stat-info">
                        <div className="level-live-stat-label">Accuracy</div>
                        <div className="level-live-stat-value">{calculateAccuracy()}%</div>
                      </div>
                    </div>
                    <div className="level-live-stat">
                      <div className="level-live-stat-info">
                        <div className="level-live-stat-label">Errors</div>
                        <div className="level-live-stat-value">{errors}</div>
                      </div>
                    </div>
                    <div className="level-live-stat">
                      <div className="level-live-stat-info">
                        <div className="level-live-stat-label">Time</div>
                        <div className="level-live-stat-value">{calculateTime()}</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Level Instructions */}
                <div className="level-instructions-card">
                  <div className="level-instructions-title">
                    Level {levelNumber} Instructions
                  </div>
                  <div className="level-instructions-content">
                    <strong>{levelData?.title}</strong>
                    <ul>
                      <li>Keep your fingers on the home row position</li>
                      <li>Watch the keyboard highlights for correct finger placement</li>
                      <li>Type slowly and accurately - speed will come with practice</li>
                      <li>Focus on using the correct finger for each key</li>
                    </ul>
                  </div>
                </div>

              </div>{/* end level-right */}
            </>
          ) : (
            /* ══════════════════════════════════════════════════════════
               LEVELS 14-30: TypingEngine Mode (Full Width Layout)
               ══════════════════════════════════════════════════════════ */
            <div className="typing-engine-wrapper">
              <TypingEngine
                config={{
                  testName: `Level ${levelNumber}: ${levelData?.title}`,
                  timeLimit: parseDuration(levelData.duration), // ✅ Dynamic from JSON
                  passageCategory: levelNumber === 30 ? "Complete Typing Course" : "custom",
                  customPassage: levelNumber === 30 ? undefined : fullPracticeText,
                  qualificationCriteria: {
                    minWpm: (levelData as any)?.targetWPM || 20,
                    minAccuracy: (levelData as any)?.targetAccuracy || 80
                  },
                  onTestComplete: handleTypingEngineComplete
                }}
                hideDurationSelector={true}
                hidePassageSelector={levelNumber !== 30}
                backButton={
                  <button 
                    className="btn btn-secondary level-back-to-course" 
                    onClick={() => navigate('/courses/complete-typing-course')}
                  >
                    <span>← Back to Course</span>
                  </button>
                }
                onTestComplete={handleTypingEngineComplete}
              />
            </div>
          )}

        </div>{/* end level-body */}

        {/* ── Result Modal — Only for Level 1-13 ── */}
        {isCompleted && levelNumber <= 13 && (
          <div className="result-modal-overlay">
            <div className="result-modal level-card">
              <button className="result-modal-close" onClick={() => setIsCompleted(false)}>
                ✕
              </button>
              <div className="result-header">
                <div className="completion-badge">
                  Level Complete!
                </div>
                <h2>{levelData.title}</h2>
              </div>
              <div className="result-stats">
                <div className="stat-box">
                  <div className="stat-label">WPM</div>
                  <div className="stat-value">{calculateWPM()}</div>
                </div>
                <div className="stat-box">
                  <div className="stat-label">Accuracy</div>
                  <div className="stat-value">{calculateAccuracy()}%</div>
                </div>
                <div className="stat-box">
                  <div className="stat-label">Errors</div>
                  <div className="stat-value">{errors}</div>
                </div>
                <div className="stat-box">
                  <div className="stat-label">Time</div>
                  <div className="stat-value">{calculateTime()}</div>
                </div>
              </div>
              <div className="result-actions">
                <button className="btn-retry" onClick={handleRetry}>
                  Retry Level
                </button>
                {levelNumber < 30 && (
                  <button className="btn-next" onClick={handleNextLevel}>
                    Next Level
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

      </div>
    </>
  );
};

export default CompleteTypingCourseLevel;
