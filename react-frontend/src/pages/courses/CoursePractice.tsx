import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import LessonRunner, { RunnerLevel } from '../../components/course/LessonRunner';
import KeyHeatmap from '../../components/course/KeyHeatmap';
import { ENGLISH_WORDS, HINDI_WORDS, strokesForText } from '../../components/course/courseContent';
import { fetchDrillText } from '../../course/coachClient';
import { useAuth } from '../../contexts/AuthContext';
import { useCourse } from '../../contexts/CourseContext';
import { getAccessToken } from '../../utils/authToken';
import { readJSON } from '../../utils/safeStorage';
import { syncCourseProgress } from '../../utils/courseProgressSync';
import { applyHindiKey, HindiLayout } from '../../typing/hindiKeymaps';
import type { CourseTrack, LessonScreen, ScreenResult } from '../../course/types';
import { COURSE_TRACKS } from '../../course/types';
import { levelPath, practicePath, TRACK_LEVELS, TRACKS } from '../../course/levels';
import { recordPractice, trackProgress } from '../../course/progressStore';
import { useCourseProgress } from '../../course/useCourseProgress';
import { MIN_SAMPLES, weakestKeys } from '../../course/keyStats';
import { keyIdForChar } from '../../course/fingers';
import { buildDrill } from '../../course/dynamicDrill';
import { dayKey } from '../../course/streak';
import './CompleteTypingCourseLevel.css';

const COURSE_HOME = '/courses/complete-typing-course';
const DRILL_WORDS = 30;

const parseTrack = (p: string | undefined): CourseTrack | null =>
  p && (COURSE_TRACKS as string[]).includes(p) ? (p as CourseTrack) : null;

/** Keys of every lesson level completed so far plus the first open one ('all' once the fluency levels open). */
export function unlockedKeys(track: CourseTrack, completed: number[]): string[] | 'all' {
  const levels = TRACK_LEVELS[track] || [];
  const firstOpen = levels.find((l) => !completed.includes(l.id));
  const open = levels.filter((l) => completed.includes(l.id) || l === firstOpen);
  const keys = new Set<string>();
  for (const l of open) {
    if (l.allowedKeys === 'all') return 'all';
    for (const k of l.allowedKeys) keys.add(k);
  }
  return keys.size ? Array.from(keys) : 'all';
}

const keyName = (id: string) => (id === 'space' ? 'Space' : id.toUpperCase());

const ENGLISH_ALL = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ.,;:'?!-";

/**
 * What the AI drill endpoint needs (coachClient.fetchDrillText): the focus
 * letters and the allowed character set. English sends key characters; Hindi
 * sends Devanagari, i.e. the letters the focus keys type and the letters of
 * every practice word the learner can already type.
 */
export function aiDrillRequest(opts: {
  track: CourseTrack;
  focus: string[];
  allowed: string[] | 'all';
  layout?: HindiLayout;
  words: string[];
  keysOf?: (w: string) => string[];
}): { keys: string[]; allowed: string } {
  const { focus, allowed, layout, words, keysOf } = opts;
  if (opts.track === 'english' || !layout || !keysOf) {
    const set = allowed === 'all'
      ? ENGLISH_ALL
      : Array.from(new Set(allowed.filter((k) => k.length === 1 && k !== ' '))).join('');
    return { keys: focus.filter((k) => k.length === 1 && k !== ' '), allowed: set };
  }
  const allowSet = allowed === 'all' ? null : new Set([...allowed.map((k) => (k === 'space' ? ' ' : k)), ' ']);
  const chars = new Set<string>();
  for (const w of words) {
    const units = keysOf(w);
    if (!units.length || units.some((k) => !keyIdForChar(k) || (allowSet && !allowSet.has(k)))) continue;
    for (const ch of Array.from(w)) chars.add(ch);
  }
  const empty = { text: '', caret: 0, pendingI: false };
  const keys = focus
    .map((id) => applyHindiKey(layout, empty, '', false, id)?.text || '')
    .filter((ch) => Array.from(ch).length === 1 && chars.has(ch));
  return { keys, allowed: Array.from(chars).slice(0, 120).join('') };
}

