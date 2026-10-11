/**
 * Complete Typing Course home (/courses/complete-typing-course).
 *
 * Visitors without the course see the sales view: what the course teaches,
 * the three tracks, a sample of the lesson map and the live catalog price
 * (Enroll -> sign in -> CourseCheckoutModal, as before). Learners with the
 * course (or a super admin) see their dashboard: track tabs, the next open
 * level, today's goal and streak, the unit map with stars, weakest keys, a
 * progress chart, the certificate and the target exam. Everything shown comes
 * from the stored progress (src/course/progressStore.ts); nothing is invented.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import {
  faArrowRight,
  faAward,
  faBook,
  faBullseye,
  faCalendarCheck,
  faChartLine,
  faCheck,
  faCrosshairs,
  faFire,
  faGraduationCap,
  faHeadset,
  faKeyboard,
  faLanguage,
  faLayerGroup,
  faLock,
  faPlay,
  faQuestionCircle,
  faRoute,
  faStar,
  faStopwatch,
} from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../../contexts/AuthContext';
import { getAccessToken } from '../../utils/authToken';
import { useCourse } from '../../contexts/CourseContext';
import UserAuthModal from '../../components/Auth/UserAuthModal';
import { CourseCheckoutModal } from '../../components/Checkout/CourseCheckoutModal';
import { CourseCertificateModal } from '../../components/Certificate/CourseCertificateModal';
import SectionHead from '../../components/common/SectionHead';
import DashboardLink from '../../components/common/DashboardLink';
import KeyHeatmap from '../../components/course/KeyHeatmap';
import typingPostureImg from '../../assets/typing-posture-guide.png';
import fingerStretchesImg from '../../assets/finger-stretches-guide.png';
import wristPostureImg from '../../assets/wrist-posture-guide.png';
import homeRowHandImg from '../../assets/home-row-hand-guide.png';
import { isPhoneViewport } from '../../utils/phoneLayout';
import { readJSONArray } from '../../utils/safeStorage';
import { levelHistoryKey, syncCourseProgress } from '../../utils/courseProgressSync';
import { courseService } from '../../services/courseService';
import { COMPLETE_COURSE_ID, ALL_ACCESS_COURSE_ID, formatAccessPeriod, isSuperAdminRole, toCheckoutCourse } from '../../utils/coursePlans';
import { LEVEL30_PASS, passedLevel30Result } from '../../typing/courseCompletion';
import { TRACKS, TRACK_LEVELS, levelPath, practicePath } from '../../course/levels';
import type { TrackMeta } from '../../course/levels';
import type { CourseLevelV2, CourseTrack } from '../../course/types';
import {
  DAILY_GOAL_OPTIONS,
  PROGRESS_CHANGED_EVENT,
  readProgressV2,
  setDailyGoal,
  setTargetExam,
  trackProgress,
} from '../../course/progressStore';
import type { TrackProgress } from '../../course/progressStore';
import { MIN_SAMPLES, errorRate, meanMs, weakestKeys } from '../../course/keyStats';
import { starTotals } from '../../course/stars';
import { currentStreak, minutesOn } from '../../course/streak';
import './CompleteTypingCourse.css';

const COURSE_NAME = 'Complete Typing Course';
const TAGLINE = 'Zero to exam-ready — English + Hindi';
const CANONICAL = 'https://typinghub.in/courses/complete-typing-course';
const SEO_TITLE = 'Complete Typing Course — English & Hindi, Zero to Exam-Ready | TypingHub';
const SEO_DESCRIPTION =
  'Learn touch typing from the home row to exam-style mocks: 30 English levels plus Hindi Remington GAIL / Kruti Dev and Inscript tracks, accuracy-first stars, weak-key practice and a TypingHub certificate from a server-scored final level.';

/** Exams the exam-skills unit can be set to (stored as progress.targetExam). */
const TARGET_EXAMS: Array<{ id: string; label: string }> = [
  { id: 'ssc-chsl', label: 'SSC CHSL' },
  { id: 'ssc-cgl-dest', label: 'SSC CGL DEST' },
  { id: 'rrb-ntpc', label: 'RRB NTPC' },
  { id: 'mp-cpct', label: 'MP CPCT' },
  { id: 'court', label: 'Court typing' },
];

const TRACK_NOTES: Record<CourseTrack, string> = {
  english: 'QWERTY from the home row to a full exam mock. Level 30 is the final attempt, scored on our server, that unlocks the certificate.',
  'hindi-remington': 'Remington GAIL in typewriter order (ि before the consonant). Kruti Dev can be chosen as the layout: the keys are the same except the danda, nukta and a few symbols.',
  'hindi-inscript': 'Inscript, the phonetic layout behind Mangal typing. What you type is always Unicode.',
};

const TRACK_STORAGE_KEY = 'completeTypingCourseTrack';
const SCREEN_STEPS = ['New key', 'Drill', 'Words', 'Sentence', 'Check'];

interface UnitView {
  unit: number;
  title: string;
  summary: string;
  levels: CourseLevelV2[];
}

type LevelStatus = 'done' | 'next' | 'open' | 'locked';

/** Units from the track metadata, or grouped from the levels when the metadata has none. */
const unitsForTrack = (meta: TrackMeta, levels: CourseLevelV2[]): UnitView[] => {
  const byUnit = new Map<number, CourseLevelV2[]>();
  for (const level of levels) {
    const list = byUnit.get(level.unit) || [];
    list.push(level);
    byUnit.set(level.unit, list);
  }
  const declared = meta.units.length
    ? meta.units
    : Array.from(byUnit.keys()).sort((a, b) => a - b).map((unit) => ({
      unit,
      title: (byUnit.get(unit) || [])[0]?.unitTitle || `Unit ${unit}`,
      summary: '',
    }));
  return declared
    .map((u) => ({ ...u, levels: byUnit.get(u.unit) || [] }))
    .filter((u) => u.levels.length > 0);
};

const formatPracticeTime = (ms: number): string => {
  const minutes = Math.floor(Math.max(0, ms) / 60000);
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
};

/** A level's own title, unless it only repeats "Level N". */
const ownTitle = (level: CourseLevelV2): string => (level.title.trim() === `Level ${level.id}` ? '' : level.title);
/** A unit's own title, unless it only repeats "Unit N". */
const ownUnitTitle = (title: string): string => (/^Unit \d+$/.test(title.trim()) ? '' : title);

const keyLabel = (id: string): string => (id === 'space' ? 'Space' : id.toUpperCase());

const readStoredTrack = (): CourseTrack => {
  try {
    const stored = localStorage.getItem(TRACK_STORAGE_KEY);
    if (stored && TRACKS.some((t) => t.track === stored)) return stored as CourseTrack;
  } catch {
    /* storage blocked */
  }
  return 'english';
};

