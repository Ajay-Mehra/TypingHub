import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import TypingEngine, { TypingEngineConfig } from '../../components/common/TypingEngine';
import { CourseCertificateModal } from '../../components/Certificate/CourseCertificateModal';
import LessonRunner from '../../components/course/LessonRunner';
import { Stars } from '../../components/course/ScreenResultCard';
import { explainProfile, ruleFor } from '../../components/course/engineRules';
import handsOverlayImg from '../../assets/hands-overlay.png';
import typingPostureImg from '../../assets/typing-posture-guide.png';
import wristPostureImg from '../../assets/wrist-posture-guide.png';
import homeRowHandImg from '../../assets/home-row-hand-guide.png';
import { useAuth } from '../../contexts/AuthContext';
import { useCourse } from '../../contexts/CourseContext';
import { getAccessToken } from '../../utils/authToken';
import { readJSON, writeJSON } from '../../utils/safeStorage';
import { isSuperAdminRole } from '../../utils/coursePlans';
import { LEVEL30_PASS, Level30Result, evaluateLevel30 } from '../../typing/courseCompletion';
import { finishLevel30Attempt, levelHistoryKey, readCourseProgress, startLevel30Attempt, syncCourseProgress } from '../../utils/courseProgressSync';
import type { HindiLayout } from '../../typing/hindiKeymaps';
import type { CourseLevelV2, CourseTrack, EngineLevelConfig, LessonScreen, LevelResult } from '../../course/types';
import { weakestKeys } from '../../course/keyStats';
import { buildDrill } from '../../course/dynamicDrill';
import { dayKey } from '../../course/streak';
import { ENGLISH_WORDS, HINDI_WORDS, strokesForText } from '../../components/course/courseContent';
import { hindiLabel } from '../../components/course/OnScreenKeyboard';
import { getLevel, levelPath, practicePath, TRACK_LEVELS, TRACKS } from '../../course/levels';
import { readProgressV2, recordLevelResult, trackProgress } from '../../course/progressStore';
import { useCourseProgress } from '../../course/useCourseProgress';
import { fetchCoachTip } from '../../course/coachClient';
import { missedKeys } from '../../components/course/lessonEngine';
import { starsFor } from '../../course/stars';
import { playKey, readSoundPref, writeSoundPref } from '../../components/course/keySound';
import './CompleteTypingCourseLevel.css';

export const COURSE_HOME = '/courses/complete-typing-course';
/** Level 30 runs 15 minutes, as before (level30.json "15 min"). */
const LEVEL30_SECONDS = 15 * 60;
const HINDI_LAYOUT_KEY = 'th-course-remington-layout';
const LOGO_SRC = '/images/Main_LOGO.webp';
/** The fluency level of each track whose first drill becomes the weak-key drill. */
const DYNAMIC_DRILL_LEVEL: Record<CourseTrack, number> = { english: 23, 'hindi-remington': 17, 'hindi-inscript': 13 };

const parseTrack = (param: string | undefined): CourseTrack | null => {
  if (!param) return 'english';
  return param === 'hindi-remington' || param === 'hindi-inscript' ? param : null;
};

interface AttemptRecord {
  timestamp: number;
  wpm: number;
  accuracy: number;
  consistency?: number;
  errors: number;
  time: number;
}

/** English attempt history (level_practice_history_complete_course_N), synced with the server. */
function saveEnglishHistory(level: number, record: Omit<AttemptRecord, 'timestamp'>) {
  const key = levelHistoryKey(level);
  let list: AttemptRecord[] = [];
  try {
    const saved = localStorage.getItem(key);
    list = saved ? JSON.parse(saved) : [];
    if (!Array.isArray(list)) list = [];
  } catch {
    list = [];
  }
  try {
    localStorage.setItem(key, JSON.stringify([...list, { timestamp: Date.now(), ...record }]));
  } catch {
    /* storage full: the server copy still gets the result through progress */
  }
}

const num = (v: unknown) => {
  const n = Number(v ?? 0);
  return Number.isFinite(n) ? n : 0;
};

const fmtMinutes = (seconds: number) => (seconds % 60 === 0 ? `${seconds / 60} min` : `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')} min`);

