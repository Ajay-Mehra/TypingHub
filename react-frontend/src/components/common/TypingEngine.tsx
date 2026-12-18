import React, { useState, useEffect, useLayoutEffect, useRef, useMemo, useCallback, useId } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPlay,
  faPause,
  faRedo,
  faCheck,
  faClock,
  faKeyboard,
  faFileAlt,
  faExclamationTriangle,
  faBackspace,
  faCheck as faCheckIcon,
  faClipboardList,
  faAward,
  faShieldAlt,
  faLanguage,
  faCog,
} from '@fortawesome/free-solid-svg-icons';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { courseForTestPath } from '../../utils/examCourseMap';
import { getCourseRoute } from '../../utils/coursePlans';
import { coursePassageTotal } from '../../utils/coursePassages';
import { useTypingTest } from '../../hooks/useTypingTest';
import { useAuth } from '../../contexts/AuthContext';
import UserAuthModal from '../Auth/UserAuthModal';
import { ExamEvaluation } from '../../typing/examProfiles';
import TypingReportModal from './TypingReportModal';
import { accuracyBucket, currentPagePath, trackEvent, wpmBucket } from '../../utils/analytics';
import AdSlot from './AdSlot';
import PassageLibrary from './PassageLibrary';
import PassageAttribution from './PassageAttribution';
import {PassageDetails} from '../../utils/passagePresentation';
import { orderedPassageChoices, passageOptionLabel } from '../../utils/passagePresentation';
import { applyReviewedExamRules, ExamInputRules } from '../../data/examRuntimeRules';
import './TypingEngine.css';

// Icon elements are created once: React skips identical elements, so a
// keystroke no longer re-renders every icon in the header and stats panel.
const ICON_BACKSPACE = <FontAwesomeIcon icon={faBackspace} className="icon" />;
const ICON_CHECK = <FontAwesomeIcon icon={faCheck} className="icon" />;
const ICON_CHECK_ICON = <FontAwesomeIcon icon={faCheckIcon} className="icon" />;
const ICON_CLIPBOARD_LIST = <FontAwesomeIcon icon={faClipboardList} className="icon" />;
const ICON_CLOCK = <FontAwesomeIcon icon={faClock} className="icon" />;
const ICON_EXCLAMATION_TRIANGLE = <FontAwesomeIcon icon={faExclamationTriangle} className="icon" />;
const ICON_FILE_ALT = <FontAwesomeIcon icon={faFileAlt} className="icon" />;
const ICON_KEYBOARD = <FontAwesomeIcon icon={faKeyboard} className="icon" />;
const ICON_LANGUAGE = <FontAwesomeIcon icon={faLanguage} className="icon" />;
const ICON_SETTINGS = <FontAwesomeIcon icon={faCog} className="icon" />;
const ICON_PAUSE = <FontAwesomeIcon icon={faPause} className="icon" />;
const ICON_PLAY = <FontAwesomeIcon icon={faPlay} className="icon" />;
const ICON_REDO = <FontAwesomeIcon icon={faRedo} className="icon" />;
const ICON_SHIELD_ALT_GOLD = <FontAwesomeIcon icon={faShieldAlt} className="icon-gold" />;
const ICON_AWARD = <FontAwesomeIcon icon={faAward} style={{ color: '#fbbf24', marginRight: '6px' }} />;

