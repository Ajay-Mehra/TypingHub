import { useState, useEffect, useLayoutEffect, useRef, useCallback, useMemo } from 'react';
import { API_CONFIG } from '../config/api';
import { getPassageAccessToken } from '../utils/authToken';
import { alignTexts, alignTextsAllowingRetype } from '../typing/alignText';
import { ExamEvaluation } from '../typing/examProfiles';
import { alignmentToTypingStats, buildForensicReport } from '../typing/buildForensicReport';
import { ForensicReport, PassageHighlight, SscTypingStats } from '../typing/alignmentTypes';
import { applyHindiKey, HindiLayout, isDevanagariText } from '../typing/hindiKeymaps';
import { readInitialPassages } from '../utils/initialPassages';
import { PassageDetails, orderedPassageChoices } from '../utils/passagePresentation';
import { ExamInputRules } from '../data/examRuntimeRules';
import { GENERAL_PRACTICE_BANK, dailyPassages, practiceDay, millisecondsToNextDay } from '../utils/generalPracticeSchedule';
import { referencePassage } from '../utils/referencePassage';

export type TypingLanguage = 'english' | 'hindi';
interface PassageItem extends PassageDetails {
  id?: number;
  title?: string;
  content: string;
}

interface TestConfig {
  testName: string;
  timeLimit: number;
  passageCategory: string;
  dailyPractice?: boolean;
  normalPractice?: string;
  practiceLanguages?: TypingLanguage[];
  referenceWordLimit?: Partial<Record<TypingLanguage, number>>;
  singleParagraphReference?: boolean;
  maxTypedWords?: number;
  strictPassageCategory?: boolean;
  startDisabled?: boolean;
  beforeStart?: () => Promise<boolean>;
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
  /** Space/Enter commits a word; only the unfinished word can be corrected. */
  correctionMode?: ExamInputRules['correctionMode'];
  allowCursorNavigation?: boolean;
  allowParagraphKeys?: boolean;
  defaultExamMode?: 'Paper Typing' | 'Screen Typing';
  /** Individual exam controls; do not infer them from another exam's preset. */
  disableDelete?: boolean;
  disableEnter?: boolean;
  backspaceOnlyCorrection?: boolean;
  lockHindiLayout?: boolean;
  lockExamMode?: boolean;
  /**
   * The exam also allows a Hindi typing test. Setting this shows the Language
   * selector on the same test, and is the Hindi qualifying speed.
   */
  hindiMinWpm?: number;
  /** Opens the test in Hindi (Hindi-only exams such as MP High Court AG-III). */
  defaultLanguage?: TypingLanguage;
  /** The layout the exam prescribes for Hindi; phones still use their own keyboard. */
  hindiLayout?: Exclude<HindiLayout, 'system'>;
  /** Hindi accuracy cut-off when it differs from English (Patna HC: 85%). */
  hindiMinAccuracy?: number;
  /** How the exam judges an attempt (see typing/examProfiles.ts). */
  evaluation?: ExamEvaluation;
}

/** Free Hindi passages used when an exam's own category has none in Hindi. */
const HINDI_FALLBACK_CATEGORY = 'Hindi Typing Test';
// More text than one keyboard commit can add in a single input event.
const MAX_INSERT_CHARS = 30;
const completedWordPrefix = (text: string) => text.slice(0, text.search(/\S*$/u));
const PENDING_I = 'ि';
const HALANT_SIGN = '्';

