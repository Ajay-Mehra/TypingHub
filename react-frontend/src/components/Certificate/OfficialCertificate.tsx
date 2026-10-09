import React, { forwardRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import './OfficialCertificate.css';
import { loadCertificateFonts } from '../../utils/certificateFonts';

const CERT_WIDTH = 1000;
const CERT_HEIGHT = 707;

export interface OfficialCertificateProps {
  userName: string;
  fatherName?: string;
  relationType?: 'S/o' | 'D/o' | 'W/o' | 'C/o';
  typingSpeed: number;
  accuracy: number;
  testDate: string | Date;
  certificateId: string;
  verificationCode: string;
  certificateType?: 'course_completion' | 'typing_test';
  courseName?: string;
  totalModules?: number;
}

/** "D/o Shri Rajendra Sharma" from whatever the candidate typed. */
const formatRelation = (fatherName: string | undefined, relationType: string): string => {
  const raw = (fatherName || '').trim();
  if (!raw) return '';
  const prefixMatch = raw.match(/^(s\/o|d\/o|w\/o|c\/o|son of|daughter of|wife of|care of)[\s.:,-]*(.*)$/i);
  if (prefixMatch) {
    const p = prefixMatch[1].toUpperCase();
    const rest = prefixMatch[2].trim();
    const prefix = p.startsWith('D') ? 'D/o' : p.startsWith('W') ? 'W/o' : p.startsWith('C') ? 'C/o' : 'S/o';
    const honorific = rest.match(/^(shri|smt|mr|mrs|late|dr|ms)[\s.:,-]*(.*)$/i);
    if (honorific) {
      const h = honorific[1].charAt(0).toUpperCase() + honorific[1].slice(1).toLowerCase();
      return `${prefix} ${h} ${honorific[2].trim()}`;
    }
    return `${prefix} Shri ${rest}`;
  }
  const honorific = raw.match(/^(shri|smt|late|dr|mr|mrs|ms)[\s.:,-]*(.*)$/i);
  if (honorific) {
    const h = honorific[1].charAt(0).toUpperCase() + honorific[1].slice(1).toLowerCase();
    const rel = relationType && relationType !== 'S/o' ? relationType : (h === 'Smt' || h === 'Mrs') ? 'W/o' : 'S/o';
    return `${rel} ${h} ${honorific[2].trim()}`;
  }
  return `${relationType} Shri ${raw}`;
};

/** Long names step down in size so they never run past the border. */
const nameFontSize = (name: string): number => {
  const length = name.length;
  if (length <= 20) return 44;
  if (length <= 28) return 38;
  if (length <= 36) return 32;
  return 27;
};

const formatIssueDate = (value: string | Date): string => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
};

/**
 * TypingHub certificate (typing test or course completion), drawn in the
 * site's own brand: the mascot logo and TypingHub.in wordmark, Montserrat
 * headings with Inter body text, and the navy / blue / orange palette.
 *
 * It is always laid out at its 1000 x 707 design size and only scaled down to
 * fit narrower screens. It used to shrink its own box instead, which on phones
 * clipped the title and the whole lower half, and the PDF/PNG export (which
 * captures the certificate element) came out clipped too. The export reads the
 * unscaled element, so downloads are always full size.
 */