const CoursePractice: React.FC = () => {
  const { track: param } = useParams<{ track: string }>();
  const track = parseTrack(param);
  const navigate = useNavigate();
  const { user, isLoading } = useAuth();
  const { isCoursePurchased, purchasesLoaded } = useCourse();
  const isPurchased = isCoursePurchased('complete-typing-course');

  useEffect(() => {
    if (isLoading || !purchasesLoaded) return;
    const token = getAccessToken() || localStorage.getItem('accessToken');
    if (!token && !user) {
      navigate('/typing-course', { replace: true });
      return;
    }
    if (!isPurchased) navigate(COURSE_HOME, { replace: true });
  }, [isLoading, purchasesLoaded, user, isPurchased, navigate]);

  // This page does not sync by itself otherwise, so the hook syncs once on load.
  const progress = useCourseProgress({ sync: true });

  const hindi = track !== null && track !== 'english';
  const layout: HindiLayout | undefined = !hindi
    ? undefined
    : track === 'hindi-inscript'
      ? 'inscript'
      : readJSON<string | null>('th-course-remington-layout', null) === 'krutidev' ? 'krutidev' : 'remington';

  const tp = useMemo(() => (track ? trackProgress(progress, track) : null), [progress, track]);
  const stats = useMemo(() => tp?.keyStats || {}, [tp]);
  const completedKey = (tp?.completedLevels || []).join(',');
  const allowed = useMemo(
    () => (track ? unlockedKeys(track, completedKey ? completedKey.split(',').map(Number) : []) : 'all'),
    [track, completedKey]
  );
  const allowedIds = useMemo(
    () => (allowed === 'all' ? undefined : allowed.map((k) => keyIdForChar(k) || k)),
    [allowed]
  );
  const weak = useMemo(() => weakestKeys(stats, 6, allowedIds), [stats, allowedIds]);
  const enoughData = useMemo(() => Object.values(stats).some((s) => s.hits >= MIN_SAMPLES), [stats]);

  // The drill is fixed until the learner asks for another one, so recording a
  // finished drill (which changes the weak keys) does not swap the text under
  // the result card.
  const [focus, setFocus] = useState<string[]>(() => weak.slice(0, 3));
  const [round, setRound] = useState(0);
  const [aiText, setAiText] = useState<string | null>(null);
  const [aiState, setAiState] = useState<'idle' | 'loading' | 'none'>('idle');
  const [last, setLast] = useState<ScreenResult | null>(null);
  const focusKeys = focus;
  const focusKey = focus.join(',');

  // Hindi words are judged by the keys that type them, with conjunct keys only once unlocked.
  const keysOf = useMemo(() => {
    if (!layout) return undefined;
    const options = allowed === 'all' ? {} : { allowedKeys: [...allowed, ' '] };
    return (w: string) => strokesForText(w, layout, options).flatMap((s) => s.keys);
  }, [layout, allowed]);

  const drillText = useMemo(() => {
    if (!track) return '';
    return buildDrill({
      track,
      focusKeys: focusKey ? focusKey.split(',') : [],
      allowedKeys: allowed,
      words: hindi ? HINDI_WORDS : ENGLISH_WORDS,
      seed: `${dayKey()}-${round}-${focusKey}`,
      length: DRILL_WORDS,
      keysOf,
    });
  }, [track, focusKey, allowed, hindi, round, keysOf]);

  const text = aiText || drillText;
  const screens: LessonScreen[] = useMemo(
    () => (text ? [{ kind: 'drill', title: focusKeys.length ? `Focus: ${focusKeys.map(keyName).join(' ')}` : 'Review drill', text, hint: 'onError' }] : []),
    [text, focusKeys]
  );
  const runnerLevel: RunnerLevel | null = useMemo(
    () => (track ? { id: 0, unit: 7, track, pass: { minWpm: 0, minAccuracy: 0 }, goal: { wpm: 0, accuracy: 0 }, layout } : null),
    [track, layout]
  );

  const onPracticeDone = useCallback((r: ScreenResult) => {
    if (!track) return;
    recordPractice(track, r.keyStats, r.durationMs);
    setLast(r);
    void syncCourseProgress();
  }, [track]);

  const newDrill = useCallback(() => {
    setAiText(null);
    setAiState('idle');
    // A new drill picks up the weak keys measured so far.
    setFocus(weak.slice(0, 3));
    setRound((n) => n + 1);
  }, [weak]);

  const toggleFocus = (id: string) => {
    const cur = focusKeys;
    const next = cur.includes(id) ? cur.filter((k) => k !== id) : [...cur, id].slice(-4);
    setFocus(next);
    setAiText(null);
  };

  const askAi = async () => {
    if (!track) return;
    setAiState('loading');
    const req = aiDrillRequest({ track, focus: focusKeys, allowed, layout, words: hindi ? HINDI_WORDS : ENGLISH_WORDS, keysOf });
    // coachClient keeps only text made of the allowed characters.
    const got = req.keys.length ? await fetchDrillText({ track, keys: req.keys, allowed: req.allowed }) : null;
    const clean = (got || '').replace(/\s+/g, ' ').trim();
    if (clean && clean.length <= 600) {
      setAiText(clean);
      setAiState('idle');
    } else {
      setAiState('none');
    }
  };

  if (!track || !runnerLevel) {
    return (
      <div className="ctl-page">
        <Helmet>
          <title>Practice not found — Complete Typing Course | TypingHub</title>
          <meta name="robots" content="noindex, nofollow" />
        </Helmet>
        <div className="ctl-shell">
          <div className="ctl-card ctl-missing">
            <h1>No such practice track</h1>
            <Link className="ctl-btn is-primary" to={COURSE_HOME}>Back to the course</Link>
          </div>
        </div>
      </div>
    );
  }

  const meta = TRACKS.find((t) => t.track === track) || TRACKS[0];
  const candidates = Array.from(new Set([...weak, ...focusKeys]));

  return (
    <div className={`ctl-page${hindi ? ' is-hindi' : ''}`}>
      <Helmet>
        <title>{`Weak-key practice — ${meta.label} — Complete Typing Course | TypingHub`}</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <div className="ctl-shell">
        <div className="ctl-head">
          <div className="ctl-head-main">
            <img className="ctl-logo" src="/images/Main_LOGO.webp" alt="" width={40} height={37} aria-hidden="true" />
            <div className="ctl-head-text">
            <div role="navigation" className="ctl-crumbs" aria-label="Breadcrumb">
              <Link to={COURSE_HOME}>Complete Typing Course</Link>
              <span aria-hidden="true">/</span>
              <span>{meta.label}</span>
            </div>
            <h1 className="ctl-title">Weak-key practice</h1>
            <p className="ctl-subtitle">Real words from the keys you have unlocked, at least half of them with your weakest keys.</p>
            </div>
          </div>
          <div className="ctl-head-side">
            <div role="navigation" className="ctp-tabs" aria-label="Track">
              {TRACKS.map((t) => (
                <Link key={t.track} to={practicePath(t.track)} className={t.track === track ? 'is-on' : ''} aria-current={t.track === track ? 'page' : undefined}>
                  {t.label}
                </Link>
              ))}
            </div>
            <button type="button" className="ctl-btn is-ghost" onClick={() => navigate(COURSE_HOME)}>← Back to course</button>
          </div>
        </div>

        <div className="ctl-grid">
          <section className="ctl-main" aria-label="Practice drill">
            {screens.length ? (
              <LessonRunner
                key={`${track}-${text}`}
                track={track}
                level={runnerLevel}
                screens={screens}
                hindiLayout={layout}
                practice
                onPracticeDone={onPracticeDone}
                onNext={newDrill}
                onBack={() => navigate(COURSE_HOME)}
              />
            ) : (
              <div className="ctl-card ctl-missing">
                <h1>Nothing to practise yet</h1>
                <p>Finish Level 1 first: the drill uses only keys you have learned.</p>
                <Link className="ctl-btn is-primary" to={levelPath(track, 1)}>Open Level 1</Link>
              </div>
            )}
          </section>

          <aside className="ctl-aside" aria-label="Drill settings">
            <section className="ctl-card ctp-keys" aria-labelledby="ctp-keys-title">
              <h2 id="ctp-keys-title">Focus keys</h2>
              {candidates.length ? (
                <>
                  <p>{enoughData ? 'Your weakest keys, from every lesson so far. Tap to add or drop one.' : 'Few presses so far, so these are a first guess.'}</p>
                  <div className="ctp-focus" role="group" aria-label="Focus keys">
                    {candidates.map((id) => (
                      <button key={id} type="button" aria-pressed={focusKeys.includes(id)} onClick={() => toggleFocus(id)}>
                        {keyName(id)}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <p>No weak keys yet. A key needs about {MIN_SAMPLES} presses before it can be judged; this drill reviews every key you have learned.</p>
              )}
              <div className="ctp-actions">
                <button type="button" className="ctl-btn is-ghost" onClick={newDrill}>New drill</button>
                <button type="button" className="ctl-btn is-ghost" onClick={askAi} disabled={aiState === 'loading' || !focusKeys.length}>
                  {aiState === 'loading' ? 'Asking…' : 'AI drill (beta)'}
                </button>
              </div>
              <span className="ctp-source" role="status">
                {aiText ? 'AI-written drill (beta), checked for your keys' : aiState === 'none' ? 'AI drill unavailable right now; this is the standard drill' : 'Standard drill'}
              </span>
            </section>
            {last ? (
              <section className="ctl-card" aria-labelledby="ctp-last-title">
                <h2 id="ctp-last-title">Last drill</h2>
                <p className="ctl-best-line">{Math.round(last.netWpm)} WPM · {Math.round(last.firstTryAccuracy)}% first try</p>
              </section>
            ) : null}
          </aside>
        </div>

        <section className="ctl-card ctp-heat" aria-labelledby="ctp-heat-title">
          <h2 id="ctp-heat-title">Your key map ({meta.label})</h2>
          <KeyHeatmap stats={stats} hindiLayout={layout} />
        </section>
      </div>
    </div>
  );
};

export default CoursePractice;