const StarRow: React.FC<{ count: number; className?: string }> = ({ count, className = '' }) => (
  <span className={`ctc-stars ${className}`} aria-hidden="true">
    {[1, 2, 3].map((n) => (
      <FontAwesomeIcon key={n} icon={faStar} className={n <= count ? 'is-on' : ''} />
    ))}
  </span>
);

/* ── Progress chart: recharts is loaded only when a learner has data to plot ── */

type RechartsModule = typeof import('recharts');

interface ChartPoint {
  level: number;
  wpm: number;
  acc: number;
}

const ProgressCharts: React.FC<{ data: ChartPoint[] }> = ({ data }) => {
  const [rc, setRc] = useState<RechartsModule | null>(null);
  useEffect(() => {
    let live = true;
    import('recharts')
      .then((mod) => { if (live) setRc(mod); })
      .catch(() => { /* chunk failed: the table below still shows the numbers */ });
    return () => { live = false; };
  }, []);

  const accMin = Math.max(0, Math.floor((Math.min(...data.map((d) => d.acc)) - 5) / 5) * 5);
  const charts = [
    { key: 'wpm' as const, title: 'Net speed (WPM)', color: '#2563eb', domain: [0, 'auto'] as [number, 'auto'], unit: ' WPM', ticks: undefined as number[] | undefined },
    { key: 'acc' as const, title: 'First-try accuracy (%)', color: '#16a34a', domain: [accMin, 100] as [number, number], unit: '%', ticks: [accMin, Math.round((accMin + 100) / 10) * 5, 100] },
  ];

  return (
    <div className="ctc-charts">
      {charts.map((c) => (
        <figure className="ctc-chart" key={c.key}>
          <figcaption>{c.title}</figcaption>
          <div className="ctc-chart-box">
            {rc ? (
              <rc.ResponsiveContainer width="100%" height="100%">
                <rc.LineChart data={data} margin={{ top: 6, right: 8, bottom: 0, left: -18 }}>
                  <rc.CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
                  <rc.XAxis dataKey="level" tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} axisLine={{ stroke: '#cbd5e1' }} />
                  <rc.YAxis domain={c.domain} ticks={c.ticks} tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} axisLine={false} allowDecimals={false} width={44} />
                  <rc.Tooltip
                    cursor={{ stroke: '#94a3b8', strokeWidth: 1 }}
                    labelFormatter={(label) => `Level ${label}`}
                    formatter={(value) => [`${value}${c.unit}`, c.title.replace(/ \(.*\)$/, '')]}
                  />
                  <rc.Line type="monotone" dataKey={c.key} stroke={c.color} strokeWidth={2} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 5 }} isAnimationActive={false} />
                </rc.LineChart>
              </rc.ResponsiveContainer>
            ) : (
              <div className="ctc-chart-loading" aria-hidden="true" />
            )}
          </div>
        </figure>
      ))}
      <details className="ctc-chart-table">
        <summary>View as table</summary>
        <table>
          <thead>
            <tr><th scope="col">Level</th><th scope="col">Best net WPM</th><th scope="col">Best first-try accuracy</th></tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.level}><th scope="row">{d.level}</th><td>{d.wpm}</td><td>{d.acc}%</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
};

/* ── Shared lower sections (both views) ── */

const ERGO_CARDS = [
  { tag: 'Posture', title: 'Sitting posture', img: typingPostureImg, alt: 'Upright sitting posture at a desk', tips: ['Back upright, feet flat on the floor.', 'Screen at eye level.', 'Elbows bent about 90°, shoulders relaxed.'] },
  { tag: 'Home row', title: 'Home row placement', img: homeRowHandImg, alt: 'Fingers resting on the home row keys', tips: ['Left fingers on A S D F, right on J K L ;.', 'Feel the bumps on F and J.', 'Return to the home row after every key.'] },
  { tag: 'Wrists', title: 'Wrist position', img: wristPostureImg, alt: 'Wrists level above the keyboard', tips: ['Keep wrists level, not bent up or down.', 'Do not rest them on the desk edge while typing.', 'Tap keys lightly.'] },
  { tag: 'Breaks', title: 'Stretches and breaks', img: fingerStretchesImg, alt: 'Gentle finger stretches', tips: ['Stretch hands and fingers before practice.', 'Take a short break every 20 minutes.', 'Shake out tension in the fingers and wrists.'] },
];

const FAQS = [
  {
    topic: 'Who it is for',
    q: 'Do I need to know typing already?',
    a: 'No. Level 1 starts with F, J and the space bar. Each level adds a few keys, so a complete beginner can follow it, and exam candidates can use the later units for exam rules and long passages.',
  },
  {
    topic: 'Unlocking',
    q: 'How do levels unlock?',
    a: 'Level 1 is open from the start. A level opens when you clear the one before it in the same track. You clear a level on its check screen by reaching its first-try accuracy floor (90% or more) and its minimum speed. Completed levels stay open for replay.',
  },
  {
    topic: 'Stars',
    q: 'What do the stars and “first-try accuracy” mean?',
    a: 'First-try accuracy counts a key as wrong if the first press was wrong, even if you fixed it with Backspace. One star clears the level, two stars mean you also reached the accuracy goal (97%), three stars add the speed goal. Your best stars are kept.',
  },
  {
    topic: 'Hindi',
    q: 'Which Hindi keyboards does the course teach?',
    a: 'Remington GAIL (typewriter order), with Kruti Dev available as the layout, and Inscript. Output is Unicode, which Mangal displays. Check the font and layout printed in your own exam notice.',
  },
  {
    topic: 'Time',
    q: 'How long does the course take?',
    a: 'Each level shows its rough time on its card. Published typing tutors estimate about 4–10 hours of practice to learn the letter keys; reaching exam speed takes longer and differs from person to person, so we do not promise a date. Short daily sessions work better than long ones.',
  },
  {
    topic: 'Certificate',
    q: 'How do I get the certificate?',
    a: `Pass English Level 30 with at least ${LEVEL30_PASS.minWpm} WPM and ${LEVEL30_PASS.minAccuracy}% accuracy. That attempt is timed and scored on our server, and the certificate prints that result with a QR code anyone can verify. It is a TypingHub certificate, not a government one.`,
  },
  {
    topic: 'Devices',
    q: 'Is my progress saved across devices?',
    a: 'Yes, when you are signed in: progress is saved to your account and merged with what each device has. TypingHub runs in the browser; on a phone or tablet, connect a USB or OTG keyboard, because exams are typed on a full-size keyboard.',
  },
];

