import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faTrophy, faRotateLeft, faArrowRight, faClock, faBullseye, faLightbulb, faKeyboard, faAward, faCheckCircle, faTimesCircle, faGraduationCap } from '@fortawesome/free-solid-svg-icons';
import KeyboardFingerChart from '../../components/typing/KeyboardFingerChart';
import TypingEngine from '../../components/common/TypingEngine';
import { CourseCertificateModal } from '../../components/Certificate/CourseCertificateModal';
import { API_CONFIG } from '../../config/api';
import handsOverlayImg from '../../assets/hands-overlay.png';
import typingPostureImg from '../../assets/typing-posture-guide.png';
import fingerStretchesImg from '../../assets/finger-stretches-guide.png';
import wristPostureImg from '../../assets/wrist-posture-guide.png';
import homeRowHandImg from '../../assets/home-row-hand-guide.png';
import { useAuth } from '../../contexts/AuthContext';
import { useCourse } from '../../contexts/CourseContext';
import { getAccessToken } from '../../utils/authToken';
import './CompleteTypingCourseLevel.css';
import { readJSON, readJSONArray, writeJSON } from '../../utils/safeStorage';
import { isSuperAdminRole } from '../../utils/coursePlans';
import { coursePhaseForLevel } from '../../data/levels/courseLevels';
import { DrillScore, drillTypingStats, isDrillPassed, scoreDrill } from '../../typing/courseLevelScoring';
import { LEVEL30_PASS, Level30Result, evaluateLevel30 } from '../../typing/courseCompletion';
import { finishLevel30Attempt, readCourseProgress, startLevel30Attempt, syncCourseProgress } from '../../utils/courseProgressSync';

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

interface AttemptRecord {
  timestamp: number;
  wpm: number;
  accuracy: number;
  consistency?: number;
  errors: number;
  time: number;
}