const GUIDE_IMAGES = [
  { src: typingPostureImg, alt: 'Sitting posture: feet flat, back straight, screen at eye level, elbows at a right angle', caption: 'Sit tall, screen at eye level' },
  { src: homeRowHandImg, alt: 'Fingers resting on the home row: A S D F for the left hand and J K L ; for the right', caption: 'Rest on A S D F and J K L ;' },
  { src: handsOverlayImg, alt: 'Both hands over the keyboard with each finger’s keys coloured', caption: 'Each finger owns its keys' },
  { src: wristPostureImg, alt: 'Wrists level and floating, not resting on the desk edge', caption: 'Keep wrists level' },
];

/** Posture and finger pictures as small thumbnails (below the fold, lazy); one opens large on request. */
const PostureThumbs: React.FC = () => {
  const [zoom, setZoom] = useState<number | null>(null);
  const shown = zoom === null ? null : GUIDE_IMAGES[zoom];
  return (
    <>
      <ul className="theory-thumbs">
        {GUIDE_IMAGES.map((img, i) => (
          <li key={i}>
            <button type="button" onClick={() => setZoom(i)} aria-label={`Enlarge: ${img.caption}`}>
              <img src={img.src} alt={img.alt} loading="lazy" decoding="async" width={160} height={104} />
              <span>{img.caption}</span>
            </button>
          </li>
        ))}
      </ul>
      {shown ? (
        <div
          className="ctl-modal-overlay"
          role="presentation"
          onClick={() => setZoom(null)}
          onKeyDown={(e) => { if (e.key === 'Escape') setZoom(null); }}
        >
          <figure className="ctl-zoom" role="dialog" aria-modal="true" aria-label={shown.caption} onClick={(e) => e.stopPropagation()}>
            <img src={shown.src} alt={shown.alt} width={640} height={412} />
            <figcaption>{shown.caption}</figcaption>
            <button type="button" className="ctl-modal-close" aria-label="Close" autoFocus onClick={() => setZoom(null)}>✕</button>
          </figure>
        </div>
      ) : null}
    </>
  );
};

