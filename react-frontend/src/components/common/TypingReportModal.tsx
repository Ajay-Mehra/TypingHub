import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faTimes, faCheckCircle, faTimesCircle, faShieldAlt, faAward,
  faFloppyDisk, faShareNodes, faDownload, faArrowRight, faGraduationCap, faTicket, faClock
} from '@fortawesome/free-solid-svg-icons';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import { ForensicReport } from '../../typing/alignmentTypes';
import { useAuth } from '../../contexts/AuthContext';
import UserAuthModal from '../Auth/UserAuthModal';
import { currentPagePath, trackEvent } from '../../utils/analytics';
import { newAttemptId, saveTypingResult } from '../../services/typingResults';
import { canShareImage, downloadBlob, drawShareCard } from '../../utils/shareCard';
import { useOptionalCourse } from '../../contexts/CourseContext';
import { getCourseRoute } from '../../utils/coursePlans';
import {
  ReportOffer, isCoursePath, loadReportOffer, offerCourseFor, reportRecommendation, shortDate
} from '../../utils/reportOffer';
import './TypingReportModal.css';

interface TypingReportModalProps {
  report: ForensicReport | null;
  isOpen: boolean;
  onClose: () => void;
  config?: {
    testName: string;
    timeLimit: number;
    passageCategory: string;
    evaluation?: { practiceTarget?: boolean; profile?: { kind: string } };
    qualificationCriteria: {
      minWpm: number;
      minAccuracy: number;
    };
  };
  /** Language and keyboard layout of the attempt (saved with the result). */
  language?: 'english' | 'hindi';
  layout?: string;
}

const TITLE_ID = 'typing-report-title';
const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  '[tabindex]:not([tabindex="-1"])'
].join(',');

type SaveState = 'idle' | 'saving' | 'saved' | 'error';