const LowerSections: React.FC<{ faqOpen: boolean }> = ({ faqOpen }) => (
  <>
    <section className="ctc-section" aria-labelledby="ctc-ergo-heading">
      <SectionHead id="ctc-ergo-heading" icon={faKeyboard} title="Before you start: posture and hands" sub="Set up once; every level assumes this position." badge="4 guides" />
      <div className="ctc-ergo-grid">
        {ERGO_CARDS.map((card) => (
          <article className="ctc-ergo-card" key={card.title}>
            <h3>{card.title}</h3>
            <div className="ctc-ergo-img"><img src={card.img} alt={card.alt} loading="lazy" decoding="async" /></div>
            <ul>{card.tips.map((tip) => <li key={tip}>{tip}</li>)}</ul>
          </article>
        ))}
      </div>
    </section>

    <section className="ctc-section" aria-labelledby="ctc-faq-heading">
      <SectionHead id="ctc-faq-heading" icon={faQuestionCircle} title="Frequently asked questions" sub="How the course works, in plain words." badge={`${FAQS.length} questions`} />
      <div className="ctc-faq-grid">
        {FAQS.map((faq) => (
          <details className="ctc-faq" key={faq.q} open={faqOpen}>
            <summary>
              <h3>{faq.q}</h3>
              <span className="ctc-faq-toggle" aria-hidden="true" />
            </summary>
            <p>{faq.a}</p>
          </details>
        ))}
      </div>
      <div className="ctc-faq-links">
        <Link to="/faq" className="th-btn th-btn--secondary th-btn--sm">Read all FAQs</Link>
        <Link to="/blog" className="th-btn th-btn--secondary th-btn--sm"><FontAwesomeIcon icon={faBook} aria-hidden="true" /> Typing guides</Link>
      </div>
    </section>

    <section className="ctc-section ctc-support" aria-labelledby="ctc-support-heading">
      <div className="ctc-support-icon" aria-hidden="true"><FontAwesomeIcon icon={faHeadset} /></div>
      <div className="ctc-support-copy">
        <h2 id="ctc-support-heading">Need help with a level or your certificate?</h2>
        <p>Write to the TypingHub support team and we will reply by email.</p>
      </div>
      <div className="ctc-support-actions">
        <Link to="/contact-us" className="th-btn th-btn--primary th-btn--sm">Contact support</Link>
        <DashboardLink className="th-btn th-btn--secondary th-btn--sm" />
      </div>
    </section>
  </>
);

/* ── Sales view ── */

const INCLUDES: Array<{ icon: IconDefinition; color: string; pill: string; title: string; text: string }> = [
  { icon: faRoute, color: 'blue', pill: 'English', title: '30 levels, home row to exam mock', text: 'Each level is a few short screens: new keys, a drill, words, a sentence, then a check. The last level is a full final attempt.' },
  { icon: faBullseye, color: 'green', pill: 'Accuracy first', title: 'Stars for first-try accuracy', text: 'A level clears at its accuracy floor (90% or more) and minimum speed. A key fixed with Backspace still counts as a miss, so you build clean habits.' },
  { icon: faKeyboard, color: 'orange', pill: 'Every key', title: 'Capitals, punctuation, numbers', text: 'Shift, punctuation, the number row and the symbols used in exam passages each get their own levels.' },
  { icon: faCrosshairs, color: 'purple', pill: 'Weak keys', title: 'Your weakest keys, then a drill', text: 'The course records each key you type, shows the slow and error-prone ones on a heatmap and builds a practice drill from them.' },
  { icon: faStopwatch, color: 'blue', pill: 'Exam rules', title: 'Practise under exam rules', text: 'Backspace-off typing, KDPH/DEST counting, SSC full and half mistakes, the RRB allowance and CPCT NWPM, judged on your own attempt.' },
  { icon: faLanguage, color: 'green', pill: 'Hindi', title: 'Remington GAIL, Kruti Dev, Inscript', text: 'Two Hindi tracks come with the same purchase. What you type is Unicode, so it is Mangal-compatible.' },
  { icon: faFire, color: 'orange', pill: 'Habit', title: 'Daily goal and streak', text: 'Pick 10 to 30 minutes a day; only active typing counts. One rest day a week does not break your streak.' },
  { icon: faAward, color: 'purple', pill: 'Certificate', title: 'TypingHub certificate with QR check', text: `Issued after you pass Level 30 (${LEVEL30_PASS.minWpm} WPM at ${LEVEL30_PASS.minAccuracy}% accuracy), scored on our server. It is not a government certificate.` },
];

interface SalesViewProps {
  isExpired: boolean;
  priceLabel: string | null;
  validityMonths: number;
  onEnroll: () => void;
  /** What a renewal buys when the access came from the pass ("All Courses Access"). */
  renewName?: string;
  /** Checkout waits for the live catalog price (no hard-coded fallback). */
  enrollDisabled?: boolean;
}

