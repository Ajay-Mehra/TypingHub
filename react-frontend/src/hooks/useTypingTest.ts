import { useState, useEffect, useRef, useCallback } from 'react';
import { API_CONFIG } from '../config/api';
import { getAccessToken } from '../utils/authToken';
import { alignTexts } from '../typing/alignText';
import { alignmentToTypingStats, buildForensicReport } from '../typing/buildForensicReport';
import { ForensicReport, PassageHighlight, SscTypingStats } from '../typing/alignmentTypes';
interface PassageItem {
  id?: number;
  title?: string;
  content: string;
}

interface TestConfig {
  testName: string;
  timeLimit: number;
  passageCategory: string;
  qualificationCriteria: {
    minWpm: number;
    minAccuracy: number;
  };
  customPassage?: string;
  initialPassageIndex?: number;
  /** Locks Backspace/Delete off for the whole attempt (competition rule). */
  disableBackspace?: boolean;
  /** The page fixes the Backspace rule; the student cannot change it. */
  lockBackspaceSetting?: boolean;
}

const DEFAULT_PASSAGE: PassageItem = {
  id: 0,
  title: 'Practice Passage',
  content:
    'The quick brown fox jumps over the lazy dog. Practice typing regularly to improve your speed and accuracy for government examinations. Focus on correct spelling and proper spacing between words.',
};

const INITIAL_STATS: SscTypingStats = {
  grossSpeed: 0,
  netSpeed: 0,
  accuracy: 0,
  wordAccuracy: 0,
  mistakes: 0,
  fullMistakes: 0,
  halfMistakes: 0,
  timeTaken: 0,
  minDurationSeconds: 0,
  backspaces: 0,
  totalWords: 0,
  correctWords: 0,
  incorrectWords: 0,
  correctChars: 0,
  totalChars: 0,
  mistakeRate: 0,
  isQualified: false,
  idleTime: 0,
  breakdown: {
    missingChars: 0,
    extraChars: 0,
    wrongChars: 0,
    missingWords: 0,
    extraWords: 0,
    wrongWords: 0,
    missingSpaces: 0,
    extraSpaces: 0,
    punctuationErrors: 0,
    capitalizationErrors: 0,
    fullMistakes: 0,
    halfMistakes: 0,
    totalWeightedErrors: 0,
  },
};

