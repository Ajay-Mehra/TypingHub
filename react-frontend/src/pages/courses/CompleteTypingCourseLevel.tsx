import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faTrophy, faRotateLeft, faArrowRight, faClock, faBullseye, faLightbulb, faKeyboard } from '@fortawesome/free-solid-svg-icons';
import KeyboardFingerChart from '../../components/typing/KeyboardFingerChart';
import TypingEngine from '../../components/common/TypingEngine';
import { API_CONFIG } from '../../config/api';
import handsOverlayImg from '../../assets/hands-overlay.png';
import typingPostureImg from '../../assets/typing-posture-guide.png';
import fingerStretchesImg from '../../assets/finger-stretches-guide.png';
import wristPostureImg from '../../assets/wrist-posture-guide.png';
import homeRowHandImg from '../../assets/home-row-hand-guide.png';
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
  const [soundEnabled, setSoundEnabled] = useState(true);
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
      
      // Play mechanical sound on key press
      if (soundEnabled && newTypedText.length > typedText.length) {
        const lastIndex = newTypedText.length - 1;
        const isCorrect = newTypedText[lastIndex] === fullPracticeText[lastIndex];
        playClickSound(!isCorrect);
      }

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

  const renderLevelTheoryContent = (level: number) => {
    const theoryData: { [key: number]: { title: string, subtitle: string, steps: string[], tips: string[] } } = {
      1: {
        title: "Level 1: Left Hand Home Row Keys (A, S, D, F)",
        subtitle: "The foundation of touch typing starts with learning to anchor your left hand fingers on the Home Row keys.",
        steps: [
          "Place your Left Pinky finger on the 'A' key.",
          "Place your Left Ring finger on the 'S' key.",
          "Place your Left Middle finger on the 'D' key.",
          "Place your Left Index finger on the 'F' key.",
          "Keep your left wrist straight and fingers curved over the keys."
        ],
        tips: [
          "Always rest your fingers lightly on these home keys, using them as your reference anchors.",
          "Try to type with your eyes focused solely on the screen, not your hands.",
          "Press keys gently; touch typing requires muscle precision rather than physical force."
        ]
      },
      2: {
        title: "Level 2: Right Hand Home Row Keys (J, K, L, ;)",
        subtitle: "Complete your Home Row placement by anchoring your right hand fingers correctly.",
        steps: [
          "Place your Right Index finger on the 'J' key (feel the raised tactile marker/bump).",
          "Place your Right Middle finger on the 'K' key.",
          "Place your Right Ring finger on the 'L' key.",
          "Place your Right Pinky finger on the ';' (Semicolon) key.",
          "Rest your right thumb lightly on the Spacebar."
        ],
        tips: [
          "The tactile bump on the 'J' key is designed to guide your hand alignment in absolute darkness.",
          "Do not look down when your fingers drift; slide your index finger until you feel the bump.",
          "Maintain a relaxed shoulder and arm posture to prevent typing fatigue."
        ]
      },
      3: {
        title: "Level 3: Left Hand Home Row Extensions (Left Hand Stretches)",
        subtitle: "Practice stretching your left hand index finger slightly to reach adjacent keys without moving your hand position.",
        steps: [
          "Keep your fingers anchored on A, S, D, F keys.",
          "Stretch your Left Index finger slightly to strike the 'G' key.",
          "Immediately snap your Index finger back to its 'F' home position after the strike.",
          "Ensure your left pinky, ring, and middle fingers remain anchored on A, S, and D."
        ],
        tips: [
          "Keep the hand static; only the index finger should perform the sideways stretch.",
          "Focus on snapping back to home row quickly to maintain layout tracking.",
          "Speed will improve as the finger joint learns the exact sideways displacement distance."
        ]
      },
      4: {
        title: "Level 4: Right Hand Home Row Extensions (Right Hand Stretches)",
        subtitle: "Strengthen your right hand by mastering index stretches to adjacent home row keys.",
        steps: [
          "Keep your right hand fingers anchored on J, K, L, ; keys.",
          "Stretch your Right Index finger slightly to strike the 'H' key.",
          "Immediately snap your Index finger back to its 'J' home position after striking.",
          "Make sure your right thumb remains resting lightly on the Spacebar."
        ],
        tips: [
          "Do not shift your entire hand to the left; only stretch the index finger.",
          "Practice keeping your wrists stable to ensure consistent finger strike trajectories.",
          "Regular short practice rounds help reinforce the index sideways motor memory."
        ]
      },
      5: {
        title: "Level 5: All Home Row Keys (Culmination of Row 2)",
        subtitle: "Now combine both left and right hand placements, including index finger extensions, for full Home Row mastery.",
        steps: [
          "Anchor left hand on A, S, D, F and right hand on J, K, L, ; keys.",
          "Use Left Index to strike 'F' and 'G'. Use Right Index to strike 'J' and 'H'.",
          "Rest both thumbs lightly over the Spacebar.",
          "Type the combined strings smoothly in a relaxed, rhythmic pattern."
        ],
        tips: [
          "Home Row represents the central anchor. All upper and lower row keys will be reached from this anchor.",
          "This is the most critical level of basic training; achieve 95%+ accuracy before moving up.",
          "If you make a mistake, stop for a second, return fingers to reference anchors, and continue."
        ]
      },
      6: {
        title: "Level 6: Left Hand Top Row Reaches (Q, W, E, R, T)",
        subtitle: "Learn to stretch your left hand fingers upwards to type the top row keys.",
        steps: [
          "Anchor fingers on Home Row (A, S, D, F).",
          "Stretch Left Pinky up to strike 'Q'. Stretch Left Ring up to strike 'W'.",
          "Stretch Left Middle up to strike 'E'. Stretch Left Index up to strike 'R' or 'T'.",
          "Immediately return the striking finger back down to its home row anchor."
        ],
        tips: [
          "Do not lift your entire hand off the Home Row; keep non-striking fingers lightly anchored.",
          "Ensure your fingers travel in a straight diagonal path up to the top row keys.",
          "The 'E' and 'R' keys are high-frequency characters; focus on mastering their exact position."
        ]
      },
      7: {
        title: "Level 7: Right Hand Top Row Reaches (Y, U, I, O, P)",
        subtitle: "Practice upward stretches with your right hand fingers to reach the top row keys.",
        steps: [
          "Anchor fingers on Home Row (J, K, L, ;).",
          "Stretch Right Index up to strike 'Y' or 'U'. Stretch Right Middle up to strike 'I'.",
          "Stretch Right Ring up to strike 'O'. Stretch Right Pinky up to strike 'P'.",
          "Return the striking finger to its home key position immediately."
        ],
        tips: [
          "Ensure your right pinky finger extends properly to strike the 'P' key cleanly.",
          "Keep your wrists suspended slightly above the desk to make upward reaches easier.",
          "Look at the screen visual keyboard guides to check finger placement paths."
        ]
      },
      8: {
        title: "Level 8: Complete Top Row Practice (QWERTYUIOP)",
        subtitle: "Synthesize all upward stretches with both hands for complete Top Row coverage.",
        steps: [
          "Rest fingers on Home Row anchors.",
          "Use the corresponding finger for each top row key (Left pinky for Q, Right pinky for P, etc.).",
          "Return fingers back to home row anchors after every key strike.",
          "Coordinate smooth, alternating left/right hand typing patterns."
        ],
        tips: [
          "This level tests your hand coordination across the two upper row halves.",
          "Maintain a steady, slow typing rhythm. Accuracy is the key benchmark for Top Row mastery.",
          "Relax your hands; tense fingers will overshoot or undershoot the keys."
        ]
      },
      9: {
        title: "Level 9: Left Hand Bottom Row Reaches (Z, X, C, V)",
        subtitle: "Learn to curl your left hand fingers downwards to strike the bottom row keys.",
        steps: [
          "Anchor left hand on A, S, D, F keys.",
          "Curl Left Pinky down to strike 'Z'. Curl Left Ring down to strike 'X'.",
          "Curl Left Middle down to strike 'C'. Curl Left Index down to strike 'V'.",
          "Snap the finger back up to its home key anchor immediately."
        ],
        tips: [
          "Curling fingers down can feel restrictive at first; keep your wrist relaxed to ease the reach.",
          "Use a light tapping motion rather than pressing down heavily.",
          "Avoid shifting your whole hand down; keep your anchor reference points active."
        ]
      },
      10: {
        title: "Level 10: Right Hand Bottom Row Reaches (B, N, M, ,, .)",
        subtitle: "Practice downward curls with your right hand fingers to reach bottom row characters.",
        steps: [
          "Anchor right hand on J, K, L, ; keys.",
          "Curl Right Index down to strike 'B' or 'N' or 'M'.",
          "Curl Right Middle down to strike ','. Curl Right Ring down to strike '.'.",
          "Return your fingers to their home keys after the strike."
        ],
        tips: [
          "Note that the 'B' key is struck by the Left Index finger, while 'N' is struck by the Right Index finger.",
          "Make sure your ring finger curls correctly for the '.' (period) key, which is common in prose.",
          "Check highlights on the virtual keyboard to verify target keys."
        ]
      },
      11: {
        title: "Level 11: Complete Bottom Row Practice (Z X C V B N M)",
        subtitle: "Integrate bottom row stretches across both hands to complete the primary letter keys.",
        steps: [
          "Keep hands aligned on home row anchors.",
          "Perform downward stretches using the correct finger for each bottom row key.",
          "Alternate fingers fluidly without losing your anchor reference points.",
          "Type common bottom row letter combinations steadily."
        ],
        tips: [
          "Bottom row stretches require a high degree of finger flexibility; warm up with slow practice.",
          "Keep your fingers resting close to the key surfaces to minimize key travel distance.",
          "Check your accuracy scorecard regularly to spot which fingers need focus."
        ]
      },
      12: {
        title: "Level 12: Number Row Reaches & Basics (1 to 0)",
        subtitle: "Extend your fingers upward past the top row to reach the numeric keyboard section.",
        steps: [
          "Keep your default home row anchors active.",
          "Extend fingers far up to strike the numbers: Left pinky for '1', Right pinky for '0', etc.",
          "Use the same finger mapping categories as the top row keys.",
          "Bring fingers back to home row positions immediately after striking."
        ],
        tips: [
          "The number row represents the longest reach on the keyboard; maintain high wrist suspension.",
          "Make sure to return to the home row to keep from getting lost on the grid.",
          "Practicing number keys builds strong finger extensions crucial for typing codes and stats."
        ]
      },
      13: {
        title: "Level 13: Full Alphanumeric Keyboard Integration",
        subtitle: "The ultimate lesson for levels 1-13, combining all letter, number, and basic punctuation keys.",
        steps: [
          "Maintain home row anchors dynamically across both hands.",
          "Type combined prose containing letters, numbers, and basic punctuation.",
          "Utilize correct fingers for all three rows and the spacebar.",
          "Keep your eyes strictly focused on the screen, relying completely on touch feel."
        ],
        tips: [
          "This level tests your absolute muscle memory across the entire typing grid.",
          "If your accuracy drops, slow down. Accuracy is more important than speed in government qualification exams.",
          "Celebrate meeting the 10 WPM and 70% accuracy target thresholds!"
        ]
      }
    };

    const data = theoryData[level] || theoryData[1];
    
    return (
      <div className="level-theory-section level-card" style={{ marginTop: '30px', padding: '24px', width: '100%', boxSizing: 'border-box' }}>
        
        {/* Centered Heading Block */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', marginBottom: '24px', borderBottom: '2px solid var(--gov-accent)', paddingBottom: '16px' }}>
          <FontAwesomeIcon icon={faKeyboard} style={{ color: 'var(--gov-accent)', fontSize: '28px', marginBottom: '8px' }} />
          <h2 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--gov-text)', fontFamily: 'Roboto Serif, serif', margin: '0 0 8px 0' }}>
            {data.title}
          </h2>
          <p style={{ color: '#475569', fontSize: '14.5px', maxWidth: '800px', lineHeight: '1.6', margin: 0 }}>
            {data.subtitle}
          </p>
        </div>

        {/* Text Guidelines Grid */}
        <div className="theory-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '28px', width: '100%' }}>
          <div style={{ background: '#f8fafc', padding: '18px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#1e3a8a', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <FontAwesomeIcon icon={faBullseye} /> Finger Positions & Actions
            </h3>
            <ul style={{ paddingLeft: '20px', margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {data.steps.map((step, i) => (
                <li key={i} style={{ fontSize: '13.5px', color: '#334155', lineHeight: '1.5' }}>{step}</li>
              ))}
            </ul>
          </div>

          <div style={{ background: '#fffbeb', padding: '18px', borderRadius: '8px', border: '1px solid #fef3c7' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#b45309', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <FontAwesomeIcon icon={faLightbulb} /> Professional Tips & Ergonomics
            </h3>
            <ul style={{ paddingLeft: '20px', margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {data.tips.map((tip, i) => (
                <li key={i} style={{ fontSize: '13.5px', color: '#78350f', lineHeight: '1.5' }}>{tip}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* 4 Horizontal Images Row (Full Width Coverage) */}
        <div className="theory-images-row" style={{ display: 'flex', gap: '16px', width: '100%', justifyContent: 'space-between', flexWrap: 'wrap' }}>
          
          {/* Image Card 1 */}
          <div style={{ flex: 1, minWidth: '220px', background: '#ffffff', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <h4 style={{ fontSize: '12px', fontWeight: 700, color: '#0f172a', marginBottom: '10px', textAlign: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '6px', width: '100%' }}>
              1. Sitting Posture
            </h4>
            <img 
              src={typingPostureImg} 
              alt="Typing Posture Guide" 
              style={{ width: '100%', height: 'auto', borderRadius: '6px', maxHeight: '140px', objectFit: 'contain' }} 
            />
          </div>

          {/* Image Card 2 */}
          <div style={{ flex: 1, minWidth: '220px', background: '#ffffff', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <h4 style={{ fontSize: '12px', fontWeight: 700, color: '#0f172a', marginBottom: '10px', textAlign: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '6px', width: '100%' }}>
              2. Wrist Placement
            </h4>
            <img 
              src={wristPostureImg} 
              alt="Wrist Posture Guide" 
              style={{ width: '100%', height: 'auto', borderRadius: '6px', maxHeight: '140px', objectFit: 'contain' }} 
            />
          </div>

          {/* Image Card 3 */}
          <div style={{ flex: 1, minWidth: '220px', background: '#ffffff', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <h4 style={{ fontSize: '12px', fontWeight: 700, color: '#0f172a', marginBottom: '10px', textAlign: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '6px', width: '100%' }}>
              3. Home Row Alignment
            </h4>
            <img 
              src={homeRowHandImg} 
              alt="Home Row Placement" 
              style={{ width: '100%', height: 'auto', borderRadius: '6px', maxHeight: '140px', objectFit: 'contain' }} 
            />
          </div>

          {/* Image Card 4 */}
          <div style={{ flex: 1, minWidth: '220px', background: '#ffffff', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <h4 style={{ fontSize: '12px', fontWeight: 700, color: '#0f172a', marginBottom: '10px', textAlign: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '6px', width: '100%' }}>
              4. Finger Stretch Zones
            </h4>
            <img 
              src={fingerStretchesImg} 
              alt="Finger Stretches Guide" 
              style={{ width: '100%', height: 'auto', borderRadius: '6px', maxHeight: '140px', objectFit: 'contain' }} 
            />
          </div>

        </div>
      </div>
    );
  };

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

        {/* ── Level Theory & Educational Help Section (SEO & Learning Content) ── */}
        {levelNumber <= 13 && renderLevelTheoryContent(levelNumber)}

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
