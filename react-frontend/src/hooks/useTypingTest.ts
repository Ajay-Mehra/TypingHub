import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { API_CONFIG } from '../config/api';
import { getAccessToken } from '../utils/authToken';
import { alignTexts } from '../typing/alignText';
import { alignmentToTypingStats, buildForensicReport } from '../typing/buildForensicReport';
import { ForensicReport, PassageHighlight, SscTypingStats } from '../typing/alignmentTypes';
import { applyHindiKey, HindiLayout, isDevanagariText } from '../typing/hindiKeymaps';

export type TypingLanguage = 'english' | 'hindi';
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
  /**
   * The exam also allows a Hindi typing test. Setting this shows the Language
   * selector on the same test, and is the Hindi qualifying speed.
   */
  hindiMinWpm?: number;
  /** Opens the test in Hindi (Hindi-only exams such as MP High Court AG-III). */
  defaultLanguage?: TypingLanguage;
  /** The layout the exam prescribes for Hindi; phones still use their own keyboard. */
  hindiLayout?: Exclude<HindiLayout, 'system'>;
}

/** Free Hindi passages used when an exam's own category has none in Hindi. */
const HINDI_FALLBACK_CATEGORY = 'Hindi Typing Test';

const DEFAULT_PASSAGE: PassageItem = {
  id: 0,
  title: 'Practice Passage',
  content:
    'The quick brown fox jumps over the lazy dog. Practice typing regularly to improve your speed and accuracy for government examinations. Focus on correct spelling and proper spacing between words.',
};

const DEFAULT_HINDI_PASSAGE: PassageItem = {
  id: 0,
  title: 'अभ्यास अनुच्छेद',
  content:
    'भारत एक विशाल देश है। यहाँ अनेक भाषाएँ बोली जाती हैं और हर क्षेत्र की अपनी संस्कृति है। नियमित अभ्यास से टाइपिंग की गति और शुद्धता दोनों बढ़ती हैं, इसलिए प्रतिदिन कुछ समय टाइपिंग के अभ्यास के लिए अवश्य निकालें।',
};

/**
 * Phones and tablets type Hindi through their own keyboard, not key emulation.
 * A touchscreen laptop can still hover with its touchpad, so it keeps the keys.
 */
const defaultHindiLayout = (examLayout?: HindiLayout): HindiLayout => {
  try {
    if (typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse) and (hover: none)').matches) return 'system';
  } catch {
    // matchMedia unavailable: fall through to the desktop default
  }
  return examLayout || 'remington';
};

/**
 * Splits a passage into the units drawn as one span: a base character with its
 * matras and signs, and a consonant joined to the next through a halant, so a
 * Devanagari letter is never split across spans (which breaks its shaping).
 * Latin text yields one unit per character, exactly as before.
 */
