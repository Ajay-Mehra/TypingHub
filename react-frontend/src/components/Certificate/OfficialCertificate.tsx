import React, { forwardRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import './OfficialCertificate.css';
import { loadCertificateFonts } from '../../utils/certificateFonts';
import {formatRelation,formatIssueDate,verificationUrl,criteriaLabel,CertificateCriteria} from '../../utils/certificatePresentation';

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
  criteria?: CertificateCriteria;
}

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
  courseName = 'Complete Typing Course',
  totalModules = 30,
  criteria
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
  const [nameSize,setNameSize]=React.useState(30);
  React.useLayoutEffect(()=>{
    if(typeof CanvasRenderingContext2D==='undefined')return;
    let cancelled=false;
    const fit=()=>{
      if(cancelled)return;
      const context=document.createElement('canvas').getContext('2d');if(!context)return;
      context.font='800 44px Montserrat, Inter, sans-serif';
      const width=Math.max(1,context.measureText(name).width),single=Math.floor(44*820/width);
      setNameSize(single>=24?Math.min(44,single):Math.max(14,Math.min(24,Math.floor(44*820*1.8/width))));
    };
    fit();if(document.fonts)void document.fonts.ready.then(fit);
    return()=>{cancelled=true;};
  },[name]);
  const relation = formatRelation(fatherName, relationType);
  const issueDate = formatIssueDate(testDate);
  const verifyUrl = verificationUrl(verificationCode,name);

  return (
    <div ref={frameRef} className="oc-frame" style={{ height: CERT_HEIGHT * scale }}>
      <div className="oc-scaler" style={{ transform: scale < 1 ? `scale(${scale})` : undefined }}>
        <div ref={ref} className="official-certificate-root" data-certificate-id={certificateId}>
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
            <div className="oc-name" style={{ fontSize: `${nameSize}px` }}>{name}</div>
            <div className="oc-name-rule" aria-hidden="true" />
            {relation && <div className="oc-relation" style={{fontSize:relation.length>60?12:relation.length>40?14:16}}>{relation}</div>}

            <p className="oc-desc">
              {isCourse
                ? `for completing all ${totalModules} levels of the ${courseName} on TypingHub.`
                : 'for completing the TypingHub three-stage English typing assessment (3 × 10 minutes).'}
            </p>

            {criteriaLabel(criteria)&&<p className="oc-criteria">{criteriaLabel(criteria)}</p>}
            <div className="oc-stats">
              {isCourse && (
                <div className="oc-stat">
                  <span className="oc-stat-label">Levels completed</span>
                  <span className="oc-stat-value">{totalModules}/{totalModules}</span>
                </div>
              )}
              <div className="oc-stat oc-stat--primary">
                <span className="oc-stat-label">{isCourse ? 'Final net speed' : 'Average net speed'}</span>
                <span className="oc-stat-value">{typingSpeed} <small>WPM</small></span>
              </div>
              <div className="oc-stat">
                <span className="oc-stat-label">Character accuracy</span>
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
                  <QRCodeSVG value={verifyUrl} size={84} level="M" includeMargin={true} fgColor="#0f172a" />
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