const CompleteTypingCourseLevel: React.FC = () => {
  const { levelId, track: trackParam } = useParams<{ levelId: string; track?: string }>();
  const navigate = useNavigate();
  const track = parseTrack(trackParam);
  const levelNumber = parseInt(levelId || '1', 10);
  const level: CourseLevelV2 | undefined = track ? getLevel(track, levelNumber) : undefined;
  const trackLevels = track ? TRACK_LEVELS[track] : [];
  const trackMeta = TRACKS.find((t) => t.track === track) || TRACKS[0];
  const isFinal = track === 'english' && levelNumber === 30;
  const hindi = track !== null && track !== 'english';

  const { user, isLoading } = useAuth();
  const { isCoursePurchased, purchasesLoaded } = useCourse();
  const isPurchased = isCoursePurchased('complete-typing-course');
  const isSuperAdmin = isSuperAdminRole(user?.role);

  // Re-reads on every recorded result and on a sync that changed local progress.
  const progress = useCourseProgress();

  // Access: signed in, course bought, and the previous level of this track
  // completed (super admins open every level). Unchanged from the old page.
  useEffect(() => {
    // Wait for the session and the purchase list: deciding earlier sent a
    // buyer who reloaded a level page back to the course home.
    if (isLoading || !purchasesLoaded) return undefined;
    const token = getAccessToken() || localStorage.getItem('accessToken');
    if (!token && !user) {
      navigate('/typing-course', { replace: true });
      return undefined;
    }
    if (!isPurchased) {
      navigate(COURSE_HOME, { replace: true });
      return undefined;
    }
    if (!track) return undefined;
    const isUnlocked = () => {
      const done = trackProgress(readProgressV2(), track).completedLevels;
      return levelNumber === 1 || done.includes(levelNumber - 1) || isSuperAdmin;
    };
    // Progress made on another device arrives with the server copy, so a
    // level that is locked here is checked again after the sync.
    let cancelled = false;
    const unlockedHere = isUnlocked();
    syncCourseProgress().then(() => {
      if (cancelled) return;
      if (!unlockedHere && !isUnlocked()) navigate(COURSE_HOME, { replace: true });
    });
    if (!unlockedHere && !token) navigate(COURSE_HOME, { replace: true });
    return () => {
      cancelled = true;
    };
  }, [user, isLoading, purchasesLoaded, isPurchased, levelNumber, navigate, track, isSuperAdmin]);

  // Remington track: GAIL or Kruti Dev keys (same lessons; the keys differ at a few signs).
  const [remingtonLayout, setRemingtonLayout] = useState<HindiLayout>(() => {
    const saved = readJSON<string | null>(HINDI_LAYOUT_KEY, null);
    return saved === 'krutidev' ? 'krutidev' : 'remington';
  });
  const chooseLayout = (l: HindiLayout) => {
    setRemingtonLayout(l);
    writeJSON(HINDI_LAYOUT_KEY, l);
  };
  const hindiLayout: HindiLayout | undefined = !hindi
    ? undefined
    : track === 'hindi-inscript'
      ? 'inscript'
      : level?.layout === 'krutidev' ? 'krutidev' : remingtonLayout;

  // Key sound: the toggle sits in the level info card, as on the old page.
  const [sound, setSound] = useState<boolean>(() => readSoundPref());
  const toggleSound = () => {
    const next = !sound;
    setSound(next);
    writeSoundPref(next);
    if (next) playKey(false);
  };

  const tp = track ? trackProgress(progress, track) : null;
  const completedHere = !!tp && tp.completedLevels.includes(levelNumber);
  const bestStars = tp ? tp.stars[String(levelNumber)] || 0 : 0;
  const best = tp ? tp.best[String(levelNumber)] : undefined;
  const nextLevel = trackLevels.find((l) => l.id === levelNumber + 1);

  // Fluency levels (English 23, Remington 17, Inscript 13) open with the
  // learner's own weak-key drill instead of the static review, once the key
  // stats show weak keys. Taken once per visit so the text never changes mid-level.
  const screens: LessonScreen[] = useMemo(() => {
    const base = level?.screens || [];
    if (!level || !track || DYNAMIC_DRILL_LEVEL[track] !== level.id) return base;
    const weak = weakestKeys(trackProgress(readProgressV2(), track).keyStats, 3);
    const at = base.findIndex((sc) => sc.kind === 'drill');
    if (!weak.length || at < 0) return base;
    const layout = hindiLayout && hindiLayout !== 'system' ? hindiLayout : undefined;
    const options = level.allowedKeys === 'all' ? {} : { allowedKeys: [...level.allowedKeys, ' '] };
    const text = buildDrill({
      track,
      focusKeys: weak,
      allowedKeys: level.allowedKeys,
      words: hindi ? HINDI_WORDS : ENGLISH_WORDS,
      seed: `${dayKey()}-${level.id}`,
      length: 24,
      keysOf: layout ? (w: string) => strokesForText(w, layout, options).flatMap((c) => c.keys) : undefined,
    });
    if (!text) return base;
    const names = weak.map((k) => (layout ? hindiLabel(layout, k) || k.toUpperCase() : k.toUpperCase())).join(' ');
    return base.map((sc, i) => (i === at ? { ...sc, title: `Your weak keys: ${names}`, text, keys: weak } : sc));
    // Progress is read once per level visit on purpose.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level, track, hindi, hindiLayout]);

  const goNext = useCallback(() => {
    if (track && nextLevel) navigate(levelPath(track, nextLevel.id));
    else navigate(COURSE_HOME);
  }, [navigate, track, nextLevel]);
  const goBack = useCallback(() => navigate(COURSE_HOME), [navigate]);

  // Coach (beta): a short tip after each level result; the server answers
  // with its template when the AI is unavailable, null when signed out.
  const [coachNote, setCoachNote] = useState<string | null>(null);
  const coachRun = useRef(0);
  useEffect(() => {
    setCoachNote(null);
  }, [track, levelNumber]);
  const askCoach = useCallback((result: LevelResult) => {
    const run = ++coachRun.current;
    setCoachNote(null);
    void fetchCoachTip({
      track: result.track,
      levelId: result.levelId,
      netWpm: result.netWpm,
      firstTryAccuracy: result.firstTryAccuracy,
      weakKeys: missedKeys(result.keyStats || {}, 5),
      errorKinds: result.errorKinds,
    }).then((tip) => {
      if (tip && run === coachRun.current) setCoachNote(tip.text);
    });
  }, []);

  // ── Lesson levels ──────────────────────────────────────────────────────
  const onLessonComplete = useCallback((result: LevelResult) => {
    recordLevelResult(result);
    askCoach(result);
    if (result.track === 'english') {
      saveEnglishHistory(result.levelId, {
        wpm: Math.round(result.netWpm),
        accuracy: Math.round(result.firstTryAccuracy),
        errors: Object.values(result.errorKinds || {}).reduce((s, n) => s + n, 0),
        time: Math.round(result.durationMs / 1000),
      });
    }
    void syncCourseProgress();
  }, [askCoach]);

  // ── Engine levels (exam skills) ────────────────────────────────────────
  // Mock levels carry one variant per target exam (progress.targetExam).
  const engine: EngineLevelConfig | undefined = useMemo(() => {
    const e = level?.engine;
    if (!e) return undefined;
    const variant = progress.targetExam && e.byExam ? e.byExam[progress.targetExam] : undefined;
    return variant ? { ...e, ...variant } : e;
  }, [level, progress.targetExam]);
  const variantLabel = level?.engine?.byExam && progress.targetExam ? level.engine.byExam[progress.targetExam]?.label : undefined;
  const baseRule = ruleFor(engine?.examProfile, progress.targetExam);
  const evaluation = engine?.evaluation ?? baseRule.evaluation;
  const rule = useMemo(
    () => ({ exam: variantLabel || baseRule.exam, explain: explainProfile(evaluation?.profile) }),
    [variantLabel, baseRule.exam, evaluation]
  );
  const [engineRunning, setEngineRunning] = useState(false);
  const [engineResult, setEngineResult] = useState<LevelResult | null>(null);
  const engineResultRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setEngineRunning(false);
    setEngineResult(null);
  }, [track, levelNumber]);

  const engineConfig: TypingEngineConfig | null = useMemo(() => {
    if (!level || !engine || isFinal) return null;
    const criteria = engine.qualificationCriteria || { minWpm: level.pass.minWpm, minAccuracy: level.pass.minAccuracy };
    const cfg: TypingEngineConfig = {
      testName: engine.testName || `Level ${level.id}: ${level.title}`,
      timeLimit: engine.timeLimit,
      passageCategory: engine.passageCategory,
      qualificationCriteria: criteria,
      disableBackspace: !!engine.disableBackspace,
      lockBackspaceSetting: true,
      evaluation,
    };
    if (hindi) {
      cfg.hindiMinWpm = criteria.minWpm;
      cfg.hindiMinAccuracy = criteria.minAccuracy;
      cfg.defaultLanguage = 'hindi';
      // The level's layout (or the learner's Kruti Dev choice on the Remington track).
      cfg.hindiLayout = hindiLayout && hindiLayout !== 'system' ? hindiLayout : 'remington';
    } else if (engine.defaultLanguage) {
      cfg.defaultLanguage = engine.defaultLanguage;
    }
    return cfg;
  }, [level, engine, isFinal, evaluation, hindi, hindiLayout]);

  const onEngineStart = useCallback(() => {
    setEngineRunning(true);
    setEngineResult(null);
  }, []);

  const onEngineComplete = useCallback((results: Record<string, unknown>) => {
    if (!level || !track) return;
    const netWpm = num(results.netSpeed);
    const accuracy = num(results.accuracy);
    // The engine has no first-try accuracy; its accuracy stands in for it.
    const raw = starsFor(level, { netWpm, firstTryAccuracy: accuracy });
    const passed = raw >= 1 && results.isQualified === true;
    const result: LevelResult = {
      track,
      levelId: level.id,
      stars: passed ? raw : 0,
      passed,
      netWpm,
      accuracy,
      firstTryAccuracy: accuracy,
      durationMs: Math.round(num(results.timeTaken) * 1000),
      keyStats: {},
      at: Date.now(),
    };
    recordLevelResult(result);
    if (track === 'english') {
      saveEnglishHistory(level.id, {
        wpm: Math.round(netWpm),
        accuracy: Math.round(accuracy),
        errors: num(results.mistakes),
        time: Math.round(num(results.timeTaken)),
      });
    }
    setEngineRunning(false);
    setEngineResult(result);
    askCoach(result);
    void syncCourseProgress();
    window.setTimeout(() => engineResultRef.current?.focus({ preventScroll: false }), 50);
  }, [level, track, askCoach]);

  // ── Level 30: the server-scored final (unchanged flow) ─────────────────
  const [showCourseCertModal, setShowCourseCertModal] = useState(false);
  const [showLevel30GraduationModal, setShowLevel30GraduationModal] = useState(false);
  const [level30Results, setLevel30Results] = useState<Level30Result | null>(null);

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
    // Course v2: stars for the final, from the same verdict (display only).
    if (level30.passed && level) {
      recordLevelResult({
        track: 'english',
        levelId: 30,
        stars: Math.max(1, starsFor(level, { netWpm: level30.wpm, firstTryAccuracy: level30.accuracy })) as 1 | 2 | 3,
        passed: true,
        netWpm: level30.wpm,
        accuracy: level30.accuracy,
        firstTryAccuracy: level30.accuracy,
        durationMs: Math.round(num(results?.timeTaken) * 1000),
        keyStats: {},
        at: Date.now(),
      });
    }
    setLevel30Results(level30);
    setShowLevel30GraduationModal(true);
    void syncCourseProgress();
  };

  const handleTypingEngineComplete = (results: any) => {
    const netSpeed = Number(results.netSpeed ?? 0) || 0;
    const accuracy = Number(results.accuracy ?? 0) || 0;
    const mistakes = Number(results.mistakes ?? 0) || 0;

    const progressData = readJSON<any>('completeTypingCourseProgress', null) ?? {
      completedLevels: [],
      currentLevel: 1,
      overallProgress: 0,
      totalPracticeTime: 0,
      currentWPM: 0,
      bestAccuracy: 0,
      dailyStreak: 0,
    };
    if (!Array.isArray(progressData.completedLevels)) progressData.completedLevels = [];

    // Level 30 counts only through settleLevel30 (the server's verdict when reachable).
    const level30 = evaluateLevel30(results, LEVEL30_SECONDS);

    if (netSpeed > (progressData.currentWPM || 0)) progressData.currentWPM = netSpeed;
    if (accuracy > (progressData.bestAccuracy || 0)) progressData.bestAccuracy = accuracy;
    localStorage.setItem('completeTypingCourseProgress', JSON.stringify(progressData));

    const estimatedConsistency = Math.max(70, Math.min(98, Math.round(accuracy - mistakes * 1.5)));
    saveEnglishHistory(30, {
      wpm: netSpeed,
      accuracy,
      consistency: estimatedConsistency,
      errors: mistakes,
      time: results.timeTaken ?? LEVEL30_SECONDS,
    });
    void syncCourseProgress();

    void settleLevel30(results, level30);
  };

  const level30Config: TypingEngineConfig | null = useMemo(() => (isFinal ? {
    testName: `Level 30: ${level?.title || 'Final Assessment'}`,
    timeLimit: LEVEL30_SECONDS,
    passageCategory: 'complete-typing-course',
    customPassage: undefined,
    // The report's verdict must match the graduation bar.
    qualificationCriteria: { minWpm: LEVEL30_PASS.minWpm, minAccuracy: LEVEL30_PASS.minAccuracy },
  } : null), [isFinal, level?.title]);

  // ── Not found ───────────────────────────────────────────────────────────
  if (!track || !level || !Number.isFinite(levelNumber)) {
    return (
      <div className="ctl-page">
        <Helmet>
          <title>Level not found — Complete Typing Course | TypingHub</title>
          <meta name="robots" content="noindex, nofollow" />
        </Helmet>
        <div className="ctl-shell">
          <div className="ctl-card ctl-missing">
            <h1>This level does not exist</h1>
            <p>The course has {TRACK_LEVELS.english.length} English levels and two Hindi tracks.</p>
            <Link className="ctl-btn is-primary" to={COURSE_HOME}>Back to the course</Link>
          </div>
        </div>
      </div>
    );
  }

  const mode: 'lesson' | 'engine' | 'final' = isFinal ? 'final' : level.engine && level.mode !== 'lesson' ? 'engine' : 'lesson';
  const unitMeta = trackMeta.units.find((u) => u.unit === level.unit);
  const unitName = (level.unitTitle || unitMeta?.title || '').replace(/^Unit\s*\d+\s*[:·.-]?\s*/i, '');
  const showLayoutToggle = track === 'hindi-remington' && level.layout !== 'krutidev';
  const minutes = mode === 'engine' && engine?.timeLimit ? fmtMinutes(engine.timeLimit) : mode === 'final' ? fmtMinutes(LEVEL30_SECONDS) : `~${level.minutes || 5} min`;

  return (
    <div className={`typing-course-level ctl-page${hindi ? ' is-hindi' : ''}`}>
      <Helmet>
        <title>{`Level ${level.id}: ${level.title} — ${trackMeta.label} — Complete Typing Course | TypingHub`}</title>
        <meta name="description" content={level.subtitle || `Level ${level.id} of the TypingHub Complete Typing Course.`} />
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      {/* ── Top nav ── */}
      <nav className="level-nav level-card" aria-label="Level">
        <div className="level-nav-left">
          <button type="button" className="level-back-btn" onClick={goBack}>← Back to Course</button>
          <img className="level-nav-logo" src={LOGO_SRC} alt="" width={26} height={24} aria-hidden="true" />
          <div className="level-breadcrumb">
            <Link to={COURSE_HOME}>Complete Typing</Link>
            {hindi ? (
              <>
                <span aria-hidden="true">›</span>
                <span>{trackMeta.label}</span>
              </>
            ) : null}
            <span aria-hidden="true">›</span>
            <strong>Level {level.id} — {level.title}</strong>
          </div>
        </div>
        <div className="level-nav-right">
          {showLayoutToggle ? (
            <div className="level-layout-toggle" role="group" aria-label="Hindi keyboard layout">
              <button type="button" className={hindiLayout === 'remington' ? 'is-on' : ''} aria-pressed={hindiLayout === 'remington'} onClick={() => chooseLayout('remington')}>Remington GAIL</button>
              <button type="button" className={hindiLayout === 'krutidev' ? 'is-on' : ''} aria-pressed={hindiLayout === 'krutidev'} onClick={() => chooseLayout('krutidev')}>Kruti Dev</button>
            </div>
          ) : null}
          <span className="level-phase-badge">Unit {level.unit}{unitName ? ` — ${unitName}` : ''}</span>
          <span className="level-counter-pill">Level {level.id} / {trackLevels.length}</span>
        </div>
      </nav>

      {/* ── Level info card ── */}
      <div className="level-info-card level-card">
        <div className="level-info-title-group">
          <div className="level-info-number">Level {level.id}</div>
          <h1 className="level-info-title">{level.title}</h1>
          {level.subtitle ? (
            <>
              <span className="level-info-divider" aria-hidden="true">—</span>
              <p className="level-info-subtitle" title={level.subtitle}>{level.subtitle}</p>
            </>
          ) : null}
        </div>
        <div className="level-info-stats">
          <span className="level-stat-badge">{minutes}</span>
          <span className="level-stat-badge">Target {level.pass.minWpm} WPM</span>
          <span className="level-stat-badge">{level.pass.minAccuracy}% first try</span>
          <span
            className="level-stat-badge is-stars"
            title={best ? `Best: ${best.wpm} WPM, ${best.acc}% first-try accuracy` : 'Not passed yet'}
          >
            <Stars value={bestStars} size={14} label={`Best: ${bestStars} of 3 stars`} />
          </span>
          {mode === 'lesson' ? (
            <button
              type="button"
              className={`level-sound-toggle-badge${sound ? ' active' : ''}`}
              onMouseDown={(e) => e.preventDefault()}
              onClick={toggleSound}
              aria-pressed={sound}
              title="Key sound"
            >
              Sound: {sound ? 'ON' : 'OFF'}
            </button>
          ) : null}
        </div>
      </div>
      {isSuperAdmin ? <p className="level-admin-note">Admin preview: progress and certificates are saved only for student accounts.</p> : null}

      {/* ── Typing area ── */}
      {mode === 'lesson' ? (
        screens.length ? (
          <LessonRunner
            key={`${track}-${level.id}-${hindiLayout || 'en'}`}
            variant="classic"
            track={track}
            level={level}
            screens={screens}
            hindiLayout={hindiLayout}
            onLevelComplete={onLessonComplete}
            onNext={goNext}
            nextLabel={nextLevel ? `Next: Level ${nextLevel.id}` : 'Back to course'}
            onBack={goBack}
            allScreensOpen={completedHere || isSuperAdmin}
            coachNote={coachNote}
            sound={sound}
            onSoundChange={setSound}
          />
        ) : (
          <div className="ctl-card ctl-missing"><p>This level has no screens yet.</p></div>
        )
      ) : null}

      {mode === 'engine' && engineConfig ? (
        <div className="level-body typing-engine-mode">
          <div className="ctl-engine">
            <section className={`ctl-card ctl-rule${engineRunning ? ' is-collapsed' : ''}`} aria-labelledby="ctl-rule-title">
              <div className="ctl-rule-head">
                <span className="ctl-chip">Exam skill</span>
                <h2 id="ctl-rule-title">How {rule.exam} judges this attempt</h2>
              </div>
              {!engineRunning ? (
                <>
                  {engine?.ruleNote ? <p className="ctl-rule-note">{engine.ruleNote}</p> : null}
                  <ul className="ctl-rule-list">
                    {rule.explain.map((line, i) => <li key={i}>{line}</li>)}
                  </ul>
                  <dl className="ctl-rule-facts">
                    <div><dt>Time</dt><dd>{fmtMinutes(engine?.timeLimit || 0)}</dd></div>
                    <div><dt>Backspace</dt><dd>{engine?.disableBackspace ? 'Off (append only)' : 'On'}</dd></div>
                    <div><dt>Exam cut-off</dt><dd>{engineConfig?.qualificationCriteria.minWpm} WPM · {engineConfig?.qualificationCriteria.minAccuracy}%</dd></div>
                    <div><dt>Three stars</dt><dd>{level.goal.wpm} WPM · {level.goal.accuracy}%</dd></div>
                  </dl>
                  <p className="ctl-rule-start">Press <strong>Start</strong> in the test below when you are ready. The clock runs the full time, as in the exam.</p>
                </>
              ) : null}
            </section>

            {engineResult ? (
              <div className={`ctl-card ctl-engine-result${engineResult.passed ? ' is-pass' : ' is-fail'}`} ref={engineResultRef} tabIndex={-1} role="status" aria-live="polite">
                <Stars value={engineResult.stars} />
                <div className="ctl-engine-result-text">
                  <strong>{engineResult.passed ? 'Level passed' : 'Not passed yet'}</strong>
                  <span>
                    {Math.round(engineResult.netWpm)} WPM net · {Math.round(engineResult.accuracy)}% accuracy
                    {engineResult.passed ? '' : ` · needs the ${rule.exam} cut-off and ${level.pass.minAccuracy}% accuracy`}
                  </span>
                </div>
                {coachNote ? <p className="ctl-coach"><span className="lr-note-tag">Coach (beta)</span>{coachNote}</p> : null}
                {engineResult.passed ? (
                  <button type="button" className="ctl-btn is-primary" onClick={goNext}>{nextLevel ? `Next: Level ${nextLevel.id}` : 'Back to course'} →</button>
                ) : (
                  <span className="ctl-engine-retry">Restart the test below to try again.</span>
                )}
              </div>
            ) : null}

            <div className="ctl-engine-box typing-engine-wrapper">
              <TypingEngine
                config={engineConfig}
                hideDurationSelector
                hidePassageSelector={false}
                onStart={onEngineStart}
                onTestComplete={onEngineComplete}
              />
            </div>
          </div>
        </div>
      ) : null}

      {mode === 'engine' && !engineConfig ? (
        <div className="ctl-card ctl-missing"><p>This exam level is not set up yet.</p></div>
      ) : null}

      {mode === 'final' && level30Config ? (
        <div className="level-body typing-engine-mode">
          <div className="ctl-engine">
            <section className="ctl-card ctl-rule" aria-labelledby="ctl-final-title">
              <div className="ctl-rule-head">
                <span className="ctl-chip is-final">Final assessment</span>
                <h2 id="ctl-final-title">Certificate attempt: {LEVEL30_PASS.minWpm} WPM at {LEVEL30_PASS.minAccuracy}% accuracy</h2>
              </div>
              <p className="ctl-rule-note">
                A {LEVEL30_SECONDS / 60}-minute test on a course passage. The server times and scores the attempt again; a pass unlocks your TypingHub course certificate.
              </p>
            </section>
            <div className="ctl-engine-box typing-engine-wrapper">
              <TypingEngine
                config={{ ...level30Config, onTestComplete: handleTypingEngineComplete }}
                hideDurationSelector={true}
                hidePassageSelector={false}
                backButton={
                  <button className="btn btn-secondary level-back-to-course" onClick={() => navigate(COURSE_HOME)}>
                    <span>← Back to Course</span>
                  </button>
                }
                onStart={handleTypingEngineStart}
                onTestComplete={handleTypingEngineComplete}
              />
            </div>
          </div>
        </div>
      ) : null}

      {/* ── Lesson guide (below the typing area) ── */}
      <section className="level-theory-section level-card" aria-labelledby="level-theory-title">
        <h2 id="level-theory-title" className="level-theory-heading">Level {level.id} guide</h2>
        <div className="theory-grid">
          <div className="theory-card is-targets">
            <h3>Targets</h3>
            <ul className="theory-stars">
              <li><Stars value={1} size={13} label="One star" /> <span>Pass: {level.pass.minAccuracy}% first try · {level.pass.minWpm} WPM</span></li>
              <li><Stars value={2} size={13} label="Two stars" /> <span>{level.goal.accuracy}% first try</span></li>
              <li><Stars value={3} size={13} label="Three stars" /> <span>{level.goal.accuracy}% and {level.goal.wpm} WPM</span></li>
            </ul>
            {best ? <p className="theory-best">Your best: {best.wpm} WPM · {best.acc}% first try</p> : null}
            <p className="theory-fine">First-try accuracy counts a key that was wrong and then fixed with Backspace as a mistake.</p>
          </div>

          <div className="theory-card is-tips">
            {level.newKeys.length ? (
              <>
                <h3>New keys</h3>
                <p className="theory-keys">
                  {level.newKeys.map((k) => <kbd key={k}>{k === ' ' || k === 'space' ? 'Space' : k}</kbd>)}
                </p>
              </>
            ) : null}
            {level.tips.length ? (
              <>
                <h3>Tips</h3>
                <ul className="theory-tips">
                  {level.tips.map((tip, i) => <li key={i}>{tip}</li>)}
                </ul>
              </>
            ) : null}
          </div>

          <div className="theory-card is-posture">
            <h3>Posture and fingers</h3>
            <PostureThumbs />
            <Link className="theory-practice-link" to={practicePath(track)}>
              <span>
                <strong>Weak-key practice</strong>
                <small>A short drill built from the keys you miss most</small>
              </span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ── Level 30 Graduation Modal ── */}
      {showLevel30GraduationModal && level30Results && (
        <div className="ctl-modal-overlay" role="presentation">
          <div className="ctl-modal" role="dialog" aria-modal="true" aria-labelledby="ctl-grad-title">
            <button type="button" className="ctl-modal-close" aria-label="Close" onClick={() => setShowLevel30GraduationModal(false)}>✕</button>
            {level30Results.passed ? (
              <div>
                <img className="ctl-modal-logo" src={LOGO_SRC} alt="" width={72} height={67} aria-hidden="true" />
                <span className="ctl-modal-badge is-pass">Course passed · 30 of 30 levels</span>
                <h2 id="ctl-grad-title">Congratulations, Graduate!</h2>
                <p>You passed the Level 30 final assessment and unlocked your <strong>TypingHub Certificate of Course Completion</strong>.</p>
                <div className="ctl-modal-stats">
                  <div><span>Graduation speed</span><strong>{level30Results.wpm} WPM</strong></div>
                  <div><span>Final accuracy</span><strong className="is-good">{level30Results.accuracy}%</strong></div>
                  <div><span>Standard</span><strong>Passed</strong></div>
                </div>
                <div className="ctl-modal-actions is-column">
                  <button
                    type="button"
                    className="ctl-btn is-primary is-lg"
                    autoFocus
                    onClick={() => {
                      setShowLevel30GraduationModal(false);
                      setShowCourseCertModal(true);
                    }}
                  >
                    Claim &amp; download your certificate →
                  </button>
                  <button type="button" className="ctl-btn is-ghost" onClick={() => navigate(COURSE_HOME)}>
                    Claim later from my dashboard
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div className="ctl-modal-emoji" aria-hidden="true">⚠️</div>
                <span className="ctl-modal-badge is-warn">Needed: {LEVEL30_PASS.minAccuracy}% accuracy &amp; {LEVEL30_PASS.minWpm}+ WPM</span>
                <h2 id="ctl-grad-title">Almost there!</h2>
                <p>
                  To unlock your course certificate, Level 30 needs at least <strong>{LEVEL30_PASS.minAccuracy}% accuracy</strong> and <strong>{LEVEL30_PASS.minWpm} WPM</strong>. You scored {level30Results.accuracy}% accuracy at {level30Results.wpm} WPM.
                  {level30Results.tooShort ? ` A result counts only after at least ${level30Results.minSeconds} seconds of typing.` : ''}
                </p>
                <div className="ctl-modal-actions">
                  <button
                    type="button"
                    className="ctl-btn is-primary"
                    autoFocus
                    onClick={() => {
                      // Press Start in the test to sit it again.
                      setShowLevel30GraduationModal(false);
                    }}
                  >
                    Retry final test
                  </button>
                  <button type="button" className="ctl-btn is-ghost" onClick={() => navigate(COURSE_HOME)}>
                    Back to course
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Course Completion Certificate Modal ── */}
      <CourseCertificateModal
        isOpen={showCourseCertModal}
        onClose={() => setShowCourseCertModal(false)}
        courseData={{
          courseId: 'complete-typing-course',
          courseName: 'Complete Touch Typing Course',
          totalModules: 30,
          // Only a passed Level 30 result; the modal refuses to issue without one.
          typingSpeed: level30Results?.passed ? level30Results.wpm : undefined,
          accuracy: level30Results?.passed ? level30Results.accuracy : undefined,
        }}
      />
    </div>
  );
};

export default CompleteTypingCourseLevel;