const SalesView: React.FC<SalesViewProps> = ({ isExpired, priceLabel, validityMonths, onEnroll, renewName, enrollDisabled = false }) => {
  const english = TRACKS.find((t) => t.track === 'english') || TRACKS[0];
  const sampleUnits = unitsForTrack(english, TRACK_LEVELS[english.track]).slice(0, 2);
  const totalLevels = TRACKS.reduce((sum, t) => sum + (TRACK_LEVELS[t.track]?.length || 0), 0);
  const enrollText = isExpired
    ? `Renew${renewName ? ` ${renewName}` : ''}${priceLabel ? ` • ${priceLabel}` : ''}`
    : `Enroll now${priceLabel ? ` • ${priceLabel} for ${formatAccessPeriod(validityMonths)}` : ''}`;

  return (
    <>
      <section className="ctc-section ctc-hero" aria-labelledby="ctc-title">
        <div className="ctc-hero-main">
          <div className="ctc-hero-copy">
            <h1 id="ctc-title" className="ctc-title">{COURSE_NAME}</h1>
            <p className="ctc-tagline">{TAGLINE}</p>
            <p className="ctc-lead">
              Learn to type without looking, one small step at a time: the home row first, then every key exams use, then
              long passages under real exam rules. English and Hindi (Remington GAIL, Kruti Dev and Inscript) are in one purchase.
            </p>
            <div className="ctc-hero-row">
            <ul className="ctc-chip-row" aria-label="Course at a glance">
              {TRACKS.map((t) => (
                <li key={t.track}><FontAwesomeIcon icon={t.track === 'english' ? faKeyboard : faLanguage} aria-hidden="true" />{t.label} · {TRACK_LEVELS[t.track]?.length || 0} levels</li>
              ))}
            </ul>
            <div className="ctc-hero-actions">
              <button type="button" className="th-btn th-btn--primary" onClick={onEnroll} disabled={enrollDisabled}>{enrollText}</button>
              <Link to="/typing-test" className="th-btn th-btn--secondary">Try a free typing test</Link>
            </div>
            </div>
            <p className="ctc-validity">
              <FontAwesomeIcon icon={faCalendarCheck} aria-hidden="true" />
              {priceLabel ? `Access for ${formatAccessPeriod(validityMonths)} from the day you enrol.` : 'Loading the current price…'}
            </p>
          </div>
          <div className="ctc-hero-logo" aria-hidden="true">
            <img src="/images/Main_LOGO.webp" alt="" width={145} height={145} decoding="async" />
          </div>
        </div>
      </section>

      <section className="ctc-section" aria-labelledby="ctc-includes-heading">
        <SectionHead id="ctc-includes-heading" icon={faCheck} title="What you get" sub="Each point below is a feature you can open and use in the course." badge={`${INCLUDES.length} features`} />
        <div className="ctc-includes-grid">
          {INCLUDES.map((item) => (
            <article key={item.title} className={`ctc-include ${item.color}`}>
              <div className="ctc-include-head">
                <span className="ctc-include-icon" aria-hidden="true"><FontAwesomeIcon icon={item.icon} /></span>
              </div>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="ctc-section" aria-labelledby="ctc-tracks-heading">
        <SectionHead id="ctc-tracks-heading" icon={faLayerGroup} title="Three tracks, one purchase" sub="Start with any track; each keeps its own levels, stars and weak keys." badge={`${TRACKS.length} tracks`} />
        <div className="ctc-tracks-grid">
          {TRACKS.map((t) => {
            const levels = TRACK_LEVELS[t.track] || [];
            const units = unitsForTrack(t, levels);
            return (
              <article key={t.track} className="ctc-track-card">
                <div className="ctc-track-card-head">
                  <span className="ctc-track-icon" aria-hidden="true"><FontAwesomeIcon icon={t.track === 'english' ? faKeyboard : faLanguage} /></span>
                  <div>
                    <h3>{t.label}</h3>
                    <span className="ctc-track-detail">{t.detail}</span>
                  </div>
                </div>
                <p>{TRACK_NOTES[t.track]}</p>
                <ul className="ctc-track-facts">
                  <li><strong>{levels.length}</strong> levels</li>
                  <li><strong>{units.length}</strong> units</li>
                  <li><strong>{levels.length * 3}</strong> stars to earn</li>
                </ul>
              </article>
            );
          })}
        </div>
      </section>

      <section className="ctc-section" aria-labelledby="ctc-sample-heading">
        <SectionHead id="ctc-sample-heading" icon={faRoute} title="Sample of the lesson map" sub="The first English units as you will see them. A level opens when you clear the one before it." badge="Preview" />
        <ol className="ctc-steps" aria-label="Screens inside a level">
          {SCREEN_STEPS.map((step, i) => (
            <li key={step}><span className="ctc-step-num">{i + 1}</span>{step}</li>
          ))}
        </ol>
        <div className="ctc-map ctc-map--preview">
          {sampleUnits.map((unit) => (
            <div className="ctc-unit" key={unit.unit}>
              <div className="ctc-unit-head">
                <span className="ctc-unit-num" aria-hidden="true">{unit.unit}</span>
                <div className="ctc-unit-title">
                  <h3>Unit {unit.unit}{ownUnitTitle(unit.title) ? `: ${unit.title}` : ''}</h3>
                  {unit.summary && <p>{unit.summary}</p>}
                </div>
              </div>
              <ul className="ctc-tiles">
                {unit.levels.map((level, i) => {
                  const status: LevelStatus = unit.unit === sampleUnits[0].unit && i === 0 ? 'next' : 'locked';
                  return (
                    <li key={level.id} className={`ctc-tile is-${status}`}>
                      <div className="ctc-tile-inner">
                        <span className="ctc-tile-top">
                          <span className="ctc-tile-num">Level {level.id}</span>
                          {status === 'locked' && <FontAwesomeIcon icon={faLock} className="ctc-tile-lock" aria-hidden="true" />}
                        </span>
                        {ownTitle(level) && <span className="ctc-tile-title">{level.title}</span>}
                        {(level.subtitle || level.newKeys.length > 0) && (
                          <span className="ctc-tile-sub">{level.subtitle || `Keys: ${level.newKeys.join(' ')}`}</span>
                        )}
                        <span className="ctc-tile-meta">~{level.minutes} min</span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="ctc-section ctc-cta-band" aria-labelledby="ctc-cta-heading">
        <div>
          <h2 id="ctc-cta-heading">Start with Level 1 today</h2>
          <p>{TRACKS.length} tracks, {totalLevels} levels and the certificate level in one purchase{priceLabel ? ` for ${priceLabel}` : ''}.</p>
        </div>
        <button type="button" className="th-btn th-btn--primary" onClick={onEnroll} disabled={enrollDisabled}>{isExpired ? 'Renew access' : 'Enroll now'}</button>
      </section>
    </>
  );
};

/* ── Dashboard view ── */

interface DashboardProps {
  isSuperAdmin: boolean;
  accessUntil: string | null;
  /** Access comes from the All Courses Access pass. */
  viaPass?: boolean;
  progressVersion: number;
  onOpenCertificate: (result: { wpm: number; accuracy: number } | null) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ isSuperAdmin, accessUntil, viaPass = false, progressVersion, onOpenCertificate }) => {
  const [track, setTrack] = useState<CourseTrack>(readStoredTrack);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  // progressVersion changes whenever the stored progress does.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const progress = useMemo(() => readProgressV2(), [progressVersion]);
  const level30Pass = useMemo(
    () => passedLevel30Result(progress, readJSONArray<unknown>(levelHistoryKey(30))),
    [progress]
  );

  const views = useMemo(() => TRACKS.map((meta) => {
    const levels = TRACK_LEVELS[meta.track] || [];
    const tp: TrackProgress = trackProgress(progress, meta.track);
    const completed = new Set(tp.completedLevels);
    const statusOf = (index: number): LevelStatus => {
      const level = levels[index];
      if (completed.has(level.id)) return 'done';
      const open = isSuperAdmin || index === 0 || completed.has(levels[index - 1].id);
      return open ? 'open' : 'locked';
    };
    const statuses = levels.map((_, i) => statusOf(i));
    const nextIndex = statuses.findIndex((s) => s === 'open');
    if (nextIndex >= 0) statuses[nextIndex] = 'next';
    const stars = starTotals(tp.stars, levels.map((l) => l.id));
    return {
      meta,
      levels,
      units: unitsForTrack(meta, levels),
      tp,
      statusById: new Map(levels.map((l, i) => [l.id, statuses[i]])),
      next: nextIndex >= 0 ? levels[nextIndex] : null,
      completedCount: levels.filter((l) => completed.has(l.id)).length,
      stars,
    };
  }), [progress, isSuperAdmin]);

  const view = views.find((v) => v.meta.track === track) || views[0];

  const selectTrack = useCallback((next: CourseTrack) => {
    setTrack(next);
    try { localStorage.setItem(TRACK_STORAGE_KEY, next); } catch { /* storage blocked */ }
  }, []);

  const onTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let target = -1;
    if (e.key === 'ArrowRight') target = (index + 1) % views.length;
    else if (e.key === 'ArrowLeft') target = (index - 1 + views.length) % views.length;
    else if (e.key === 'Home') target = 0;
    else if (e.key === 'End') target = views.length - 1;
    if (target < 0) return;
    e.preventDefault();
    selectTrack(views[target].meta.track);
    tabRefs.current[target]?.focus();
  };

  const showLockedToast = (level: CourseLevelV2, index: number, levels: CourseLevelV2[]) => {
    const previous = levels[index - 1];
    setToast(`Level ${level.id} is locked. Clear Level ${previous ? previous.id : level.id - 1} first.`);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3500);
  };
  useEffect(() => () => { if (toastTimer.current) window.clearTimeout(toastTimer.current); }, []);

  // Today, streak and total practice (shared by every track).
  const goal = progress.dailyGoalMinutes;
  const todayMinutes = minutesOn(progress.practiceMsByDay);
  const streak = currentStreak(progress.practiceDays);
  const totalMs = Math.max(
    Object.values(progress.practiceMsByDay || {}).reduce((sum, ms) => sum + (Number(ms) || 0), 0),
    (Number(progress.totalPracticeTime) || 0) * 1000
  );
  const ring = 2 * Math.PI * 34;
  const ringShare = goal > 0 ? Math.min(1, todayMinutes / goal) : 0;

  const weak = weakestKeys(view.tp.keyStats, 5);
  const sampledKeys = Object.values(view.tp.keyStats || {}).filter((s) => s.hits >= MIN_SAMPLES).length;
  const chartData: ChartPoint[] = view.levels
    .filter((l) => view.statusById.get(l.id) === 'done' && view.tp.best[String(l.id)])
    .map((l) => ({ level: l.id, wpm: view.tp.best[String(l.id)].wpm, acc: view.tp.best[String(l.id)].acc }));

  let certificateSaved = false;
  try { certificateSaved = Boolean(localStorage.getItem('typinghub_course_cert')); } catch { /* storage blocked */ }
  const certificateReady = Boolean(level30Pass) || certificateSaved;
  const english = views.find((v) => v.meta.track === 'english');
  const level30Status = english?.statusById.get(30);

  const next = view.next;
  const nextBest = next ? view.tp.best[String(next.id)] : undefined;
  const nextStars = next ? view.tp.stars[String(next.id)] || 0 : 0;
  const isFreshTrack = view.completedCount === 0 && !nextBest;
  const panelId = `ctc-panel-${view.meta.track}`;

  return (
    <>
      <section className="ctc-section ctc-dash-head" aria-labelledby="ctc-title">
        <div className="ctc-dash-head-copy">
          <h1 id="ctc-title" className="ctc-title">{COURSE_NAME}</h1>
          <p className="ctc-tagline">{TAGLINE}</p>
        </div>
        <div className="ctc-dash-head-meta">
          {accessUntil && <span className="ctc-meta-chip"><FontAwesomeIcon icon={faCalendarCheck} aria-hidden="true" /> Access until {accessUntil}{viaPass ? ' · via All Courses Access' : ''}</span>}
          {isSuperAdmin && <span className="ctc-meta-chip">Admin preview: progress and certificates are saved only for student accounts</span>}
          <span className="ctc-meta-chip"><FontAwesomeIcon icon={faStar} aria-hidden="true" /> {views.reduce((s, v) => s + v.stars.got, 0)} stars earned</span>
        </div>
        <div className="ctc-tabs" role="tablist" aria-label="Course track">
          {views.map((v, i) => {
            const selected = v.meta.track === view.meta.track;
            return (
              <button
                key={v.meta.track}
                ref={(el) => { tabRefs.current[i] = el; }}
                type="button"
                role="tab"
                id={`ctc-tab-${v.meta.track}`}
                aria-selected={selected}
                aria-controls={`ctc-panel-${v.meta.track}`}
                tabIndex={selected ? 0 : -1}
                className={`ctc-tab${selected ? ' is-active' : ''}`}
                onClick={() => selectTrack(v.meta.track)}
                onKeyDown={(e) => onTabKeyDown(e, i)}
              >
                <span className="ctc-tab-label">{v.meta.label}</span>
                <span className="ctc-tab-meta">{v.completedCount}/{v.levels.length} levels · ★ {v.stars.got}</span>
              </button>
            );
          })}
        </div>
      </section>

      <div id={panelId} role="tabpanel" aria-labelledby={`ctc-tab-${view.meta.track}`} className="ctc-panel">
        <div className="ctc-top-grid">
          {/* Continue */}
          <section className="ctc-section ctc-card ctc-continue" aria-labelledby="ctc-continue-heading">
            <span className="ctc-eyebrow">{next ? (isFreshTrack ? 'Start here' : 'Continue') : 'Track complete'}</span>
            {next ? (
              <>
                <h2 id="ctc-continue-heading">
                  Level {next.id}{ownTitle(next) ? `: ${next.title}` : ''}
                </h2>
                <p className="ctc-continue-unit">Unit {next.unit}{ownUnitTitle(next.unitTitle) ? ` · ${next.unitTitle}` : ''}{next.subtitle ? ` · ${next.subtitle}` : ''}</p>
                {next.newKeys.length > 0 && (
                  <ul className="ctc-keycaps" aria-label="New keys in this level">
                    {next.newKeys.map((k) => <li key={k}>{keyLabel(k)}</li>)}
                  </ul>
                )}
                <ul className="ctc-continue-facts">
                  <li><FontAwesomeIcon icon={faStopwatch} aria-hidden="true" /> About {next.minutes} min</li>
                  <li><FontAwesomeIcon icon={faBullseye} aria-hidden="true" /> Clear: {next.pass.minAccuracy}% first-try, {next.pass.minWpm} WPM</li>
                  {nextBest && <li><FontAwesomeIcon icon={faChartLine} aria-hidden="true" /> Best so far: {nextBest.wpm} WPM · {nextBest.acc}%{nextStars ? ` · ★ ${nextStars}` : ''}</li>}
                </ul>
                <Link to={levelPath(view.meta.track, next.id)} className="th-btn th-btn--primary ctc-continue-btn">
                  <FontAwesomeIcon icon={faPlay} aria-hidden="true" />
                  {isFreshTrack ? `Start Level ${next.id}` : `Continue Level ${next.id}`}
                </Link>
              </>
            ) : (
              <>
                <h2 id="ctc-continue-heading">All {view.levels.length} levels cleared</h2>
                <p className="ctc-continue-unit">★ {view.stars.got} of {view.stars.max}. Replay any level to raise its stars, or drill your weak keys.</p>
                <Link to={practicePath(view.meta.track)} className="th-btn th-btn--primary ctc-continue-btn">
                  <FontAwesomeIcon icon={faCrosshairs} aria-hidden="true" /> Practise weak keys
                </Link>
              </>
            )}
          </section>

          {/* Today */}
          <section className="ctc-section ctc-card ctc-today" aria-labelledby="ctc-today-heading">
            <h2 id="ctc-today-heading" className="ctc-card-title"><FontAwesomeIcon icon={faFire} aria-hidden="true" /> Today</h2>
            <div className="ctc-today-body">
              <svg className="ctc-ring" viewBox="0 0 80 80" role="img" aria-label={`${todayMinutes} of ${goal} minutes practised today`}>
                <circle cx="40" cy="40" r="34" className="ctc-ring-track" />
                <circle
                  cx="40" cy="40" r="34"
                  className={`ctc-ring-fill${ringShare >= 1 ? ' is-done' : ''}`}
                  strokeDasharray={`${ring * ringShare} ${ring}`}
                  transform="rotate(-90 40 40)"
                />
                <text x="40" y="38" textAnchor="middle" className="ctc-ring-num">{todayMinutes}</text>
                <text x="40" y="52" textAnchor="middle" className="ctc-ring-unit">of {goal} min</text>
              </svg>
              <dl className="ctc-today-stats">
                <div><dt>Streak</dt><dd>{streak > 0 ? `${streak} day${streak === 1 ? '' : 's'}` : 'Start today'}</dd></div>
                <div><dt>Total practice</dt><dd>{formatPracticeTime(totalMs)}</dd></div>
              </dl>
            </div>
            <div className="ctc-goal">
              <span className="ctc-goal-label" id="ctc-goal-label">Daily goal</span>
              <div className="ctc-goal-options" role="group" aria-labelledby="ctc-goal-label">
                {DAILY_GOAL_OPTIONS.map((m) => (
                  <button key={m} type="button" aria-pressed={goal === m} className={`ctc-goal-btn${goal === m ? ' is-active' : ''}`} onClick={() => setDailyGoal(m)}>
                    {m} min
                  </button>
                ))}
              </div>
            </div>
            <p className="ctc-note">Only active typing counts. One rest day a week keeps the streak.</p>
          </section>

          {/* Track progress */}
          <section className="ctc-section ctc-card ctc-trackstat" aria-labelledby="ctc-trackstat-heading">
            <h2 id="ctc-trackstat-heading" className="ctc-card-title"><FontAwesomeIcon icon={faStar} aria-hidden="true" /> {view.meta.label}</h2>
            <p className="ctc-stars-big"><strong>{view.stars.got}</strong> <span>of {view.stars.max} stars</span></p>
            <div className="ctc-bar" role="progressbar" aria-label={`${view.meta.label} levels cleared`} aria-valuemin={0} aria-valuemax={view.levels.length} aria-valuenow={view.completedCount}>
              <span style={{ width: `${view.levels.length ? (view.completedCount / view.levels.length) * 100 : 0}%` }} />
            </div>
            <p className="ctc-note">{view.completedCount} of {view.levels.length} levels cleared · {view.meta.detail}</p>
          </section>
        </div>

        <div className="ctc-main-grid">
          {/* Unit map */}
          <section className="ctc-section ctc-map-section" aria-labelledby="ctc-map-heading">
            <SectionHead id="ctc-map-heading" icon={faRoute} title="Lesson map" sub={TRACK_NOTES[view.meta.track]} badge={`${view.units.length} units`} />
            <div className="ctc-map">
              {view.units.map((unit) => {
                const done = unit.levels.filter((l) => view.statusById.get(l.id) === 'done').length;
                const unitStars = starTotals(view.tp.stars, unit.levels.map((l) => l.id));
                const isCurrent = unit.levels.some((l) => view.statusById.get(l.id) === 'next');
                return (
                  <div className={`ctc-unit${isCurrent ? ' is-current' : ''}${done === unit.levels.length ? ' is-done' : ''}`} key={unit.unit}>
                    <div className="ctc-unit-head">
                      <span className="ctc-unit-num" aria-hidden="true">{done === unit.levels.length ? <FontAwesomeIcon icon={faCheck} /> : unit.unit}</span>
                      <div className="ctc-unit-title">
                        <h3>Unit {unit.unit}{ownUnitTitle(unit.title) ? `: ${unit.title}` : ''}</h3>
                        {unit.summary && <p>{unit.summary}</p>}
                      </div>
                      <span className="ctc-unit-count">{done}/{unit.levels.length} · ★ {unitStars.got}/{unitStars.max}</span>
                    </div>
                    <ul className="ctc-tiles">
                      {unit.levels.map((level) => {
                        const index = view.levels.indexOf(level);
                        const status = view.statusById.get(level.id) || 'locked';
                        const stars = view.tp.stars[String(level.id)] || 0;
                        const best = view.tp.best[String(level.id)];
                        const statusText = status === 'done' ? `cleared, ${stars} of 3 stars` : status === 'next' ? 'next level' : status === 'open' ? 'open' : 'locked';
                        const inner = (
                          <>
                            <span className="ctc-tile-top">
                              <span className="ctc-tile-num">Level {level.id}</span>
                              {status === 'locked' && <FontAwesomeIcon icon={faLock} className="ctc-tile-lock" aria-hidden="true" />}
                              {status === 'next' && <span className="ctc-tile-badge">Next</span>}
                              {level.mode === 'final' && status !== 'next' && <span className="ctc-tile-badge is-final">Final</span>}
                              {level.mode === 'engine' && status !== 'next' && <span className="ctc-tile-badge is-exam">Exam</span>}
                            </span>
                            {ownTitle(level) && <span className="ctc-tile-title">{level.title}</span>}
                            {(level.subtitle || level.newKeys.length > 0) && (
                              <span className="ctc-tile-sub">{level.subtitle || `Keys: ${level.newKeys.map(keyLabel).join(' ')}`}</span>
                            )}
                            <StarRow count={stars} />
                            <span className="ctc-tile-meta">{best ? `${best.wpm} WPM · ${best.acc}%` : `~${level.minutes} min`}</span>
                            <span className="ctc-sr">, {statusText}</span>
                          </>
                        );
                        return (
                          <li key={level.id} className={`ctc-tile is-${status}`}>
                            {status === 'locked' ? (
                              <button type="button" className="ctc-tile-inner" aria-disabled="true" onClick={() => showLockedToast(level, index, view.levels)}>
                                {inner}
                              </button>
                            ) : (
                              <Link to={levelPath(view.meta.track, level.id)} className="ctc-tile-inner">{inner}</Link>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
          </section>

          <div className="ctc-side">
            {/* Weakest keys */}
            <section className="ctc-section ctc-card" aria-labelledby="ctc-weak-heading">
              <h2 id="ctc-weak-heading" className="ctc-card-title"><FontAwesomeIcon icon={faCrosshairs} aria-hidden="true" /> Weakest keys</h2>
              {weak.length > 0 ? (
                <>
                  <ul className="ctc-weak-list">
                    {weak.map((id) => {
                      const s = view.tp.keyStats[id];
                      return (
                        <li key={id}>
                          <span className="ctc-keycap">{keyLabel(id)}</span>
                          <span className="ctc-weak-stat">{Math.round(errorRate(s) * 100)}% missed · {Math.round(meanMs(s))} ms</span>
                        </li>
                      );
                    })}
                  </ul>
                  <div className="ctc-heatmap"><KeyHeatmap stats={view.tp.keyStats} size="sm" /></div>
                  <Link to={practicePath(view.meta.track)} className="th-btn th-btn--primary ctc-full-btn">
                    <FontAwesomeIcon icon={faCrosshairs} aria-hidden="true" /> Practice weak keys
                  </Link>
                </>
              ) : (
                <>
                  <p className="ctc-empty">
                    {sampledKeys > 0
                      ? 'No weak keys right now: your keys are accurate and even in speed. Keep going.'
                      : `Your weakest keys appear here after you have typed each key about ${MIN_SAMPLES} times.`}
                  </p>
                  {sampledKeys > 0 && <div className="ctc-heatmap"><KeyHeatmap stats={view.tp.keyStats} size="sm" /></div>}
                </>
              )}
            </section>

            {/* Progress chart */}
            <section className="ctc-section ctc-card" aria-labelledby="ctc-chart-heading">
              <h2 id="ctc-chart-heading" className="ctc-card-title"><FontAwesomeIcon icon={faChartLine} aria-hidden="true" /> Progress</h2>
              {chartData.length >= 2 ? (
                <ProgressCharts data={chartData} />
              ) : (
                <p className="ctc-empty">Clear two levels in this track to see your best speed and accuracy per level.</p>
              )}
            </section>

            {/* Certificate */}
            <section className={`ctc-section ctc-card ctc-cert${certificateReady ? ' is-ready' : ''}`} aria-labelledby="ctc-cert-heading">
              <h2 id="ctc-cert-heading" className="ctc-card-title"><FontAwesomeIcon icon={faGraduationCap} aria-hidden="true" /> Certificate</h2>
              {certificateReady ? (
                <>
                  <p>{level30Pass ? `Level 30 passed at ${level30Pass.wpm} WPM and ${level30Pass.accuracy}% accuracy.` : 'Your course certificate is ready.'} Download it as PDF or PNG.</p>
                  <button type="button" className="th-btn th-btn--primary ctc-full-btn" onClick={() => onOpenCertificate(level30Pass)}>
                    <FontAwesomeIcon icon={faAward} aria-hidden="true" /> Get your certificate
                  </button>
                </>
              ) : (
                <>
                  <p>Pass English Level 30 with {LEVEL30_PASS.minWpm} WPM and {LEVEL30_PASS.minAccuracy}% accuracy. That attempt is scored on our server and printed on a TypingHub certificate with a QR check.</p>
                  <p className="ctc-note">English: {english?.completedCount || 0} of {english?.levels.length || 30} levels cleared.</p>
                  {level30Status && level30Status !== 'locked' && (
                    <Link to={levelPath('english', 30)} className="th-btn th-btn--secondary ctc-full-btn">Go to Level 30 <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" /></Link>
                  )}
                </>
              )}
            </section>

            {/* Target exam */}
            <section className="ctc-section ctc-card" aria-labelledby="ctc-exam-heading">
              <h2 id="ctc-exam-heading" className="ctc-card-title"><FontAwesomeIcon icon={faBullseye} aria-hidden="true" /> Target exam</h2>
              <label className="ctc-select-label" htmlFor="ctc-exam-select">The exam-skills unit and the final mock follow this exam’s rules.</label>
              <select
                id="ctc-exam-select"
                className="ctc-select"
                value={progress.targetExam || ''}
                onChange={(e) => { if (e.target.value) setTargetExam(e.target.value); }}
              >
                <option value="" disabled>Choose your exam</option>
                {TARGET_EXAMS.map((exam) => <option key={exam.id} value={exam.id}>{exam.label}</option>)}
              </select>
            </section>
          </div>
        </div>
      </div>

      <div className="ctc-toast" role="status" aria-live="polite">
        {toast && <span><FontAwesomeIcon icon={faLock} aria-hidden="true" /> {toast}</span>}
      </div>
    </>
  );
};

/* ── Page ── */

const CompleteTypingCourse: React.FC = () => {
  // FAQ answers start collapsed on phones only; desktop and crawlers see them open.
  const [faqOpen] = useState(() => !isPhoneViewport());
  const { user } = useAuth();
  const { isCoursePurchased, isCourseExpired, getCourseAccess, purchasesLoaded } = useCourse();
  // A signed-in browser waits for its purchases instead of flashing the sales
  // view at a buyer; visitors and crawlers (no session) get the sales view at once.
  const awaitingPurchases = (!!user || !!getAccessToken()) && !purchasesLoaded && !isSuperAdminRole(user?.role);
  const isSuperAdmin = isSuperAdminRole(user?.role);
  const isPurchased = isCoursePurchased(COMPLETE_COURSE_ID);
  const isExpired = isCourseExpired(COMPLETE_COURSE_ID);
  const canUseProgress = isPurchased || isSuperAdmin;

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [catalogCourse, setCatalogCourse] = useState<any>(null);
  // The pass, for a renewal when the course was opened by All Courses Access.
  const [passCatalog, setPassCatalog] = useState<any>(null);
  const [certificateResult, setCertificateResult] = useState<{ wpm: number; accuracy: number } | null>(null);
  const [isCertificateOpen, setIsCertificateOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    courseService.getAllCourses()
      .then((list) => {
        if (cancelled) return;
        const found = list.find((item: any) => item.courseId === COMPLETE_COURSE_ID);
        if (found) setCatalogCourse(found);
        const pass = list.find((item: any) => item.courseId === ALL_ACCESS_COURSE_ID);
        if (pass) setPassCatalog(pass);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  // If the user just signed in and intended this course, open checkout once
  // their purchases (and the live price) have loaded, so an owner is never
  // offered a course they already have.
  useEffect(() => {
    if (!user || !purchasesLoaded || !catalogCourse) return;
    const intended = sessionStorage.getItem('intendedCourseId');
    if (intended !== COMPLETE_COURSE_ID && intended !== 'complete-typing') return;
    sessionStorage.removeItem('intendedCourseId');
    if (!isPurchased) setIsCheckoutModalOpen(true);
  }, [user, isPurchased, purchasesLoaded, catalogCourse]);

  // A signed-in buyer's progress is also kept on the server; levels finished
  // on another device appear once the two copies are merged. Local writes
  // (level results, goal, target exam) and other tabs re-render the page too.
  const [progressVersion, setProgressVersion] = useState(0);
  useEffect(() => {
    if (!user || !canUseProgress) return undefined;
    let cancelled = false;
    syncCourseProgress().then((changed) => {
      if (changed && !cancelled) setProgressVersion((v) => v + 1);
    });
    return () => { cancelled = true; };
  }, [user, canUseProgress]);

  useEffect(() => {
    const bump = () => setProgressVersion((v) => v + 1);
    window.addEventListener(PROGRESS_CHANGED_EVENT, bump);
    window.addEventListener('storage', bump);
    return () => {
      window.removeEventListener(PROGRESS_CHANGED_EVENT, bump);
      window.removeEventListener('storage', bump);
    };
  }, []);

  const validityMonths = Number(catalogCourse?.validityMonths || 12);
  // Renew the pass when it was the pass that opened this course.
  const access = getCourseAccess(COMPLETE_COURSE_ID);
  const renewPass = isExpired && access.source === 'pass';
  const priceNumeric = Number(catalogCourse?.discountedPrice ?? 0);
  const priceLabel = renewPass
    ? (passCatalog ? `₹${Number(passCatalog.discountedPrice ?? 0)}` : null)
    : (catalogCourse ? `₹${priceNumeric}` : null);

  const completeCourseCheckoutData = toCheckoutCourse({
    ...(catalogCourse || {}),
    id: COMPLETE_COURSE_ID,
    title: catalogCourse?.title || COURSE_NAME,
    description: catalogCourse?.description || 'Touch typing from the home row to exam-style mocks: 30 English levels plus Hindi Remington GAIL / Kruti Dev and Inscript tracks.',
    discountedPrice: priceNumeric,
    originalPrice: catalogCourse?.originalPrice || 599,
    validityMonths,
    category: catalogCourse?.category || 'Complete',
    features: catalogCourse?.features?.length
      ? catalogCourse.features
      : [
        '30 English levels from the home row to a full exam mock',
        'Hindi tracks: Remington GAIL / Kruti Dev and Inscript',
        'Accuracy-first stars and weak-key practice',
        'TypingHub certificate from a server-scored Level 30'
      ]
  });

  const handleEnrollClick = () => {
    if (!user) {
      sessionStorage.setItem('intendedCourseId', COMPLETE_COURSE_ID);
      setIsAuthModalOpen(true);
      return;
    }
    // Never a checkout at a hard-coded price: wait for the live catalog.
    if (renewPass ? !passCatalog : !catalogCourse) return;
    setIsCheckoutModalOpen(true);
  };

  const expiry = access.status === 'live' && access.expiryDate ? new Date(access.expiryDate) : null;
  const accessUntil = !isSuperAdmin && expiry && Number.isFinite(expiry.getTime())
    ? expiry.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : null;

  return (
    <>
      <Helmet>
        <title>{SEO_TITLE}</title>
        <meta name="description" content={SEO_DESCRIPTION} />
        <link rel="canonical" href={CANONICAL} />
        <meta property="og:title" content={SEO_TITLE} />
        <meta property="og:description" content={SEO_DESCRIPTION} />
        <meta property="og:url" content={CANONICAL} />
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content={SEO_TITLE} />
        <meta name="twitter:description" content={SEO_DESCRIPTION} />
      </Helmet>

      <div id="complete-typing-course-page" className={`complete-typing-course ${canUseProgress ? 'is-dashboard' : 'is-sales'}`}>
        {awaitingPurchases && !canUseProgress ? (
          <div className="ctc-section ctc-loading" role="status" aria-live="polite">Loading your course…</div>
        ) : canUseProgress ? (
          <Dashboard
            isSuperAdmin={isSuperAdmin}
            accessUntil={accessUntil}
            viaPass={access.source === 'pass'}
            progressVersion={progressVersion}
            onOpenCertificate={(result) => { setCertificateResult(result); setIsCertificateOpen(true); }}
          />
        ) : (
          <SalesView
            isExpired={isExpired}
            priceLabel={priceLabel}
            validityMonths={renewPass ? Number(passCatalog?.validityMonths || 12) : validityMonths}
            onEnroll={handleEnrollClick}
            renewName={renewPass ? 'All Courses Access' : undefined}
            enrollDisabled={!!user && !priceLabel}
          />
        )}
        <LowerSections faqOpen={faqOpen} />
      </div>

      <UserAuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        modalType="login"
        redirectOnSuccess={false}
      />

      <CourseCheckoutModal
        isOpen={isCheckoutModalOpen}
        onClose={() => setIsCheckoutModalOpen(false)}
        course={renewPass && passCatalog ? toCheckoutCourse({ ...passCatalog, id: ALL_ACCESS_COURSE_ID }) : completeCourseCheckoutData}
        onSuccess={() => {
          setIsCheckoutModalOpen(false);
        }}
      />

      {canUseProgress && (
        <CourseCertificateModal
          isOpen={isCertificateOpen}
          onClose={() => setIsCertificateOpen(false)}
          courseData={{
            courseId: COMPLETE_COURSE_ID,
            courseName: COURSE_NAME,
            totalModules: 30,
            // Only a passed Level 30 result; the modal refuses to issue without one.
            typingSpeed: certificateResult?.wpm,
            accuracy: certificateResult?.accuracy,
            userName: user?.name || ''
          }}
        />
      )}
    </>
  );
};

export default CompleteTypingCourse;
