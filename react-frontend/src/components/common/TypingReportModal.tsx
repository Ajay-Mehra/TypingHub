import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faTimes, faCheckCircle, faTimesCircle, faShieldAlt, faAward, faKeyboard,
  faFloppyDisk, faShareNodes, faDownload, faFilePdf, faArrowRight, faGraduationCap, faTicket, faClock,
  faCopy, faCheck, faInfoCircle
} from '@fortawesome/free-solid-svg-icons';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import { ForensicReport } from '../../typing/alignmentTypes';
import { useAuth } from '../../contexts/AuthContext';
import UserAuthModal from '../Auth/UserAuthModal';
import { currentPagePath, trackEvent } from '../../utils/analytics';
import { newAttemptId, saveTypingResult } from '../../services/typingResults';
import { canShareImage, downloadBlob, drawShareCard } from '../../utils/shareCard';
import { downloadFullReportPdf } from '../../utils/evaluationReportPdf';
import { useOptionalCourse } from '../../contexts/CourseContext';
import { getCourseRoute } from '../../utils/coursePlans';
import {
  ReportOffer, isCoursePath, loadReportOffer, offerCourseFor, reportRecommendation, shortDate
} from '../../utils/reportOffer';
import { buildParagraphReview } from '../../utils/paragraphReview';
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
  typedText?: string;
  passageText?: string;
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
  report, isOpen, onClose, config, language = 'english', layout, typedText = '', passageText = ''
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

  const [reviewTab, setReviewTab] = useState<'typed' | 'passage'>('typed');
  const [activeTokenId, setActiveTokenId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const reviewBoxRef = useRef<HTMLDivElement>(null);

  const isMobileDevice = typeof window !== 'undefined' && (
    window.matchMedia?.('(pointer: coarse) and (max-width: 900px)').matches ||
    (window.innerWidth <= 768 && 'ontouchstart' in window)
  );
  const showNativeShare = !!isMobileDevice && canShareImage();

  const handleCopyLink = async () => {
    trackEvent('share_click', { channel: 'copy_link', test_name: testName, page_path: currentPagePath() });
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = shareText;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error('Failed to copy score link:', err);
    }
  };
  const [activeTooltip, setActiveTooltip] = useState<{
    id: string;
    placement: 'top' | 'bottom';
    align: 'center' | 'left' | 'right';
  } | null>(null);

  const handleTokenHover = useCallback((
    e: React.MouseEvent<HTMLElement> | React.FocusEvent<HTMLElement>,
    tokId: string
  ) => {
    const el = e.currentTarget;
    const box = reviewBoxRef.current;
    let placement: 'top' | 'bottom' = 'top';
    let align: 'center' | 'left' | 'right' = 'center';

    if (box) {
      const elRect = el.getBoundingClientRect();
      const boxRect = box.getBoundingClientRect();

      // If word is within 85px of the visible top edge of the scroll box, open downward
      // so it is never clipped against the top boundary of the overflow container.
      if (elRect.top - boxRect.top < 85) {
        placement = 'bottom';
      } else {
        placement = 'top';
      }

      // Horizontal alignment to prevent clipping on left or right borders
      const distFromLeft = elRect.left - boxRect.left;
      const distFromRight = boxRect.right - elRect.right;

      if (distFromLeft < 75) {
        align = 'left';
      } else if (distFromRight < 75) {
        align = 'right';
      }
    }

    setActiveTooltip({ id: tokId, placement, align });
  }, []);

  const handleTokenLeave = useCallback(() => {
    setActiveTooltip(null);
  }, []);

  const handleTokenClick = useCallback((
    e: React.MouseEvent<HTMLElement>,
    tokId: string
  ) => {
    handleTokenHover(e, tokId);
    setActiveTokenId((prev) => (prev === tokId ? null : tokId));
  }, [handleTokenHover]);

  const reviewData = useMemo(() => {
    if (!open || !typedText || !passageText) return null;
    return buildParagraphReview(passageText, typedText);
  }, [open, typedText, passageText]);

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

  // A report may remain open across the inclusive end of a promotion.
  useEffect(() => {
    if (!offer?.coupon) return;
    const expires = Date.parse(offer.coupon.validTo);
    let timer: number;
    const expire = () => {
      const remaining = expires - Date.now() + 1;
      if (remaining > 0) {
        timer = window.setTimeout(expire, Math.min(remaining, 2_147_483_647));
      } else {
        setOffer({ ...offer, finalPrice: offer.price, coupon: null });
      }
    };
    expire();
    return () => window.clearTimeout(timer);
  }, [offer]);

  const offerShownRef = useRef('');
  const trackOffer = (event: 'view_promotion' | 'select_promotion', shown: ReportOffer) => {
    const item = {
      item_id: shown.courseId, promotion_id: shown.coupon?.code || 'none',
      creative_slot: 'report_sheet',
    };
    trackEvent(event, {
      ...item, items: [item], promotion_name: shown.coupon?.title || 'Course suggestion',
      page_path: currentPagePath(),
    });
  };
  useEffect(() => {
    if (!offer || !attemptId || offerShownRef.current === attemptId) return;
    offerShownRef.current = attemptId;
    trackOffer('view_promotion', offer);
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

  // --- Share card & formatted message ---
  const shareUrl = typeof window !== 'undefined'
    ? `${window.location.origin}${currentPagePath()}`
    : 'https://typinghub.in/';

  const shareText = useMemo(() => {
    if (!report) return '';
    const { summary } = report;
    const testTitle = language === 'hindi' ? `${testName} (Hindi)` : testName;
    const duration = summary.durationSeconds >= 60
      ? `${Math.round(summary.durationSeconds / 60)} min`
      : `${Math.round(summary.durationSeconds)}s`;
    const qualifiedStatus = summary.isQualified ? 'Qualified ✅' : 'Practice Target Feedback 🎯';

    return [
      `🎯 *TypingHub.in — Candidate Result Card*`,
      `━━━━━━━━━━━━━━━━━━━━━`,
      `📝 *Exam:* ${testTitle}`,
      `⚡ *Net Speed:* ${summary.netWpm} WPM`,
      `🎯 *Accuracy:* ${summary.characterAccuracy}%`,
      `⏱️ *Time Used:* ${duration}`,
      `❌ *Mistakes:* ${summary.totalMistakes}`,
      `📊 *Status:* ${qualifiedStatus}`,
      `━━━━━━━━━━━━━━━━━━━━━`,
      `🔥 Test your typing speed & accuracy for free:`,
      `👉 ${shareUrl}`,
    ].join('\n');
  }, [report, testName, language, shareUrl]);

  const cardPayload = useMemo(() => {
    if (!report) return null;
    return {
      testName: language === 'hindi' ? `${testName} (Hindi)` : testName,
      netWpm: report.summary.netWpm,
      grossWpm: report.summary.grossWpm,
      accuracy: report.summary.characterAccuracy,
      wordAccuracy: report.summary.wordAccuracy,
      mistakes: report.summary.totalMistakes,
      durationSeconds: report.summary.durationSeconds,
      isQualified: report.summary.isQualified,
      verdictLabel: report.summary.isQualified ? 'Qualified' : 'Practice Evaluation',
      language,
      layout,
      date: new Date(),
    };
  }, [report, testName, language, layout]);

  const getCard = async (): Promise<Blob | null> => {
    if (!cardPayload) return null;
    if (shareBlobRef.current?.id === attemptId) return shareBlobRef.current.blob;
    const blob = await drawShareCard(cardPayload);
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
      /* Cancelled, or the share sheet failed: Download stays available. */
    } finally {
      setShareBusy(false);
    }
  };

  const handleDownload = async () => {
    if (shareBusy || !report) return;
    setShareBusy(true);
    trackEvent('share_click', { channel: 'download', test_name: testName, page_path: currentPagePath() });
    try {
      const blob = await getCard();
      const sanitizedName = (testName || 'TypingHub')
        .replace(/[^a-zA-Z0-9_-]/g, '_')
        .replace(/_+/g, '_');
      if (blob) downloadBlob(blob, `TypingHub_${sanitizedName}_Result.png`);
    } finally {
      setShareBusy(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (shareBusy || !report) return;
    setShareBusy(true);
    trackEvent('share_click', { channel: 'download_pdf', test_name: testName, page_path: currentPagePath() });
    try {
      await downloadFullReportPdf({
        report,
        testName,
        language,
        layout,
        typedText,
        passageText,
        reviewData,
        date: new Date(),
      });
    } catch (err) {
      console.error('Failed to generate full evaluation report PDF:', err);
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
    trackOffer('select_promotion', offer);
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

            <ul className="qualify-criteria" data-cols={criteria.length} style={{ '--criteria-cols': criteria.length } as React.CSSProperties}>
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
            <details className="rep-formula-details">
              <summary className="rep-formula-summary">
                <FontAwesomeIcon icon={faInfoCircle} aria-hidden="true" />
                <span>Practice scoring target &amp; formula rules</span>
              </summary>
              <p className="typing-report-formula-note">
                {evaluation
                  ? evaluation.formulaNote
                  : 'Practice evaluation used here: Net WPM = Gross WPM − (Weighted Error Penalties ÷ Duration Minutes). Full mistakes count as 1.0, Half mistakes count as 0.5.'}
              </p>
            </details>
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
                <Link to={getCourseRoute(offer.courseId)}
                  state={{ reportOffer: { courseId: offer.courseId, promotionId: offer.coupon?.code || 'none', shownAt: Date.now() } }}
                  data-google-vignette="false" className="report-offer-btn" onClick={handleOfferClick}>
                  {recommendation.ctaLabel} <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
                </Link>
                {offer.coupon && (
                  <span className="report-offer-ends"><FontAwesomeIcon icon={faClock} aria-hidden="true" /> {offer.coupon.title} ends {shortDate(offer.coupon.validTo)}</span>
                )}
              </div>
            </aside>
          )}

          {reviewData && reviewData.hasData && (
            <section className="typing-report-section rep-review-section" aria-label="Paragraph error review">
              <div className="rep-review-header">
                <div className="rep-review-title">
                  <FontAwesomeIcon icon={faKeyboard} className="rep-review-icon" aria-hidden="true" />
                  <div>
                    <h3>Typed Passage &amp; Mistake Review</h3>
                    <p className="rep-review-sub">
                      Hover or tap highlighted words to inspect expected vs typed.
                    </p>
                  </div>
                </div>

                <div className="rep-review-tabs" role="tablist" aria-label="Review view mode">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={reviewTab === 'typed'}
                    className={`rep-review-tab${reviewTab === 'typed' ? ' is-active' : ''}`}
                    onClick={() => setReviewTab('typed')}
                  >
                    Your Typed Text
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={reviewTab === 'passage'}
                    className={`rep-review-tab${reviewTab === 'passage' ? ' is-active' : ''}`}
                    onClick={() => setReviewTab('passage')}
                  >
                    Original Exam Passage
                  </button>
                </div>
              </div>

              <div className="rep-review-pills-bar">
                <span className="rep-pill-stat is-neutral">
                  Total Typed: <strong>{reviewData.stats.totalTypedWords} words</strong>
                </span>
                <span className="rep-pill-stat is-correct">
                  <FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" />{' '}
                  <strong>{reviewData.stats.correctWords} Correct</strong>
                </span>
                {reviewData.stats.wrongWords > 0 && (
                  <span className="rep-pill-stat is-wrong">
                    <FontAwesomeIcon icon={faTimesCircle} aria-hidden="true" />{' '}
                    <strong>{reviewData.stats.wrongWords} Misspelled / Wrong</strong>
                  </span>
                )}
                {reviewData.stats.missingWords > 0 && (
                  <span className="rep-pill-stat is-missing">
                    <strong>{reviewData.stats.missingWords} Skipped</strong>
                  </span>
                )}
                {reviewData.stats.extraWords > 0 && (
                  <span className="rep-pill-stat is-extra">
                    <strong>{reviewData.stats.extraWords} Extra</strong>
                  </span>
                )}
              </div>

              <div
                ref={reviewBoxRef}
                className={`rep-review-box${language === 'hindi' ? ' is-hindi' : ''}`}
                tabIndex={0}
                aria-label="Passage review text"
                onScroll={() => setActiveTooltip(null)}
              >
                {reviewTab === 'typed' ? (
                  <div className="rep-tokens-flow">
                    {reviewData.typedTokens.map((tok) => {
                      if (tok.kind === 'missing') {
                        return (
                          <span
                            key={tok.id}
                            className="rep-tok rep-tok--missing"
                          >
                            <span className="rep-tok-tag">⌃ Skipped: &ldquo;{tok.text}&rdquo;</span>
                          </span>
                        );
                      }

                      const isWrong = tok.status === 'wrong';
                      const isExtra = tok.status === 'extra';
                      const isHighlighted = isWrong || isExtra;
                      const isActive = activeTokenId === tok.id;
                      const isTooltipActive = activeTooltip?.id === tok.id;
                      const tooltipClass = isTooltipActive
                        ? ` rep-tooltip--${activeTooltip.placement} rep-tooltip--align-${activeTooltip.align}`
                        : '';

                      return (
                        <span
                          key={tok.id}
                          className={`rep-tok rep-tok--${tok.status}${isActive ? ' is-active' : ''}${isTooltipActive ? ' has-active-tooltip' : ''}`}
                          onClick={(e) => isHighlighted && handleTokenClick(e, tok.id)}
                          onMouseEnter={(e) => isHighlighted && handleTokenHover(e, tok.id)}
                          onMouseLeave={handleTokenLeave}
                          onFocus={(e) => isHighlighted && handleTokenHover(e, tok.id)}
                          onBlur={handleTokenLeave}
                          tabIndex={isHighlighted ? 0 : undefined}
                          onKeyDown={(e) => {
                            if (isHighlighted && (e.key === 'Enter' || e.key === ' ')) {
                              e.preventDefault();
                              handleTokenClick(e as any, tok.id);
                            }
                          }}
                        >
                          {tok.text}
                          {isHighlighted && (
                            <span className={`rep-tooltip${tooltipClass}`} role="tooltip">
                              {tok.expected ? (
                                <>
                                  <span className="rep-tooltip-expected">
                                    Expected: <strong>{tok.expected}</strong>
                                  </span>
                                  <span className="rep-tooltip-typed">
                                    Typed: <del>{tok.text}</del>
                                  </span>
                                </>
                              ) : (
                                <span className="rep-tooltip-typed">
                                  Extra word: <mark>{tok.text}</mark>
                                </span>
                              )}
                              {tok.errorLabel && <span className="rep-tooltip-label">{tok.errorLabel}</span>}
                            </span>
                          )}
                        </span>
                      );
                    })}
                  </div>
                ) : (
                  <div className="rep-tokens-flow">
                    {reviewData.passageTokens.map((tok) => {
                      const hasError = tok.status === 'wrong' || tok.status === 'missing';
                      const isTooltipActive = activeTooltip?.id === tok.id;
                      const tooltipClass = isTooltipActive
                        ? ` rep-tooltip--${activeTooltip.placement} rep-tooltip--align-${activeTooltip.align}`
                        : '';

                      return (
                        <span
                          key={tok.id}
                          className={`rep-tok rep-tok-passage--${tok.status}${activeTokenId === tok.id ? ' is-active' : ''}${isTooltipActive ? ' has-active-tooltip' : ''}`}
                          onClick={(e) => hasError && handleTokenClick(e, tok.id)}
                          onMouseEnter={(e) => hasError && handleTokenHover(e, tok.id)}
                          onMouseLeave={handleTokenLeave}
                          onFocus={(e) => hasError && handleTokenHover(e, tok.id)}
                          onBlur={handleTokenLeave}
                          tabIndex={hasError ? 0 : undefined}
                        >
                          {tok.text}
                          {tok.status === 'wrong' && tok.typed && (
                            <span className={`rep-tooltip${tooltipClass}`} role="tooltip">
                              <span className="rep-tooltip-expected">
                                Expected: <strong>{tok.text}</strong>
                              </span>
                              <span className="rep-tooltip-typed">
                                You typed: <del>{tok.typed}</del>
                              </span>
                              <span className="rep-tooltip-label">{tok.errorLabel || 'Misspelled / Wrong Word'}</span>
                            </span>
                          )}
                          {tok.status === 'missing' && (
                            <span className={`rep-tooltip${tooltipClass}`} role="tooltip">
                              <span className="rep-tooltip-expected">
                                Original word: <strong>{tok.text}</strong>
                              </span>
                              <span className="rep-tooltip-label">Skipped in your attempt</span>
                            </span>
                          )}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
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
            <section className="typing-report-section rep-forensic-accordion-section">
              <details className="rep-forensic-details">
                <summary className="rep-forensic-summary">
                  <span>Detailed Error Forensic Log ({errorLog.length} events)</span>
                </summary>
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
              </details>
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
              <a
                className="typing-report-action-btn is-whatsapp"
                href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('share_click', { channel: 'whatsapp', test_name: testName, page_path: currentPagePath() })}
              >
                <FontAwesomeIcon icon={faWhatsapp} aria-hidden="true" /> WhatsApp
              </a>
              <button type="button" className={`typing-report-action-btn${copied ? ' is-copied' : ''}`} onClick={handleCopyLink}>
                <FontAwesomeIcon icon={copied ? faCheck : faCopy} aria-hidden="true" /> {copied ? 'Copied!' : 'Copy Link'}
              </button>
              {showNativeShare && (
                <button type="button" className="typing-report-action-btn" onClick={handleNativeShare} disabled={shareBusy}>
                  <FontAwesomeIcon icon={faShareNodes} aria-hidden="true" /> Share
                </button>
              )}
              <button type="button" className="typing-report-action-btn" onClick={handleDownload} disabled={shareBusy}>
                <FontAwesomeIcon icon={faDownload} aria-hidden="true" /> Download PNG
              </button>
              <button type="button" className="typing-report-action-btn is-pdf" onClick={handleDownloadPdf} disabled={shareBusy}>
                <FontAwesomeIcon icon={faFilePdf} aria-hidden="true" /> Download PDF
              </button>
              <span className="typing-report-save-status" role="status">
                {saveState === 'saved' && (
                  <>
                    <FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" /> Saved to your dashboard
                    <Link to="/user/dashboard?view=my-reports" className="typing-report-dashboard-link" onClick={onClose}>
                      View in Dashboard →
                    </Link>
                  </>
                )}
                {saveState === 'error' && saveAsked && 'Could not save right now.'}
              </span>
            </div>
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