const clusterRanges = (text: string): Array<[number, number]> => {
  const ranges: Array<[number, number]> = [];
  let start = -1;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === ' ') {
      if (start >= 0) ranges.push([start, i]);
      start = -1;
      continue;
    }
    const prev = text[i - 1];
    const joins =
      start >= 0 &&
      (/\p{M}/u.test(ch) || ch === '\u200C' || ch === '\u200D' || prev === '\u094D' || prev === '\u200D');
    if (!joins) {
      if (start >= 0) ranges.push([start, i]);
      start = i;
    }
  }
  if (start >= 0) ranges.push([start, text.length]);
  return ranges;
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
  const [allPassages, setAllPassages] = useState<PassageItem[]>([]);
  const [hindiFallback, setHindiFallback] = useState<PassageItem[] | null>(null);
  const [language, setLanguage] = useState<TypingLanguage>(config.defaultLanguage === 'hindi' ? 'hindi' : 'english');
  const [hindiLayout, setHindiLayout] = useState<HindiLayout>(() => defaultHindiLayout(config.hindiLayout));
  const hindiEnabled = typeof config.hindiMinWpm === 'number';
  const isHindi = hindiEnabled && language === 'hindi';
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
  // Passage index range [start, end) drawn by each span in charElementsRef.
  const spanRangesRef = useRef<Array<[number, number]>>([]);
  const spanStatesRef = useRef<PassageHighlight[]>([]);
  // A typewriter-order ि is waiting for its consonant (Remington layout).
  const pendingIRef = useRef(false);
  const renderedPassageRef = useRef<string | null>(null);
  const previousHighlightsRef = useRef<PassageHighlight[]>([]);
  const lastKeypressTimeRef = useRef(Date.now());
  const IDLE_THRESHOLD_SEC = 10;

  // NFC on both sides, so a precomposed nukta letter (क़) typed by an IME
  // matches the same letter stored as consonant + nukta in a passage.
  const normalizeQuotes = (text: string) =>
    text.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').normalize('NFC');

  // English list hides Hindi passages; the Hindi list uses the exam's own Hindi
  // passages, else the shared Hindi set, else a built-in one.
  const passages = useMemo<PassageItem[]>(() => {
    if (!isHindi) {
      // A category with only Hindi passages still types English in English.
      const english = allPassages.filter((p) => !isDevanagariText(p.content));
      return english.length > 0 ? english : [DEFAULT_PASSAGE];
    }
    // Numbered titles in order ("हिंदी 2" before "हिंदी 10").
    const own = allPassages
      .filter((p) => isDevanagariText(p.content))
      .sort((a, b) => (a.title || '').localeCompare(b.title || '', 'hi', { numeric: true }));
    if (own.length > 0) return own;
    if (hindiFallback && hindiFallback.length > 0) return hindiFallback;
    return [DEFAULT_HINDI_PASSAGE];
  }, [allPassages, hindiFallback, isHindi]);

  const criteria = useMemo(
    () => (isHindi
      ? { ...config.qualificationCriteria, minWpm: config.hindiMinWpm as number }
      : config.qualificationCriteria),
    [isHindi, config.qualificationCriteria, config.hindiMinWpm]
  );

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
    const elapsed = Math.max(0, Math.round((now - refStart) / 1000));
    // A submit that lands a moment after the countdown (a throttled
    // background tab, a slow device) must not count the extra seconds.
    return selectedDuration > 0 ? Math.min(elapsed, selectedDuration) : elapsed;
  }, [startTime, selectedDuration]);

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
      spanStatesRef.current = [];
      return;
    }

    sampleTextRef.current.innerHTML = '';
    renderedPassageRef.current = text;
    previousHighlightsRef.current = [];
    spanStatesRef.current = [];
    const fragment = document.createDocumentFragment();
    const elements: HTMLSpanElement[] = [];
    const ranges = clusterRanges(text);

    let wordSpan: HTMLSpanElement | null = null;
    let lastEnd = -1;
    for (const [start, end] of ranges) {
      // A gap before this unit is the single space between two words.
      if (!wordSpan || start !== lastEnd) {
        if (wordSpan) fragment.appendChild(document.createTextNode(' '));
        wordSpan = document.createElement('span');
        wordSpan.className = 'word';
        fragment.appendChild(wordSpan);
      }
      const charSpan = document.createElement('span');
      charSpan.className = 'passage-char';
      charSpan.textContent = text.slice(start, end);
      wordSpan.appendChild(charSpan);
      elements.push(charSpan);
      lastEnd = end;
    }

    sampleTextRef.current.appendChild(fragment);
    charElementsRef.current = elements;
    spanRangesRef.current = ranges;
  }, []);

  const applyHighlights = useCallback(
    (highlights: PassageHighlight[]) => {
      if (examMode === 'Paper Typing') return;

      const chars = charElementsRef.current;
      const ranges = spanRangesRef.current;
      if (!chars.length) return;

      for (let k = 0; k < chars.length && k < ranges.length; k++) {
        const [start, end] = ranges[k];
        // One state per drawn letter: red if any part is wrong, green when
        // every part is right, otherwise untouched.
        let state: PassageHighlight = highlights[start] || 'none';
        for (let i = start + 1; i < end && state !== 'error'; i++) {
          const h = highlights[i] || 'none';
          if (h === 'error') state = 'error';
          else if (h !== state) state = 'none';
        }
        // Most of a passage has not changed since the last key. Avoid touching
        // thousands of future character nodes on every input event.
        if ((spanStatesRef.current[k] || 'none') === state) continue;
        spanStatesRef.current[k] = state;
        const el = chars[k];
        if (state === 'correct') {
          el.classList.remove('incorrect-char');
          el.classList.add('correct-char');
        } else if (state === 'error') {
          el.classList.remove('correct-char');
          el.classList.add('incorrect-char');
        } else {
          el.classList.remove('correct-char', 'incorrect-char');
        }
      }
      previousHighlightsRef.current = highlights;
    },
    [examMode]
  );

  const scrollToTypingPosition = useCallback((highlights: PassageHighlight[]) => {
    const container = sampleTextContainerRef.current;
    const chars = charElementsRef.current;
    const ranges = spanRangesRef.current;
    if (!container || !chars.length) return;

    let lastActive = -1;
    for (let i = highlights.length - 1; i >= 0; i--) {
      if (highlights[i] !== 'none') {
        lastActive = i;
        break;
      }
    }
    if (lastActive < 0) return;

    for (let k = 0; k < chars.length && k < ranges.length; k++) {
      if (ranges[k][1] > lastActive) {
        // scrollIntoView also scrolls the page, pulling a phone's focused
        // keyboard/input away on every keystroke. Move only the passage pane.
        const character = chars[k];
        const pane = container.getBoundingClientRect();
        const caret = character.getBoundingClientRect();
        const scale = container.offsetHeight ? pane.height / container.offsetHeight : 1;
        const top = pane.top + container.clientTop * scale;
        const bottom = top + container.clientHeight * scale;
        if (caret.top < top) container.scrollTop += (caret.top - top) / scale;
        else if (caret.bottom > bottom) container.scrollTop += (caret.bottom - bottom) / scale;
        break;
      }
    }
  }, []);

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
        criteria.minWpm,
        criteria.minAccuracy,
        config.timeLimit
      );

      return { alignment, stats };
    },
    [getPassageContent, getElapsedSeconds, backspaceCount, idleTime, criteria, config.timeLimit]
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
      setAllPassages([{ id: 0, title: 'Custom Passage', content: config.customPassage }]);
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
      setAllPassages(data?.length > 0 ? data : [DEFAULT_PASSAGE]);
    } catch {
      setAllPassages([DEFAULT_PASSAGE]);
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
          criteria.minWpm,
          criteria.minAccuracy,
          config.timeLimit
        )
      );
      setTypingStats(
        alignmentToTypingStats(
          result.alignment,
          secs,
          backspaceCount,
          idleTime,
          criteria.minWpm,
          criteria.minAccuracy,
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
    criteria,
    config.timeLimit,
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

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (isRunning || !hindiEnabled) return;
    const next: TypingLanguage = e.target.value === 'hindi' ? 'hindi' : 'english';
    setLanguage(next);
    setSelectedPassageIndex(next === 'english' ? config.initialPassageIndex ?? 0 : 0);
    pendingIRef.current = false;
    resetCounters();
  };

  const handleHindiLayoutChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (isRunning) return;
    const v = e.target.value;
    setHindiLayout(v === 'inscript' || v === 'system' ? v : 'remington');
    pendingIRef.current = false;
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

  const commitTypedText = useCallback(
    (raw: string) => {
      const newText = normalizeQuotes(raw);
      // Software keyboards/IME can dispatch input without a physical keydown.
      lastKeypressTimeRef.current = Date.now();
      setTypedText(newText);
      processTyping(newText, false);
    },
    [processTyping]
  );

  const handleTypingChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      if (!isRunning || isPaused) return;
      // With Backspace off the typed text can only grow. Typing over a
      // selection, undo, a phone keyboard's delete key (keyCode 229) or its
      // autocorrect would otherwise remove letters without a Backspace press.
      // React puts the controlled value back when the change is skipped. A
      // phone keyboard still composing the current word may rewrite that word.
      if (!backspaceEnabled && !e.target.value.startsWith(typedText)) {
        const composing = (e.nativeEvent as InputEvent).isComposing;
        const wordStart = typedText.lastIndexOf(' ') + 1;
        if (!composing || !e.target.value.startsWith(typedText.slice(0, wordStart))) return;
      }
      commitTypedText(e.target.value);
    },
    [isRunning, isPaused, backspaceEnabled, typedText, commitTypedText]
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
      // Hindi layouts: the site types the Devanagari for the physical key, so
      // the computer's keyboard can stay on English. Keys composed by a phone
      // or OS input method (isComposing / 229) are left to that keyboard.
      const native = e.nativeEvent as KeyboardEvent;
      if (
        isHindi && hindiLayout !== 'system' &&
        !e.ctrlKey && !e.metaKey && !e.altKey &&
        !native.isComposing && e.keyCode !== 229
      ) {
        const el = typingAreaRef.current;
        const value = el ? el.value : typedText;
        const selStart = el?.selectionStart ?? value.length;
        const selEnd = el?.selectionEnd ?? value.length;
        // Typing over a selection deletes it, which is a correction.
        if (!backspaceEnabled && selStart !== selEnd) {
          e.preventDefault();
          return;
        }
        const base = value.slice(0, selStart) + value.slice(selEnd);
        const next = applyHindiKey(hindiLayout, { text: base, caret: selStart, pendingI: pendingIRef.current }, e.code, e.shiftKey, e.key);
        if (next) {
          e.preventDefault();
          pendingIRef.current = next.pendingI;
          commitTypedText(next.text);
          // Put the caret back after React re-renders the controlled value.
          requestAnimationFrame(() => {
            const area = typingAreaRef.current;
            if (area && area.value.length >= next.caret) area.setSelectionRange(next.caret, next.caret);
          });
          return;
        }
      }

      if (e.key === 'Backspace' || e.key === 'Delete') {
        pendingIRef.current = false;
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
    [isRunning, isPaused, backspaceEnabled, isHindi, hindiLayout, typedText, commitTypedText]
  );

  const preventClipboard = (e: React.ClipboardEvent) => e.preventDefault();
  const preventContextMenu = (e: React.MouseEvent) => e.preventDefault();
  const preventDrag = (e: React.DragEvent) => e.preventDefault();

  // Load the shared Hindi passages the first time Hindi is chosen on an exam
  // whose own category has none in Hindi.
  useEffect(() => {
    if (!isHindi || hindiFallback !== null) return;
    if (allPassages.some((p) => isDevanagariText(p.content))) return;
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch(
          `${API_CONFIG.BASE_URL}/passages/test/${encodeURIComponent(HINDI_FALLBACK_CATEGORY)}`
        );
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        // Numbered titles ("अभ्यास 2" before "अभ्यास 10").
        const hindi: PassageItem[] = Array.isArray(data)
          ? data
            .filter((p: PassageItem) => isDevanagariText(p.content))
            .sort((a: PassageItem, b: PassageItem) => (a.title || '').localeCompare(b.title || '', 'hi', { numeric: true }))
          : [];
        if (!cancelled) setHindiFallback(hindi);
      } catch {
        if (!cancelled) setHindiFallback([]);
      }
    })();
    return () => { cancelled = true; };
  }, [isHindi, hindiFallback, allPassages]);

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
      spanStatesRef.current = [];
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
    language: (isHindi ? 'hindi' : 'english') as TypingLanguage,
    hindiEnabled,
    hindiLayout,
    criteria,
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
    handleLanguageChange,
    handleHindiLayoutChange,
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
