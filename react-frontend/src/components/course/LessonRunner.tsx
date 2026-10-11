import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { HindiLayout, usCharForCode } from '../../typing/hindiKeymaps';
import { keyIdForChar, needsShift, shiftSideFor } from '../../course/fingers';
import { mergeKeyStats } from '../../course/keyStats';
import { starsFor } from '../../course/stars';
import type { CourseLevelV2, CourseTrack, HintLevel, KeyStats, LessonScreen, LevelResult, ScreenKind, ScreenResult } from '../../course/types';
import BlockText from './BlockText';
import FingerCue from './FingerCue';
import OnScreenKeyboard from './OnScreenKeyboard';
import ScreenResultCard from './ScreenResultCard';
import { strokesForText as defaultStrokesFor } from './courseContent';
import type { HindiStroke, StrokeOptions } from './courseContent';
import { groupStatuses, initRun, isDone, LessonPlan, liveStats, planChars, planKeys, pressBackspace, pressKey, resultOf, RunState } from './lessonEngine';
import { playKey, readSoundPref, writeSoundPref } from './keySound';
import './LessonRunner.css';

export type RunnerLevel = Pick<CourseLevelV2, 'id' | 'unit' | 'pass' | 'goal' | 'track'> & {
  layout?: HindiLayout;
  /** Hindi: the level's unlocked US keys, so key paths avoid conjunct keys not yet taught. */
  allowedKeys?: string[] | 'all';
};

export interface LessonRunnerProps {
  track: CourseTrack;
  level: RunnerLevel;
  screens: LessonScreen[];
  /** Hindi tracks: the layout to emulate (defaults to the level's, then Remington). */
  hindiLayout?: HindiLayout;
  /** Weak-key practice: no stars or level result; Continue asks for a new drill. */
  practice?: boolean;
  /** Called when the check screen finishes, passed or not. The page records it. */
  onLevelComplete?: (result: LevelResult) => void;
  /** Practice: called when the drill finishes. */
  onPracticeDone?: (result: ScreenResult) => void;
  /** Continue after a passed check (next level), or a new drill in practice. */
  onNext?: () => void;
  nextLabel?: string;
  onBack?: () => void;
  backLabel?: string;
  /** The learner completed this level before: every screen can be opened. */
  allScreensOpen?: boolean;
  /** Coach tip for the last check result (shown on its result card). */
  coachNote?: string | null;
  /** Test hook: Hindi strokes (defaults to the content module). */
  strokesFor?: (text: string, layout: HindiLayout, options?: StrokeOptions) => HindiStroke[];
  /** Test hook: clock. */
  now?: () => number;
}

const KIND_LABEL: Record<ScreenKind, string> = {
  newkey: 'New keys',
  drill: 'Drill',
  words: 'Words',
  sentence: 'Sentence',
  check: 'Check',
};

/** Hint defaults (README): newkey/drill full; check off from unit 3; otherwise by unit. */
export function hintFor(screen: LessonScreen, unit: number): HintLevel {
  if (screen.hint) return screen.hint;
  if (screen.kind === 'newkey' || screen.kind === 'drill') return 'full';
  if (screen.kind === 'check' && unit >= 3) return 'off';
  if (unit <= 2) return 'full';
  if (unit <= 5) return 'onError';
  return 'off';
}

const isHindiTrack = (track: CourseTrack) => track !== 'english';
const fmtClock = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
const DEVANAGARI = /[\u0900-\u097F]/;
/** The hidden input always holds one zero-width character, so a phone keyboard's Backspace has something to delete. */
const SENTINEL = '\u200B';
const isInteractive = (el: EventTarget | null) =>
  el instanceof HTMLElement && !!el.closest('button, a, input, select, textarea, [contenteditable="true"], [role="dialog"]');