export interface TypingEngineConfig {
  testName: string;
  timeLimit: number;
  passageCategory: string;
  dailyPractice?: boolean;
  normalPractice?: string;
  practiceLanguages?: ('english'|'hindi')[];
  referenceWordLimit?: Partial<Record<'english' | 'hindi', number>>;
  /** Own-category records only; never substitute a shared or built-in passage. */
  strictPassageCategory?: boolean;
  startDisabled?: boolean;
  beforeStart?: () => Promise<boolean>;
  qualificationCriteria: {
    minWpm: number;
    minAccuracy: number;
  };
  customPassage?: string;
  initialPassageIndex?: number;
  /** Locks Backspace/Delete off and hides the Backspace selector. */
  disableBackspace?: boolean;
  /**
   * The page fixes the Backspace rule (enabled, or locked off together with
   * disableBackspace). The selector is replaced by a read-only display.
   */
  lockBackspaceSetting?: boolean;
  correctionMode?: ExamInputRules['correctionMode'];
  allowCursorNavigation?: boolean;
  allowParagraphKeys?: boolean;
  defaultExamMode?: 'Paper Typing' | 'Screen Typing';
  disableDelete?: boolean;
  disableEnter?: boolean;
  backspaceOnlyCorrection?: boolean;
  lockHindiLayout?: boolean;
  lockExamMode?: boolean;
  maxTypedWords?: number;
  /** The exam also has a Hindi typing test: shows Language on the same test. */
  hindiMinWpm?: number;
  defaultLanguage?: 'english' | 'hindi';
  hindiLayout?: 'remington' | 'krutidev' | 'inscript';
  /** Hindi accuracy cut-off when it differs from English. */
  hindiMinAccuracy?: number;
  /** How the exam judges an attempt (see typing/examProfiles.ts). */
  evaluation?: ExamEvaluation;
  showPassageLibrary?: boolean;
  practiceTargets?: Array<{ id: string; label: string; testName: string; minWpm: number; minAccuracy: number;
    settings?: ExamInputRules & { hindiLayout?: 'remington' | 'krutidev' | 'inscript'; evaluation?: ExamEvaluation;
      timeLimit?: number; practiceLanguages?: ('english' | 'hindi')[]; defaultLanguage?: 'english' | 'hindi'; hindiMinWpm?: number;
      referenceWordLimit?: Partial<Record<'english' | 'hindi', number>> } }>;
  practiceTargetLabel?: string;
  onTestComplete?: (results: Record<string, unknown>) => void;
}

export interface TypingEngineProps {
  config: TypingEngineConfig;
  backButton?: React.ReactNode;
  hideDurationSelector?: boolean;
  hidePassageSelector?: boolean;
  hideReportModal?: boolean;
  hideSubmitButton?: boolean;
  certificateStageBanner?: string;
  /** Test name shown in the middle of the header (Create Test). */
  headerTitle?: string;
  /** Hides Pause and Restart (for attempts timed by the server). */
  hidePauseRestart?: boolean;
  /** Starts the attempt as soon as the passage is ready. */
  autoStart?: boolean;
  /** Called each time a run starts (Start or Restart, not resume after Pause). */
  onStart?: () => void;
  onTestComplete?: (results: Record<string, unknown>) => void;
  /** Hides the ad banner below the test (courses, competition). */
  hideBelowTestAd?: boolean;
  onRunningChange?: (running: boolean) => void;
  onPassagesChange?: (rows:PassageDetails[],language:'english'|'hindi',running:boolean)=>void;
  requestedPassageHash?: string;
  requestedPassageRequestId?: number;
}

interface TypingEngineCoreProps extends TypingEngineProps {
  practiceTargetControl?: React.ReactNode;
}

