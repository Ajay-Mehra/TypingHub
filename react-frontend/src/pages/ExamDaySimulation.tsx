import React, { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faDesktop,
  faQuestionCircle,
  faClipboardCheck,
  faUser,
  faKeyboard,
  faMobileAlt,
} from '@fortawesome/free-solid-svg-icons';
import SectionHead from '../components/common/SectionHead';
import FaqList from '../components/common/FaqList';
import TypingReportModal from '../components/common/TypingReportModal';
import { useAuth } from '../contexts/AuthContext';
import { useTypingTest } from '../hooks/useTypingTest';
import { countTypedWords } from '../typing/editingRules';
import {
  EXAM_DAY_PRESETS,
  ExamDayLanguage,
  ExamDayPreset,
  ExamHindiLayout,
  Evidence,
  HINDI_LAYOUT_LABELS,
  MOCK_PASSAGES,
  presetTiming,
} from '../data/examDayPresets';
import {
  flowReducer,
  formatClock,
  initialFlowState,
  isFinalScreen,
  positionalWordStates,
  randomSystemName,
} from '../utils/examDayFlow';
import '../styles/th-system.css';
import './ExamDaySimulation.css';

type TypingRun = ReturnType<typeof useTypingTest>;

const PAGE_URL = 'https://typinghub.in/exam-day-simulation';
const PAGE_TITLE = 'Exam-Day Typing Simulation — SSC, RRB, CPCT & Court Test Run-Up | TypingHub';
const PAGE_DESCRIPTION =
  'Rehearse the whole exam-day typing run-up: login, instructions, mock passage, break, timed test and close-out, with source-labelled presets for SSC CHSL, SSC CGL DEST, RRB NTPC, MP CPCT and Delhi courts.';

const EVIDENCE_LABEL: Record<Evidence, string> = {
  official: 'Official',
  observed: 'Observed',
  reconstructed: 'Reconstructed',
};
const EDITING_LABEL = { full: 'Backspace and arrows allowed', 'within-word': 'Backspace within the current word', locked: 'No editing keys' };
const FEEDBACK_LABEL = { none: 'No live feedback', words: 'Green / red words', cpct: 'Yellow current word, green / red words, counters' };
const END_LABEL = {
  'auto-submit': 'Submits itself at 00:00',
  cap: 'Input stops at the last word',
  retype: 'Retype from the top allowed',
  'submit-after-full': 'Submit only after the whole passage',
};

const minutes = (s: number) => (s < 60 ? `${s} s` : `${s / 60} min`);

const faqs = [
  {
    topic: 'Provenance',
    q: 'Is this the official TCS iON or exam software?',
    a: 'No. It is an independent practice simulation. The screens are rebuilt from recruitment notices, TCS documents written for other recruiters and the official CPCT free mock, which is the only exam-specific TCS typing screen that could be opened and observed. Each preset names its source and marks every rule as official, observed or reconstructed.',
  },
  {
    topic: 'SSC',
    q: 'Why does the SSC preset show no speed, colours or counters?',
    a: 'No SSC document mentions word highlighting or counters, and coaching descriptions of the SSC screen show none. SSC also shows candidates no score on exam day: the text is saved at 00:00 and evaluated later. The simulation follows that and opens your result only afterwards, as a practice report.',
  },
  {
    topic: 'SSC',
    q: 'Does SSC still hold its typing test on TCS iON?',
    a: 'According to coaching coverage, SSC moved exam conduct from TCS to Eduquity from July 2025, and no source has described Eduquity\'s typing screen yet. The SSC presets therefore depict the TCS-era sittings up to the 2024 cycle and are labelled as reconstructions.',
  },
  {
    topic: 'CPCT',
    q: 'Why do all the following CPCT words turn red after I skip a word?',
    a: 'The CPCT screen compares typed word 1 with passage word 1, word 2 with word 2 and so on, and judges a word when a space closes it. A skipped word or a double space shifts every later word, which CPCT\'s own instructions warn about. The practice report afterwards aligns the text instead, so a skipped word costs one mistake there.',
  },
  {
    topic: 'Waiting',
    q: 'Do I have to sit through the whole mock and break?',
    a: 'In the exam, yes: the system starts the actual test when the break ends. Here a small "Start now" link on the mock and break screens skips the wait. Rajasthan High Court\'s official flow has a similar button to skip a gap. Sit through the full timings at least once to know how the wait feels.',
  },
  {
    topic: 'Scoring',
    q: 'How is the practice report scored?',
    a: 'By the same rule as the exam\'s practice page on TypingHub: SSC full and half mistakes against the CHSL or CGL targets, RRB\'s 5% allowance with 10 words deducted per further mistake, CPCT\'s NWPM (correct words per minute) and, for the Delhi preset, the Delhi High Court page rule of mistakes up to 3%. These are practice estimates, not official marks.',
  },
  {
    topic: 'Hindi',
    q: 'Which Hindi layouts does the simulation offer?',
    a: 'Only the exams with a Hindi test offer Hindi. SSC\'s TCS-era layout pane listed Inscript, Krutidev and Remington layouts; RRB names Krutidev or Mangal; CPCT uses Unicode on Remington (GAIL) or Inscript. Keep your keyboard on English: the simulator types the Hindi letters in Unicode, as Mangal-font exams record them. SSC CGL DEST and the Delhi preset are English only.',
  },
  {
    topic: 'Phone',
    q: 'Can I use the simulation on a phone?',
    a: 'It works with your phone keyboard, but the real test is typed on the centre\'s full-size physical keyboard. For practice that reflects exam day, use a laptop or connect a USB or OTG keyboard.',
  },
];