const CompleteTypingCourseLevel: React.FC = () => {
  const { levelId } = useParams<{ levelId: string }>();
  const navigate = useNavigate();
  const levelNumber = parseInt(levelId || '1');

  const { user, isLoading } = useAuth();
  const { isCoursePurchased } = useCourse();
  const isPurchased = isCoursePurchased('complete-typing-course');

  useEffect(() => {
    if (!isLoading) {
      const token = getAccessToken() || localStorage.getItem('accessToken');
      if (!token && !user) {
        navigate('/typing-course', { replace: true });
        return;
      }
      if (!isPurchased) {
        navigate('/courses/complete-typing-course', { replace: true });
        return;
      }

      // Enforce sequential level progression for non-super_admin users
      const isSuperAdmin = isSuperAdminRole(user?.role);
      const isUnlocked = () => {
        const progressData = readJSON<any>('completeTypingCourseProgress', null) ?? { completedLevels: [] };
        return levelNumber === 1 || (progressData.completedLevels && progressData.completedLevels.includes(levelNumber - 1)) || isSuperAdmin;
      };

      // Progress made on another device arrives with the server copy, so a
      // level that is locked here is checked again after the sync.
      let cancelled = false;
      const unlockedHere = isUnlocked();
      syncCourseProgress().then((changed) => {
        if (cancelled) return;
        if (changed) loadAttemptHistory(levelNumber);
        if (!unlockedHere && !isUnlocked()) navigate('/courses/complete-typing-course', { replace: true });
      });
      if (!unlockedHere && !token) {
        navigate('/courses/complete-typing-course', { replace: true });
      }
      return () => { cancelled = true; };
    }
  }, [user, isLoading, isPurchased, levelNumber, navigate]);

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
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [attemptHistory, setAttemptHistory] = useState<AttemptRecord[]>([]);
  const [keystrokeTimes, setKeystrokeTimes] = useState<number[]>([]);
  const [consistencyScore, setConsistencyScore] = useState<number>(100);
  const [fingerStats, setFingerStats] = useState<{
    [key: string]: { total: number; correct: number }
  }>({
    pinkyL: { total: 0, correct: 0 },
    ringL: { total: 0, correct: 0 },
    midL: { total: 0, correct: 0 },
    indexL: { total: 0, correct: 0 },
    thumb: { total: 0, correct: 0 },
    indexR: { total: 0, correct: 0 },
    midR: { total: 0, correct: 0 },
    ringR: { total: 0, correct: 0 },
    pinkyR: { total: 0, correct: 0 }
  });
  const [mouseClickWarning, setMouseClickWarning] = useState(false);
  const [showCourseCertModal, setShowCourseCertModal] = useState(false);
  const [showLevel30GraduationModal, setShowLevel30GraduationModal] = useState(false);
  const [level30Results, setLevel30Results] = useState<Level30Result | null>(null);
  // Levels 1-13: the latest alignment of the drill, and how a finished
  // attempt went (a level counts only when it passed).
  const [drill, setDrill] = useState<DrillScore | null>(null);
  const [drillOutcome, setDrillOutcome] = useState<{ passed: boolean; finished: boolean } | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const textContainerRef = useRef<HTMLDivElement>(null);
  const currentCharRef = useRef<HTMLSpanElement>(null);

  const playClickSound = (isMistake = false) => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      if (isMistake) {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(140, ctx.currentTime);
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);
        osc.start();
        osc.stop(ctx.currentTime + 0.08);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(900, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(120, ctx.currentTime + 0.04);
        
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.04);
        
        osc.start();
        osc.stop(ctx.currentTime + 0.04);
      }
    } catch (e) {
      console.warn('Audio Context sound play error:', e);
    }
  };

  const playSuccessChime = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      
      const playTone = (freq: number, startTime: number, duration: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, startTime);
        gain.gain.setValueAtTime(0.08, startTime);
        gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration);
        
        osc.start(startTime);
        osc.stop(startTime + duration);
      };
      
      const now = ctx.currentTime;
      playTone(523.25, now, 0.12); // C5
      playTone(659.25, now + 0.12, 0.12); // E5
      playTone(783.99, now + 0.24, 0.12); // G5
      playTone(1046.50, now + 0.36, 0.35); // C6
    } catch (e) {
      console.warn('Success chime play error:', e);
    }
  };

  const loadAttemptHistory = (id: number) => {
    const key = `level_practice_history_complete_course_${id}`;
    const saved = localStorage.getItem(key);
    if (saved) {
      setAttemptHistory(JSON.parse(saved));
    } else {
      setAttemptHistory([]);
    }
  };

  const saveAttemptHistory = (wpm: number, accuracy: number, consistency: number | undefined, errorsCount: number, timeTaken: number) => {
    const key = `level_practice_history_complete_course_${levelNumber}`;
    const record: AttemptRecord = {
      timestamp: Date.now(),
      wpm,
      accuracy,
      consistency,
      errors: errorsCount,
      time: timeTaken
    };
    
    const saved = localStorage.getItem(key);
    const currentList: AttemptRecord[] = saved ? JSON.parse(saved) : [];
    const updated = [...currentList, record];
    localStorage.setItem(key, JSON.stringify(updated));
    setAttemptHistory(updated);
    void syncCourseProgress();
  };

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
        const { phase, phaseName } = coursePhaseForLevel(id);
        const transformedData = {
          ...data,
          id: data.level || id,
          subtitle: data.subtitle || `Practice ${data.title}`,
          description: data.description || `Master ${data.title} with ${data.duration} of focused practice`,
          phase,
          phaseName,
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
      const { phase, phaseName } = coursePhaseForLevel(id);
      const fallbackData = {
        id,
        title: `Level ${id} Title`,
        subtitle: `Subtitle for Level ${id}`,
        description: `This is a description for Level ${id}`,
        duration: `${10 + Math.floor(Math.random() * 10)}–${20 + Math.floor(Math.random() * 10)} min`,
        difficulty: id <= 10 ? 'Beginner' as const : id <= 20 ? 'Intermediate' as const : 'Advanced' as const,
        phase,
        phaseName,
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
      // Course passages are served only to buyers.
      const token = getAccessToken() || localStorage.getItem('accessToken');
      const response = await fetch(
        `${API_CONFIG.BASE_URL}/passages/test/Complete Typing Course`,
        token ? { headers: { Authorization: `Bearer ${token}` } } : undefined
      );
      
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
          phaseName: 'Real Exam Training',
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
          phaseName: 'Real Exam Training',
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
          phaseName: 'Real Exam Training',
        practice: ['Unable to load passages at this time. Please refresh the page or contact administrator.']
      };
      setLevelData(transformedData);
    }
  };

  useEffect(() => {
    loadLevelData(levelNumber);
    loadAttemptHistory(levelNumber);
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

  // The targets shown on the level card; the same numbers decide completion.
  const drillTargetWpm: number = (levelData as any)?.targetWPM || 10;
  const drillTargetAccuracy: number = (levelData as any)?.targetAccuracy || 70;

  // Ends a level 1-13 attempt, at the end of the drill or on Submit.
  const finishDrill = (finalText: string) => {
    const passage = (levelData?.practice || []).join(' ');
    const end = Date.now();
    const score = scoreDrill(passage, finalText, true);
    const seconds = startTime ? (end - startTime) / 1000 : 0;
    const stats = drillTypingStats(score, seconds, drillTargetWpm, drillTargetAccuracy);
    const passed = isDrillPassed(stats, score.reachedEnd, drillTargetWpm, drillTargetAccuracy);

    setDrill(score);
    setErrors(stats.mistakes);
    setTotalChars(score.alignment.totalTypedChars);
    setEndTime(end);
    setIsRunning(false);
    setIsPaused(false);
    setIsCompleted(true);
    setDrillOutcome({ passed, finished: score.reachedEnd });

    if (finalText.trim().length > 0) {
      saveAttemptHistory(stats.netSpeed, stats.accuracy, consistencyScore, stats.mistakes, Math.round(seconds));
    }
    if (passed && soundEnabled) {
      playSuccessChime();
    }
  };

  const updateTypedText = (newTypedText: string) => {
    setTypedText(newTypedText);

    if (!startTime && newTypedText.length > 0) {
      setStartTime(Date.now());
    }

    if (levelData?.practice && levelData.practice.length > 0) {
      const fullPracticeText = levelData.practice.join(' ');
      // Scored with the shared alignment scorer, like levels 14-30 and the
      // exam pages. Comparing by index made one skipped or extra letter shift
      // every later character, so the rest of the drill counted as wrong.
      const score = scoreDrill(fullPracticeText, newTypedText);
      const highlights = score.alignment.passageHighlights;
      const newCharStatus: {[key: number]: 'correct' | 'wrong' | 'pending'} = {};

      for (let i = 0; i < fullPracticeText.length; i++) {
        newCharStatus[i] = highlights[i] === 'correct' ? 'correct' : highlights[i] === 'error' ? 'wrong' : 'pending';
      }

      const seconds = startTime ? (Date.now() - startTime) / 1000 : 0;
      const mistakes = drillTypingStats(score, seconds, drillTargetWpm, drillTargetAccuracy).mistakes;

      // Play mechanical sound & update finger stats on key press
      if (newTypedText.length > typedText.length) {
        const lastIndex = newTypedText.length - 1;
        // The key expected is the one highlighted before this press.
        const expectedChar = fullPracticeText[currentCharIndex];
        const isCorrect = newTypedText[lastIndex] === expectedChar;
        const finger = getFingerForChar(expectedChar);
        
        if (finger) {
          setFingerStats(prev => {
            const current = prev[finger] || { total: 0, correct: 0 };
            return {
              ...prev,
              [finger]: {
                total: current.total + 1,
                correct: current.correct + (isCorrect ? 1 : 0)
              }
            };
          });
        }
        
        if (isCorrect) {
          const nowTime = Date.now();
          setKeystrokeTimes(prev => {
            const updated = [...prev, nowTime];
            if (updated.length > 1) {
              const intervals: number[] = [];
              for (let i = 1; i < updated.length; i++) {
                intervals.push(updated[i] - updated[i - 1]);
              }
              const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length;
              const variance = intervals.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / intervals.length;
              const stdDev = Math.sqrt(variance);
              
              let score = 100;
              if (stdDev > 50) {
                score = Math.max(10, Math.min(100, Math.round(100 - (stdDev - 50) / 2.5)));
              }
              setConsistencyScore(score);
            }
            return updated;
          });
        }
        
        if (soundEnabled) {
          playClickSound(!isCorrect);
        }
      }

      setDrill(score);
      setCharStatus(newCharStatus);
      setErrors(mistakes);
      setCurrentCharIndex(score.cursor);
      setTotalChars(score.alignment.totalTypedChars);

      // The drill ends when its last character is reached, slips included;
      // it used to end only on a letter-perfect copy.
      if (score.reachedEnd) {
        finishDrill(newTypedText);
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

  const getFingerForChar = (char: string | null | undefined): string | null => {
    if (!char) return null;
    const keyId = getKeyIdForCharacter(char);
    if (!keyId) return null;
    
    const normalized = keyId.toLowerCase();
    const fingerMap: { [key: string]: string } = {
      // Pinky Left
      'a': 'pinkyL', 'q': 'pinkyL', 'z': 'pinkyL', '1': 'pinkyL', '`': 'pinkyL', 'backtick': 'pinkyL', 'tab': 'pinkyL', 'caps': 'pinkyL', 'shift': 'pinkyL',
      // Ring Left
      's': 'ringL', 'w': 'ringL', 'x': 'ringL', '2': 'ringL',
      // Middle Left
      'd': 'midL', 'e': 'midL', 'c': 'midL', '3': 'midL',
      // Index Left
      'f': 'indexL', 'r': 'indexL', 'v': 'indexL', '4': 'indexL', '5': 'indexL', 'g': 'indexL', 't': 'indexL', 'b': 'indexL',
      // Thumbs
      ' ': 'thumb', 'space': 'thumb',
      // Index Right
      'j': 'indexR', 'u': 'indexR', 'm': 'indexR', '6': 'indexR', '7': 'indexR', 'h': 'indexR', 'y': 'indexR', 'n': 'indexR',
      // Middle Right
      'k': 'midR', 'i': 'midR', 'comma': 'midR', ',': 'midR', '8': 'midR',
      // Ring Right
      'l': 'ringR', 'o': 'ringR', 'period': 'ringR', '.': 'ringR', '9': 'ringR',
      // Pinky Right
      ';': 'pinkyR', 'p': 'pinkyR', 'slash': 'pinkyR', '/': 'pinkyR', '0': 'pinkyR', 'minus': 'pinkyR', 'equals': 'pinkyR', 'bracket-left': 'pinkyR', 'bracket-right': 'pinkyR', 'backslash': 'pinkyR', 'quote': 'pinkyR', 'enter': 'pinkyR', 'backspace': 'pinkyR', 'rshift': 'pinkyR'
    };
    return fingerMap[normalized] || null;
  };

  const handleVirtualKeyboardPress = (key: string) => {
    // Disable virtual keyboard mouse-clicking inputs
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
    setMouseClickWarning(true);
    setTimeout(() => {
      setMouseClickWarning(false);
    }, 2500);
  };

  // Net WPM and character accuracy from the shared scorer.
  const drillStats = () => {
    if (!drill || !startTime) return null;
    const seconds = ((endTime || Date.now()) - startTime) / 1000;
    return drillTypingStats(drill, seconds, drillTargetWpm, drillTargetAccuracy);
  };

  const calculateWPM = () => drillStats()?.netSpeed ?? 0;

  const calculateAccuracy = () => {
    if (totalChars === 0) return 100;
    return drillStats()?.accuracy ?? 100;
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
    setKeystrokeTimes([]);
    setConsistencyScore(100);
    setDrill(null);
    setDrillOutcome(null);
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  // Retry from the result modal goes straight back to typing, as it did when
  // a finished drill left the run active; the clock starts on the first key.
  const retryLevel = () => {
    handleRetry();
    setIsRunning(true);
    setIsPaused(false);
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

  // Submit ends the attempt; it completes the level only if the drill was
  // typed to the end at the level's targets.
  const submitTest = () => {
    finishDrill(typedText);
  };

  const handleNextLevel = () => {
    if (!drillOutcome?.passed) return;
    const nextLevel = levelNumber + 1;
    // Save progress to localStorage
    const progressData = readJSON<any>('completeTypingCourseProgress', null) ?? {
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
    void syncCourseProgress();
    
    navigate(`/courses/complete-typing-course/level/${nextLevel}`);
  };

  // Level 30 is started and scored again on the server, which alone can issue
  // the course certificate. The attempt starts when the engine's run does.
  const level30AttemptRef = useRef<Promise<string | null> | null>(null);
  const handleTypingEngineStart = useCallback(() => {
    if (levelNumber === 30) level30AttemptRef.current = startLevel30Attempt();
  }, [levelNumber]);

  // Records the Level 30 outcome: the server's verdict, or the browser's own
  // when the server cannot be reached (signed out, offline).
  const settleLevel30 = async (results: any, local: Level30Result) => {
    const pending = level30AttemptRef.current;
    level30AttemptRef.current = null;
    const attemptId = pending ? await pending : null;
    const verified = attemptId ? await finishLevel30Attempt(attemptId, results) : null;
    const level30 = verified ?? local;

    const progressData = readCourseProgress();
    if (level30.passed) {
      if (!progressData.completedLevels.includes(30)) progressData.completedLevels.push(30);
      progressData.overallProgress = 100;
      progressData.currentLevel = 30;
      // The certificate prints the best server-scored pass; this copy is for display.
      const previous = progressData.level30Result;
      if (!previous || !(Number(previous.wpm) >= level30.wpm)) {
        progressData.level30Result = { wpm: level30.wpm, accuracy: level30.accuracy, passedAt: Date.now(), ...(verified ? { verified: true } : {}) };
      }
    }
    writeJSON('completeTypingCourseProgress', progressData);
    setLevel30Results(level30);
    setShowLevel30GraduationModal(true);
    void syncCourseProgress();
  };

  const handleTypingEngineComplete = (results: any) => {
    // Save results and show completion
    setIsCompleted(true);
    
    const netSpeed = Number(results.netSpeed ?? 0) || 0;
    const accuracy = Number(results.accuracy ?? 0) || 0;
    const mistakes = Number(results.mistakes ?? 0) || 0;

    // Update stats based on TypingEngine results
    setErrors(mistakes);
    setTotalChars((Number(results.totalWords ?? 0) || 0) * 5); // Approximate

    // Save progress
    const progressData = readJSON<any>('completeTypingCourseProgress', null) ?? {
      completedLevels: [],
      currentLevel: 1,
      overallProgress: 0,
      totalPracticeTime: 0,
      currentWPM: 0,
      bestAccuracy: 0,
      dailyStreak: 0
    };
    if (!Array.isArray(progressData.completedLevels)) progressData.completedLevels = [];

    // A level counts as completed only when its targets were met. Any Submit
    // used to complete it, and a failed Level 30 then unlocked the course
    // certificate on the dashboard. Level 30 is settled by settleLevel30.
    const level30 = levelNumber === 30
      ? evaluateLevel30(results, parseDuration(levelData?.duration || '15 min'))
      : null;
    const passed = !level30 && results.isQualified === true;

    if (passed && !progressData.completedLevels.includes(levelNumber)) {
      progressData.completedLevels.push(levelNumber);
    }

    // Update best stats
    if (netSpeed > (progressData.currentWPM || 0)) {
      progressData.currentWPM = netSpeed;
    }
    if (accuracy > (progressData.bestAccuracy || 0)) {
      progressData.bestAccuracy = accuracy;
    }

    localStorage.setItem('completeTypingCourseProgress', JSON.stringify(progressData));

    // Save to attempt history
    const estimatedConsistency = Math.max(70, Math.min(98, Math.round(accuracy - (mistakes * 1.5))));
    saveAttemptHistory(
      netSpeed,
      accuracy,
      estimatedConsistency,
      mistakes,
      results.timeTaken ?? parseDuration(levelData?.duration || '10 min')
    );

    // Level 30 Final Assessment Qualification Check
    if (level30) void settleLevel30(results, level30);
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
      const containerCenter = containerElement.offsetWidth / 2;
      const targetOffset = charElement.offsetLeft - containerCenter + (charElement.offsetWidth / 2);
      setTextOffset(Math.max(0, targetOffset));
    }
  }, [currentCharIndex]);

  const renderPracticeProgressDashboard = () => {
    return (
      <div className="practice-progress-dashboard level-card" style={{ marginTop: '24px', padding: '20px', background: '#ffffff', borderRadius: '12px', border: '1px solid #cbd5e1', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', width: '100%', boxSizing: 'border-box' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '16px' }}>
          <FontAwesomeIcon icon={faTrophy} style={{ color: '#2563eb', fontSize: '18px' }} />
          <h2 style={{ fontSize: '16px', fontWeight: 755, color: '#0f172a', margin: 0 }}>
            Level {levelNumber} Practice Analytics & Performance History
          </h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px', width: '100%' }}>
          {/* Consistency Meter */}
          <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #cbd5e1', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <h3 style={{ fontSize: '14.5px', fontWeight: 700, color: '#1e293b', margin: '0 0 4px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <FontAwesomeIcon icon={faLightbulb} style={{ color: '#eab308' }} />
                Typing Rhythm & Consistency
              </h3>
              <p style={{ fontSize: '12.5px', color: '#64748b', margin: '0 0 16px 0', lineHeight: 1.4 }}>
                Maintains a steady interval between keystrokes. Uniform typing speed reduces mistakes and improves long-term muscle memory.
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              {/* Dynamic Meter Circle */}
              <div style={{ position: 'relative', width: '80px', height: '80px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {/* SVG for Circle */}
                <svg width="80" height="80" viewBox="0 0 80 80">
                  <circle cx="40" cy="40" r="34" stroke="#e2e8f0" strokeWidth="6" fill="transparent" />
                  <circle 
                    cx="40" 
                    cy="40" 
                    r="34" 
                    stroke={consistencyScore >= 90 ? '#10b981' : consistencyScore >= 75 ? '#f59e0b' : '#ef4444'} 
                    strokeWidth="6" 
                    fill="transparent" 
                    strokeDasharray={`${2 * Math.PI * 34}`}
                    strokeDashoffset={`${2 * Math.PI * 34 * (1 - consistencyScore / 100)}`}
                    strokeLinecap="round"
                    transform="rotate(-90 40 40)"
                    style={{ transition: 'stroke-dashoffset 0.3s ease' }}
                  />
                </svg>
                <div style={{ position: 'absolute', fontSize: '15px', fontWeight: 800, color: '#1e293b' }}>
                  {consistencyScore}%
                </div>
              </div>

              <div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#334155', marginBottom: '2px' }}>
                  {consistencyScore >= 90 ? '🟢 Steady Rhythm' : consistencyScore >= 75 ? '🟡 Average Consistency' : '🔴 Inconsistent Rhythm'}
                </div>
                <div style={{ fontSize: '12px', color: '#64748b' }}>
                  {levelNumber <= 13 
                    ? 'Type continuously to update your rhythm score live!'
                    : 'Consistency calculated at the end of long passages.'}
                </div>
              </div>
            </div>
          </div>

          {/* Attempt History Chart */}
          <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #cbd5e1', display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ fontSize: '14.5px', fontWeight: 700, color: '#1e293b', margin: '0 0 12px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <FontAwesomeIcon icon={faKeyboard} style={{ color: '#2563eb' }} />
              Attempt History (Latest 10 Tryouts)
            </h3>

            {attemptHistory.length === 0 ? (
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', padding: '12px', textAlign: 'center' }}>
                <span style={{ fontSize: '24px', marginBottom: '6px' }}>📊</span>
                <span style={{ fontSize: '12.5px', color: '#94a3b8', fontWeight: 600 }}>No practice attempts logged yet. Complete the level to start tracking!</span>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1, justifyContent: 'center' }}>
                {/* Horizontal Bar Chart */}
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', height: '90px', paddingBottom: '6px', borderBottom: '2px solid #cbd5e1', position: 'relative' }}>
                  {/* Grid Lines */}
                  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, borderBottom: '1px dashed #e2e8f0' }} />
                  <div style={{ position: 'absolute', top: '30px', left: 0, right: 0, borderBottom: '1px dashed #e2e8f0' }} />
                  <div style={{ position: 'absolute', top: '60px', left: 0, right: 0, borderBottom: '1px dashed #e2e8f0' }} />

                  {attemptHistory.slice(-10).map((attempt, idx) => {
                    const maxWpm = Math.max(...attemptHistory.map(a => a.wpm), 40);
                    const barHeight = Math.max(15, Math.min(100, Math.round((attempt.wpm / maxWpm) * 100)));
                    
                    return (
                      <div 
                        key={idx} 
                        style={{ 
                          flex: 1, 
                          height: `${barHeight}%`, 
                          background: attempt.accuracy >= 95 
                            ? 'linear-gradient(to top, #10b981, #34d399)' 
                            : attempt.accuracy >= 85 
                              ? 'linear-gradient(to top, #f59e0b, #fbbf24)' 
                              : 'linear-gradient(to top, #ef4444, #f87171)', 
                          borderRadius: '4px 4px 0 0', 
                          position: 'relative',
                          cursor: 'pointer',
                          display: 'flex',
                          justifyContent: 'center',
                          transition: 'height 0.3s ease'
                        }}
                        className="history-bar-item"
                        title={`Attempt ${idx + 1}: WPM: ${attempt.wpm} | Acc: ${attempt.accuracy}% | Errors: ${attempt.errors} | Time: ${attempt.time}s`}
                      >
                        {/* WPM value text inside or above */}
                        <span style={{ fontSize: '9px', fontWeight: 800, color: '#ffffff', position: 'absolute', bottom: '2px' }}>
                          {attempt.wpm}
                        </span>
                      </div>
                    );
                  })}
                </div>
                {/* Labels */}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9.5px', color: '#64748b', fontWeight: 600 }}>
                  <span>Older attempts ➔</span>
                  <span>Latest Attempt ({attemptHistory[attemptHistory.length - 1].wpm} WPM)</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  if (isLoading || (!user && !(getAccessToken() || localStorage.getItem('accessToken'))) || !isPurchased) {
    return (
      <div style={{ padding: 40, textAlign: 'center', color: '#0f2552', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontSize: '18px', fontWeight: 600 }}>Authenticating course access...</div>
      </div>
    );
  }

  if (!levelData) {
    return (
      <div style={{ padding: 40, textAlign: 'center', color: '#475569', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div>Loading level {levelNumber}...</div>
      </div>
    );
  }

  const renderLevelTheoryContent = (level: number) => {
    const theoryData: { [key: number]: { title: string, subtitle: string, steps: string[], tips: string[] } } = {
      1: {
        title: "Left Hand Home Row",
        subtitle: "A S D F keys",
        steps: [
          "Place Left Pinky on the 'A' key.",
          "Place Left Ring on the 'S' key.",
          "Place Left Middle on the 'D' key.",
          "Place Left Index on the 'F' key.",
          "Rest your left thumb lightly on the Spacebar."
        ],
        tips: [
          "Keep left wrist suspended slightly above the desk to prevent strain.",
          "Never look down at the keyboard. Focus on the screen visual guide.",
          "Touch typing relies on precision tapping, not raw muscular force."
        ]
      },
      2: {
        title: "Right Hand Home Row",
        subtitle: "J K L ; keys",
        steps: [
          "Place Right Index on the 'J' key (feel the raised tactile bump).",
          "Place Right Middle on the 'K' key.",
          "Place Right Ring on the 'L' key.",
          "Place Right Pinky on the ';' (Semicolon) key.",
          "Rest your right thumb lightly on the Spacebar."
        ],
        tips: [
          "Use the tactile bump on the 'J' key to align your hand without looking.",
          "Ensure your right pinky stays curved, ready to strike semicolon cleanly.",
          "Relax your shoulders and sit straight to maximize alignment."
        ]
      },
      3: {
        title: "Full Home Row",
        subtitle: "Both hands on A S D F J K L ;",
        steps: [
          "Anchor both hands on Home Row (ASDF & JKL;).",
          "Stretch Left Index slightly to strike 'G'; snap back to 'F'.",
          "Stretch Right Index slightly to strike 'H'; snap back to 'J'.",
          "Strike Spacebar using whichever thumb feels more comfortable."
        ],
        tips: [
          "Do not move your entire hand when typing G or H. Keep other fingers anchored.",
          "Alternate left and right hand keystrokes in a steady, smooth flow.",
          "Maintain a steady rhythm; typing consistency is faster than speed bursts."
        ]
      },
      4: {
        title: "Top Row Left",
        subtitle: "Q W E R T keys",
        steps: [
          "Keep home row anchors (A-S-D-F) active.",
          "Reach Left Pinky up-left for 'Q'; Left Ring for 'W'.",
          "Reach Left Middle for 'E'; Left Index for 'R' or 'T'.",
          "Immediately snap the finger back to the Home Row after striking."
        ],
        tips: [
          "Top row reaches require diagonal movement. Keep wrists slightly suspended.",
          "Keep non-striking fingers touching their home row keys lightly.",
          "Practice key tracking using the on-screen virtual keyboard."
        ]
      },
      5: {
        title: "Top Row Right",
        subtitle: "Y U I O P keys",
        steps: [
          "Keep home row anchors (J-K-L-;) active.",
          "Reach Right Index up-left for 'Y' or 'U'.",
          "Reach Right Middle for 'I'; Right Ring for 'O'.",
          "Reach Right Pinky for 'P'.",
          "Return fingers back to Home Row anchors immediately."
        ],
        tips: [
          "Ensure your right pinky extends properly to strike 'P' cleanly.",
          "Floating your wrists will make upward reaches much easier.",
          "Maintain high accuracy before attempting to speed up."
        ]
      },
      6: {
        title: "Full Top Row",
        subtitle: "Q W E R T Y U I O P together",
        steps: [
          "Anchor both hands on Home Row.",
          "Coordinate alternate fingers for top row reaches.",
          "Practice vertical strokes from Home Row to Top Row.",
          "Hold straight wrists to easily cover the upper keys."
        ],
        tips: [
          "Coordinate smooth, alternating left and right hand movements.",
          "Ensure your shoulders remain relaxed to prevent muscle tension.",
          "Try to maintain 95%+ accuracy threshold."
        ]
      },
      7: {
        title: "Bottom Row Left",
        subtitle: "Z X C V B keys",
        steps: [
          "Keep your left hand fingers anchored on A-S-D-F.",
          "Curl Left Pinky down to strike 'Z'; Left Ring down to strike 'X'.",
          "Curl Left Middle down to strike 'C'; Left Index down to strike 'V' or 'B'.",
          "Snap fingers back up to home row anchors immediately."
        ],
        tips: [
          "Curling fingers downward can feel tight at first. Keep wrists relaxed.",
          "Avoid sliding your entire hand down. Pivot from home row anchors.",
          "Tap keys lightly rather than pressing down with force."
        ]
      },
      8: {
        title: "Bottom Row Right",
        subtitle: "N M , . / keys",
        steps: [
          "Keep your right hand fingers anchored on J-K-L-;.",
          "Curl Right Index down to strike 'N' or 'M'.",
          "Curl Right Middle down to strike ',' (Comma); Right Ring down to strike '.' (Period).",
          "Curl Right Pinky down to strike '/' (Slash).",
          "Return fingers back to home row anchors."
        ],
        tips: [
          "Note that 'N' is struck by the Right Index finger, while 'B' is Left Index.",
          "Ensure your right ring finger curls accurately for the period (.) key.",
          "Keep finger tips close to key caps to reduce travel time."
        ]
      },
      9: {
        title: "Full Bottom Row",
        subtitle: "Z X C V B N M together",
        steps: [
          "Align both hands on Home Row anchors.",
          "Perform downward curls using correct finger mapping (Z to /).",
          "Practice alternate hand strokes on bottom row characters.",
          "Anchor non-striking fingers lightly."
        ],
        tips: [
          "Bottom row reaches require good finger joint flexibility.",
          "Warm up with slow, deliberate typing strokes.",
          "Keep eyes strictly on the screen visualizer."
        ]
      },
      10: {
        title: "All Rows Revision",
        subtitle: "Home + Top + Bottom — complete keyboard",
        steps: [
          "This revision mixes Home, Top, and Bottom row keys together.",
          "Maintain standard posture and anchor reference points.",
          "Practice diagonal reaches upward and downward fluidly.",
          "Transition fingers between rows smoothly without looking down."
        ],
        tips: [
          "This level consolidates all letter keys of the keyboard.",
          "Slow down if accuracy drops below 85%.",
          "Focus on forming clear muscle memory paths."
        ]
      },
      11: {
        title: "Number Row - Left Side",
        subtitle: "Learn 1 2 3 4 5 keys",
        steps: [
          "Maintain your default Home Row anchors.",
          "Reach Left Pinky up-left for 1; Left Ring for 2.",
          "Reach Left Middle for 3; Left Index for 4 or 5.",
          "Return fingers back to home row immediately."
        ],
        tips: [
          "Number row is the longest reach. Lift wrists slightly to ease reach.",
          "Avoid looking down. Trust the on-screen keyboard indicators.",
          "Practice consistent force on number key strikes."
        ]
      },
      12: {
        title: "Number Row - Right Side",
        subtitle: "Learn 6 7 8 9 0 keys",
        steps: [
          "Keep your right hand fingers anchored on J-K-L-;.",
          "Reach Right Index for 6 or 7.",
          "Reach Right Middle for 8; Right Ring for 9.",
          "Reach Right Pinky for 0.",
          "Snap fingers back to home row anchors immediately."
        ],
        tips: [
          "Keep index finger anchors active on J for distance reference.",
          "Do not rush. Number keys require high precision to avoid typos.",
          "Rely on tactile feedback from key strikes."
        ]
      },
      13: {
        title: "Full Number Row Mastery",
        subtitle: "Complete 0-9 number practice",
        steps: [
          "Combine both hands for complete 0-9 number keyboard practice.",
          "Reach correct fingers diagonally to numeric row keys.",
          "Strike spaces cleanly between numeric groups.",
          "Return to home row anchor keys immediately."
        ],
        tips: [
          "Mastering numbers is crucial for coding, statistics, and gov exam data.",
          "Maintain straight shoulders and back posture.",
          "Verify performance metrics on results modal."
        ]
      },
      14: {
        title: "Home Row Words",
        subtitle: "Type real words using home row keys",
        steps: [
          "Practice typing real, meaningful words restricted to Home Row.",
          "Type words like 'sad', 'lad', 'glad', 'flask', 'adds', 'glass'.",
          "Read whole words instead of individual letters."
        ],
        tips: [
          "This level begins word flow training to form spelling muscle memories.",
          "Keep typing rhythm steady without pauses between letters.",
          "Press Spacebar lightly with your thumb after each word."
        ]
      },
      15: {
        title: "Top Row Words",
        subtitle: "Words using top row keys",
        steps: [
          "Type words requiring reaches to Top Row keys (Q to P).",
          "Type words like 'quite', 'wrote', 'power', 'type', 'write', 'outer'.",
          "Coordinate upward reaches smoothly."
        ],
        tips: [
          "Top row keys represent high-frequency letters (E, T, O, I, R).",
          "Ensure quick returns to home row to maintain spatial awareness.",
          "Try to maintain a relaxed posture during reaches."
        ]
      },
      16: {
        title: "Bottom Row Words",
        subtitle: "Words using bottom row keys",
        steps: [
          "Type words requiring reaches to Bottom Row keys.",
          "Type words like 'move', 'name', 'combine', 'zone', 'next', 'voice'.",
          "Practice downward finger curls."
        ],
        tips: [
          "Bottom row typing requires alternating hand balance.",
          "Relax finger joints to enable comfortable curls.",
          "Float your wrists slightly above the desk surface."
        ]
      },
      17: {
        title: "Short Sentences",
        subtitle: "Learn Shift key for capitals",
        steps: [
          "Practice typing short sentences combining all letters.",
          "Learn to use the SHIFT key for capital letters.",
          "Press Shift with the opposite hand (e.g. Shift-L for capital letters on right hand)."
        ],
        tips: [
          "Always use the opposite hand's Shift key to maintain typing balance.",
          "Ensure Shift is held down completely before striking the letter key.",
          "Look ahead at the next word to maintain typing flow."
        ]
      },
      18: {
        title: "Numbers Integrated",
        subtitle: "Type sentences that include numbers",
        steps: [
          "Type sentences that integrate letters, spaces, and numbers.",
          "Ensure accurate reaches to both character rows and numeric row.",
          "Coordinate transitions between text and numbers."
        ],
        tips: [
          "Do not look down when transitioning to numeric entries.",
          "Keep your WPM speed consistent between words and numbers.",
          "Relax your hands; do not tense up on number reaches."
        ]
      },
      19: {
        title: "Medium Paragraphs",
        subtitle: "Longer paragraphs — 30 to 40 words",
        steps: [
          "Type paragraphs containing 30 to 40 words.",
          "Coordinate spelling, punctuation, capitalization, and spaces.",
          "Pace yourself; read 2-3 words ahead to prepare fingers."
        ],
        tips: [
          "Endurance is key. Keep typing steadily without halting.",
          "Maintain proper sitting posture to avoid fatigue.",
          "Try to finish with less than 3 errors total."
        ]
      },
      20: {
        title: "Speed Warmup",
        subtitle: "A 50-word warm up passage",
        steps: [
          "Type a 50-word warm up passage focusing on typing rhythm.",
          "Keep a steady cadence across characters.",
          "Minimize backing up; focus on accurate first-strikes."
        ],
        tips: [
          "A smooth typing flow is faster than rapid bursts with frequent stops.",
          "Use this warm up to calibrate your fingers before mock tests.",
          "Float your wrists to maintain consistent finger stroke paths."
        ]
      },
      21: {
        title: "Easy Passage",
        subtitle: "Get comfortable with engine",
        steps: [
          "Type simple passages on the full-width typing engine.",
          "Get accustomed to paragraph scrolling and layout changes.",
          "Keep a comfortable speed target of 20+ WPM."
        ],
        tips: [
          "Focus on getting 95%+ accuracy on the typing engine.",
          "Keep your eyes strictly on the text display screen.",
          "Ensure your elbows are bent at a clean 90-degree angle."
        ]
      },
      22: {
        title: "Medium Passage",
        subtitle: "Varied vocabulary",
        steps: [
          "Type 75-word passages with varied vocabulary.",
          "Coordinate shifts, commas, periods, and capitals.",
          "Maintain keyboard coverage without looking down."
        ],
        tips: [
          "Read whole words to trigger automatic muscle sequences.",
          "Pace yourself on longer or unfamiliar words.",
          "Maintain a light tapping cadence."
        ]
      },
      23: {
        title: "Government Style",
        subtitle: "Govt-style formal passages",
        steps: [
          "Practice typing formal, government-style administrative passages.",
          "Type official vocabulary: 'notification', 'department', 'schedule'.",
          "Follow strict typing evaluation rules."
        ],
        tips: [
          "Government tests emphasize high accuracy. Speed is calculated on Net WPM.",
          "Familiarize yourself with formal administrative prose structures.",
          "Take a deep breath before starting the timer."
        ]
      },
      24: {
        title: "Numbers and Symbols",
        subtitle: "Combined numbers and symbols",
        steps: [
          "Type paragraphs with combined numbers and special symbols ($, %, #, &, etc.).",
          "Use Shift key to access top row symbols.",
          "Coordinate finger extensions for symbols precisely."
        ],
        tips: [
          "Symbol reaches can be tricky. Slow down to ensure correct finger strikes.",
          "Keep non-striking fingers lightly anchored to track position.",
          "Relax your wrists to facilitate wide extensions."
        ]
      },
      25: {
        title: "Speed Target 30 WPM",
        subtitle: "100-word passage speed milestone",
        steps: [
          "Type 100-word passages aiming for 30 WPM speed.",
          "Keep spelling errors under 3%.",
          "Maintain typing rhythm across paragraph transitions."
        ],
        tips: [
          "Consistent daily practice is the fastest way to hit WPM milestones.",
          "Let spelling happen automatically through finger muscle memory.",
          "Do not press keys with excessive force."
        ]
      },
      26: {
        title: "Accuracy Target 95%",
        subtitle: "Maintain 95%+ accuracy",
        steps: [
          "Type 100 words focusing entirely on accuracy.",
          "Your goal is to complete the passage with 95%+ accuracy.",
          "Pause slightly on unfamiliar words to avoid typos."
        ],
        tips: [
          "Errors trigger backspaces which slow down typing speed.",
          "High accuracy is the hallmark of professional typists.",
          "Relax and type at 80% of your maximum speed."
        ]
      },
      27: {
        title: "Government Terminology",
        subtitle: "Official exam terminology",
        steps: [
          "Type passages using vocabulary frequently seen in SSC and RRB NTPC exams.",
          "Practice administrative, legal, and formal terminology.",
          "Focus on words like 'constitution', 'committee', 'parliament'."
        ],
        tips: [
          "Practicing exam-specific vocabulary reduces hesitation during actual tests.",
          "Keep key strikes light and quick.",
          "Maintain consistent wrist elevation."
        ]
      },
      28: {
        title: "Long Endurance",
        subtitle: "150-word passage to build endurance",
        steps: [
          "Type a 150-word passage to build muscle endurance.",
          "Maintain posture and wrist suspension throughout the long text.",
          "Breathe steadily; do not tense up."
        ],
        tips: [
          "Physical fatigue causes accuracy to drop. Keep shoulders relaxed.",
          "Take micro-breaks by pacing yourself on spaces.",
          "Rest your hands after completing the level."
        ]
      },
      29: {
        title: "Full Mock Test",
        subtitle: "Simulated exam mock test",
        steps: [
          "Complete a 200-word timed mock test simulating real exam environments.",
          "Maintain qualifying standards: 35+ WPM English or 30+ WPM Hindi.",
          "Monitor remaining time dynamically."
        ],
        tips: [
          "Treat this practice as a real exam. Manage stress through deep breathing.",
          "Trust your muscle memory completely.",
          "Adjust your chair height before beginning."
        ]
      },
      30: {
        title: "Dynamic Practice Test",
        subtitle: "Regularly updated dynamic passages",
        steps: [
          "Type passages assigned dynamically by portal administrators.",
          "Practice fresh, regularly updated exam content.",
          "Adapt quickly to different passage difficulties."
        ],
        tips: [
          "Dynamic tests prepare you for unexpected topics in the actual exams.",
          "Perform mock trials regularly to benchmark your final WPM.",
          "Practice on different keyboard types if possible."
        ]
      }
    };

    const getLevelCards = (lvl: number) => {
      if (lvl === 1 || lvl === 2 || lvl === 3 || lvl === 14) {
        return [
          {
            title: "1. Sitting Posture",
            img: typingPostureImg,
            items: [
              "Keep your back straight and shoulders relaxed.",
              "Maintain a 90-degree bend at your elbows.",
              "Position the screen at your eye level."
            ]
          },
          {
            title: "2. Wrist Placement",
            img: wristPostureImg,
            items: [
              "Keep your wrists suspended and floating.",
              "Avoid resting wrists on desk/keyboard edges.",
              "This prevents Carpal Tunnel Syndrome."
            ]
          },
          {
            title: "3. Home Row Anchors",
            img: homeRowHandImg,
            items: [
              "Place left fingers on ASDF and right on JKL;.",
              "Use physical bumps on F and J as anchors.",
              "Always snap back to home row after strikes."
            ]
          },
          {
            title: "4. Spacebar Action",
            img: fingerStretchesImg,
            items: [
              "Keep thumbs floating over Spacebar.",
              "Press space with dominant thumb.",
              "Ensure quick, crisp spacebar release."
            ]
          }
        ];
      } else if (lvl === 4 || lvl === 5 || lvl === 6 || lvl === 15) {
        return [
          {
            title: "1. Wrist Elevation",
            img: wristPostureImg,
            items: [
              "Float wrists slightly higher for upper rows.",
              "Smooths diagonal reaches to QWERTY row.",
              "Keep elbows bent at comfortable 90-degree."
            ]
          },
          {
            title: "2. Top Row Left",
            img: homeRowHandImg,
            items: [
              "Left pinky/ring reaches Q/W.",
              "Left middle/index reaches E/R/T.",
              "Pivot without shifting whole left hand."
            ]
          },
          {
            title: "3. Top Row Right",
            img: homeRowHandImg,
            items: [
              "Right index/middle reaches Y/U/I.",
              "Right ring/pinky reaches O/P.",
              "Use J-K-L-; home keys as references."
            ]
          },
          {
            title: "4. Snap-Back Motion",
            img: fingerStretchesImg,
            items: [
              "Instantly return fingers to Home Row.",
              "Do not rest fingers on top row keys.",
              "Ensures you stay oriented on the layout."
            ]
          }
        ];
      } else if (lvl === 7 || lvl === 8 || lvl === 9 || lvl === 16) {
        return [
          {
            title: "1. Finger Curl",
            img: fingerStretchesImg,
            items: [
              "Keep finger joints curved downward.",
              "Tap keys with tips of your fingers.",
              "Relax knuckle joints to ease curls."
            ]
          },
          {
            title: "2. Bottom Row Left",
            img: homeRowHandImg,
            items: [
              "Left pinky/ring curls to Z/X.",
              "Left middle/index curls to C/V/B.",
              "Hold ASDF anchors steady while curling."
            ]
          },
          {
            title: "3. Bottom Row Right",
            img: homeRowHandImg,
            items: [
              "Right index curls to N/M.",
              "Right middle/ring/pinky to comma/period/slash.",
              "Keep curls clean to avoid double-key errors."
            ]
          },
          {
            title: "4. Floating Wrist Control",
            img: wristPostureImg,
            items: [
              "Do not drop wrists below keyboard edge.",
              "Low wrists restrict curled reaches.",
              "Keep hands floating for clear motion."
            ]
          }
        ];
      } else if (lvl === 11 || lvl === 12 || lvl === 13 || lvl === 18 || lvl === 24) {
        return [
          {
            title: "1. High Suspension",
            img: wristPostureImg,
            items: [
              "Number reaches are the longest reaches.",
              "Elevate wrists slightly for extra height.",
              "Relax shoulders to support hand lift."
            ]
          },
          {
            title: "2. Number Row Left",
            img: homeRowHandImg,
            items: [
              "Left pinky/ring reaches 1/2.",
              "Left middle/index reaches 3/4/5.",
              "Keep other fingers light on home row."
            ]
          },
          {
            title: "3. Number Row Right",
            img: homeRowHandImg,
            items: [
              "Right index reaches 6/7; middle reaches 8.",
              "Right ring/pinky reaches 9/0.",
              "Strike keys squarely with finger pads."
            ]
          },
          {
            title: "4. Shift Coordination",
            img: fingerStretchesImg,
            items: [
              "Hold Shift for symbols (!, @, #, etc.).",
              "Use opposite hand for Shift key.",
              "Coordinate strokes without looking."
            ]
          }
        ];
      } else if (lvl === 10 || lvl === 17 || lvl === 19 || lvl === 20) {
        return [
          {
            title: "1. Shift Key Balance",
            img: homeRowHandImg,
            items: [
              "Use Right Shift for left-hand letters.",
              "Use Left Shift for right-hand letters.",
              "Maintains symmetrical typing balance."
            ]
          },
          {
            title: "2. Word Flow",
            img: fingerStretchesImg,
            items: [
              "Read words as complete units.",
              "Let muscle memory dictate spelling.",
              "Look slightly ahead of cursor line."
            ]
          },
          {
            title: "3. Wrist Flex Control",
            img: wristPostureImg,
            items: [
              "Keep wrists flat and completely level.",
              "Avoid bending wrists outwards.",
              "Enables transitions between letter rows."
            ]
          },
          {
            title: "4. Constant Rhythm",
            img: typingPostureImg,
            items: [
              "Type in a steady, metronome cadence.",
              "Consistent pace prevents hesitation.",
              "Avoid rapid bursts followed by halts."
            ]
          }
        ];
      } else {
        return [
          {
            title: "1. Exam Posture",
            img: typingPostureImg,
            items: [
              "Sit with straight back, feet on floor.",
              "Keep screen 45-70 cm from your eyes.",
              "Reduces fatigue during 10-minute tests."
            ]
          },
          {
            title: "2. Spacebar Cadence",
            img: wristPostureImg,
            items: [
              "Release spacebar instantly after tap.",
              "Establish a steady breathing rhythm.",
              "Elevated wrists ensure correct strikes."
            ]
          },
          {
            title: "3. Error Recovery",
            img: homeRowHandImg,
            items: [
              "Correct errors quickly if allowed.",
              "If restricted, ignore and move forward.",
              "Maintain calm to prevent consecutive typos."
            ]
          },
          {
            title: "4. Alert Fingers",
            img: fingerStretchesImg,
            items: [
              "Keep fingers low to save milliseconds.",
              "Relax forearms completely between tests.",
              "Stretch finger joints to maintain flexibility."
            ]
          }
        ];
      }
    };

    const data = theoryData[level] || theoryData[1];
    
    return (
      <div className="level-theory-section level-card" style={{ marginTop: '20px', padding: '24px', width: '100%', boxSizing: 'border-box' }}>
        
        {/* Centered Premium Heading Block with Pill Badge */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', marginBottom: '20px', borderBottom: '2px solid var(--gov-accent)', paddingBottom: '12px', width: '100%' }}>
          <span style={{ fontSize: '10px', fontWeight: 800, letterSpacing: '1px', textTransform: 'uppercase', background: '#eff6ff', color: '#2563eb', padding: '4px 8px', borderRadius: '4px', marginBottom: '8px', display: 'inline-block' }}>
            Lesson Guide & Reference
          </span>
          <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--gov-text)', margin: '0 0 4px 0', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <FontAwesomeIcon icon={faKeyboard} style={{ color: 'var(--gov-accent)', fontSize: '20px' }} />
            Level {levelNumber}: {levelData.title}
          </h2>
          <p style={{ color: '#64748b', fontSize: '13.5px', maxWidth: '800px', lineHeight: '1.5', margin: '6px auto 0 auto' }}>
            {data.subtitle || levelData.subtitle}
          </p>
        </div>

        {/* Text Guidelines Grid — Left Border Accent style */}
        <div className="theory-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px', width: '100%' }}>
          
          {/* Card 1: Finger Positions */}
          <div 
            className="theory-glow-card"
            style={{ 
              background: '#eff6ff', 
              padding: '18px', 
              borderRadius: '10px', 
              borderLeft: '4px solid #2563eb',
              boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
              transition: 'transform 0.2s ease, box-shadow 0.2s ease'
            }}
          >
            <h3 style={{ fontSize: '14.5px', fontWeight: 700, color: '#1e3a8a', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
              <FontAwesomeIcon icon={faBullseye} /> Finger Positions & Actions
            </h3>
            <ul style={{ paddingLeft: '16px', margin: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {data.steps.map((step, i) => (
                <li key={i} style={{ fontSize: '13px', color: '#1e293b', lineHeight: '1.45' }}>{step}</li>
              ))}
            </ul>
          </div>

          {/* Card 2: Professional Tips */}
          <div 
            className="theory-glow-card"
            style={{ 
              background: '#fffbeb', 
              padding: '18px', 
              borderRadius: '10px', 
              borderLeft: '4px solid #d97706',
              boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
              transition: 'transform 0.2s ease, box-shadow 0.2s ease'
            }}
          >
            <h3 style={{ fontSize: '14.5px', fontWeight: 700, color: '#b45309', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
              <FontAwesomeIcon icon={faLightbulb} /> Professional Tips & Ergonomics
            </h3>
            <ul style={{ paddingLeft: '16px', margin: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {data.tips.map((tip, i) => (
                <li key={i} style={{ fontSize: '13px', color: '#451a03', lineHeight: '1.45' }}>{tip}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* 4 Horizontal Images Row (Full Width Coverage) */}
        <div className="theory-images-row" style={{ display: 'flex', gap: '14px', width: '100%', justifyContent: 'space-between', flexWrap: 'wrap' }}>
          {getLevelCards(level).map((card, idx) => (
            <div 
              key={idx} 
              className="theory-guide-card-hover"
              style={{ 
                flex: 1, 
                minWidth: '220px', 
                background: '#ffffff', 
                padding: '12px', 
                borderRadius: '12px', 
                border: '1px solid #e2e8f0', 
                boxShadow: '0 2px 8px rgba(0,0,0,0.03)', 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease'
              }}
            >
              <h4 style={{ fontSize: '11.5px', fontWeight: 700, color: '#0f172a', marginBottom: '8px', textAlign: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: '6px', width: '100%' }}>
                {card.title}
              </h4>
              <div style={{ width: '100%', background: '#f8fafc', padding: '6px', borderRadius: '8px', display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '8px', height: '110px' }}>
                <img 
                  src={card.img} 
                  alt={card.title} 
                  style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', borderRadius: '4px' }} 
                />
              </div>
              <ul style={{ paddingLeft: '14px', margin: 0, width: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                {card.items.map((bullet, bIdx) => (
                  <li key={bIdx} style={{ fontSize: '10.5px', color: '#475569', lineHeight: '1.3' }}>
                    {bullet}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const fullPracticeText = levelData.practice ? levelData.practice.join(' ') : '';
  const progressPct = fullPracticeText.length > 0
    ? Math.round((currentCharIndex / fullPracticeText.length) * 100)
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
              <span className="level-phase-badge">⌨️ Phase {levelData.phase} — {levelData.phaseName}</span>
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
              <button 
                className={`level-sound-toggle-badge ${soundEnabled ? 'active' : ''}`}
                onClick={() => setSoundEnabled(!soundEnabled)}
                title="Toggle Typing Sound"
              >
                <span>{soundEnabled ? '🔊 Sound: ON' : '🔇 Sound: OFF'}</span>
              </button>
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
                      {mouseClickWarning && (
                        <div style={{
                          position: 'absolute',
                          top: 0, left: 0, right: 0, bottom: 0,
                          backgroundColor: 'rgba(254, 242, 242, 0.95)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#dc2626',
                          fontWeight: 700,
                          fontSize: '13px',
                          borderRadius: '6px',
                          border: '1px solid #fee2e2',
                          zIndex: 10,
                          textAlign: 'center',
                          padding: '10px'
                        }}>
                          ⚠️ Mouse clicks disabled! Use physical keyboard to practice touch typing.
                        </div>
                      )}
                      <textarea
                        ref={textareaRef}
                        className="typing-input-hidden"
                        value={typedText}
                        onChange={handleTypingChange}
                        // Pasting the drill would now pass the level.
                        onPaste={(e) => e.preventDefault()}
                        onDrop={(e) => e.preventDefault()}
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
                    showLegend={levelNumber <= 13}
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

                {/* Level Hands Guide Overlay */}
                {levelNumber <= 13 && (
                  <div className="level-card level-hands-card">
                    <div className="level-instructions-title" style={{ marginBottom: '12px', borderBottom: '1px solid var(--gov-border)', paddingBottom: '6px', width: '100%', textAlign: 'center' }}>
                      Level {levelNumber} Finger Placement Guide
                    </div>
                    <div className="hands-image-wrapper">
                      <img src={handsOverlayImg} className="hands-overlay-img" alt="Hands Guide" />
                      
                      {/* Finger pulsing indicators */}
                      {[
                        { name: 'pinkyL', left: '9.3%', top: '27.5%', color: '#E74C3C' },
                        { name: 'ringL', left: '16.3%', top: '15.5%', color: '#F39C12' },
                        { name: 'midL', left: '23.3%', top: '10.5%', color: '#F1C40F' },
                        { name: 'indexL', left: '30.3%', top: '12.5%', color: '#2ECC71' },
                        { name: 'thumbL', left: '35.5%', top: '39.5%', color: '#B0BEC5' },
                        { name: 'thumbR', left: '61.5%', top: '39.5%', color: '#B0BEC5' },
                        { name: 'indexR', left: '67.3%', top: '12.5%', color: '#3498DB' },
                        { name: 'midR', left: '74.3%', top: '10.5%', color: '#9B59B6' },
                        { name: 'ringR', left: '81.3%', top: '15.5%', color: '#1ABC9C' },
                        { name: 'pinkyR', left: '88.3%', top: '27.5%', color: '#E91E63' }
                      ].map(finger => {
                        const activeFinger = getFingerForChar(fullPracticeText[currentCharIndex]);
                        const isActive = (finger.name === activeFinger) || 
                                         (activeFinger === 'thumb' && (finger.name === 'thumbL' || finger.name === 'thumbR'));
                        return (
                          <div
                            key={finger.name}
                            className={`finger-dot ${isActive ? 'active' : ''}`}
                            style={{
                              left: finger.left,
                              top: finger.top,
                              backgroundColor: finger.color,
                              '--pulse-color': finger.color
                            } as React.CSSProperties}
                          />
                        );
                      })}
                    </div>

                    {/* Dynamic Finger Heatmap Tracker */}
                    <div className="finger-heatmap-tracker" style={{ marginTop: '16px', borderTop: '1px solid #e2e8f0', paddingTop: '12px', width: '100%' }}>
                      <div style={{ fontSize: '12px', fontWeight: 700, color: '#1e293b', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        📊 Finger Accuracy (Weak Finger Detector)
                      </div>
                      
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                        {[
                          { key: 'pinkyL', label: 'Left Pinky', keys: 'A, 1, Q, Z', color: '#E74C3C' },
                          { key: 'ringL', label: 'Left Ring', keys: 'S, 2, W, X', color: '#F39C12' },
                          { key: 'midL', label: 'Left Middle', keys: 'D, 3, E, C', color: '#F1C40F' },
                          { key: 'indexL', label: 'Left Index', keys: 'F, G, R, T, V, B', color: '#2ECC71' },
                          { key: 'indexR', label: 'Right Index', keys: 'J, H, U, Y, N, M', color: '#3498DB' },
                          { key: 'midR', label: 'Right Middle', keys: 'K, I, ,', color: '#9B59B6' },
                          { key: 'ringR', label: 'Right Ring', keys: 'L, O, .', color: '#1ABC9C' },
                          { key: 'pinkyR', label: 'Right Pinky', keys: ';, P, /, Enter', color: '#E91E63' }
                        ].map(f => {
                          const stats = fingerStats[f.key] || { total: 0, correct: 0 };
                          const accuracy = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 100;
                          
                          let statusEmoji = '⚪';
                          let pillBg = '#f1f5f9';
                          let pillColor = '#64748b';
                          
                          if (stats.total > 0) {
                            if (accuracy >= 90) {
                              statusEmoji = '🟢';
                              pillBg = '#f0fdf4';
                              pillColor = '#166534';
                            } else if (accuracy >= 80) {
                              statusEmoji = '🟡';
                              pillBg = '#fefce8';
                              pillColor = '#854d0e';
                            } else {
                              statusEmoji = '🔴';
                              pillBg = '#fef2f2';
                              pillColor = '#991b1b';
                            }
                          }

                          return (
                            <div key={f.key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#f8fafc', padding: '6px 8px', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '10.5px' }} title={f.keys}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', minWidth: 0 }}>
                                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: f.color, flexShrink: 0 }} />
                                <span style={{ fontWeight: 600, color: '#334155', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{f.label}</span>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                                <span style={{ color: '#64748b', fontSize: '9.5px' }}>{stats.total > 0 ? `${stats.correct}/${stats.total}` : '0/0'}</span>
                                <span style={{ fontSize: '9.5px', fontWeight: 700, padding: '1px 4px', borderRadius: '3px', background: pillBg, color: pillColor, display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
                                  {statusEmoji}{stats.total > 0 ? ` ${accuracy}%` : ''}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Centered Spacebar Thumbs row */}
                      <div style={{ marginTop: '6px' }}>
                        {(() => {
                          const stats = fingerStats['thumb'] || { total: 0, correct: 0 };
                          const accuracy = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 100;
                          let statusEmoji = '⚪';
                          let pillBg = '#f1f5f9';
                          let pillColor = '#64748b';
                          if (stats.total > 0) {
                            if (accuracy >= 90) { statusEmoji = '🟢'; pillBg = '#f0fdf4'; pillColor = '#166534'; }
                            else if (accuracy >= 80) { statusEmoji = '🟡'; pillBg = '#fefce8'; pillColor = '#854d0e'; }
                            else { statusEmoji = '🔴'; pillBg = '#fef2f2'; pillColor = '#991b1b'; }
                          }
                          return (
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '10.5px', background: '#f8fafc', padding: '6px 8px', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#B0BEC5' }} />
                                <span style={{ fontWeight: 600, color: '#334155' }}>Thumbs (Spacebar)</span>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <span style={{ color: '#64748b', fontSize: '9.5px' }}>{stats.total > 0 ? `${stats.correct}/${stats.total}` : '0/0'}</span>
                                <span style={{ fontSize: '9.5px', fontWeight: 700, padding: '1px 4px', borderRadius: '3px', background: pillBg, color: pillColor, display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
                                  {statusEmoji}{stats.total > 0 ? ` ${accuracy}%` : ''}
                                </span>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  </div>
                )}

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
                  passageCategory: levelNumber === 30 ? "complete-typing-course" : "custom",
                  customPassage: levelNumber === 30 ? undefined : fullPracticeText,
                  qualificationCriteria: levelNumber === 30
                    // The report's verdict must match the graduation bar.
                    ? { minWpm: LEVEL30_PASS.minWpm, minAccuracy: LEVEL30_PASS.minAccuracy }
                    : {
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
                onStart={handleTypingEngineStart}
                onTestComplete={handleTypingEngineComplete}
              />
            </div>
          )}

        </div>{/* end level-body */}

        {/* ── Practice Progress Dashboard (Attempt History & Rhythm Consistency) ── */}
        {renderPracticeProgressDashboard()}

        {/* ── Level Theory & Educational Help Section (SEO & Learning Content) ── */}
        {renderLevelTheoryContent(levelNumber)}

        {/* ── Result Modal — Only for Level 1-13 ── */}
        {isCompleted && levelNumber <= 13 && (
          <div className="result-modal-overlay">
            <div className="result-modal level-card">
              <button className="result-modal-close" onClick={() => setIsCompleted(false)}>
                ✕
              </button>
              <div className="result-header">
                <div className="completion-badge">
                  {drillOutcome?.passed
                    ? 'Level Complete!'
                    : drillOutcome?.finished
                      ? `Target Not Met: ${drillTargetWpm} WPM & ${drillTargetAccuracy}% Accuracy`
                      : 'Not Complete: Type the Drill to the End'}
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
                <button className="btn-retry" onClick={retryLevel}>
                  Retry Level
                </button>
                {levelNumber < 30 && drillOutcome?.passed && (
                  <button className="btn-next" onClick={handleNextLevel}>
                    Next Level
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── Level 30 Graduation Modal ── */}
        {showLevel30GraduationModal && level30Results && (
          <div className="result-modal-overlay" style={{ zIndex: 9999 }}>
            <div className="result-modal level-card" style={{ maxWidth: '580px', width: '92%', textAlign: 'center', padding: '32px 24px' }}>
              <button className="result-modal-close" onClick={() => setShowLevel30GraduationModal(false)}>
                ✕
              </button>
              
              {level30Results.passed ? (
                <div>
                  <div style={{ fontSize: '48px', marginBottom: '8px' }}>🎓</div>
                  <span style={{ background: '#dcfce7', color: '#15803d', fontWeight: 800, fontSize: '12px', padding: '4px 12px', borderRadius: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Course Passed • 30/30 Milestones Mastered
                  </span>
                  <h2 style={{ color: '#0a192f', fontSize: '24px', margin: '12px 0 6px 0', fontWeight: 800 }}>
                    Congratulations, Graduate!
                  </h2>
                  <p style={{ color: '#64748b', fontSize: '14px', margin: '0 0 20px 0' }}>
                    You have successfully passed the Level 30 Final Assessment and unlocked your official <strong>Certificate of Course Completion</strong>!
                  </p>

                  <div style={{ background: '#f8fafc', padding: '14px 20px', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-around', margin: '0 0 24px 0' }}>
                    <div>
                      <span style={{ fontSize: '11.5px', color: '#64748b', display: 'block', fontWeight: 600 }}>Graduation Speed</span>
                      <strong style={{ fontSize: '18px', color: '#0a192f' }}>{level30Results.wpm} WPM</strong>
                    </div>
                    <div style={{ borderLeft: '1px solid #cbd5e1' }} />
                    <div>
                      <span style={{ fontSize: '11.5px', color: '#64748b', display: 'block', fontWeight: 600 }}>Final Accuracy</span>
                      <strong style={{ fontSize: '18px', color: '#16a34a' }}>{level30Results.accuracy}%</strong>
                    </div>
                    <div style={{ borderLeft: '1px solid #cbd5e1' }} />
                    <div>
                      <span style={{ fontSize: '11.5px', color: '#64748b', display: 'block', fontWeight: 600 }}>Standard</span>
                      <strong style={{ fontSize: '18px', color: '#1e3a8a' }}>Passed ✅</strong>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <button
                      type="button"
                      onClick={() => {
                        setShowLevel30GraduationModal(false);
                        setShowCourseCertModal(true);
                      }}
                      style={{
                        background: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '6px',
                        padding: '13px 20px',
                        fontSize: '15px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        boxShadow: '0 4px 12px rgba(37, 99, 235, 0.3)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px'
                      }}
                    >
                      <FontAwesomeIcon icon={faAward} />
                      Claim &amp; Download Official Certificate ➔
                    </button>

                    <button
                      type="button"
                      onClick={() => navigate('/courses/complete-typing-course')}
                      style={{
                        background: 'transparent',
                        color: '#64748b',
                        border: '1px solid #cbd5e1',
                        borderRadius: '6px',
                        padding: '10px 16px',
                        fontSize: '13.5px',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      Claim Later from My Dashboard
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <div style={{ fontSize: '42px', marginBottom: '8px' }}>⚠️</div>
                  <span style={{ background: '#fef3c7', color: '#b45309', fontWeight: 800, fontSize: '12px', padding: '4px 12px', borderRadius: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Benchmark Required: 95% Accuracy &amp; 30+ WPM
                  </span>
                  <h2 style={{ color: '#0a192f', fontSize: '22px', margin: '12px 0 6px 0', fontWeight: 800 }}>
                    Almost There!
                  </h2>
                  <p style={{ color: '#64748b', fontSize: '14px', margin: '0 0 18px 0' }}>
                    To unlock your official Graduation Certificate, Level 30 requires at least <strong>95% accuracy</strong> and <strong>30 WPM</strong>. You scored {level30Results.accuracy}% accuracy at {level30Results.wpm} WPM.
                    {level30Results.tooShort ? ` A result counts only after at least ${level30Results.minSeconds} seconds of typing.` : ''}
                  </p>

                  <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                    <button
                      className="btn-retry"
                      onClick={() => {
                        // Press Start in the test to sit it again.
                        handleRetry();
                        setShowLevel30GraduationModal(false);
                      }}
                      style={{ padding: '10px 20px', fontWeight: 700 }}
                    >
                      Retry Final Test
                    </button>
                    <button 
                      style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '10px 18px', fontWeight: 600, color: '#334155', cursor: 'pointer' }}
                      onClick={() => navigate('/courses/complete-typing-course')}
                    >
                      Back to Course
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── Official Course Completion Certificate Modal ── */}
        <CourseCertificateModal
          isOpen={showCourseCertModal}
          onClose={() => setShowCourseCertModal(false)}
          courseData={{
            courseId: 'complete-typing-course',
            courseName: 'Complete Touch Typing Course',
            totalModules: 30,
            // Only a passed Level 30 result; the modal refuses to issue without one.
            typingSpeed: level30Results?.passed ? level30Results.wpm : undefined,
            accuracy: level30Results?.passed ? level30Results.accuracy : undefined
          }}
        />

      </div>
    </>
  );
};

export default CompleteTypingCourseLevel;