const TypingEngineCore: React.FC<TypingEngineCoreProps> = ({
  config,
  backButton,
  hideDurationSelector,
  hidePassageSelector,
  hideReportModal,
  hideSubmitButton,
  certificateStageBanner,
  headerTitle,
  hidePauseRestart,
  autoStart,
  onStart,
  onTestComplete,
  hideBelowTestAd,
  onRunningChange,
  onPassagesChange,
  requestedPassageHash,
  requestedPassageRequestId = 0,
  practiceTargetControl,
}) => {
  const [showReportModal, setShowReportModal] = useState(false);
  const [mobileSettingsOpen, setMobileSettingsOpen] = useState(false);
  const mobileSettingsId = useId();
  const mobileSettingsButtonRef = useRef<HTMLButtonElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const examCourseId = useMemo(() => courseForTestPath(location.pathname), [location.pathname]);
  const examCourseTotal = useMemo(() => (examCourseId ? coursePassageTotal(examCourseId) : null), [examCourseId]);
  // A test with a fixed duration is an exam window: its verdict needs the full
  // time or the whole passage, unless the page says otherwise.
  const engineConfig = useMemo(
    () => ({ ...config, evaluation: { fixedWindow: !!hideDurationSelector, ...config.evaluation } }),
    [config, hideDurationSelector]
  );

  const {
    passages,
    dailyPractice,
    passageAccess,
    reloadPassages,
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
    currentPassage,
    examMode,
    backspaceEnabled,
    language,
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
    handlePaste,
    handleCopy,
    handleCut,
    handleContextMenu,
    handleDragStart,
    handleDrop,
  } = useTypingTest(engineConfig);

  useEffect(() => { onRunningChange?.(isRunning); }, [isRunning, onRunningChange]);
  const passageChangeRef = useRef(handlePassageChange);
  passageChangeRef.current = handlePassageChange;
  useEffect(()=>{onPassagesChange?.(passages,language,isRunning || isStarting || isSubmitted);},[passages,language,isRunning,isStarting,isSubmitted,onPassagesChange]);
  const consumedPassageRequest = useRef<string | undefined>(undefined);
  useEffect(()=>{
    if(!requestedPassageHash) { consumedPassageRequest.current = undefined; return; }
    const request = `${requestedPassageRequestId}:${requestedPassageHash}`;
    if(consumedPassageRequest.current===request||isRunning||isStarting||isSubmitted)return;
    const index=passages.findIndex(p=>p.contentHash===requestedPassageHash);
    if(index>=0) {
      consumedPassageRequest.current=request;
      if(index!==selectedPassageIndex)passageChangeRef.current(index);
    }
  },[requestedPassageHash,requestedPassageRequestId,passages,isRunning,isStarting,isSubmitted,selectedPassageIndex]);
  const selectPassage = useCallback(
    (selection: React.ChangeEvent<HTMLSelectElement> | number) => {
      if (typeof selection !== 'number' && selection.target.value === '__unlock_course__') {
        if (examCourseId) {
          navigate(getCourseRoute(examCourseId));
        } else {
          navigate('/typing-course');
        }
        return;
      }
      passageChangeRef.current(selection);
    },
    [examCourseId, navigate]
  );
  const useLibrary = !!(config.showPassageLibrary || practiceTargetControl || dailyPractice) && passageAccess === 'ok';
  const passageOptions = useMemo(() => {
    if (hidePassageSelector || useLibrary) return null;
    const now = Date.now();
    const opts = orderedPassageChoices(passages).map(({ passage, index, position }) => (
      <option key={index} value={index}>
        {passageOptionLabel(passage, position, now)}
      </option>
    ));
    if (examCourseId) {
      opts.push(
        <option key="__unlock_course__" value="__unlock_course__">
          🔒 Unlock {examCourseTotal || '200+'} Passages in Full Course →
        </option>
      );
    }
    return opts;
  }, [passages, examCourseId, examCourseTotal, hidePassageSelector, useLibrary]);

  const autoStartedRef = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Passage and typed text render at 19.5px on desktop, as on the TCS iON
  // typing screen (TypingEngine.css, --th-exam-text). Pages place the engine
  // under different CSS zooms (0.9 on the page wrapper, on the engine itself,
  // or none), so the declared size is divided by the zoom actually applied.
  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;
    const apply = () => {
      // Only desktop CSS uses --th-exam-text. A phone keyboard can resize
      // the viewport on every focus, so skip the zoom read on small screens.
      if (window.innerWidth < 901) return;
      let measured = (el as HTMLElement & { currentCSSZoom?: number }).currentCSSZoom;
      if (measured === undefined) {
        // Older Chromium excludes CSS zoom from client rects. Walk the CSS
        // zoom chain instead of mistaking that geometry ratio for 1.
        measured = 1;
        for (let node: HTMLElement | null = el; node; node = node.parentElement) {
          measured *= parseFloat(getComputedStyle(node).getPropertyValue('zoom')) || 1;
        }
      }
      const zoom = measured > 0.5 && measured < 2 ? measured : 1;
      el.style.setProperty('--th-exam-text', `${(19.5 / zoom).toFixed(2)}px`);
    };
    apply();
    window.addEventListener('resize', apply);
    return () => window.removeEventListener('resize', apply);
  }, []);
  // Live counters stay hidden in Paper Typing until the result, as in the exam.
  const paperHidden = examMode === 'Paper Typing' && !isSubmitted;
  const profile = config.evaluation?.profile;
  const speedTarget = `${Math.round(criteria.minWpm * 100) / 100} WPM`;
  const benchmark = profile?.kind === 'completion' ? `Complete • ${criteria.minAccuracy}% Target`
    : profile?.kind === 'actualWordPenalty' ? `${speedTarget} Net`
    : profile?.kind === 'mistakePct' ? `${speedTarget} • ${profile.maxPct}% Max Errors`
    : criteria.minWpm === 0 ? `${criteria.minAccuracy}% Accuracy Target`
    : `${speedTarget} • ${criteria.minAccuracy}% Target`;
  const { isAuthenticated } = useAuth();
  const [showSignIn, setShowSignIn] = useState(false);
  // Signing in (or a purchase in another tab) can open course passages.
  useEffect(() => {
    if (isAuthenticated && passageAccess !== 'ok') reloadPassages();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);
  useEffect(() => {
    if (autoStart && !autoStartedRef.current && passages.length > 0 && !isRunning && !isSubmitted) {
      autoStartedRef.current = true;
      startTest();
    }
  }, [autoStart, passages, isRunning, isSubmitted, startTest]);

  // Type to start (17 Oct 2026): about two in three visitors on exam pages
  // never clicked into the typing box (GA4 test_start vs users), and a key
  // pressed elsewhere on the page did nothing. A letter, digit or symbol key
  // pressed while the test is in view now starts the test exactly as the
  // Start button does. That key is not typed (in a Hindi layout it would land
  // as a Latin letter); the cursor waits in the box. Space still scrolls, and
  // keys meant for a field, button, link or open dialog are left alone.
  useEffect(() => {
    if (isRunning || isSubmitted) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key.length !== 1 || e.key === ' ') return;
      const target = e.target as HTMLElement | null;
      if (target && target !== document.body
        && target.closest('input, textarea, select, button, a, [contenteditable="true"], [role="dialog"]')) return;
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      const box = typingAreaRef.current;
      if (!box) return;
      const rect = box.getBoundingClientRect();
      if (rect.bottom <= 0 || rect.top >= window.innerHeight) return;
      e.preventDefault();
      startTest();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isRunning, isSubmitted, startTest, typingAreaRef]);

  // A run starts when isRunning goes from false to true; Pause keeps it true.
  const wasRunningRef = useRef(false);
  useEffect(() => {
    if (isRunning && !wasRunningRef.current) {
      trackEvent('test_start', {
        test_name: config.testName,
        page_path: currentPagePath(),
        language,
        layout: language === 'hindi' ? hindiLayout : 'english',
        duration_seconds: selectedDuration,
      });
      if (onStart) onStart();
    }
    wasRunningRef.current = isRunning;
    // Only the start transition matters; the other values are read at that moment.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning, onStart]);

  // One test_complete per finished attempt, with coarse buckets only.
  const trackedCompleteRef = useRef(false);
  useEffect(() => {
    if (!isSubmitted) {
      trackedCompleteRef.current = false;
      return;
    }
    if (trackedCompleteRef.current) return;
    trackedCompleteRef.current = true;
    trackEvent('test_complete', {
      test_name: config.testName,
      page_path: currentPagePath(),
      language,
      net_wpm_bucket: wpmBucket(typingStats.netSpeed),
      accuracy_bucket: accuracyBucket(typingStats.accuracy),
      qualified: !!typingStats.isQualified,
    });
  }, [isSubmitted, typingStats, language, config.testName]);

  const completeCallback = onTestComplete || config.onTestComplete;
  const hasCalledCallbackRef = useRef(false);

  useEffect(() => {
    // The guard used to also require netSpeed > 0, which silently swallowed the
    // result of anyone who scored zero net speed — in a competition that meant
    // their attempt was never submitted at all and they were left hanging.
    if (isSubmitted && completeCallback && !hasCalledCallbackRef.current) {
      hasCalledCallbackRef.current = true;
      completeCallback({
        netSpeed: typingStats.netSpeed,
        grossSpeed: typingStats.grossSpeed,
        accuracy: typingStats.accuracy,
        wordAccuracy: typingStats.wordAccuracy,
        mistakes: typingStats.mistakes,
        timeTaken: typingStats.timeTaken,
        totalWords: typingStats.totalWords,
        correctWords: typingStats.correctWords,
        incorrectWords: typingStats.incorrectWords,
        backspaces: typingStats.backspaces,
        isQualified: typingStats.isQualified,
        // Required by the competition endpoint, which re-scores the attempt
        // server-side instead of trusting the metrics above.
        typedText,
      });
    }
  }, [isSubmitted, completeCallback, typingStats, typedText]);

  useEffect(() => {
    if (!isSubmitted) {
      hasCalledCallbackRef.current = false;
    }
  }, [isSubmitted]);

  useEffect(() => {
    if (isSubmitted && forensicReport && !hideReportModal) {
      setShowReportModal(true);
    }
  }, [isSubmitted, forensicReport, hideReportModal]);

  const durationOptions = [
    { value: 60, label: '1 min' },
    { value: 120, label: '2 min' },
    { value: 300, label: '5 min' },
    { value: 600, label: '10 min' },
    { value: 900, label: '15 min' },
  ];

  const hasConfigDuration = !durationOptions.some((o) => o.value === config.timeLimit);
  const isHindi = language === 'hindi';
  const reportConfig = isHindi ? { ...config, qualificationCriteria: criteria } : config;
  const typingPrompt = !isHindi
    ? 'Start typing here...'
    : hindiLayout === 'system'
      ? 'Type in Hindi with your phone or computer keyboard...'
      : `Start typing here... (${hindiLayout === 'inscript' ? 'Inscript' : hindiLayout === 'krutidev' ? 'Kruti Dev' : 'Remington'} keys — keep your keyboard on English)`;

  return (
    <>
      <div className="typing-test-container" ref={containerRef}>
        <div className="test-container">
          <div className="test-main">
            <div
              className={`test-header${mobileSettingsOpen ? ' mobile-settings-open' : ''}${hideDurationSelector ? ' test-header--fixed-duration' : ''}`}
              onKeyDown={event => {
                if (event.key === 'Escape' && mobileSettingsOpen &&
                  window.matchMedia('(max-width: 900px)').matches &&
                  event.currentTarget.contains(event.target as Node)) {
                  event.preventDefault();
                  setMobileSettingsOpen(false);
                  mobileSettingsButtonRef.current?.focus();
                }
              }}
            >
              <button
                ref={mobileSettingsButtonRef}
                type="button"
                className="test-mobile-settings-toggle"
                aria-expanded={mobileSettingsOpen}
                aria-controls={[
                  hindiEnabled && `${mobileSettingsId}-language`,
                  isHindi && `${mobileSettingsId}-layout`,
                  `${mobileSettingsId}-mode`,
                  (config.lockBackspaceSetting || config.correctionMode || !config.disableBackspace) && `${mobileSettingsId}-backspace`,
                ].filter(Boolean).join(' ')}
                onClick={() => setMobileSettingsOpen(open => !open)}
              >
                {ICON_SETTINGS} Settings{hindiEnabled && <span className="test-mobile-language"> · {isHindi ? 'हिंदी' : 'English'}</span>}
              </button>
              <div className="test-header-left">
                {hindiEnabled && config.practiceLanguages?.length!==1 && (
                  <div id={`${mobileSettingsId}-language`} className="selector-group selector-group--mobile-setting">
                    <label htmlFor="typing-language" className="selector-label">
                      {ICON_LANGUAGE} Language
                    </label>
                    <select
                      id="typing-language"
                      value={language}
                      onChange={handleLanguageChange}
                      disabled={isRunning}
                    >
                      <option value="english">English</option>
                      <option value="hindi">Hindi (हिंदी)</option>
                    </select>
                  </div>
                )}

                {isHindi && (
                  <div id={`${mobileSettingsId}-layout`} className="selector-group selector-group--mobile-setting">
                    <label htmlFor="hindi-layout" className="selector-label">
                      {ICON_KEYBOARD} Layout
                    </label>
                    <select
                      id="hindi-layout"
                      value={hindiLayout}
                      onChange={handleHindiLayoutChange}
                      disabled={isRunning || config.lockHindiLayout}
                    >
                      <option value="remington">Remington GAIL</option>
                      <option value="krutidev">Kruti Dev</option>
                      <option value="inscript">Inscript</option>
                      <option value="system">Phone keyboard</option>
                    </select>
                  </div>
                )}

                {!hidePassageSelector && (useLibrary ? (
                  <PassageLibrary passages={passages} selectedIndex={selectedPassageIndex} disabled={isRunning || isStarting || (!!config.normalPractice && isSubmitted)} onChange={selectPassage} dailyPractice={dailyPractice}>
                    {practiceTargetControl}
                  </PassageLibrary>
                ) : (
                  <div className="selector-group selector-group--shrink">
                    <label htmlFor="passage-selector" className="selector-label">
                      {ICON_FILE_ALT} Passage
                    </label>
                    <select
                      id="passage-selector"
                      value={selectedPassageIndex}
                      onChange={selectPassage}
                      disabled={isRunning}
                    >
                      {passageOptions}
                    </select>
                  </div>
                ))}

                <div id={`${mobileSettingsId}-mode`} className="selector-group selector-group--shrink-narrow selector-group--mobile-setting">
                  <label htmlFor="exam-mode" className="selector-label">
                    {ICON_KEYBOARD} Mode
                  </label>
                  <select
                    id="exam-mode"
                    value={examMode}
                    onChange={handleExamModeChange}
                    disabled={isRunning || config.lockExamMode}
                  >
                    <option value="Screen Typing">Screen Typing</option>
                    <option value="Paper Typing">Paper Typing</option>
                  </select>
                </div>
              </div>

              {certificateStageBanner && (
                <div className="test-header-center">
                  <div className="certificate-header-badge">
                    {ICON_AWARD}
                    {certificateStageBanner}
                  </div>
                </div>
              )}

              {headerTitle && !certificateStageBanner && (
                <div className="test-header-center test-header-center--flow">
                  <div className="certificate-header-badge test-header-title" title={headerTitle}>{headerTitle}</div>
                </div>
              )}

              <div className="test-header-right">
                {(config.lockBackspaceSetting || config.correctionMode) && (
                <div id={`${mobileSettingsId}-backspace`} className="selector-group selector-group--mobile-setting">
                  <label htmlFor="backspace-setting" className="selector-label">
                    {ICON_BACKSPACE} Backspace
                  </label>
                  <select id="backspace-setting" value="fixed" disabled title={config.correctionMode === 'current-and-previous-word' ? 'Correct the current and immediately preceding word' : config.correctionMode === 'current-word' ? `Correct the current word before pressing ${config.disableEnter ? 'Space' : 'Space or Enter'}` : 'Fixed for this practice preset'}>
                    <option value="fixed">{!backspaceEnabled ? 'Not allowed' : config.correctionMode === 'current-and-previous-word' ? 'Last 2 words' : config.correctionMode === 'current-word' ? 'Word only' : 'Allowed'}</option>
                  </select>
                </div>
                )}

                {!config.disableBackspace && !config.lockBackspaceSetting && !config.correctionMode && (
                <div id={`${mobileSettingsId}-backspace`} className="selector-group selector-group--mobile-setting">
                  <label htmlFor="backspace-setting" className="selector-label">
                    {ICON_BACKSPACE} Backspace
                  </label>
                  <select
                    id="backspace-setting"
                    value={backspaceEnabled ? 'enabled' : 'disabled'}
                    onChange={handleBackspaceSettingChange}
                    disabled={isRunning}
                  >
                    <option value="enabled">Enabled</option>
                    <option value="disabled">Disabled</option>
                  </select>
                </div>
                )}

                {!hideDurationSelector && (
                  <div className="selector-group">
                    <label htmlFor="timer-duration" className="selector-label">
                      {ICON_CLOCK} Duration
                    </label>
                    <select
                      id="timer-duration"
                      value={selectedDuration}
                      onChange={handleDurationChange}
                      disabled={isRunning}
                    >
                      {hasConfigDuration && (
                        <option value={config.timeLimit}>
                          {Math.round(config.timeLimit / 60)} min
                        </option>
                      )}
                      {durationOptions.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* role="timer" keeps aria-live off, so the countdown is
                    identifiable on demand without talking over the candidate
                    once every second. */}
                <div
                  className={`timer ${timeLeft <= 30 ? 'low-time' : ''}`}
                  role="timer"
                  aria-label={`Time remaining: ${formatTime(timeLeft)}`}
                >
                  {ICON_CLOCK} {formatTime(timeLeft)}
                </div>
              </div>
            </div>

            <div
              ref={sampleTextContainerRef}
              className="sample-text-container"
              onContextMenu={handleContextMenu}
              onDragStart={handleDragStart}
              onDrop={handleDrop}
            >
              {passageAccess !== 'ok' && (
                <div className="passage-access-note" role="status">
                  {passageAccess === 'unavailable' ? (
                    <>
                      <p>Practice passages are temporarily unavailable. Please try again.</p>
                      <button type="button" className="btn btn-primary" onClick={() => reloadPassages()}>Retry passages</button>
                    </>
                  ) : passageAccess === 'signin' ? (
                    <>
                      <p>These passages are part of a paid course. Sign in with the account you bought it on to open them.</p>
                      <button type="button" className="btn btn-primary" onClick={() => setShowSignIn(true)}>
                        Sign in
                      </button>
                    </>
                  ) : (
                    <>
                      <p>This account does not have this course, or its access period has ended.</p>
                      <Link to="/typing-course" data-google-vignette="false" className="btn btn-primary">See course plans</Link>
                    </>
                  )}
                </div>
              )}
              <p ref={sampleTextRef} className={`sample-text${isHindi ? ' is-hindi' : ''}`} lang={isHindi ? 'hi' : undefined} />
            </div>

            <textarea
              ref={typingAreaRef}
              value={typedText}
              onMouseDown={event => {
                if (isRunning && config.backspaceOnlyCorrection) event.preventDefault();
              }}
              onChange={handleTypingChange}
              onKeyDown={handleKeyDown}
              onPaste={handlePaste}
              onCopy={handleCopy}
              onCut={handleCut}
              onContextMenu={handleContextMenu}
              onDragStart={handleDragStart}
              onDrop={handleDrop}
              // `!isSubmitted` guard: after a test finishes, isRunning is false,
              // so simply clicking or tab-focusing the box silently started a
              // brand-new attempt — wiping the finished result the candidate
              // was still reading and re-arming the completion callback.
              onClick={() => {
                if (!isRunning && !isSubmitted) {
                  startTest();
                }
              }}
              onFocus={() => {
                if (!isRunning && !isSubmitted) {
                  startTest();
                }
              }}
              readOnly={!isRunning || isPaused}
              className={`typing-area${isHindi ? ' is-hindi' : ''}`}
              lang={isHindi ? 'hi' : undefined}
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              aria-label="Typing area: retype the passage shown above"
              placeholder={
                isRunning
                  ? isPaused
                    ? 'Paused — click Resume to continue'
                    : backspaceEnabled
                      ? typingPrompt
                      : `${typingPrompt} (Backspace disabled)`
                  : "Click here or just start typing to begin"
              }
              style={{
                cursor: isRunning && !isPaused ? 'text' : 'pointer',
                backgroundColor: isRunning && !isPaused ? '#fff' : '#f5f5f5',
              }}
            />

            <div className="control-buttons">
              <button
                className="btn btn-primary"
                onClick={startTest}
                disabled={isRunning || isStarting || config.startDisabled || !currentPassage}
              >
                {ICON_PLAY} {isStarting ? 'Starting…' : 'Start'}
              </button>

              {isRunning && !isPaused && !hidePauseRestart && (
                <button className="btn btn-danger" onClick={pauseTest}>
                  {ICON_PAUSE} Pause
                </button>
              )}

              {isRunning && isPaused && (
                <button className="btn btn-primary" onClick={resumeTest}>
                  {ICON_PLAY} Resume
                </button>
              )}

              {!hidePauseRestart && (
                <button
                  className="btn btn-success"
                  onClick={restartTest}
                  disabled={!isRunning && !startTime}
                >
                  {ICON_REDO} Restart
                </button>
              )}

              {isRunning && !hideSubmitButton && (
                <button className="btn btn-danger" onClick={submitTest}>
                  {ICON_CHECK} Submit
                </button>
              )}

              {isSubmitted && !hideReportModal && (
                <button
                  className="btn btn-secondary"
                  onClick={() => setShowReportModal(true)}
                >
                  {ICON_CLIPBOARD_LIST} Report
                </button>
              )}

              {backButton}
            </div>
          </div>

          <div className="result-section">
            <div className="stats-header">
              <div className="gov-control-badge">
                {ICON_SHIELD_ALT_GOLD}
                <span>Evaluation Panel</span>
                <span className="badge-benchmark">({benchmark})</span>
              </div>
            </div>

            <div className="metric-block primary-stat">
              <span>
                {ICON_KEYBOARD} Gross Speed
              </span>
              <span>{paperHidden ? '—' : `${typingStats.grossSpeed} WPM`}</span>
            </div>
            <div className="metric-block primary-stat">
              <span>
                {ICON_KEYBOARD} Net Speed
              </span>
              <span>{paperHidden ? '—' : `${typingStats.netSpeed} WPM`}</span>
            </div>
            <div className="metric-block primary-stat">
              <span>
                {ICON_CHECK_ICON} Accuracy (Char)
              </span>
              <span>{paperHidden ? '—' : `${typingStats.accuracy}%`}</span>
            </div>
            <div className="metric-block secondary-stat">
              <span>
                {ICON_CHECK_ICON} Accuracy (Word)
              </span>
              <span>{paperHidden ? '—' : `${typingStats.wordAccuracy}%`}</span>
            </div>
            <div className="metric-block">
              <span>
                {ICON_EXCLAMATION_TRIANGLE} Total Mistakes
              </span>
              <span>{paperHidden ? '—' : `${typingStats.mistakes}`}</span>
            </div>
            <div className="metric-block">
              <span>
                {ICON_BACKSPACE} Backspaces
              </span>
              <span>{paperHidden ? '—' : `${typingStats.backspaces}`}</span>
            </div>
            <div className="metric-block">
              <span>
                {ICON_FILE_ALT} Total Words
              </span>
              <span>{paperHidden ? '—' : `${typingStats.totalWords}`}</span>
            </div>
            <div className="metric-block">
              <span>
                {ICON_CHECK_ICON} Correct Words
              </span>
              <span>{paperHidden ? '—' : `${typingStats.correctWords}`}</span>
            </div>
            <div className="metric-block">
              <span>
                {ICON_EXCLAMATION_TRIANGLE} Incorrect Words
              </span>
              <span>{paperHidden ? '—' : `${typingStats.incorrectWords}`}</span>
            </div>
          </div>
        </div>

        <PassageAttribution passage={passages[selectedPassageIndex]}/>
        {!hideBelowTestAd && <AdSlot kind="below-test" />}
      </div>

      {passageAccess === 'signin' && (
        <UserAuthModal
          isOpen={showSignIn}
          onClose={() => setShowSignIn(false)}
          modalType="login"
          redirectOnSuccess={false}
        />
      )}

      {/* Keep the same attempt mounted on close/reopen, but skip it while typing. */}
      {forensicReport && !hideReportModal && <TypingReportModal
        report={forensicReport}
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        config={reportConfig}
        language={language}
        layout={isHindi ? hindiLayout : 'english'}
        typedText={typedText}
        passageText={currentPassage || passages[selectedPassageIndex]?.content || ''}
      />}
    </>
  );
};

const TargetedTypingEngine: React.FC<TypingEngineProps> = props => {
  const targets = props.config.practiceTargets!;
  const [selected, setSelected] = useState(targets[0].id);
  const [running, setRunning] = useState(false);
  const target = targets.find(item => item.id === selected) || targets[0];
  const parentRunningChange = props.onRunningChange;
  const onRunningChange = useCallback((value: boolean) => {
    setRunning(value);
    parentRunningChange?.(value);
  }, [parentRunningChange]);
  const config = useMemo(() => ({ ...props.config,
    ...target.settings,
    testName: target.testName,
    qualificationCriteria: { minWpm: target.minWpm, minAccuracy: target.minAccuracy },
  }), [props.config, target]);
  const practiceTargetControl = <label className="th-passage-target">{props.config.practiceTargetLabel || 'Practice post'}<select value={target.id} onChange={event => setSelected(event.target.value)} disabled={running}>
        {targets.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
      </select></label>;
  return <TypingEngineCore {...props} key={target.id} config={config} onRunningChange={onRunningChange} practiceTargetControl={practiceTargetControl} />;
};

const TypingEngine: React.FC<TypingEngineProps> = props => {
  const config = useMemo(() => applyReviewedExamRules(props.config), [props.config]);
  return config.practiceTargets?.length
    ? <TargetedTypingEngine {...props} config={config} /> : <TypingEngineCore {...props} config={config} />;
};

export default TypingEngine;