const structuredData = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'TypingHub Exam-Day Typing Simulation',
    url: PAGE_URL,
    description: PAGE_DESCRIPTION,
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Any',
    inLanguage: ['en', 'hi'],
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
    publisher: { '@id': 'https://typinghub.in/#organization' },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://typinghub.in/' },
      { '@type': 'ListItem', position: 2, name: 'Exam Wise Test', item: 'https://typinghub.in/exam-wise-test' },
      { '@type': 'ListItem', position: 3, name: 'Exam-Day Simulation', item: PAGE_URL },
    ],
  },
];

/* --------------------------------------------------------------------------
   Countdown for screens the typing hook does not time (break, verification)
   -------------------------------------------------------------------------- */
const useCountdown = (seconds: number, active: boolean, onZero: () => void) => {
  const [left, setLeft] = useState(seconds);
  const onZeroRef = useRef(onZero);
  onZeroRef.current = onZero;
  useEffect(() => {
    if (!active) return undefined;
    const deadline = Date.now() + seconds * 1000;
    setLeft(seconds);
    let fired = false;
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setLeft(remaining);
      if (remaining <= 0 && !fired) {
        fired = true;
        onZeroRef.current();
      }
    };
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [seconds, active]);
  return left;
};

/* --------------------------------------------------------------------------
   The typing window, shared by the mock and the actual test
   -------------------------------------------------------------------------- */
interface ExamWindowProps {
  run: TypingRun;
  preset: ExamDayPreset;
  title: string;
  language: ExamDayLanguage;
  layoutLabel: string;
  candidateName: string;
  isMock: boolean;
  onStartNow?: () => void;
}