const TypingReportModal: React.FC<TypingReportModalProps> = ({
  report, isOpen, onClose, config, language = 'english', layout
}) => {
  const { isAuthenticated, isAdmin, isLoading: authLoading } = useAuth();
  const overlayRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  // Gives the page back after the sheet closes (see the dialog effect).
  const restorePageRef = useRef<(() => void) | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [saveAsked, setSaveAsked] = useState(false);
  const [shareBusy, setShareBusy] = useState(false);
  const [stripHidden, setStripHidden] = useState(false);
  const [offer, setOffer] = useState<ReportOffer | null>(null);
  const { pathname } = useLocation();
  const course = useOptionalCourse();
  const open = isOpen && !!report;
  const testName = config?.testName || 'Typing Skill Examination';

  // One id per finished attempt: the server ignores a second save of it, so
  // auto-save, a Save click and reopening the sheet never duplicate a row.
  const attemptId = useMemo(() => (report ? newAttemptId() : ''), [report]);
  const savedIdRef = useRef('');
  const shareBlobRef = useRef<{ id: string; blob: Blob } | null>(null);
  const nativeShare = useMemo(() => (open ? canShareImage() : false), [open]);

  useEffect(() => {
    setSaveState('idle');
    setSaveAsked(false);
    setStripHidden(false);
  }, [report]);

  useEffect(() => {
    if (open) trackEvent('report_view', { test_name: testName, page_path: currentPagePath(), language });
    // Once per opening.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // --- Course suggestion: the exam's course (or the Complete Typing Course)
  // with the best live coupon. Never on course pages, for admins, or for
  // anyone who already has the course or the All Access pass.
  const offerCourseId = offerCourseFor(pathname);
  const offerAccess = course?.purchasesLoaded ? course.getCourseAccess(offerCourseId).status : null;
  const offerAllowed = open && !!course && !authLoading && !isAdmin && !isCoursePath(pathname)
    && (offerAccess === 'none' || offerAccess === 'expired');

  useEffect(() => {
    if (!offerAllowed) { setOffer(null); return undefined; }
    let cancelled = false;
    loadReportOffer(offerCourseId)
      .then((o) => { if (!cancelled) setOffer(o); })
      .catch(() => { if (!cancelled) setOffer(null); });
    return () => { cancelled = true; };
  }, [offerAllowed, offerCourseId]);

  const offerShownRef = useRef('');
  useEffect(() => {
    if (!offer || !attemptId || offerShownRef.current === attemptId) return;
    offerShownRef.current = attemptId;
    trackEvent('view_promotion', {
      promotion_id: offer.coupon?.code || 'none',
      promotion_name: offer.coupon?.title || 'Course suggestion',
      creative_slot: 'report_sheet',
      item_id: offer.courseId,
      page_path: currentPagePath(),
    });
  }, [offer, attemptId]);

  // --- Dialog behaviour: focus moves in on open and back to the opener on
  // close; meanwhile the page behind is inert (not reachable by Tab or a
  // screen reader).
  useEffect(() => {
    if (!open) return undefined;
    // A restore still waiting from the last close must land before this
    // opening marks the page inert again.
    restorePageRef.current?.();
    const opener = document.activeElement as HTMLElement | null;
    const overlay = overlayRef.current;
    modalRef.current?.focus();
    const made: Element[] = [];
    if (overlay && overlay.parentElement === document.body) {
      Array.from(document.body.children).forEach((el) => {
        if (el === overlay || el.hasAttribute('inert') || /^(SCRIPT|STYLE|LINK|NOSCRIPT)$/.test(el.tagName)) return;
        el.setAttribute('inert', '');
        el.setAttribute('aria-hidden', 'true');
        made.push(el);
      });
    }
    return () => {
      const restore = () => {
        if (restorePageRef.current !== restore) return;
        restorePageRef.current = null;
        made.forEach((el) => { el.removeAttribute('inert'); el.removeAttribute('aria-hidden'); });
        if (opener && opener !== document.body && document.contains(opener)) opener.focus();
      };
      restorePageRef.current = restore;
      // Lifting inert restyles and lays out the whole page (about 0.4 s on a
      // slow phone, measured 15 Oct 2026). Let the closing tap paint the
      // sheet away first, then give the page back in the next task.
      if (typeof requestAnimationFrame === 'function' && !document.hidden) {
        requestAnimationFrame(() => setTimeout(restore, 0));
      } else {
        restore();
      }
    };
  }, [open]);

  // Escape closes; Tab stays inside. The sign-in dialog handles its own keys.
  useEffect(() => {
    if (!open || authOpen) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      const node = modalRef.current;
      if (!node) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== 'Tab') return;
      const list = Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE))
        .filter((el) => el.getClientRects().length > 0);
      if (!list.length) { e.preventDefault(); node.focus(); return; }
      const first = list[0];
      const last = list[list.length - 1];
      const active = document.activeElement as HTMLElement | null;
      const inside = !!active && node.contains(active);
      if (e.shiftKey && (!inside || active === first || active === node)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (!inside || active === last)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, authOpen, onClose]);

  // When the sign-in dialog closes (its Save button may be gone after a
  // sign-in), keep focus inside the sheet.
  useEffect(() => {
    if (!open || authOpen) return;
    const node = modalRef.current;
    if (node && !node.contains(document.activeElement)) node.focus();
  }, [open, authOpen]);

  // --- Save to the dashboard ---
  const save = useCallback(async () => {
    if (!report || !attemptId || savedIdRef.current === attemptId) return;
    savedIdRef.current = attemptId;
    setSaveState('saving');
    const { summary } = report;
    const ok = await saveTypingResult({
      attemptId,
      testName,
      pagePath: currentPagePath(),
      language,
      layout,
      durationSeconds: Math.round(summary.durationSeconds),
      netWpm: summary.netWpm,
      grossWpm: summary.grossWpm,
      accuracy: summary.characterAccuracy,
      wordAccuracy: summary.wordAccuracy,
      mistakes: summary.totalMistakes,
      qualified: !!summary.isQualified,
    });
    if (!ok) savedIdRef.current = '';
    setSaveState(ok ? 'saved' : 'error');
  }, [report, attemptId, testName, language, layout]);

  // Signed-in candidates are saved quietly. Signing in from "Save this score"
  // lands here too, because isAuthenticated flips while the sheet is open.
  useEffect(() => {
    if (!open || authLoading || !isAuthenticated || isAdmin) return;
    if (saveState === 'idle') save();
  }, [open, authLoading, isAuthenticated, isAdmin, saveState, save]);

  const handleSaveClick = (placement: 'strip' | 'footer') => {
    trackEvent('save_score_click', { test_name: testName, page_path: currentPagePath(), placement });
    setSaveAsked(true);
    if (isAuthenticated) {
      save();
    } else {
      setSaveState('idle');
      setAuthOpen(true);
    }
  };

  // --- Share card ---
  const shareUrl = typeof window !== 'undefined'
    ? `${window.location.origin}${currentPagePath()}`
    : 'https://typinghub.in/';
  const shareText = report
    ? `I scored ${report.summary.netWpm} WPM net with ${report.summary.characterAccuracy}% accuracy on the ${testName} typing test at TypingHub. Try the same test: ${shareUrl}`
    : '';

  const getCard = async (): Promise<Blob | null> => {
    if (!report) return null;
    if (shareBlobRef.current?.id === attemptId) return shareBlobRef.current.blob;
    const blob = await drawShareCard({
      testName: language === 'hindi' ? `${testName} (Hindi)` : testName,
      netWpm: report.summary.netWpm,
      accuracy: report.summary.characterAccuracy,
      date: new Date(),
    });
    if (blob) shareBlobRef.current = { id: attemptId, blob };
    return blob;
  };

  const handleNativeShare = async () => {
    if (shareBusy) return;
    setShareBusy(true);
    trackEvent('share_click', { channel: 'web_share', test_name: testName, page_path: currentPagePath() });
    try {
      const blob = await getCard();
      const data: ShareData = { title: 'My TypingHub result', text: shareText };
      if (blob) {
        const files = [new File([blob], 'typinghub-result.png', { type: 'image/png' })];
        if (navigator.canShare?.({ files })) data.files = files;
      }
      await navigator.share(data);
    } catch {
      /* Cancelled, or the share sheet failed: Download PNG stays available. */
    } finally {
      setShareBusy(false);
    }
  };

  const handleDownload = async () => {
    if (shareBusy) return;
    setShareBusy(true);
    trackEvent('share_click', { channel: 'download', test_name: testName, page_path: currentPagePath() });
    try {
      const blob = await getCard();
      if (blob) downloadBlob(blob, 'typinghub-result.png');
    } finally {
      setShareBusy(false);
    }
  };

  if (!open || !report) return null;

  const { summary, errorBreakdown, errorLog } = report;
  const minWpm = config?.qualificationCriteria?.minWpm ?? 25;
  const minAccuracy = config?.qualificationCriteria?.minAccuracy ?? 85;
  const minDuration = summary.minDurationSeconds ?? 0;

  const formatDuration = (seconds: number) =>
    seconds >= 60 ? `${Math.round(seconds / 60)} min` : `${Math.round(seconds)}s`;

  // Qualifying is an AND of three rules. The old sheet printed only the speed
  // and accuracy cut-offs, so an attempt that cleared both but ran under the
  // minimum duration read as "Not Qualified" with no stated reason.
  // The report carries the exam's own verdict rows (examProfiles.ts); the
  // generic rows remain for a report built without one.
  const evaluation = report.evaluation;
  const criteria = evaluation ? evaluation.criteria : [
    {
      label: 'Net speed',
      achieved: `${summary.netWpm} WPM`,
      required: `${minWpm} WPM`,
      met: summary.netWpm >= minWpm,
    },
    {
      label: 'Accuracy',
      achieved: `${summary.characterAccuracy}%`,
      required: `${minAccuracy}%`,
      met: summary.characterAccuracy >= minAccuracy,
    },
    {
      label: 'Attempt length',
      achieved: formatDuration(summary.durationSeconds),
      required: formatDuration(minDuration),
      met: summary.durationSeconds >= minDuration,
    },
  ];

  const failed = criteria.filter((c) => !c.met);
  const tile = (label: string, value: number) => (
    <div className={value === 0 ? 'is-zero' : 'has-errors'}><span>{label}</span><strong>{value}</strong></div>
  );

  const showStrip = !authLoading && !isAdmin && !isAuthenticated && !stripHidden;
  const requiredWpm = Number(config?.qualificationCriteria?.minWpm) || 0;
  const gapPct = requiredWpm > 0 ? Math.max(4, Math.min(100, Math.round((summary.netWpm / requiredWpm) * 100))) : 0;
  const offerReached = !!summary.isQualified;
  const recommendation = offer ? reportRecommendation({
    courseId: offer.courseId, testName, summary, unmetCriteria: failed.map(c => c.label),
  }) : null;

  const handleOfferClick = () => {
    if (!offer) return;
    trackEvent('select_promotion', {
      promotion_id: offer.coupon?.code || 'none',
      promotion_name: offer.coupon?.title || 'Course suggestion',
      creative_slot: 'report_sheet',
      item_id: offer.courseId,
      page_path: currentPagePath(),
    });
    onClose();
  };

  // Rendered on document.body so page-level rules (.th-scope type, page zoom)
  // cannot resize it: the sheet looks the same on every test page.
  return createPortal(
    <div
      ref={overlayRef}
      className="typing-report-overlay"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        ref={modalRef}
        className="typing-report-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={TITLE_ID}
        tabIndex={-1}
      >
        <div className="typing-report-fixed-header">
          <div className="typing-report-header">
            <div className="gov-portal-header-single">
              <FontAwesomeIcon icon={faShieldAlt} className="report-header-icon" aria-hidden="true" />
              <span id={TITLE_ID}>TypingHub Candidate Evaluation Sheet — <strong>{testName}</strong></span>
            </div>
            <button type="button" className="typing-report-close" onClick={onClose} aria-label="Close evaluation sheet">
              <FontAwesomeIcon icon={faTimes} />
            </button>
          </div>

          <div className={`typing-report-qualify ${summary.isQualified ? 'pass' : 'fail'}`}>
            <div className="qualify-status-row">
              <div className="qualify-status-text">
                <div className="status-main-title">
                  <FontAwesomeIcon icon={summary.isQualified ? faCheckCircle : faTimesCircle} aria-hidden="true" />
                  {config?.evaluation?.practiceTarget
                    ? summary.isQualified ? 'Practice target met' : 'Practice target not met'
                    : summary.isQualified ? 'Qualified' : 'Not Qualified'}
                </div>
                <span className="typing-report-qualify-detail">
                  {evaluation
                    ? evaluation.detail
                    : config?.evaluation?.practiceTarget
                      ? summary.isQualified ? `This page's ${testName} practice target is met.` : `This page's ${testName} practice target is not met yet.`
                    : summary.isQualified
                      ? `All ${testName} qualifying criteria met.`
                      : failed.length === 1
                        ? `${failed[0].label} is below the ${testName} cut-off.`
                        : `${failed.length} of the ${testName} qualifying criteria were not met.`}
                </span>
              </div>
            </div>

            <ul className="qualify-criteria">
              {criteria.map((c) => (
                <li key={c.label} className={c.met ? 'is-met' : 'is-unmet'}>
                  <FontAwesomeIcon icon={c.met ? faCheckCircle : faTimesCircle} aria-hidden="true" />
                  <span className="criteria-label">{c.label}</span>
                  <span className="criteria-value">{c.achieved}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="typing-report-scrollable-content">
          {showStrip && (
            <div className="typing-report-save-strip">
              <span className="save-strip-icon" aria-hidden="true"><FontAwesomeIcon icon={faFloppyDisk} /></span>
              <span className="save-strip-text">
                <strong>Save this score free</strong>
                <span>Sign in to keep every test on your dashboard and see whether your speed is improving.</span>
              </span>
              <span className="save-strip-actions">
                <button type="button" className="typing-report-action-btn is-primary" onClick={() => handleSaveClick('strip')}>
                  Sign in &amp; save
                </button>
                <button type="button" className="save-strip-dismiss" onClick={() => setStripHidden(true)}>
                  Not now
                </button>
              </span>
            </div>
          )}

          <section className="typing-report-section">
            <h3>
              <FontAwesomeIcon icon={faAward} style={{ marginRight: '8px', color: '#1a365d' }} />
              Performance Summary
            </h3>
            <div className="typing-report-grid report-summary-grid">
              <div><span>Gross WPM</span><strong>{summary.grossWpm} WPM</strong></div>
              <div><span>Net WPM</span><strong>{summary.netWpm} WPM</strong></div>
              <div><span>Character Accuracy</span><strong>{summary.characterAccuracy}%</strong></div>
              <div><span>Word Accuracy</span><strong>{summary.wordAccuracy}%</strong></div>
              <div><span>Total Mistakes</span><strong>{summary.totalMistakes}</strong></div>
              <div><span>Full Mistakes (1.0)</span><strong>{summary.fullMistakes}</strong></div>
              <div><span>Half Mistakes (0.5)</span><strong>{summary.halfMistakes}</strong></div>
              <div><span>Backspaces</span><strong>{summary.backspaces}</strong></div>
              <div><span>Duration</span><strong>{summary.durationSeconds}s</strong></div>
              <div><span>Typed Characters</span><strong>{summary.totalTypedChars}</strong></div>
            </div>
            <p className="typing-report-formula-note">
              {evaluation
                ? evaluation.formulaNote
                : 'Practice evaluation used here: Net WPM = Gross WPM − (Weighted Error Penalties ÷ Duration Minutes). Full mistakes count as 1.0, Half mistakes count as 0.5.'}
            </p>
          </section>

          {offer && recommendation && (
            <aside className="typing-report-offer" aria-label="Suggested course">
              <div className="report-offer-body">
                <div className="report-offer-heading">
                  <span className="report-offer-icon" aria-hidden="true"><FontAwesomeIcon icon={faGraduationCap} /></span>
                  <div>
                    <span className="report-offer-kicker">Your next step for {testName}</span>
                    <strong className="report-offer-title">{offer.title}</strong>
                  </div>
                </div>
                <p className="report-offer-text">{recommendation.text}</p>
                <p className="report-offer-result">{recommendation.resultText}</p>
                {config?.evaluation?.profile?.kind !== 'completion' && !offerReached && requiredWpm > 0 && summary.netWpm < requiredWpm && (
                  <div className="report-offer-gap">
                    <span>{summary.netWpm} WPM</span>
                    <span className="report-offer-bar" aria-hidden="true"><i style={{ width: `${gapPct}%` }} /></span>
                    <span><strong>{requiredWpm} WPM</strong> target</span>
                  </div>
                )}
              </div>
              <div className="report-offer-price">
                <div className="report-offer-amount">
                  <span className="report-offer-now">₹{offer.finalPrice}</span>
                  {offer.finalPrice < offer.price && <s>₹{offer.price}</s>}
                  {offer.coupon && <span className="report-offer-discount">{offer.coupon.label}</span>}
                </div>
                {offer.coupon && (
                  <div className="report-offer-code">
                    <FontAwesomeIcon icon={faTicket} aria-hidden="true" />
                    <span>Coupon</span>
                    <strong>{offer.coupon.code}</strong>
                  </div>
                )}
                <Link to={getCourseRoute(offer.courseId)} className="report-offer-btn" onClick={handleOfferClick}>
                  {recommendation.ctaLabel} <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
                </Link>
                {offer.coupon && (
                  <span className="report-offer-ends"><FontAwesomeIcon icon={faClock} aria-hidden="true" /> {offer.coupon.title} ends {shortDate(offer.coupon.validTo)}</span>
                )}
              </div>
            </aside>
          )}

          <section className="typing-report-section">
            <h3>Error Breakdown</h3>
            <div className="typing-report-grid">
              {tile('Missing Characters', errorBreakdown.missingChars)}
              {tile('Extra Characters', errorBreakdown.extraChars)}
              {tile('Wrong Characters', errorBreakdown.wrongChars)}
              {tile('Missing Words', errorBreakdown.missingWords)}
              {tile('Extra Words', errorBreakdown.extraWords)}
              {tile('Wrong Words', errorBreakdown.wrongWords)}
              {tile('Missing Spaces', errorBreakdown.missingSpaces)}
              {tile('Extra Spaces', errorBreakdown.extraSpaces)}
              {tile('Punctuation Errors', errorBreakdown.punctuationErrors)}
              {tile('Capitalization Errors', errorBreakdown.capitalizationErrors)}
            </div>
          </section>

          {errorLog.length > 0 && (
            <section className="typing-report-section">
              <h3>Detailed Error Forensic Log</h3>
              <div className="typing-report-log-wrap">
                <table className="typing-report-log">
                  <thead>
                    <tr>
                      <th>Position</th>
                      <th>Expected Text</th>
                      <th>Typed Text</th>
                      <th>Error Classification</th>
                    </tr>
                  </thead>
                  <tbody>
                    {errorLog.map((entry, i) => (
                      <tr key={`${entry.position}-${entry.errorType}-${i}`}>
                        <td>{entry.position}</td>
                        <td>{entry.expected}</td>
                        <td>{entry.typed}</td>
                        <td>{entry.errorType}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          <p className="typing-report-support">
            Tests stay free. Optional support — not required for this result.{' '}
            <Link to="/support" onClick={onClose}>Support TypingHub</Link>
          </p>

          <div className="typing-report-footer">
            <div className="typing-report-actions">
              {/* Signed out: opens sign-in. Signed in: shown only to retry a failed save. */}
              {!authLoading && !isAdmin && (!isAuthenticated || saveState === 'error') && (
                <button type="button" className="typing-report-action-btn is-primary" onClick={() => handleSaveClick('footer')}>
                  <FontAwesomeIcon icon={faFloppyDisk} aria-hidden="true" /> Save this score
                </button>
              )}
              {nativeShare ? (
                <button type="button" className="typing-report-action-btn" onClick={handleNativeShare} disabled={shareBusy}>
                  <FontAwesomeIcon icon={faShareNodes} aria-hidden="true" /> Share
                </button>
              ) : (
                <a
                  className="typing-report-action-btn"
                  href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent('share_click', { channel: 'whatsapp', test_name: testName, page_path: currentPagePath() })}
                >
                  <FontAwesomeIcon icon={faWhatsapp} aria-hidden="true" /> WhatsApp
                </a>
              )}
              <button type="button" className="typing-report-action-btn" onClick={handleDownload} disabled={shareBusy}>
                <FontAwesomeIcon icon={faDownload} aria-hidden="true" /> Download PNG
              </button>
              <span className="typing-report-save-status" role="status">
                {saveState === 'saved' && (
                  <><FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" /> Saved to your dashboard</>
                )}
                {saveState === 'error' && saveAsked && 'Could not save right now.'}
              </span>
            </div>
            <button type="button" className="typing-report-close-btn" onClick={onClose}>
              Close Evaluation Sheet
            </button>
          </div>
        </div>
      </div>
      <UserAuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        modalType="login"
        redirectOnSuccess={false}
      />
    </div>,
    document.body
  );
};

export default TypingReportModal;