export const useTypingTest = (config: TestConfig) => {
  const [passages, setPassages] = useState<PassageItem[]>([]);
  const [selectedPassageIndex, setSelectedPassageIndex] = useState(config.initialPassageIndex ?? 0);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [timeLeft, setTimeLeft] = useState(config.timeLimit);
  const [selectedDuration, setSelectedDuration] = useState(config.timeLimit);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [typingStats, setTypingStats] = useState<SscTypingStats>(INITIAL_STATS);
  const [forensicReport, setForensicReport] = useState<ForensicReport | null>(null);
  const [typedText, setTypedText] = useState('');
  const [backspaceCount, setBackspaceCount] = useState(0);
  const [idleTime, setIdleTime] = useState(0);
  const [examMode, setExamMode] = useState<'Paper Typing' | 'Screen Typing'>('Screen Typing');
  const [backspaceEnabled, setBackspaceEnabled] = useState(!config.disableBackspace);

  const timerIntervalRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const idleIntervalRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const typingAreaRef = useRef<HTMLTextAreaElement>(null);
  const sampleTextContainerRef = useRef<HTMLDivElement>(null);
  const sampleTextRef = useRef<HTMLParagraphElement>(null);
  const charElementsRef = useRef<HTMLSpanElement[]>([]);
  const renderedPassageRef = useRef<string | null>(null);
  const previousHighlightsRef = useRef<PassageHighlight[]>([]);
  const lastKeypressTimeRef = useRef(Date.now());
  const IDLE_THRESHOLD_SEC = 10;

  const normalizeQuotes = (text: string) =>
    text.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"');

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const getPassageContent = useCallback((): string => {
    const p = passages[selectedPassageIndex];
    // Collapse ALL whitespace runs to a single space.
    //
    // Three components index into this string with different assumptions:
    // buildPassageDom splits on /\s+/, alignTexts computes indices over the raw
    // string, and applyHighlights/scrollToTypingPosition walk it skipping only
    // the literal ' ' character. A passage containing a newline or tab
    // therefore desynchronised the span stream from the passage indices by one
    // position per whitespace character — real mistakes were painted green and
    // the tail of the passage was never highlighted at all. Normalising once,
    // here, gives all three a single coordinate system.
    return normalizeQuotes(p?.content || '').replace(/\s+/g, ' ').trim();
  }, [passages, selectedPassageIndex]);

  const startTimeRef = useRef<number | null>(null);
  // Wall-clock instant at which the current pause began, or null when running.
  const pausedAtRef = useRef<number | null>(null);
  // Holds the current submitTest so the countdown can fire it without
  // re-subscribing on every keystroke.
  const submitTestRef = useRef<(() => void) | null>(null);

  const getElapsedSeconds = useCallback((): number => {
    if (startTimeRef.current === null && startTime === null) return 0;
    const refStart = startTimeRef.current ?? startTime ?? Date.now();
    // While paused, freeze the clock at the moment the pause started. Pause
    // used to only set a flag, so paused wall-clock time was still counted as
    // typing time: it deflated WPM and silently burned the countdown, and a
    // long enough pause made the timer expire the instant the test resumed.
    const now = pausedAtRef.current ?? Date.now();
    return Math.max(0, Math.round((now - refStart) / 1000));
  }, [startTime]);

  const resetCounters = useCallback(() => {
    setTypedText('');
    setBackspaceCount(0);
    setIdleTime(0);
    setTypingStats(INITIAL_STATS);
    setForensicReport(null);
    setIsSubmitted(false);
    lastKeypressTimeRef.current = Date.now();
  }, []);

  const buildPassageDom = useCallback((text: string) => {
    if (!sampleTextRef.current) return;

    // Starting/restarting normally uses the passage already on screen. Reuse
    // its nodes: rebuilding thousands of spans during focus delayed the tap.
    if (renderedPassageRef.current === text && sampleTextRef.current.hasChildNodes()) {
      for (const el of charElementsRef.current) {
        if (el.classList.contains('correct-char') || el.classList.contains('incorrect-char')) {
          el.classList.remove('correct-char', 'incorrect-char');
        }
      }
      previousHighlightsRef.current = [];
      return;
    }

    sampleTextRef.current.innerHTML = '';
    renderedPassageRef.current = text;
    previousHighlightsRef.current = [];
    const fragment = document.createDocumentFragment();
    const elements: HTMLSpanElement[] = [];
    const words = text.trim().split(/\s+/);

    words.forEach((word, wordIndex) => {
      const wordSpan = document.createElement('span');
      wordSpan.className = 'word';

      for (let i = 0; i < word.length; i++) {
        const charSpan = document.createElement('span');
        charSpan.className = 'passage-char';
        charSpan.textContent = word[i];
        wordSpan.appendChild(charSpan);
        elements.push(charSpan);
      }

      fragment.appendChild(wordSpan);
      if (wordIndex < words.length - 1) {
        fragment.appendChild(document.createTextNode(' '));
      }
    });

    sampleTextRef.current.appendChild(fragment);
    charElementsRef.current = elements;
  }, []);

  const applyHighlights = useCallback(
    (highlights: PassageHighlight[]) => {
      if (examMode === 'Paper Typing') return;

      const chars = charElementsRef.current;
      if (!chars.length) return;

      const passage = getPassageContent();
      let spanIdx = 0;

      for (let i = 0; i < passage.length && spanIdx < chars.length; i++) {
        if (passage[i] === ' ') continue;

        const el = chars[spanIdx];
        // Most of a passage has not changed since the last key. Avoid touching
        // thousands of future character nodes on every input event.
        if ((previousHighlightsRef.current[i] || 'none') === (highlights[i] || 'none')) {
          spanIdx++;
          continue;
        }
        if (el) {
          if (highlights[i] === 'correct') {
            if (!el.classList.contains('correct-char')) {
              el.classList.remove('incorrect-char');
              el.classList.add('correct-char');
            }
          } else if (highlights[i] === 'error') {
            if (!el.classList.contains('incorrect-char')) {
              el.classList.remove('correct-char');
              el.classList.add('incorrect-char');
            }
          } else {
            el.classList.remove('correct-char', 'incorrect-char');
          }
        }
        spanIdx++;
      }
      previousHighlightsRef.current = highlights;
    },
    [examMode, getPassageContent]
  );

  const scrollToTypingPosition = useCallback((highlights: PassageHighlight[]) => {
    const container = sampleTextContainerRef.current;
    const chars = charElementsRef.current;
    if (!container || !chars.length) return;

    let lastActive = -1;
    for (let i = highlights.length - 1; i >= 0; i--) {
      if (highlights[i] !== 'none') {
        lastActive = i;
        break;
      }
    }
    if (lastActive < 0) return;

    const passage = getPassageContent();
    let spanIdx = 0;
    for (let i = 0; i < passage.length && spanIdx < chars.length; i++) {
      if (passage[i] === ' ') continue;
      if (i >= lastActive) {
        // scrollIntoView also scrolls the page, pulling a phone's focused
        // keyboard/input away on every keystroke. Move only the passage pane.
        const character = chars[spanIdx];
        if (character) {
          const pane = container.getBoundingClientRect();
          const caret = character.getBoundingClientRect();
          const scale = container.offsetHeight ? pane.height / container.offsetHeight : 1;
          const top = pane.top + container.clientTop * scale;
          const bottom = top + container.clientHeight * scale;
          if (caret.top < top) container.scrollTop += (caret.top - top) / scale;
          else if (caret.bottom > bottom) container.scrollTop += (caret.bottom - bottom) / scale;
        }
        break;
      }
      spanIdx++;
    }
  }, [getPassageContent]);

  const runAlignment = useCallback(
    (text: string, forSubmit = false) => {
      const passage = getPassageContent();
      if (!passage) return null;

      const lastWordIncomplete = !forSubmit && text.length > 0 && !text.endsWith(' ');
      const alignment = alignTexts(passage, text, lastWordIncomplete);
      const elapsedSec = getElapsedSeconds();

      const stats = alignmentToTypingStats(
        alignment,
        elapsedSec,
        backspaceCount,
        idleTime,
        config.qualificationCriteria.minWpm,
        config.qualificationCriteria.minAccuracy,
        config.timeLimit
      );

      return { alignment, stats };
    },
    [getPassageContent, getElapsedSeconds, backspaceCount, idleTime, config.qualificationCriteria]
  );

  const processTyping = useCallback(
    (text: string, forSubmit = false) => {
      const result = runAlignment(text, forSubmit);
      if (!result) return;

      const { alignment, stats } = result;
      setTypingStats(stats);

      if (examMode === 'Screen Typing') {
        requestAnimationFrame(() => {
          applyHighlights(alignment.passageHighlights);
          scrollToTypingPosition(alignment.passageHighlights);
        });
      }

      return result;
    },
    [runAlignment, examMode, applyHighlights, scrollToTypingPosition]
  );

  const fetchPassages = useCallback(async () => {
    if (config.customPassage) {
      setPassages([{ id: 0, title: 'Custom Passage', content: config.customPassage }]);
      return;
    }

    try {
      // Course passages are served only to buyers, so send the session when there is one.
      const token = getAccessToken();
      const response = await fetch(
        `${API_CONFIG.BASE_URL}/passages/test/${encodeURIComponent(config.passageCategory)}`,
        token ? { headers: { Authorization: `Bearer ${token}` } } : undefined
      );
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      setPassages(data?.length > 0 ? data : [DEFAULT_PASSAGE]);
    } catch {
      setPassages([DEFAULT_PASSAGE]);
    }
  }, [config.passageCategory, config.customPassage]);

  const displayPassage = useCallback(() => {
    const content = getPassageContent();
    if (content) {
      buildPassageDom(content);
    }
  }, [getPassageContent, buildPassageDom]);

  const startTest = useCallback(() => {
    if (isRunning) return;
    resetCounters();
    const now = Date.now();
    setIsRunning(true);
    setIsPaused(false);
    setStartTime(now);
    startTimeRef.current = now;
    // Clear any stale pause marker from a previous attempt, otherwise the
    // frozen clock would carry over and elapsed time would read as 0 forever.
    pausedAtRef.current = null;
    setTimeLeft(selectedDuration);
    buildPassageDom(getPassageContent());

    if (typingAreaRef.current) {
      typingAreaRef.current.readOnly = false;
      typingAreaRef.current.disabled = false;
      typingAreaRef.current.focus();
    }

  }, [isRunning, resetCounters, selectedDuration, buildPassageDom, getPassageContent]);

  const pauseTest = useCallback(() => {
    if (!isRunning || isPaused) return;
    // Record when the pause started so the elapsed-time calculation can exclude it.
    pausedAtRef.current = Date.now();
    setIsPaused(true);
    if (typingAreaRef.current) typingAreaRef.current.readOnly = true;
  }, [isRunning, isPaused]);

  const resumeTest = useCallback(() => {
    if (!isRunning || !isPaused) return;
    // Push the start instant forward by however long we were paused, so the
    // paused interval disappears from both the countdown and the WPM maths.
    if (pausedAtRef.current !== null && startTimeRef.current !== null) {
      const pausedFor = Date.now() - pausedAtRef.current;
      startTimeRef.current += pausedFor;
      setStartTime((prev) => (prev === null ? prev : prev + pausedFor));
    }
    pausedAtRef.current = null;
    setIsPaused(false);
    if (typingAreaRef.current) {
      typingAreaRef.current.readOnly = false;
      typingAreaRef.current.focus();
    }
  }, [isRunning, isPaused]);

  const restartTest = useCallback(() => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    setIsRunning(false);
    setIsPaused(false);
    setStartTime(null);
    startTimeRef.current = null;
    pausedAtRef.current = null;
    setTimeLeft(selectedDuration);
    resetCounters();
    buildPassageDom(getPassageContent());

    if (typingAreaRef.current) {
      typingAreaRef.current.readOnly = true;
      typingAreaRef.current.blur();
    }
  }, [selectedDuration, resetCounters, buildPassageDom, getPassageContent]);

  const submitTest = useCallback(() => {
    if (isSubmitted) return;

    setIsRunning(false);
    setIsPaused(false);
    if (typingAreaRef.current) typingAreaRef.current.readOnly = true;

    const result = processTyping(typedText, true);
    if (result) {
      const secs = getElapsedSeconds();
      setForensicReport(
        buildForensicReport(
          result.alignment,
          secs,
          backspaceCount,
          config.qualificationCriteria.minWpm,
          config.qualificationCriteria.minAccuracy,
          config.timeLimit
        )
      );
      setTypingStats(
        alignmentToTypingStats(
          result.alignment,
          secs,
          backspaceCount,
          idleTime,
          config.qualificationCriteria.minWpm,
          config.qualificationCriteria.minAccuracy,
          config.timeLimit
        )
      );
    }
    setIsSubmitted(true);
  }, [
    isSubmitted,
    typedText,
    processTyping,
    getElapsedSeconds,
    backspaceCount,
    idleTime,
    config.qualificationCriteria,
  ]);

  // Always points at the latest submitTest, so the countdown interval can call
  // it without listing it as a dependency (see the timer effect below).
  useEffect(() => {
    submitTestRef.current = submitTest;
  }, [submitTest]);

  const handlePassageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (!isRunning) {
      setSelectedPassageIndex(parseInt(e.target.value, 10));
      resetCounters();
    }
  };

  const handleDurationChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const d = parseInt(e.target.value, 10);
    setSelectedDuration(d);
    if (!isRunning) setTimeLeft(d);
  };

  const handleExamModeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (!isRunning) setExamMode(e.target.value as 'Paper Typing' | 'Screen Typing');
  };

  const handleBackspaceSettingChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (!isRunning && !config.disableBackspace && !config.lockBackspaceSetting) setBackspaceEnabled(e.target.value === 'enabled');
  };

  const handleTypingChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      if (!isRunning || isPaused) return;
      const newText = normalizeQuotes(e.target.value);
      // Software keyboards/IME can dispatch input without a physical keydown.
      lastKeypressTimeRef.current = Date.now();
      setTypedText(newText);
      processTyping(newText, false);
    },
    [isRunning, isPaused, processTyping]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (!isRunning || isPaused) return;
      lastKeypressTimeRef.current = Date.now();

      const blocked = [
        'Tab', 'Enter', 'Escape', 'Home', 'End', 'PageUp', 'PageDown',
        'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
        'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12',
      ];
      if (blocked.includes(e.key)) {
        e.preventDefault();
        return;
      }
      if (e.ctrlKey && ['a', 'c', 'v', 'x', 'z'].includes(e.key.toLowerCase())) {
        e.preventDefault();
        return;
      }
      if (e.altKey && ['tab', 'f4'].includes(e.key.toLowerCase())) {
        e.preventDefault();
        return;
      }
      // Delete is a correction key exactly like Backspace: it removes typed
      // characters. It was neither blocked when backspace is disabled — so the
      // "Backspace disabled" exam restriction was bypassable just by using
      // Delete — nor counted, so the backspace metric under-reported.
      if (e.key === 'Backspace' || e.key === 'Delete') {
        if (!backspaceEnabled) {
          e.preventDefault();
          return;
        }
        const el = typingAreaRef.current;
        if (el) {
          const selStart = el.selectionStart ?? 0;
          const selEnd = el.selectionEnd ?? 0;
          let count: number;
          if (selStart !== selEnd) {
            count = Math.max(1, selEnd - selStart);
          } else if (e.key === 'Backspace') {
            count = selStart > 0 ? 1 : 0;
          } else {
            // Delete removes the character AFTER the caret.
            count = selStart < el.value.length ? 1 : 0;
          }
          if (count > 0) setBackspaceCount((prev) => prev + count);
        }
      }
    },
    [isRunning, isPaused, backspaceEnabled]
  );

  const preventClipboard = (e: React.ClipboardEvent) => e.preventDefault();
  const preventContextMenu = (e: React.MouseEvent) => e.preventDefault();
  const preventDrag = (e: React.DragEvent) => e.preventDefault();

  useEffect(() => {
    fetchPassages();
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      if (idleIntervalRef.current) clearInterval(idleIntervalRef.current);
    };
  }, [fetchPassages]);

  useEffect(() => {
    if (passages.length > 0) displayPassage();
  }, [passages, selectedPassageIndex, displayPassage]);

  useEffect(() => {
    if (!isRunning || isPaused) {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = undefined;
      }
      return;
    }

    // Precision wall-clock timer.
    //
    // submitTest is reached through a ref rather than the dependency array.
    // Listing it as a dependency meant the effect tore down and recreated the
    // interval on EVERY keystroke (submitTest is a useCallback over typedText),
    // so a candidate typing continuously never let a 500ms tick fire: the clock
    // appeared frozen and the time-up auto-submit never ran.
    timerIntervalRef.current = setInterval(() => {
      if (!startTimeRef.current) return;
      const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
      const remaining = Math.max(0, selectedDuration - elapsed);
      setTimeLeft(remaining);
      if (remaining <= 0) {
        submitTestRef.current?.();
      }
    }, 500);

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [isRunning, isPaused, selectedDuration]);

  useEffect(() => {
    if (!isRunning || isPaused) {
      if (idleIntervalRef.current) clearInterval(idleIntervalRef.current);
      return;
    }

    idleIntervalRef.current = setInterval(() => {
      const idle = (Date.now() - lastKeypressTimeRef.current) / 1000;
      if (idle > IDLE_THRESHOLD_SEC) setIdleTime((prev) => prev + 1);
    }, 1000);

    return () => {
      if (idleIntervalRef.current) clearInterval(idleIntervalRef.current);
    };
  }, [isRunning, isPaused]);

  useEffect(() => {
    if (examMode === 'Paper Typing') {
      previousHighlightsRef.current = [];
      charElementsRef.current.forEach((el) =>
        el.classList.remove('correct-char', 'incorrect-char')
      );
    } else if (typedText && isRunning) {
      processTyping(typedText, false);
    }
  }, [examMode]); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    passages,
    selectedPassageIndex,
    isRunning,
    isPaused,
    isSubmitted,
    timeLeft,
    selectedDuration,
    typingStats,
    forensicReport,
    typedText,
    examMode,
    backspaceEnabled,
    startTime,
    typingAreaRef,
    sampleTextContainerRef,
    sampleTextRef,
    formatTime,
    startTest,
    pauseTest,
    resumeTest,
    restartTest,
    submitTest,
    handlePassageChange,
    handleDurationChange,
    handleExamModeChange,
    handleBackspaceSettingChange,
    handleTypingChange,
    handleKeyDown,
    handlePaste: preventClipboard,
    handleCopy: preventClipboard,
    handleCut: preventClipboard,
    handleContextMenu: preventContextMenu,
    handleDragStart: preventDrag,
    handleDrop: preventDrag,
    config,
  };
};