export const OfficialCertificate = forwardRef<HTMLDivElement, OfficialCertificateProps>(({
  userName,
  fatherName,
  relationType = 'S/o',
  typingSpeed,
  accuracy,
  testDate,
  certificateId,
  verificationCode,
  certificateType = 'typing_test',
  courseName = 'Complete Touch Typing Course',
  totalModules = 30
}, ref) => {
  // Only the signature uses a decorative (handwriting) font.
  React.useEffect(() => { void loadCertificateFonts(); }, []);

  const frameRef = React.useRef<HTMLDivElement>(null);
  const [scale, setScale] = React.useState(1);
  React.useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame) return undefined;
    const update = () => {
      const width = frame.clientWidth;
      setScale(width > 0 ? Math.min(1, width / CERT_WIDTH) : 1);
    };
    update();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', update);
      return () => window.removeEventListener('resize', update);
    }
    const observer = new ResizeObserver(update);
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  const isCourse = certificateType === 'course_completion';
  const name = (userName || '').trim();
  const relation = formatRelation(fatherName, relationType);
  const issueDate = formatIssueDate(testDate);
  const verifyUrl = `https://typinghub.in/certificate-verification?code=${encodeURIComponent(verificationCode)}&name=${encodeURIComponent(name)}`;

  return (
    <div ref={frameRef} className="oc-frame" style={{ height: CERT_HEIGHT * scale }}>
      <div className="oc-scaler" style={{ transform: scale < 1 ? `scale(${scale})` : undefined }}>
        <div ref={ref} className="official-certificate-root">
          <div className="oc-border" aria-hidden="true" />
          <div className="oc-ribbon oc-ribbon--top" aria-hidden="true" />
          <div className="oc-ribbon oc-ribbon--bottom" aria-hidden="true" />
          <img className="oc-watermark" src="/images/Main_LOGO.webp" alt="" aria-hidden="true" />

          <div className="oc-content">
            <div className="oc-brand">
              <img className="oc-brand-logo" src="/images/Main_LOGO.webp" alt="TypingHub" width={62} height={62} />
              <div className="oc-brand-text">
                <div className="oc-wordmark">
                  Typing<span className="oc-wm-hub">Hub</span><span className="oc-wm-in">.in</span>
                </div>
                <div className="oc-tagline">Typing practice for government exams</div>
              </div>
            </div>

            <div className="oc-kind-pill">{isCourse ? 'Course Completion' : 'Typing Skill Certificate'}</div>
            <h2 className="oc-title">{isCourse ? 'Certificate of Course Completion' : 'Certificate of Typing Proficiency'}</h2>

            <p className="oc-lead">This certificate is awarded to</p>
            <div className="oc-name" style={{ fontSize: `${nameFontSize(name)}px` }}>{name}</div>
            <div className="oc-name-rule" aria-hidden="true" />
            {relation && <div className="oc-relation">{relation}</div>}

            <p className="oc-desc">
              {isCourse
                ? `for completing all ${totalModules} levels of the ${courseName} on TypingHub.`
                : 'for completing the TypingHub three-stage English typing assessment (3 × 10 minutes).'}
            </p>

            <div className="oc-stats">
              {isCourse && (
                <div className="oc-stat">
                  <span className="oc-stat-label">Levels completed</span>
                  <span className="oc-stat-value">{totalModules}/{totalModules}</span>
                </div>
              )}
              <div className="oc-stat oc-stat--primary">
                <span className="oc-stat-label">{isCourse ? 'Final net speed' : 'Net speed'}</span>
                <span className="oc-stat-value">{typingSpeed} <small>WPM</small></span>
              </div>
              <div className="oc-stat">
                <span className="oc-stat-label">Accuracy</span>
                <span className="oc-stat-value">{accuracy}<small>%</small></span>
              </div>
              <div className="oc-stat">
                <span className="oc-stat-label">Date of issue</span>
                <span className="oc-stat-value oc-stat-value--date">{issueDate}</span>
              </div>
            </div>

            <div className="oc-footer">
              <div className="oc-verify">
                <div className="oc-qr">
                  <QRCodeSVG value={verifyUrl} size={74} level="M" includeMargin={false} fgColor="#0f172a" />
                </div>
                <dl className="oc-meta">
                  <div><dt>Certificate ID</dt><dd>{certificateId}</dd></div>
                  <div><dt>Verification code</dt><dd>{verificationCode}</dd></div>
                  <div><dt>Verify at</dt><dd>typinghub.in/certificate-verification</dd></div>
                </dl>
              </div>

              <div className="oc-keys" aria-hidden="true">
                {['A', 'S', 'D', 'F', 'J', 'K', 'L', ';'].map((key) => (
                  <span key={key} className={key === 'F' || key === 'J' ? 'is-home' : undefined}>{key}</span>
                ))}
              </div>

              <div className="oc-sign">
                <span className="oc-sign-hand">Ajay Mehra</span>
                <span className="oc-sign-line" />
                <span className="oc-sign-name">Ajay Mehra</span>
                <span className="oc-sign-role">Authorised Signatory, TypingHub</span>
              </div>
            </div>

            <p className="oc-disclaimer">
              Practice certificate from TypingHub.in, an independent platform not affiliated with any government recruitment body.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
});

OfficialCertificate.displayName = 'OfficialCertificate';