// Passages titled "1. ...", "2. ..." (owner, 17 Oct 2026) list in that order;
// the API returns newest first. Untitled-number passages keep the API order
// after the numbered ones.
const titleNumber = (title?: string): number | null => {
  const m = /^(\d+)\.\s/.exec(title || '');
  return m ? Number(m[1]) : null;
};
const byTitleNumber = (list: PassageItem[]): PassageItem[] => {
  if (!list.some((p) => titleNumber(p.title) !== null)) return list;
  return list
    .map((p, i) => ({ p, i, n: titleNumber(p.title) }))
    .sort((a, b) => {
      if (a.n === null && b.n === null) return a.i - b.i;
      if (a.n === null) return 1;
      if (b.n === null) return -1;
      return a.n - b.n || a.i - b.i;
    })
    .map((x) => x.p);
};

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
  const [allPassages, setAllPassages] = useState<PassageItem[]>(() => config.customPassage
    ? [{ id: 0, title: 'Custom Passage', content: config.customPassage }]
    : readInitialPassages(config.passageCategory));
  const categoryCacheRef = useRef({ category: config.passageCategory, rows: allPassages });
  const [hindiFallback, setHindiFallback] = useState<PassageItem[] | null>(() => {
    if (config.strictPassageCategory) return null;
    const initial = readInitialPassages(HINDI_FALLBACK_CATEGORY);
    return initial.length ? initial : null;
  });
  const [practiceScope, setPracticeScope] = useState<'today' | 'all'>('today');
  const [practiceDate, setPracticeDate] = useState(practiceDay);
  const generalCacheRef = useRef(allPassages);
  const generalPublishedRef = useRef(allPassages.some(p => p.practiceBank === GENERAL_PRACTICE_BANK));
  const legacyGeneral = !!config.dailyPractice && allPassages.some(p => p.legacyGeneralPractice);
  const dailyPracticeActive = !!config.dailyPractice && allPassages.some(p => p.practiceBank === GENERAL_PRACTICE_BANK);
  const exclusiveGeneral = !!config.dailyPractice && !legacyGeneral;
  const normalPublishedRef=useRef(allPassages.some(p=>p.practiceBank==='normal-practice-v1'));
  const exclusiveNormal=!!config.normalPractice&&!allPassages.some(p=>p.legacyNormalPractice);
  const [language, setLanguage] = useState<TypingLanguage>(config.defaultLanguage === 'hindi' ? 'hindi' : 'english');
  const [hindiLayout, setHindiLayout] = useState<HindiLayout>(() =>
    config.lockHindiLayout && config.hindiLayout ? config.hindiLayout : defaultHindiLayout(config.hindiLayout));
  const hindiEnabled = typeof config.hindiMinWpm === 'number';
  const isHindi = hindiEnabled && language === 'hindi';
  const [selectedPassageIndex, setSelectedPassageIndex] = useState(config.initialPassageIndex ?? 0);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isStarting,setIsStarting] = useState(false);
  const startingRef = useRef(false);
  const startMountedRef = useRef(true);
  useEffect(()=>{startMountedRef.current=true;return()=>{startMountedRef.current=false;};},[]);
  const [timeLeft, setTimeLeft] = useState(config.timeLimit);
  const [selectedDuration, setSelectedDuration] = useState(config.timeLimit);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [typingStats, setTypingStats] = useState<SscTypingStats>(INITIAL_STATS);
  const [forensicReport, setForensicReport] = useState<ForensicReport | null>(null);
  const [typedText, setTypedText] = useState('');
  const [backspaceCount, setBackspaceCount] = useState(0);
  const [idleTime, setIdleTime] = useState(0);
  const [examMode, setExamMode] = useState<'Paper Typing' | 'Screen Typing'>(config.defaultExamMode || 'Screen Typing');
  const [backspaceEnabled, setBackspaceEnabled] = useState(!config.disableBackspace);
  // Course passages need a session (401) and a purchase (403); the page then
  // explains that instead of offering a sample passage.
  const [passageAccess, setPassageAccess] = useState<'ok' | 'signin' | 'locked' | 'unavailable'>('ok');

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
  // Characters a Backspace/Delete keydown already counted, until its input event.
  const deleteKeyRef = useRef(0);
  // A two-word correction window may advance but must never retreat after
  // deleting its editable suffix, otherwise repeated Backspace unlocks history.
  const protectedPrefixRef = useRef('');
  // The passage of the running attempt: a passage list that arrives late
  // (the Hindi fallback, a slow course fetch) must not replace it mid-test.
  const runPassageRef = useRef<string | null>(null);
  const isRunningRef = useRef(false);
  const liveScoreRef = useRef({ text: '', pending: false, generation: 0 });
  // Set while a submitted attempt waits for its scoring (see submitTest).
  const submittingRef = useRef(false);

  // NFC on both sides, so a precomposed nukta letter (क़) typed by an IME
  // matches the same letter stored as consonant + nukta in a passage. Invisible
  // joiners some Hindi keyboards insert (ZWJ/ZWNJ, soft hyphen) are dropped:
  // the word looks identical on screen.
  const normalizeQuotes = (text: string) =>
    text
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/[\u200B-\u200D\u2060\uFEFF\u00AD]/g, '')
      .normalize('NFC');

  // English list hides Hindi passages; the Hindi list uses the exam's own Hindi
  // passages, else the shared Hindi set, else a built-in one.
  const languagePassages = useMemo<PassageItem[]>(() => {
    // A page's own passage (Create Test, live exams, competitions) is shown as
    // given, whatever its script.
    if (config.customPassage) return allPassages;
    if (passageAccess !== 'ok') return [];
    if (config.strictPassageCategory && categoryCacheRef.current.category !== config.passageCategory) return [];
    // Keep the owned bank's initial/reference order aligned with the coloured
    // library, so index zero is Easy when available. Explicit indexes still work.
    const ownedOrder = (list: PassageItem[]) => {
      const references = list.map(row => referencePassage(row, config.referenceWordLimit?.[isHindi ? 'hindi' : 'english'], config.singleParagraphReference));
      return config.strictPassageCategory
        ? orderedPassageChoices(references).map(choice => references[choice.index]) : references;
    };
    if (!isHindi) {
      // A category with only Hindi passages still types English in English.
      // While the list is still loading there is nothing to start on yet.
      if (!allPassages.length) return [];
      const english = byTitleNumber(allPassages.filter((p) => !isDevanagariText(p.content)));
      return english.length > 0 ? ownedOrder(english) : exclusiveGeneral||exclusiveNormal||config.strictPassageCategory ? [] : [DEFAULT_PASSAGE];
    }
    // Numbered titles in order ("हिंदी 2" before "हिंदी 10").
    const own = allPassages
      .filter((p) => isDevanagariText(p.content))
      .sort((a, b) => (a.title || '').localeCompare(b.title || '', 'hi', { numeric: true }));
    if (own.length > 0) return ownedOrder(own);
    if (exclusiveGeneral||exclusiveNormal||config.strictPassageCategory) return [];
    if (hindiFallback && hindiFallback.length > 0) return hindiFallback;
    return [DEFAULT_HINDI_PASSAGE];
  }, [allPassages, hindiFallback, isHindi, config.customPassage, config.passageCategory, config.strictPassageCategory, config.referenceWordLimit, config.singleParagraphReference, passageAccess, exclusiveGeneral,exclusiveNormal]);
  const passages = useMemo(() => dailyPracticeActive && practiceScope === 'today'
    ? dailyPassages(languagePassages, practiceDate) : languagePassages,
  [languagePassages, dailyPracticeActive, practiceScope, practiceDate]);
  const generalSelectionRef = useRef({ hash: '', isHindi, scope: practiceScope });
  generalSelectionRef.current = { hash: passages[selectedPassageIndex]?.contentHash || '', isHindi, scope: practiceScope };

  useEffect(() => {
    if (!dailyPracticeActive || isRunning || isSubmitted || submittingRef.current) return;
    const refresh = () => setPracticeDate(practiceDay());
    refresh();
    const timer = window.setTimeout(refresh, millisecondsToNextDay() + 50);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [dailyPracticeActive, isRunning, isSubmitted, practiceDate]);

  const criteria = useMemo(
    () => (isHindi
      ? {
        ...config.qualificationCriteria,
        minWpm: config.hindiMinWpm as number,
        minAccuracy: config.hindiMinAccuracy ?? config.qualificationCriteria.minAccuracy,
      }
      : config.qualificationCriteria),
    [isHindi, config.qualificationCriteria, config.hindiMinWpm, config.hindiMinAccuracy]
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
    // A new attempt drops any live score still waiting for the old text.
    liveScoreRef.current.generation += 1;
    liveScoreRef.current.pending = false;
    setTypedText('');
    protectedPrefixRef.current = '';
    setBackspaceCount(0);
    setIdleTime(0);
    setTypingStats(INITIAL_STATS);
    setForensicReport(null);
    setIsSubmitted(false);
    lastKeypressTimeRef.current = Date.now();
  }, []);

  const buildPassageDom = useCallback((text: string) => {
    if (!sampleTextRef.current) return;
    // A new attempt, passage or language starts at the top of the passage.
    if (sampleTextContainerRef.current) sampleTextContainerRef.current.scrollTop = 0;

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
        // The next letter to type, so a new line is in view before its first
        // key, plus one line of read-ahead below it.
        const character = chars[Math.min(k + 1, chars.length - 1)];
        // scrollIntoView also scrolls the page, pulling a phone's focused
        // keyboard/input away on every keystroke. Move only the passage pane.
        const pane = container.getBoundingClientRect();
        const caret = character.getBoundingClientRect();
        const scale = container.offsetHeight ? pane.height / container.offsetHeight : 1;
        const top = pane.top + container.clientTop * scale;
        const bottom = top + container.clientHeight * scale;
        const lookahead = caret.height;
        if (caret.top < top) container.scrollTop += (caret.top - top) / scale;
        else if (caret.bottom + lookahead > bottom) container.scrollTop += (caret.bottom + lookahead - bottom) / scale;
        break;
      }
    }
  }, []);

  const runAlignment = useCallback(
    (text: string, forSubmit = false) => {
      const passage = runPassageRef.current ?? getPassageContent();
      if (!passage) return null;

      let liveText = text;
      // Remington and Kruti Dev type ि first, before its consonant. Until the consonant
      // arrives the lone sign matches nothing, so the live count would flash
      // a mistake on every such syllable. Leave it out of the live count only.
      if (!forSubmit && isHindi && (hindiLayout === 'remington' || hindiLayout === 'krutidev') && pendingIRef.current && liveText.endsWith(PENDING_I)) {
        liveText = liveText.slice(0, -1);
        if (liveText.endsWith(HALANT_SIGN)) liveText = liveText.slice(0, -1);
      }
      const lastWordIncomplete = !forSubmit && liveText.length > 0 && !liveText.endsWith(' ');
      // Where the exam allows retyping from the top after finishing, the
      // second pass is aligned as a fresh pass, not scored as extra words.
      const alignment = config.evaluation?.allowRetype
        ? alignTextsAllowingRetype(passage, liveText, lastWordIncomplete)
        : alignTexts(passage, liveText, lastWordIncomplete);
      const elapsedSec = getElapsedSeconds();

      const stats = alignmentToTypingStats(
        alignment,
        elapsedSec,
        backspaceCount,
        idleTime,
        criteria.minWpm,
        criteria.minAccuracy,
        config.timeLimit,
        (['wpmPenalty', 'allowance', 'fixedAllowance', 'nwpm', 'actualWordPenalty'].includes(config.evaluation?.profile?.kind || ''))
          ? { evaluation: { ...config.evaluation, fixedWindow: false }, passageWords: passage.trim().split(/\s+/).length, withErrorLog: false }
          : {}
      );

      return { alignment, stats };
    },
    [getPassageContent, getElapsedSeconds, backspaceCount, idleTime, criteria, config.timeLimit, isHindi, hindiLayout, config.evaluation]
  );

  const processTyping = useCallback(
    (text: string, forSubmit = false) => {
      const result = runAlignment(text, forSubmit);
      if (!result) return;

      const { alignment, stats } = result;
      setTypingStats(stats);

      if (examMode === 'Screen Typing') {
        requestAnimationFrame(() => {
          // Highlight colours/underlines do not change geometry. Read the
          // caret position before those class writes, so this frame does not
          // force a synchronous style/layout flush for thousands of spans.
          scrollToTypingPosition(alignment.passageHighlights);
          applyHighlights(alignment.passageHighlights);
        });
      }

      return result;
    },
    [runAlignment, examMode, applyHighlights, scrollToTypingPosition]
  );

  // Live scoring runs after the keystroke has painted (rAF, then a task), and
  // a burst of keys is scored once, so a long passage on a slow phone does not
  // hold up the next frame (INP). Submit still scores synchronously.
  const processTypingRef = useRef(processTyping);
  processTypingRef.current = processTyping;
  const scheduleLiveScore = useCallback((text: string) => {
    const live = liveScoreRef.current;
    live.text = text;
    if (live.pending) return;
    live.pending = true;
    const generation = live.generation;
    const run = () => {
      live.pending = false;
      if (generation !== live.generation) return;
      processTypingRef.current(live.text, false);
    };
    if (typeof requestAnimationFrame === 'function' && typeof document !== 'undefined' && !document.hidden) {
      requestAnimationFrame(() => setTimeout(run, 0));
    } else {
      setTimeout(run, 0);
    }
  }, []);

  const fetchPassages = useCallback(async (signal?: AbortSignal) => {
    if (config.customPassage) {
      setAllPassages([{ id: 0, title: 'Custom Passage', content: config.customPassage }]);
      return;
    }

    if (config.strictPassageCategory && categoryCacheRef.current.category !== config.passageCategory) {
      const own = readInitialPassages(config.passageCategory);
      categoryCacheRef.current = { category: config.passageCategory, rows: own };
      setAllPassages(own);
    }

    try {
      // Course passages are served only to buyers (and admins), so send the
      // session when there is one: the student's, else the admin panel's.
      const token = getPassageAccessToken();
      const response = await fetch(
        `${API_CONFIG.BASE_URL}/passages/test/${encodeURIComponent(config.passageCategory)}`,
        { signal, ...(token ? { headers: { Authorization: `Bearer ${token}` } } : {}) }
      );
      if (signal?.aborted) return;
      if (response.status === 401 || response.status === 403) {
        if (config.strictPassageCategory) categoryCacheRef.current = { category: config.passageCategory, rows: [] };
        setPassageAccess(response.status === 401 ? 'signin' : 'locked');
        setAllPassages([]);
        return;
      }
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (signal?.aborted) return;
      if(config.normalPractice){
        if(!Array.isArray(data)||!data.length||data.some(p=>!p||typeof p.content!=='string'||!p.content.trim()||typeof p.title!=='string'))throw Error('Route bank unavailable');
        const published=data.every(p=>p.practiceBank==='normal-practice-v1'&&p.practiceRoute===config.normalPractice);
        const legacy=data.every(p=>p.legacyNormalPractice===true&&!p.practiceBank);
        if((!published&&!legacy)||(normalPublishedRef.current&&!published))throw Error('Route publication unavailable');
        if(published)normalPublishedRef.current=true;
        generalCacheRef.current=data;
      }
      if (config.dailyPractice) {
        if (!Array.isArray(data) || !data.length || data.some(p => !p || typeof p.content !== 'string' || !p.content.trim() || typeof p.title !== 'string')) throw new Error('Practice bank unavailable');
        const published = data.every(p => p.practiceBank === GENERAL_PRACTICE_BANK);
        const legacy = data.every(p => p.legacyGeneralPractice === true && !p.practiceBank);
        if ((!published && !legacy) || (generalPublishedRef.current && !published)) throw new Error('Practice publication unavailable');
        if (published) generalPublishedRef.current = true;
        const selected = generalSelectionRef.current;
        if (published && selected.scope === 'all' && selected.hash) {
          const list = selected.isHindi
            ? data.filter(p => isDevanagariText(p.content)).sort((a, b) => a.title.localeCompare(b.title, 'hi', {numeric:true}))
            : byTitleNumber(data.filter(p => !isDevanagariText(p.content)));
          const index = list.findIndex(p => p.contentHash === selected.hash);
          if (index >= 0) setSelectedPassageIndex(index);
        }
      }
      if (config.strictPassageCategory && (!Array.isArray(data) || data.some(p => !p || typeof p.content !== 'string' || !p.content.trim() || typeof p.title !== 'string'))) throw new Error('Category bank unavailable');
      setPassageAccess(config.strictPassageCategory && !data.length ? 'unavailable' : 'ok');
      if (config.dailyPractice) generalCacheRef.current = data;
      if (config.strictPassageCategory) categoryCacheRef.current = { category: config.passageCategory, rows: data };
      setAllPassages(config.strictPassageCategory ? data : data?.length > 0 ? data : [DEFAULT_PASSAGE]);
    } catch {
      if (signal?.aborted) return;
      if (config.dailyPractice||config.normalPractice) {
        const own = generalCacheRef.current;
        setAllPassages(own);
        setPassageAccess(own.length ? 'ok' : 'unavailable');
        return;
      }
      if (config.strictPassageCategory) {
        const cache = categoryCacheRef.current;
        const own = cache.category === config.passageCategory ? cache.rows : readInitialPassages(config.passageCategory);
        setAllPassages(own);
        setPassageAccess(own.length ? 'ok' : 'unavailable');
        return;
      }
      setPassageAccess('ok');
      const initial = readInitialPassages(config.passageCategory);
      setAllPassages(initial.length ? initial : [DEFAULT_PASSAGE]);
    }
  }, [config.passageCategory, config.customPassage, config.dailyPractice,config.normalPractice,config.strictPassageCategory]);

  const displayPassage = useCallback(() => {
    const content = getPassageContent();
    if (content) {
      buildPassageDom(content);
    }
  }, [getPassageContent, buildPassageDom]);

  const startTest = useCallback(() => {
    if (config.startDisabled || startingRef.current || isRunning || submittingRef.current || !getPassageContent()) return;
    const begin = () => {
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
    runPassageRef.current = getPassageContent();
    buildPassageDom(runPassageRef.current);

    if (typingAreaRef.current) {
      typingAreaRef.current.readOnly = false;
      typingAreaRef.current.disabled = false;
      typingAreaRef.current.focus();
    }
    };
    if(!config.beforeStart){
      startingRef.current=true;
      try{begin();}finally{startingRef.current=false;}
      return;
    }
    const authorise=config.beforeStart;
    startingRef.current=true;setIsStarting(true);
    const generation=liveScoreRef.current.generation;
    void(async()=>{
      let allowed=false;
      try{allowed=await authorise();}catch{allowed=false;}
      if(!startMountedRef.current){startingRef.current=false;return;}
      // begin() focuses the textarea synchronously. Keep the latch through
      // that focus event: its old render still has isRunning=false.
      try{if(allowed&&generation===liveScoreRef.current.generation)begin();}
      finally{startingRef.current=false;setIsStarting(false);}
    })();
  }, [isRunning, resetCounters, selectedDuration, buildPassageDom, getPassageContent, config.startDisabled, config.beforeStart]);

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
    runPassageRef.current = null;
    buildPassageDom(getPassageContent());

    if (typingAreaRef.current) {
      typingAreaRef.current.readOnly = true;
      typingAreaRef.current.blur();
    }
  }, [selectedDuration, resetCounters, buildPassageDom, getPassageContent]);

  const submitTest = useCallback(() => {
    if (isSubmitted || submittingRef.current) return;

    setIsRunning(false);
    setIsPaused(false);
    if (typingAreaRef.current) typingAreaRef.current.readOnly = true;

    liveScoreRef.current.generation += 1;
    liveScoreRef.current.pending = false;
    // The clock stops at the tap; the scoring below runs a frame later.
    if (pausedAtRef.current === null) pausedAtRef.current = Date.now();
    const generation = liveScoreRef.current.generation;
    const text = typedText;
    submittingRef.current = true;

    // Scoring a long passage and opening the report sheet took up to 0.7 s on
    // a slow phone, all before the Submit tap could paint (INP). The tap now
    // paints the stopped test first; the result follows in the next task.
    const finish = () => {
      submittingRef.current = false;
      // Restart was pressed in between: that attempt is gone.
      if (generation !== liveScoreRef.current.generation) return;
      const result = processTyping(text, true);
      if (result) {
        const secs = getElapsedSeconds();
        setForensicReport(
          buildForensicReport(
            result.alignment,
            secs,
            backspaceCount,
            criteria.minWpm,
            criteria.minAccuracy,
            selectedDuration,
            {
              evaluation: config.evaluation,
              passageWords: (runPassageRef.current ?? getPassageContent()).split(' ').filter(Boolean).length,
              testName: config.testName,
            }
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
            selectedDuration,
            {
              evaluation: config.evaluation,
              passageWords: (runPassageRef.current ?? getPassageContent()).split(' ').filter(Boolean).length,
              testName: config.testName,
            }
          )
        );
      }
      setIsSubmitted(true);
    };
    if (typeof requestAnimationFrame === 'function' && typeof document !== 'undefined' && !document.hidden) {
      requestAnimationFrame(() => setTimeout(finish, 0));
    } else {
      setTimeout(finish, 0);
    }
  }, [
    isSubmitted,
    typedText,
    processTyping,
    getElapsedSeconds,
    backspaceCount,
    idleTime,
    criteria,
    selectedDuration,
    config.evaluation,
    config.testName,
    getPassageContent,
  ]);

  // Always points at the latest submitTest, so the countdown interval can call
  // it without listing it as a dependency (see the timer effect below).
  useEffect(() => {
    submitTestRef.current = submitTest;
  }, [submitTest]);

  const handlePassageChange = (selection: React.ChangeEvent<HTMLSelectElement> | number) => {
    const index = typeof selection === 'number' ? selection : parseInt(selection.target.value, 10);
    if (!isRunning && !isStarting && !submittingRef.current && !((config.normalPractice || config.dailyPractice) && isSubmitted) && Number.isInteger(index) && index >= 0 && index < passages.length) {
      setSelectedPassageIndex(index);
      resetCounters();
    }
  };

  const handlePracticeScopeChange = (scope: 'today' | 'all') => {
    if (isRunning || submittingRef.current || !dailyPracticeActive || scope === practiceScope) return;
    const current = passages[selectedPassageIndex];
    const next = scope === 'today' ? dailyPassages(languagePassages, practiceDate) : languagePassages;
    const index = current ? next.findIndex(p => p.contentHash === current.contentHash) : -1;
    setPracticeScope(scope);
    setSelectedPassageIndex(Math.max(0, index));
    setIsSubmitted(false);
    resetCounters();
  };

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (isRunning || isStarting || submittingRef.current || ((config.normalPractice || config.dailyPractice) && isSubmitted) || !hindiEnabled) return;
    const next: TypingLanguage = e.target.value === 'hindi' ? 'hindi' : 'english';
    if(config.practiceLanguages&&!config.practiceLanguages.includes(next))return;
    setLanguage(next);
    setSelectedPassageIndex(next === 'english' ? config.initialPassageIndex ?? 0 : 0);
    pendingIRef.current = false;
    resetCounters();
  };

  const handleHindiLayoutChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (isRunning || config.lockHindiLayout) return;
    const v = e.target.value;
    setHindiLayout(v === 'inscript' || v === 'krutidev' || v === 'system' ? v : 'remington');
    pendingIRef.current = false;
  };

  const handleDurationChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const d = parseInt(e.target.value, 10);
    setSelectedDuration(d);
    if (!isRunning) setTimeLeft(d);
  };

  const handleExamModeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (!isRunning && !config.lockExamMode) setExamMode(e.target.value as 'Paper Typing' | 'Screen Typing');
  };

  const handleBackspaceSettingChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (!isRunning && !config.disableBackspace && !config.lockBackspaceSetting && !config.correctionMode) setBackspaceEnabled(e.target.value === 'enabled');
  };

  const commitTypedText = useCallback(
    (raw: string) => {
      const newText = normalizeQuotes(raw);
      if (config.maxTypedWords && (newText.match(/\S+/gu)?.length ?? 0) > config.maxTypedWords) return;
      if (config.correctionMode === 'current-and-previous-word') {
        if (!newText.startsWith(protectedPrefixRef.current)) return;
        const completed = completedWordPrefix(newText);
        const boundary = completed.replace(/\S+\s+$/u, '');
        if (boundary.length > protectedPrefixRef.current.length) protectedPrefixRef.current = boundary;
      }
      // Software keyboards/IME can dispatch input without a physical keydown.
      lastKeypressTimeRef.current = Date.now();
      setTypedText(newText);
      scheduleLiveScore(newText);
    },
    [scheduleLiveScore, config.correctionMode, config.maxTypedWords]
  );

  const handleTypingChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      if (!isRunning || isPaused) return;
      if (config.disableEnter && /[\r\n]/u.test(e.target.value)) return;
      const next = config.correctionMode
        ? normalizeQuotes(e.target.value).replace(/\r\n?|\n/g, ' ')
        : e.target.value;
      // Also protects committed words from phone deletion, autocorrect, undo
      // and selection replacement, none of which needs a Backspace keydown.
      if (config.correctionMode === 'current-word' && !next.startsWith(completedWordPrefix(typedText))) return;
      if (config.correctionMode === 'current-and-previous-word' && !next.startsWith(protectedPrefixRef.current)) return;
      const native = e.nativeEvent as InputEvent;
      const inputType = native.inputType || '';
      if (config.disableDelete && /^delete.*Forward$/u.test(inputType)) return;
      const composing = native.isComposing || inputType === 'insertCompositionText';
      const keyCounted = deleteKeyRef.current;
      deleteKeyRef.current = 0;
      if (config.backspaceOnlyCorrection && !next.startsWith(typedText)) {
        const currentWordStart = typedText.search(/\S*$/u);
        const editingComposition = composing && next.startsWith(typedText.slice(0, currentWordStart));
        const backspacingAtEnd = (inputType === 'deleteContentBackward' || keyCounted > 0) && typedText.startsWith(next);
        if (!editingComposition && !backspacingAtEnd) return;
      }
      // Text that arrives without typing — a clipboard chip, drag and drop,
      // voice typing, a text expander — is refused like a paste. A phone
      // keyboard commits one word at a time, well under the limit.
      // React puts the controlled value back when the change is skipped.
      if (/^insertFrom(Paste|Drop|Yank|PasteAsQuotation)$/.test(inputType)) return;
      // The changed span: what is left after the common start and end.
      let same = 0;
      const limit = Math.min(next.length, typedText.length);
      while (same < limit && next.charCodeAt(same) === typedText.charCodeAt(same)) same++;
      let tail = 0;
      while (tail < limit - same &&
        next.charCodeAt(next.length - 1 - tail) === typedText.charCodeAt(typedText.length - 1 - tail)) tail++;
      const removed = typedText.length - same - tail;
      const added = next.length - same - tail;
      if (!composing && added - removed > MAX_INSERT_CHARS) return;
      // With Backspace off the typed text can only grow. Typing over a
      // selection, undo, a phone keyboard's delete key (keyCode 229) or its
      // autocorrect would otherwise remove letters without a Backspace press.
      // A phone keyboard still composing the current word may rewrite that word.
      if (!backspaceEnabled && !next.startsWith(typedText)) {
        const wordStart = typedText.lastIndexOf(' ') + 1;
        if (!composing || !next.startsWith(typedText.slice(0, wordStart))) return;
      }
      // Backspace and Delete presses are counted on keydown. Deletions that
      // never send one (undo, typing over a selection, a phone keyboard's
      // delete key), and the rest of a word deleted with Ctrl+Backspace, are
      // counted here by the letters they removed.
      const uncounted = removed - keyCounted;
      if (backspaceEnabled && uncounted > 0 && inputType !== 'deleteCompositionText' &&
          (inputType.startsWith('delete') || inputType === 'historyUndo' || (!composing && inputType !== 'insertReplacementText'))) {
        setBackspaceCount((prev) => prev + uncounted);
      }
      commitTypedText(next);
    },
    [isRunning, isPaused, backspaceEnabled, typedText, commitTypedText, config.correctionMode, config.disableDelete, config.disableEnter, config.backspaceOnlyCorrection]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (!isRunning || isPaused) return;
      lastKeypressTimeRef.current = Date.now();

      if ((config.disableDelete && e.key === 'Delete') || (config.disableEnter && e.key === 'Enter')) {
        e.preventDefault();
        return;
      }
      if (config.backspaceOnlyCorrection) {
        if (e.key === 'Backspace' && (e.ctrlKey || e.metaKey || e.altKey)) {
          e.preventDefault();
          return;
        }
        const area = e.currentTarget;
        if (!e.nativeEvent.isComposing && (area.selectionStart !== area.value.length || area.selectionEnd !== area.value.length)) {
          area.setSelectionRange(area.value.length, area.value.length);
        }
      }

      if (config.correctionMode) {
        // This guard must precede Hindi key emulation, which commits directly
        // rather than passing through the browser's change event.
        const el = typingAreaRef.current;
        const boundary = config.correctionMode === 'current-word' ? completedWordPrefix(typedText).length : protectedPrefixRef.current.length;
        const start = el?.selectionStart ?? typedText.length;
        const end = el?.selectionEnd ?? start;
        const editsText = e.key.length === 1 || e.key === 'Backspace' || e.key === 'Delete' || e.key === 'Enter';
        if (e.ctrlKey || e.metaKey || e.altKey ||
            (editsText && start < boundary) ||
            (e.key === 'Backspace' && start === end && start <= boundary)) {
          e.preventDefault();
          return;
        }
        if (e.key === 'Enter' && backspaceEnabled && !e.nativeEvent.isComposing) {
          e.preventDefault();
          pendingIRef.current = false;
          commitTypedText(typedText.slice(0, start) + ' ' + typedText.slice(end));
          requestAnimationFrame(() => typingAreaRef.current?.setSelectionRange(start + 1, start + 1));
          return;
        }
      }

      // Only the named practice preset enables navigation/paragraph keys.
      // Never let a no-editing or word-limited test bypass its restrictions.
      if (!config.correctionMode && backspaceEnabled && config.allowParagraphKeys && (e.key === 'Tab' || e.key === 'Enter')) {
        e.preventDefault();
        const el = typingAreaRef.current;
        const start = el?.selectionStart ?? typedText.length, end = el?.selectionEnd ?? start;
        commitTypedText(typedText.slice(0, start) + (e.key === 'Tab' ? '\t' : '\n') + typedText.slice(end));
        requestAnimationFrame(() => typingAreaRef.current?.setSelectionRange(start + 1, start + 1));
        return;
      }
      if (!config.correctionMode && backspaceEnabled && config.allowCursorNavigation &&
          /^(Arrow(Left|Right|Up|Down)|Home|End|PageUp|PageDown)$/u.test(e.key)) return;

      const blocked = [
        'Tab', 'Enter', 'Escape', 'Home', 'End', 'PageUp', 'PageDown',
        'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
        'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12',
      ];
      if (blocked.includes(e.key)) {
        e.preventDefault();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && ['a', 'c', 'v', 'x', 'y', 'z'].includes(e.key.toLowerCase())) {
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
        // With Backspace off a key always types at the end, as on a
        // typewriter: a mouse-placed caret or a selection cannot be used to
        // insert or replace letters in earlier words.
        const selStart = backspaceEnabled ? el?.selectionStart ?? value.length : value.length;
        const selEnd = backspaceEnabled ? el?.selectionEnd ?? value.length : value.length;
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
        // A blocked Backspace deletes nothing, so a waiting ि stays waiting.
        if (!backspaceEnabled) {
          e.preventDefault();
          return;
        }
        pendingIRef.current = false;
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
          // Restricted-mode edits may still be refused by the change guard
          // (e.g. a software keyboard removes past the boundary). Count only
          // the characters the accepted change actually removed in that mode.
          deleteKeyRef.current = config.correctionMode ? 0 : count;
          if (count > 0 && !config.correctionMode) setBackspaceCount((prev) => prev + count);
        }
      }
    },
    [isRunning, isPaused, backspaceEnabled, isHindi, hindiLayout, typedText, commitTypedText, config.correctionMode, config.disableDelete, config.disableEnter, config.allowCursorNavigation, config.allowParagraphKeys, config.backspaceOnlyCorrection]
  );

  const preventClipboard = (e: React.ClipboardEvent) => e.preventDefault();
  const preventContextMenu = (e: React.MouseEvent) => e.preventDefault();
  const preventDrag = (e: React.DragEvent) => e.preventDefault();

  // Load the shared Hindi passages the first time Hindi is chosen on an exam
  // whose own category has none in Hindi.
  useEffect(() => {
    if (exclusiveGeneral||exclusiveNormal||config.strictPassageCategory) return;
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
  }, [isHindi, hindiFallback, allPassages, exclusiveGeneral,exclusiveNormal,config.strictPassageCategory]);

  useEffect(() => {
    const controller = new AbortController();
    fetchPassages(controller.signal);
    return () => {
      controller.abort();
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      if (idleIntervalRef.current) clearInterval(idleIntervalRef.current);
    };
  }, [fetchPassages]);

  useLayoutEffect(() => {
    isRunningRef.current = isRunning;
  }, [isRunning]);

  useLayoutEffect(() => {
    // The running attempt keeps its passage until it ends.
    if ((isRunningRef.current || ((config.dailyPractice||config.normalPractice) && (isSubmitted || submittingRef.current))) && runPassageRef.current !== null) return;
    runPassageRef.current = null;
    if (passages.length > 0) displayPassage();
    else buildPassageDom('');
  }, [passages, selectedPassageIndex, displayPassage, buildPassageDom, config.dailyPractice,config.normalPractice, isSubmitted]);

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
    const tick = () => {
      if (!startTimeRef.current) return;
      const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
      const remaining = Math.max(0, selectedDuration - elapsed);
      setTimeLeft(remaining);
      if (remaining <= 0) {
        submitTestRef.current?.();
      }
    };
    timerIntervalRef.current = setInterval(tick, 500);
    // A phone app switch, a locked screen or a throttled background tab
    // stops the interval; check the clock the moment the page is back.
    const onVisible = () => { if (document.visibilityState === 'visible') tick(); };
    document.addEventListener('visibilitychange', onVisible);
    // The browser's own leave-page prompt, so a back gesture or a reload
    // does not silently throw away a running attempt.
    const onBeforeUnload = (ev: BeforeUnloadEvent) => {
      ev.preventDefault();
      ev.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('beforeunload', onBeforeUnload);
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
    dailyPractice: dailyPracticeActive ? { scope: practiceScope, day: practiceDate, total: languagePassages.length, onScopeChange: handlePracticeScopeChange } : undefined,
    passageAccess,
    reloadPassages: fetchPassages,
    selectedPassageIndex,
    isRunning,
    isStarting,
    isPaused,
    isSubmitted,
    timeLeft,
    selectedDuration,
    typingStats,
    forensicReport,
    typedText,
    currentPassage: runPassageRef.current || getPassageContent(),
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