const ExamWindow: React.FC<ExamWindowProps> = ({ run, preset, title, language, layoutLabel, candidateName, isMock, onStartNow }) => {
  const [confirmStep, setConfirmStep] = useState(0);
  const passage = run.getPassageContent();
  const typed = run.typedText;
  const feedback = preset.feedback.value;
  const isHindi = language === 'hindi';
  const closedPrefix = typed.slice(0, typed.lastIndexOf(' ') + 1);
  const view = useMemo(
    () => (feedback === 'none' ? null : positionalWordStates(passage, closedPrefix)),
    [feedback, passage, closedPrefix]
  );
  const passageNode = useMemo(() => {
    if (!view) return passage;
    return passage.split(' ').map((word, k) => {
      const cls = view.states[k] === 'correct' ? 'is-correct' : view.states[k] === 'wrong' ? 'is-wrong' : feedback === 'cpct' && k === view.current ? 'is-current' : '';
      return (
        <React.Fragment key={k}>
          <span className={cls || undefined}>{word}</span>{' '}
        </React.Fragment>
      );
    });
  }, [view, passage, feedback]);

  const totalWords = countTypedWords(passage);
  const typedWords = countTypedWords(typed);
  const canSubmit = preset.passageEnd.value === 'submit-after-full' && run.isRunning && typedWords >= totalWords && totalWords > 0;
  const groupName = `${language === 'hindi' ? 'Hindi' : 'English'} ${isMock ? 'Mock' : 'Typing Test'}`;
  const placeholder = !run.isRunning
    ? run.isSubmitted ? 'Submitted' : 'The test starts in a moment…'
    : isHindi && run.hindiLayout !== 'system'
      ? `Type here (${layoutLabel} keys — keep your keyboard on English)`
      : 'Type here';

  return (
    <div className={`eds-window${feedback === 'cpct' ? ' has-panel' : ''}`}>
      <div className="eds-bar">
        <span className="eds-bar-title">{preset.examName} — {title}</span>
        <span className="eds-time" role="timer" aria-label={`Time left ${formatClock(run.timeLeft)}`}>
          Time Left : <strong>{formatClock(run.timeLeft)}</strong>
        </span>
      </div>
      {preset.family === 'ssc' && (
        <div className="eds-subbar">
          <span>Keyboard Layout : <strong>{isHindi ? `Hindi — ${layoutLabel}` : 'English (US)'}</strong></span>
          {isMock && <span className="eds-tag">Mock passage — not scored</span>}
        </div>
      )}
      {preset.family !== 'ssc' && isMock && (
        <div className="eds-subbar"><span className="eds-tag">Mock passage — not scored</span></div>
      )}
      <div className="eds-test-body">
        <div className="eds-test-main">
          <div className={`eds-passage${isHindi ? ' is-hindi' : ''}`} lang={isHindi ? 'hi' : undefined} onCopy={run.handleCopy} onContextMenu={run.handleContextMenu} onDragStart={run.handleDragStart}>
            {passage ? <p>{passageNode}</p> : <p className="eds-muted">Loading the passage…</p>}
          </div>
          <textarea
            ref={run.typingAreaRef}
            className={`eds-typing${isHindi ? ' is-hindi' : ''}`}
            lang={isHindi ? 'hi' : undefined}
            value={typed}
            onChange={run.handleTypingChange}
            onKeyDown={run.handleKeyDown}
            onPaste={run.handlePaste}
            onCopy={run.handleCopy}
            onCut={run.handleCut}
            onContextMenu={run.handleContextMenu}
            onDragStart={run.handleDragStart}
            onDrop={run.handleDrop}
            readOnly={!run.isRunning}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            aria-label="Typing area: type the passage shown above"
            placeholder={placeholder}
          />
          <div className="eds-test-foot">
            {onStartNow ? (
              <button type="button" className="eds-link" onClick={onStartNow}>Start now</button>
            ) : <span />}
            {preset.passageEnd.value === 'submit-after-full' && (
              <button type="button" className="eds-btn" disabled={!canSubmit} onClick={() => setConfirmStep(1)}
                title={canSubmit ? undefined : 'Enabled after the whole passage is typed'}>
                Submit
              </button>
            )}
          </div>
        </div>
        {feedback === 'cpct' && (
          <aside className="eds-panel" aria-label="Typing counters">
            <div className="eds-candidate">
              <span className="eds-photo" aria-hidden="true"><FontAwesomeIcon icon={faUser} /></span>
              <span>{candidateName}</span>
            </div>
            <dl className="eds-counters">
              <div><dt>Keystrokes Count</dt><dd>{typed.length}</dd></div>
              <div><dt>Backspace Count</dt><dd>{run.typingStats.backspaces}</dd></div>
              <div><dt>Total Word Count</dt><dd>{totalWords}</dd></div>
              <div><dt>Typed Word Count</dt><dd>{typedWords}</dd></div>
              <div><dt>Remaining Word Count</dt><dd>{Math.max(0, totalWords - typedWords)}</dd></div>
              <div><dt>Error Count</dt><dd>{view ? view.wrong : 0}</dd></div>
            </dl>
          </aside>
        )}
      </div>
      {confirmStep > 0 && (
        <div className="eds-dialog-backdrop" role="presentation">
          <div className="eds-dialog" role="alertdialog" aria-modal="true" aria-labelledby="eds-confirm-text">
            <p id="eds-confirm-text">
              {confirmStep === 1
                ? 'You will not be able to change your responses after this group is submitted. Do you want to submit?'
                : `Submit the group "${groupName}"?`}
            </p>
            <div className="eds-dialog-actions">
              <button type="button" className="eds-btn" onClick={() => {
                if (confirmStep === 1) setConfirmStep(2);
                else { setConfirmStep(0); run.submitTest(); }
              }}>Yes</button>
              <button type="button" className="eds-btn eds-btn--ghost" onClick={() => setConfirmStep(0)}>No</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* --------------------------------------------------------------------------
   One run of the simulation: login to close-out
   -------------------------------------------------------------------------- */
interface ExamDayRunProps {
  preset: ExamDayPreset;
  language: ExamDayLanguage;
  hindiLayout: ExamHindiLayout;
  onExit: () => void;
}

export const ExamDayRun: React.FC<ExamDayRunProps> = ({ preset, language, hindiLayout, onExit }) => {
  const { user } = useAuth();
  const candidateName = user?.name?.trim() || 'Candidate';
  const [systemName] = useState(() => randomSystemName());
  const [userId] = useState(() => `TH${Math.floor(100000 + Math.random() * 900000)}`);
  const reducer = useMemo(() => flowReducer(preset), [preset]);
  const [flow, dispatch] = useReducer(reducer, initialFlowState);
  const [declared, setDeclared] = useState(false);
  const [answer, setAnswer] = useState<'' | 'yes' | 'no'>('');
  const [verified, setVerified] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const timing = presetTiming(preset, language);
  const isHindi = language === 'hindi';
  const layoutLabel = HINDI_LAYOUT_LABELS[hindiLayout];
  const subject = `${preset.testLabel} (${isHindi ? 'Hindi' : 'English'})`;

  const rules = useMemo(() => ({
    disableBackspace: preset.editing.value === 'locked',
    lockBackspaceSetting: true,
    backspaceScope: preset.editing.value === 'within-word' ? ('word' as const) : ('all' as const),
    allowArrowKeys: preset.editing.value === 'full',
    capAtPassageEnd: preset.passageEnd.value === 'cap',
    defaultLanguage: language,
    hindiLayout,
    ...(isHindi ? { hindiMinWpm: preset.engine.hindiMinWpm } : {}),
  }), [preset, language, hindiLayout, isHindi]);

  const testConfig = useMemo(() => ({
    ...rules,
    testName: preset.engine.testName,
    timeLimit: timing.testSeconds,
    passageCategory: preset.engine.passageCategory,
    qualificationCriteria: preset.engine.qualificationCriteria,
    // An exam window: the verdict needs the full time or the whole passage.
    evaluation: { fixedWindow: true, ...preset.engine.evaluation },
  }), [rules, preset, timing.testSeconds]);

  const mockConfig = useMemo(() => ({
    ...rules,
    capAtPassageEnd: false,
    testName: `${preset.engine.testName} mock`,
    timeLimit: timing.mockSeconds,
    passageCategory: preset.engine.passageCategory,
    customPassage: MOCK_PASSAGES[language],
    qualificationCriteria: preset.engine.qualificationCriteria,
  }), [rules, preset, timing.mockSeconds, language]);

  const test = useTypingTest(testConfig);
  const mock = useTypingTest(mockConfig);
  const screen = flow.screen;

  // A random passage from the exam's free category, chosen before the test.
  const [pickedIndex, setPickedIndex] = useState<number | null>(null);
  const { passagesReady, passages, handlePassageChange, isRunning: testRunning } = test;
  useEffect(() => {
    if (pickedIndex !== null || !passagesReady || passages.length === 0 || testRunning) return;
    const index = Math.floor(Math.random() * passages.length);
    handlePassageChange({ target: { value: String(index) } } as React.ChangeEvent<HTMLSelectElement>);
    setPickedIndex(index);
  }, [pickedIndex, passagesReady, passages.length, testRunning, handlePassageChange]);

  // The system starts each clock, not the candidate's first key.
  const { startTest: startMock, isRunning: mockRunning, isSubmitted: mockSubmitted, restartTest: stopMock } = mock;
  useEffect(() => {
    if (screen === 'mock' && !mockRunning && !mockSubmitted) startMock();
  }, [screen, mockRunning, mockSubmitted, startMock]);
  useEffect(() => {
    if (screen === 'mock' && mockSubmitted) dispatch({ type: 'next' });
  }, [screen, mockSubmitted]);

  const { startTest, isSubmitted: testSubmitted, selectedPassageIndex } = test;
  useEffect(() => {
    if (screen !== 'test' || testRunning || testSubmitted || pickedIndex === null || selectedPassageIndex !== pickedIndex) return;
    startTest();
  }, [screen, testRunning, testSubmitted, pickedIndex, selectedPassageIndex, startTest]);
  useEffect(() => {
    if (screen === 'test' && testSubmitted) dispatch({ type: 'next' });
  }, [screen, testSubmitted]);

  const startNow = useCallback(() => {
    if (mockRunning) stopMock();
    dispatch({ type: 'start-now' });
  }, [mockRunning, stopMock]);

  const breakLeft = useCountdown(timing.breakSeconds, screen === 'break', () => dispatch({ type: 'next' }));
  const verifyLeft = useCountdown(180, screen === 'self-verification' && !verified, () => setVerified(true));

  // The exam window covers the page; the page behind it does not scroll.
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
      if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => undefined);
    };
  }, []);

  const signIn = () => {
    // CPCT opens its test full screen; browsers may refuse, which is fine.
    try {
      const request = document.documentElement.requestFullscreen?.();
      if (request) request.catch(() => undefined);
    } catch {
      // Fullscreen unavailable (an iframe, an older browser): carry on.
    }
    dispatch({ type: 'next' });
  };

  const exit = () => {
    if (screen === 'test' && testRunning && !window.confirm('Leave the simulation? This attempt will be lost.')) return;
    onExit();
  };

  const reportConfig = { ...testConfig, qualificationCriteria: test.criteria };
  const final = isFinalScreen(preset, screen);
  const reportActions = final && (screen !== 'self-verification' || verified) && (
    <div className="eds-actions">
      <button type="button" className="eds-btn" onClick={() => setShowReport(true)} disabled={!test.forensicReport}>
        View practice report
      </button>
      <button type="button" className="eds-btn eds-btn--ghost" onClick={onExit}>Close simulation</button>
    </div>
  );

  const keystrokes = test.typedText.length;
  const durationSeconds = test.forensicReport?.summary.durationSeconds ?? 0;
  const nwpm = test.forensicReport?.evaluation?.criteria.find((c) => c.label.includes('NWPM'))?.achieved;

  let body: React.ReactNode;
  if (screen === 'login') {
    body = (
      <div className="eds-login">
        <div className="eds-login-who">
          <span className="eds-photo eds-photo--lg" aria-hidden="true"><FontAwesomeIcon icon={faUser} /></span>
          <dl>
            <div><dt>Candidate Name</dt><dd>{candidateName}</dd></div>
            <div><dt>Subject</dt><dd>{preset.examName} — {subject}</dd></div>
          </dl>
          <p className="eds-muted">If the name and photograph shown are not yours, inform the invigilator.</p>
        </div>
        <form className="eds-login-box" onSubmit={(e) => { e.preventDefault(); signIn(); }}>
          <h2>Login</h2>
          <label>
            <span>Username</span>
            <input type="text" value={userId} readOnly aria-readonly="true" />
          </label>
          <label>
            <span>Password</span>
            <input type="password" value="••••••••" readOnly aria-readonly="true" autoComplete="off" />
          </label>
          <p className="eds-muted">Filled in for practice: no real password is needed.</p>
          <button type="submit" className="eds-btn eds-btn--block">Sign In</button>
        </form>
      </div>
    );
  } else if (screen === 'confirm') {
    body = (
      <div className="eds-card">
        <h2>Confirm your details</h2>
        <table className="eds-table">
          <tbody>
            <tr><th scope="row">Candidate Name</th><td>{candidateName}</td></tr>
            <tr><th scope="row">Examination</th><td>{preset.examName}</td></tr>
            <tr><th scope="row">Subject</th><td>{subject}</td></tr>
            <tr><th scope="row">System</th><td>{systemName}</td></tr>
          </tbody>
        </table>
        <div className="eds-actions">
          <button type="button" className="eds-btn" onClick={() => dispatch({ type: 'next' })}>I Confirm</button>
        </div>
      </div>
    );
  } else if (screen === 'instructions') {
    const page = preset.instructions[flow.instructionPage];
    const lastPage = flow.instructionPage === preset.instructions.length - 1;
    body = (
      <div className="eds-card eds-card--wide">
        <h2>{page.title}</h2>
        <ol className="eds-instructions">
          {page.lines.map((line) => <li key={line}>{line}</li>)}
          {lastPage && isHindi && <li>Hindi is typed on the {layoutLabel} layout. Keep the computer keyboard on English.</li>}
        </ol>
        {lastPage && (
          <>
            <p className="eds-source">Source: {preset.instructionSource} {preset.provenance}.</p>
            <label className="eds-declare">
              <input type="checkbox" checked={declared} onChange={(e) => setDeclared(e.target.checked)} />
              <span>{preset.declaration.text}</span>
            </label>
            <p className="eds-muted">{preset.declaration.note}</p>
          </>
        )}
        <div className="eds-actions">
          {flow.instructionPage > 0 && (
            <button type="button" className="eds-btn eds-btn--ghost" onClick={() => dispatch({ type: 'previous-page' })}>Previous</button>
          )}
          {lastPage ? (
            <button type="button" className="eds-btn" disabled={!declared} onClick={() => dispatch({ type: 'next' })}>I am ready to begin</button>
          ) : (
            <button type="button" className="eds-btn" onClick={() => dispatch({ type: 'next' })}>Next</button>
          )}
        </div>
      </div>
    );
  } else if (screen === 'mock' || screen === 'test') {
    body = null;
  } else if (screen === 'break') {
    const mockMinutes = Math.max(0, timing.mockSeconds - mock.timeLeft) / 60;
    body = preset.family === 'cpct' ? (
      <div className="eds-card eds-card--wide">
        <p className="eds-break-time">Break Time Left : <strong>{formatClock(breakLeft)}</strong></p>
        <h2>Exam Summary</h2>
        <table className="eds-table eds-table--grid">
          <thead><tr><th scope="col">Section Name</th><th scope="col">Keystrokes</th><th scope="col">Time (min)</th></tr></thead>
          <tbody><tr><td>{isHindi ? 'Hindi' : 'English'} Mock</td><td>{mock.typedText.length}</td><td>{mockMinutes.toFixed(1)}</td></tr></tbody>
        </table>
        <p className="eds-muted">{preset.breakNote}</p>
        <div className="eds-actions">
          <button type="button" className="eds-btn" onClick={() => dispatch({ type: 'start-now' })}>Proceed to Next Group</button>
        </div>
      </div>
    ) : (
      <div className="eds-card">
        <h2>Break</h2>
        <p className="eds-break-clock" role="timer">{formatClock(breakLeft)}</p>
        <p>{preset.breakNote}</p>
        <p className="eds-muted">The actual test starts automatically when the break ends.</p>
        <button type="button" className="eds-link" onClick={startNow}>Start now</button>
      </div>
    );
  } else if (screen === 'submitted') {
    body = (
      <div className="eds-card">
        <h2>Your test has been submitted</h2>
        <p>Your typed text was saved. No speed or error figure is shown on exam day; the result is worked out later.</p>
        {final ? reportActions : (
          <div className="eds-actions">
            <button type="button" className="eds-btn" onClick={() => dispatch({ type: 'next' })}>Proceed to Self Verification</button>
          </div>
        )}
      </div>
    );
  } else if (screen === 'self-verification') {
    body = (
      <div className="eds-card">
        <p className="eds-break-time">Time Left : <strong>{formatClock(verifyLeft)}</strong></p>
        <h2>Self Verification</h2>
        {!verified ? (
          <>
            <p>Did you take this typing test yourself, on the system allotted to you, without help from anyone?</p>
            <div className="eds-options" role="radiogroup" aria-label="Self verification answer">
              <label><input type="radio" name="eds-verify" checked={answer === 'yes'} onChange={() => setAnswer('yes')} /> Yes</label>
              <label><input type="radio" name="eds-verify" checked={answer === 'no'} onChange={() => setAnswer('no')} /> No</label>
            </div>
            <p className="eds-muted">Reconstructed: SSC has not published its self-verification question; this one stands in for it. Skipping the real step can cancel candidature.</p>
            <div className="eds-actions">
              <button type="button" className="eds-btn" disabled={!answer} onClick={() => setVerified(true)}>Submit</button>
            </div>
          </>
        ) : (
          <>
            <p>Your self-verification is recorded. In the exam you now show your admit card again and leave.</p>
            {reportActions}
          </>
        )}
      </div>
    );
  } else {
    body = (
      <div className="eds-card eds-card--wide">
        <h2>Exam Summary</h2>
        <table className="eds-table eds-table--grid">
          <thead>
            <tr>
              <th scope="col">Section Name</th>
              <th scope="col">Keystrokes</th>
              <th scope="col">Time (min)</th>
              {nwpm && <th scope="col">NWPM</th>}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{isHindi ? 'Hindi' : 'English'} {preset.testLabel}</td>
              <td>{keystrokes}</td>
              <td>{(durationSeconds / 60).toFixed(1)}</td>
              {nwpm && <td>{nwpm.replace(' NWPM', '')}</td>}
            </tr>
          </tbody>
        </table>
        <p className="eds-muted">
          {preset.family === 'cpct'
            ? 'The 2017-build CPCT mock showed keystrokes and time; the CPCT assessment formula promises an NWPM summary, worked out here by that formula.'
            : 'The DDA instructions say a summary is shown; its contents are reconstructed.'}
        </p>
        {reportActions}
      </div>
    );
  }

  // The mock and test windows carry their own exam header.
  const header = body !== null;

  return createPortal(
    <div className="eds-stage" role="dialog" aria-modal="true" aria-label={`${preset.examName} exam-day simulation`}>
      {header && (
        <div className="eds-bar eds-bar--top">
          <span>System Name : <strong>{systemName}</strong></span>
          <span className="eds-bar-who">
            <span className="eds-photo eds-photo--sm" aria-hidden="true"><FontAwesomeIcon icon={faUser} /></span>
            {candidateName}
          </span>
        </div>
      )}
      <div className="eds-stage-body">
        {screen === 'mock' && (
          <ExamWindow run={mock} preset={preset} title="Mock Test" language={language} layoutLabel={layoutLabel}
            candidateName={candidateName} isMock onStartNow={startNow} />
        )}
        {screen === 'test' && (
          <ExamWindow run={test} preset={preset} title={preset.testLabel} language={language} layoutLabel={layoutLabel}
            candidateName={candidateName} isMock={false} />
        )}
        {body}
      </div>
      <div className="eds-foot">
        <span>TypingHub practice simulation · {preset.provenance} · not official exam software</span>
        <button type="button" className="eds-link" onClick={exit}>Exit simulation</button>
      </div>
      <TypingReportModal report={test.forensicReport} isOpen={showReport} onClose={() => setShowReport(false)} config={reportConfig} />
    </div>,
    document.body
  );
};