const LessonRunner: React.FC<LessonRunnerProps> = ({
  track,
  level,
  screens,
  hindiLayout,
  practice,
  onLevelComplete,
  onPracticeDone,
  onNext,
  nextLabel = 'Next level',
  onBack,
  backLabel = 'Back to course',
  allScreensOpen,
  coachNote,
  strokesFor = defaultStrokesFor,
  now: clock = Date.now,
}) => {
  const hindi = isHindiTrack(track);
  const layout: HindiLayout = hindiLayout || level.layout || 'remington';
  const checkIndex = useMemo(() => {
    const i = screens.findIndex((s) => s.kind === 'check');
    return i >= 0 ? i : screens.length - 1;
  }, [screens]);

  const [index, setIndex] = useState(0);
  const [furthest, setFurthest] = useState(0);
  const screen = screens[Math.min(index, screens.length - 1)];
  const allowedKeys = level.allowedKeys;
  const plan: LessonPlan = useMemo(() => {
    if (!hindi) return planChars(screen?.text || '');
    const options: StrokeOptions = allowedKeys && allowedKeys !== 'all' ? { allowedKeys: [...allowedKeys, ' '] } : {};
    return planKeys(strokesFor(screen?.text || '', layout, options), layout);
  }, [hindi, screen, layout, strokesFor, allowedKeys]);

  const runRef = useRef<RunState>(initRun(plan));
  const [run, setRun] = useState<RunState>(runRef.current);
  const [phase, setPhase] = useState<'ready' | 'typing' | 'done'>('ready');
  const [result, setResult] = useState<ScreenResult | null>(null);
  const [check, setCheck] = useState<{ stars: 0 | 1 | 2 | 3; passed: boolean } | null>(null);
  const [focused, setFocused] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [sound, setSound] = useState<boolean>(() => readSoundPref());
  const [, setTick] = useState(0);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const lastValueRef = useRef(SENTINEL);
  const composingRef = useRef(false);
  const blurAtRef = useRef<number | null>(null);
  // Since the last recorded level result: key stats and active time of every finished screen.
  const sessionStatsRef = useRef<KeyStats>({});
  const sessionMsRef = useRef(0);
  const noticeTimer = useRef<number | null>(null);

  const coarse = useMemo(() => {
    try {
      return typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    } catch {
      return false;
    }
  }, []);

  const focusInput = useCallback(() => {
    const el = inputRef.current;
    if (el && document.activeElement !== el) el.focus({ preventScroll: true });
  }, []);

  const flash = useCallback((msg: string) => {
    setNotice(msg);
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(null), 3200);
  }, []);
  useEffect(() => () => {
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
  }, []);

  const resetScreen = useCallback(() => {
    runRef.current = initRun(plan);
    setRun(runRef.current);
    setPhase('ready');
    setResult(null);
    setCheck(null);
    lastValueRef.current = SENTINEL;
    if (inputRef.current) inputRef.current.value = SENTINEL;
    window.setTimeout(focusInput, 0);
  }, [plan, focusInput]);

  // A new screen (or a new text / layout) starts fresh.
  useEffect(() => {
    resetScreen();
  }, [resetScreen]);

  // New screens list (a new drill, another level): back to the first screen.
  useEffect(() => {
    setIndex(0);
    setFurthest(0);
    sessionStatsRef.current = {};
    sessionMsRef.current = 0;
  }, [screens]);

  // The clock display ticks while typing.
  useEffect(() => {
    if (phase !== 'typing') return undefined;
    const id = window.setInterval(() => setTick((t) => t + 1), 500);
    return () => window.clearInterval(id);
  }, [phase]);

  const finishScreen = useCallback((final: RunState) => {
    const r = resultOf(plan, final, clock());
    setResult(r);
    setPhase('done');
    sessionStatsRef.current = mergeKeyStats(sessionStatsRef.current, r.keyStats);
    sessionMsRef.current += r.durationMs;
    if (practice) {
      onPracticeDone?.(r);
      return;
    }
    if (index === checkIndex) {
      const stars = starsFor(level, r);
      const passed = stars >= 1;
      setCheck({ stars, passed });
      onLevelComplete?.({
        track,
        levelId: level.id,
        stars,
        passed,
        netWpm: r.netWpm,
        accuracy: r.accuracy,
        firstTryAccuracy: r.firstTryAccuracy,
        durationMs: sessionMsRef.current,
        keyStats: sessionStatsRef.current,
        errorKinds: r.errorKinds,
        at: Date.now(),
      });
      sessionStatsRef.current = {};
      sessionMsRef.current = 0;
    }
  }, [plan, clock, practice, onPracticeDone, index, checkIndex, level, onLevelComplete, track]);

  const typeUnit = useCallback((input: string) => {
    if (phase === 'done') return;
    const prev = runRef.current;
    const next = pressKey(plan, prev, input, clock());
    if (next === prev) return;
    runRef.current = next;
    setRun(next);
    if (phase === 'ready') setPhase('typing');
    if (sound) playKey(!next.entries[next.entries.length - 1].ok);
    if (isDone(plan, next)) finishScreen(next);
  }, [phase, plan, clock, sound, finishScreen]);

  const backspace = useCallback(() => {
    if (phase === 'done') return;
    const next = pressBackspace(plan, runRef.current, clock());
    runRef.current = next;
    setRun(next);
  }, [phase, plan, clock]);

  const continueOn = useCallback(() => {
    if (practice) {
      onNext?.();
      return;
    }
    if (index === checkIndex) {
      if (check?.passed) onNext?.();
      return;
    }
    const nextIndex = Math.min(screens.length - 1, index + 1);
    setFurthest((f) => Math.max(f, nextIndex));
    setIndex(nextIndex);
  }, [practice, onNext, index, checkIndex, check, screens.length]);

  const canContinue = practice ? !!onNext : index === checkIndex ? !!check?.passed && !!onNext : true;

  /** Keyboard input shared by the hidden textarea and the page (when focus wandered off). */
  const handleKey = useCallback((e: { key: string; code: string; shiftKey: boolean; ctrlKey: boolean; metaKey: boolean; altKey: boolean; keyCode?: number; isComposing?: boolean; preventDefault: () => void }) => {
    if (phase === 'done') return false;
    if (e.ctrlKey || e.metaKey) {
      if (/^[vxz]$/i.test(e.key)) e.preventDefault(); // no paste / cut / undo
      return false;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      resetScreen();
      return true;
    }
    if (e.key === 'Backspace') {
      e.preventDefault();
      backspace();
      return true;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      return true;
    }
    if (e.altKey || e.isComposing || e.keyCode === 229) return false;
    let input: string | null = null;
    if (hindi) {
      input = usCharForCode(e.code, e.shiftKey);
      if (input === null && !e.code && e.key.length === 1 && e.key >= ' ' && e.key <= '~') input = e.key;
    } else if (e.key.length === 1) {
      input = e.key;
    }
    if (input === null) return false;
    e.preventDefault();
    typeUnit(input);
    return true;
  }, [phase, hindi, resetScreen, backspace, typeUnit]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    handleKey({ key: e.key, code: e.code, shiftKey: e.shiftKey, ctrlKey: e.ctrlKey, metaKey: e.metaKey, altKey: e.altKey, keyCode: e.keyCode, isComposing: (e.nativeEvent as KeyboardEvent).isComposing, preventDefault: () => e.preventDefault() });
  };

  /** Phone keyboards and IMEs deliver text through input events instead of keydown. */
  const onInput = (e: React.FormEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    const type = (e.nativeEvent as InputEvent).inputType || '';
    const value = el.value;
    const prev = lastValueRef.current;
    const clear = () => {
      if (!composingRef.current) {
        el.value = SENTINEL;
        lastValueRef.current = SENTINEL;
      } else {
        lastValueRef.current = value;
      }
    };
    if (/^insertFrom/.test(type)) {
      el.value = SENTINEL;
      lastValueRef.current = SENTINEL;
      flash('Pasting is off here. Type the text yourself.');
      return;
    }
    if (value.startsWith(prev)) {
      const added = Array.from(value.slice(prev.length).replace(/\n/g, ''));
      if (added.length > 3) {
        flash('That arrived as a block of text, so it was not counted. Type key by key.');
      } else {
        for (const ch of added) {
          if (hindi && DEVANAGARI.test(ch)) {
            flash('Switch your phone keyboard to English: the lesson types Hindi from the English keys, as in the exam.');
            continue;
          }
          typeUnit(ch);
        }
      }
    } else if (prev.startsWith(value)) {
      for (let n = prev.length - value.length; n > 0; n -= 1) backspace();
    }
    clear();
  };

  // Typing while focus is elsewhere on the page (not in a control) goes to the runner.
  useEffect(() => {
    const onDocKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      const inRunner = e.target === inputRef.current;
      if (inRunner) return;
      if (phase === 'done') {
        if (isInteractive(e.target)) return;
        if (e.key === 'Enter') {
          e.preventDefault();
          if (canContinue) continueOn();
          else resetScreen();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          resetScreen();
        }
        return;
      }
      if (isInteractive(e.target)) return;
      if (handleKey(e)) focusInput();
    };
    document.addEventListener('keydown', onDocKey);
    return () => document.removeEventListener('keydown', onDocKey);
  }, [phase, canContinue, continueOn, resetScreen, handleKey, focusInput]);

  // Time away from the page (focus lost) is not typing time.
  const onBlur = () => {
    setFocused(false);
    if (phase === 'typing') blurAtRef.current = clock();
  };
  const onFocus = () => {
    setFocused(true);
    const at = blurAtRef.current;
    blurAtRef.current = null;
    if (at !== null && phase === 'typing') {
      const gap = clock() - at;
      const r = runRef.current;
      if (gap > 0 && r.startedAt !== null) {
        runRef.current = { ...r, startedAt: r.startedAt + gap, lastAt: r.lastAt === null ? null : r.lastAt + gap };
        setRun(runRef.current);
      }
    }
  };

  const toggleSound = () => {
    const next = !sound;
    setSound(next);
    writeSoundPref(next);
    if (next) playKey(false);
    focusInput();
  };

  const goTo = (i: number) => {
    if (i === index) return;
    setFurthest((f) => Math.max(f, i));
    setIndex(i);
  };

  if (!screen) return null;

  const pos = run.entries.length;
  const statuses = groupStatuses(plan, run);
  const hint = practice ? (screen.hint || 'onError') : hintFor(screen, level.unit);
  const nextUnit = phase === 'done' ? undefined : plan.units[pos];
  const nextKeyId = nextUnit ? keyIdForChar(nextUnit) : null;
  const shiftSide = nextUnit && nextKeyId && needsShift(nextUnit) ? shiftSideFor(nextKeyId) : null;
  const showHint = phase !== 'done' && (hint === 'full' || (hint === 'onError' && (run.lastWrong || run.firstTry[pos] === false)));
  const live = liveStats(plan, run, clock());
  const groupIdx = nextUnit !== undefined ? plan.unitGroup[pos] : -1;
  const group = groupIdx >= 0 ? plan.groups[groupIdx] : null;
  const keyPath = hindi && group && group.keys ? { keys: group.keys, index: pos - group.from, text: group.text } : null;
  const isCheck = !practice && index === checkIndex;
  const screenLabel = practice ? 'Practice' : KIND_LABEL[screen.kind];

  return (
    <div className={`lr-runner${hindi ? ' is-hindi-track' : ''}`} data-phase={phase}>
      <div className="lr-toolbar">
        {!practice && screens.length > 1 ? (
          <ol className="lr-steps" aria-label="Screens in this level">
            {screens.map((s, i) => {
              const open = allScreensOpen || i <= furthest;
              const state = i === index ? 'is-now' : i < furthest || (allScreensOpen && i !== index) ? 'is-seen' : '';
              return (
                <li key={i}>
                  <button
                    type="button"
                    className={`lr-step ${state}${s.kind === 'check' ? ' is-check' : ''}`}
                    onClick={() => goTo(i)}
                    disabled={!open}
                    aria-current={i === index ? 'step' : undefined}
                    aria-label={`Screen ${i + 1} of ${screens.length}: ${KIND_LABEL[s.kind]}${open ? '' : ' (locked)'}`}
                  >
                    <span className="lr-step-dot" aria-hidden="true">{i + 1}</span>
                    <span className="lr-step-label">{KIND_LABEL[s.kind]}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        ) : (
          <p className="lr-practice-tag">{screen.title}</p>
        )}
        <div className="lr-live" aria-hidden="true">
          <span className="lr-live-item"><b>{fmtClock(live.elapsedMs)}</b></span>
          <span className="lr-live-item"><b>{live.wpm}</b> WPM</span>
          <span className="lr-live-item"><b>{live.firstTry}%</b> first try</span>
          <button type="button" className={`lr-sound${sound ? ' is-on' : ''}`} onClick={toggleSound} aria-pressed={sound} aria-label={sound ? 'Key sound on' : 'Key sound off'} title="Key sound">
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
              <path d="M4 9h4l5-4v14l-5-4H4z" />
              {sound ? <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" className="lr-sound-wave" /> : <path d="M16 9l5 6M21 9l-5 6" className="lr-sound-wave" />}
            </svg>
          </button>
        </div>
      </div>

      <div className="lr-stage" onMouseDown={(e) => { if (phase !== 'done') { e.preventDefault(); focusInput(); } }}>
        <div className="lr-stage-head">
          <span className={`lr-kind${isCheck ? ' is-check' : ''}`}>{screenLabel}</span>
          <h2 className="lr-title">{practice ? 'Type the drill' : screen.title}</h2>
          {isCheck ? <span className="lr-target">Pass: {level.pass.minAccuracy}% first try · {level.pass.minWpm} WPM</span> : null}
        </div>

        <div className="lr-text-wrap">
          <BlockText plan={plan} statuses={statuses} block={!!screen.block} hindi={hindi} showKeys={hindi && !!screen.block && hint !== 'off'} />
          {phase === 'ready' && focused ? <p className="lr-start">Start typing — press any key</p> : null}
          {phase !== 'done' && !focused ? (
            <button type="button" className="lr-refocus" onClick={focusInput}>
              {phase === 'typing' ? 'Paused. Click here or press any key to carry on' : 'Click here, then start typing'}
            </button>
          ) : null}
        </div>
        {hindi ? (
          <p className="lr-typed" lang="hi">
            <span className="lr-typed-label">Your typing</span>
            <span className="lr-typed-text">{run.emu.text.length > 48 ? `…${run.emu.text.slice(-48)}` : run.emu.text || '\u00A0'}</span>
          </p>
        ) : null}
        <div className="lr-progress" aria-hidden="true"><span style={{ width: `${Math.round(live.progress * 100)}%` }} /></div>

        <textarea
          ref={inputRef}
          className="lr-input"
          aria-label={`Typing area. Type: ${plan.text}`}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          rows={1}
          defaultValue={SENTINEL}
          onKeyDown={onKeyDown}
          onInput={onInput}
          onCompositionStart={() => { composingRef.current = true; }}
          onCompositionEnd={(e) => {
            composingRef.current = false;
            e.currentTarget.value = SENTINEL;
            lastValueRef.current = SENTINEL;
          }}
          onPaste={(e) => { e.preventDefault(); flash('Pasting is off here. Type the text yourself.'); }}
          onDrop={(e) => e.preventDefault()}
          onCut={(e) => e.preventDefault()}
          onFocus={onFocus}
          onBlur={onBlur}
        />
      </div>

      {notice ? <p className="lr-notice" role="status">{notice}</p> : null}
      {coarse ? (
        <p className="lr-touch-note">
          Touch typing needs a physical keyboard. Connect one (USB or Bluetooth) for the real lesson; you can still type here with the phone keyboard.
        </p>
      ) : null}

      <div className="lr-bottom">
        {phase === 'done' && result ? (
          <ScreenResultCard
            result={result}
            title={practice ? 'Drill done' : isCheck ? (check?.passed ? 'Level check passed' : 'Level check') : `${KIND_LABEL[screen.kind]} done`}
            check={isCheck && check ? { ...check, pass: level.pass, goal: level.goal } : null}
            continueLabel={practice ? 'New drill' : isCheck ? nextLabel : 'Continue'}
            canContinue={canContinue}
            onRetry={resetScreen}
            onContinue={continueOn}
            secondary={(isCheck || practice) && onBack ? { label: backLabel, onClick: onBack } : null}
            hindiLayout={hindi ? layout : undefined}
            note={isCheck ? coachNote : null}
          />
        ) : (
          <div className={`lr-help${showHint ? '' : ' is-quiet'}`}>
            <OnScreenKeyboard
              nextKeyId={showHint ? nextKeyId : null}
              shiftSide={showHint ? shiftSide : null}
              shiftLayer={showHint && !!shiftSide}
              hindiLayout={hindi ? layout : undefined}
              focusKeys={screen.kind === 'newkey' && screen.keys ? screen.keys.map((key) => keyIdForChar(key) || key) : undefined}
              showZones={hint !== 'off'}
            />
            <FingerCue keyId={nextKeyId} shiftSide={shiftSide} keyPath={keyPath} visible={showHint} />
          </div>
        )}
      </div>
    </div>
  );
};

export default LessonRunner;