/* --------------------------------------------------------------------------
   Page: preset picker, provenance table and FAQ
   -------------------------------------------------------------------------- */
interface Choice {
  language: ExamDayLanguage;
  layout: ExamHindiLayout;
}

const PresetCard: React.FC<{ preset: ExamDayPreset; onStart: (choice: Choice) => void }> = ({ preset, onStart }) => {
  const [language, setLanguage] = useState<ExamDayLanguage>('english');
  const [layout, setLayout] = useState<ExamHindiLayout>(preset.hindiLayouts[0] || 'remington');
  const timing = presetTiming(preset, language);
  const hasHindi = preset.languages.includes('hindi');
  const accent = { ssc: 'blue', rrb: 'orange', cpct: 'green', court: 'purple' }[preset.family];
  return (
    <div className={`th-card th-card--accent eds-preset ${accent}`}>
      <div className="th-icon"><FontAwesomeIcon icon={faDesktop} aria-hidden="true" /></div>
      <span className="th-pill">{hasHindi ? 'English · Hindi' : 'English only'}</span>
      <h3>{preset.name}</h3>
      <p className="eds-preset-prov">{preset.provenance}</p>
      <ul className="eds-preset-facts">
        <li>Mock {minutes(timing.mockSeconds)} · break {minutes(timing.breakSeconds)} · test {minutes(timing.testSeconds)}</li>
        <li>{EDITING_LABEL[preset.editing.value]}</li>
        <li>{FEEDBACK_LABEL[preset.feedback.value]}</li>
      </ul>
      <div className="eds-preset-choices">
        <label>
          <span>Language</span>
          <select value={language} onChange={(e) => setLanguage(e.target.value === 'hindi' ? 'hindi' : 'english')} disabled={!hasHindi}>
            <option value="english">English (US)</option>
            {hasHindi && <option value="hindi">Hindi (हिंदी)</option>}
          </select>
        </label>
        {hasHindi && language === 'hindi' && (
          <label>
            <span>Hindi layout</span>
            <select value={layout} onChange={(e) => setLayout(e.target.value as ExamHindiLayout)}>
              {preset.hindiLayouts.map((l) => <option key={l} value={l}>{HINDI_LAYOUT_LABELS[l]}</option>)}
            </select>
          </label>
        )}
      </div>
      <button type="button" className="th-btn th-btn--primary th-btn--block" onClick={() => onStart({ language, layout })}>
        Start simulation
      </button>
    </div>
  );
};

const ExamDaySimulation: React.FC = () => {
  const [active, setActive] = useState<{ preset: ExamDayPreset; choice: Choice; key: number } | null>(null);

  return (
    <div id="exam-day-simulation-page" className="exam-day-simulation-page th-scope">
      <Helmet>
        <title>{PAGE_TITLE}</title>
        <meta name="description" content={PAGE_DESCRIPTION} />
        <link rel="canonical" href={PAGE_URL} />
        <meta property="og:title" content={PAGE_TITLE} />
        <meta property="og:description" content={PAGE_DESCRIPTION} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={PAGE_URL} />
        <meta property="og:image" content="https://typinghub.in/images/Main_LOGO.webp" />
        <meta property="og:site_name" content="TypingHub" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={PAGE_TITLE} />
        <meta name="twitter:description" content={PAGE_DESCRIPTION} />
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
        {structuredData.map((item) => (
          <script key={item['@type']} type="application/ld+json">{JSON.stringify(item)}</script>
        ))}
      </Helmet>

      <div className="eds-inner">
        <section className="eds-section" aria-labelledby="eds-heading">
          <SectionHead
            as="h1"
            id="eds-heading"
            icon={faDesktop}
            title="Exam-Day Typing Simulation"
            sub="Rehearse the whole run-up, not just the typing: sign in at an allotted system, read the instructions, type the unscored mock, wait out the break, then type the scored passage under a countdown that submits itself. The result opens afterwards as a practice report, because SSC and RRB show no score on exam day."
            badge={`${EXAM_DAY_PRESETS.length} Presets`}
          />
          <div className="th-grid eds-preset-grid">
            {EXAM_DAY_PRESETS.map((preset) => (
              <PresetCard key={preset.id} preset={preset} onStart={(choice) => setActive({ preset, choice, key: Date.now() })} />
            ))}
          </div>
          <p className="eds-phone-note">
            <FontAwesomeIcon icon={faMobileAlt} aria-hidden="true" />
            <span>The real test is typed on the centre&apos;s full-size keyboard. On a phone the simulation works with your phone keyboard, but connect a keyboard for realistic practice.</span>
          </p>
        </section>

        <section className="eds-section" aria-labelledby="eds-rules-heading">
          <SectionHead
            as="h2"
            id="eds-rules-heading"
            icon={faClipboardCheck}
            title="What Each Preset Simulates"
            sub="Every rule names how it is known: official (a notice or instruction sheet), observed (the official CPCT mock, opened on 10 October 2026) or reconstructed (from other recruiters' TCS documents or coaching descriptions)."
          />
          <div className="eds-table-wrap">
            <table className="eds-rules">
              <thead>
                <tr>
                  <th scope="col">Preset</th>
                  <th scope="col">Mock · break · test</th>
                  <th scope="col">Editing</th>
                  <th scope="col">On-screen feedback</th>
                  <th scope="col">End of passage</th>
                  <th scope="col">Close-out</th>
                </tr>
              </thead>
              <tbody>
                {EXAM_DAY_PRESETS.map((p) => {
                  const t = presetTiming(p, 'english');
                  const cell = (label: string, evidence: Evidence, source: string) => (
                    <td>{label}<span className={`eds-evidence is-${evidence}`} title={source}>{EVIDENCE_LABEL[evidence]}</span></td>
                  );
                  return (
                    <tr key={p.id}>
                      <th scope="row"><Link to={p.practicePath}>{p.name}</Link><span className="eds-row-prov">{p.provenance}</span></th>
                      {cell(`${minutes(t.mockSeconds)} · ${minutes(t.breakSeconds)} · ${minutes(t.testSeconds)}${p.timing.value.hindi && presetTiming(p, 'hindi').mockSeconds !== t.mockSeconds ? ' (English)' : ''}`, p.timing.evidence, p.timing.source)}
                      {cell(EDITING_LABEL[p.editing.value], p.editing.evidence, p.editing.source)}
                      {cell(FEEDBACK_LABEL[p.feedback.value], p.feedback.evidence, p.feedback.source)}
                      {cell(END_LABEL[p.passageEnd.value], p.passageEnd.evidence, p.passageEnd.source)}
                      {cell(p.closeOut.value.map((s) => (s === 'self-verification' ? 'self-verification' : s === 'exam-summary' ? 'exam summary' : 'submitted message')).join(', '), p.closeOut.evidence, p.closeOut.source)}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <ul className="eds-source-list">
            {EXAM_DAY_PRESETS.map((p) => (
              <li key={p.id}><strong>{p.name}:</strong> {p.timing.source}. {p.instructionSource}</li>
            ))}
          </ul>
          <p className="eds-phone-note">
            <FontAwesomeIcon icon={faKeyboard} aria-hidden="true" />
            <span>
              Each preset scores the practice report by its exam page&apos;s rule. For timed practice without the run-up, use the
              {' '}<Link to="/exam-wise-test">exam-wise typing tests</Link>.
            </span>
          </p>
        </section>

        <section className="eds-section" aria-labelledby="eds-faq-heading">
          <SectionHead as="h2" id="eds-faq-heading" icon={faQuestionCircle} title="Exam-Day Simulation FAQ" sub="How the simulation was built and where it differs from the real screens." badge={`${faqs.length} Questions`} />
          <FaqList items={faqs} />
        </section>
      </div>

      {active && (
        <ExamDayRun
          key={active.key}
          preset={active.preset}
          language={active.choice.language}
          hindiLayout={active.choice.layout}
          onExit={() => setActive(null)}
        />
      )}
    </div>
  );
};

export default ExamDaySimulation;
