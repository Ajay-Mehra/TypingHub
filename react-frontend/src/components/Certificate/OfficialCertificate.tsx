import React, { forwardRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import './OfficialCertificate.css';
import { loadCertificateFonts } from '../../utils/certificateFonts';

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

/**
 * Official TypingHub Certificate of Proficiency & Course Completion component.
 * Precision-engineered to match the official gold & navy certificate design.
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
  React.useEffect(() => { void loadCertificateFonts(); }, []);

  // Format formatted date
  const formattedDate = React.useMemo(() => {
    try {
      const d = new Date(testDate);
      if (isNaN(d.getTime())) return '21/07/2026';
      const day = String(d.getDate()).padStart(2, '0');
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const year = d.getFullYear();
      return `${day}/${month}/${year}`;
    } catch {
      return '21/07/2026';
    }
  }, [testDate]);

  // Format dynamic relation (S/o, D/o, W/o, C/o)
  const formattedRelation = React.useMemo(() => {
    if (!fatherName || !fatherName.trim()) {
      return `${relationType} Shri Shamsher`;
    }
    const raw = fatherName.trim();

    // Check if user already typed prefix like "D/o", "W/o", "S/o", "C/o", "Daughter of", etc.
    const prefixMatch = raw.match(/^(s\/o|d\/o|w\/o|c\/o|son of|daughter of|wife of|care of)[\s.:,-]*(.*)$/i);
    if (prefixMatch) {
      const p = prefixMatch[1].toUpperCase();
      const rest = prefixMatch[2].trim();
      let normPrefix = 'S/o';
      if (p.startsWith('D')) normPrefix = 'D/o';
      else if (p.startsWith('W')) normPrefix = 'W/o';
      else if (p.startsWith('C')) normPrefix = 'C/o';
      
      const honorificMatch = rest.match(/^(shri|smt|mr|mrs|late|dr|ms)[\s.:,-]*(.*)$/i);
      if (honorificMatch) {
        const h = honorificMatch[1];
        const normH = h.charAt(0).toUpperCase() + h.slice(1).toLowerCase();
        return `${normPrefix} ${normH} ${honorificMatch[2].trim()}`;
      }
      return `${normPrefix} Shri ${rest}`;
    }

    // Check if user typed honorific (Shri, Smt, Late, Dr, Mr, Mrs)
    const honorificMatch = raw.match(/^(shri|smt|late|dr|mr|mrs|ms)[\s.:,-]*(.*)$/i);
    if (honorificMatch) {
      const h = honorificMatch[1];
      const normH = h.charAt(0).toUpperCase() + h.slice(1).toLowerCase();
      const normRel = (relationType && relationType !== 'S/o') ? relationType : ((normH === 'Smt' || normH === 'Mrs') ? 'W/o' : 'S/o');
      return `${normRel} ${normH} ${honorificMatch[2].trim()}`;
    }

    return `${relationType} Shri ${raw}`;
  }, [fatherName, relationType]);

  const verifyUrl = `https://typinghub.in/certificate-verification?code=${encodeURIComponent(verificationCode)}&name=${encodeURIComponent(userName)}`;

  return (
    <div ref={ref} className="official-certificate-root">
      <style>{`
        .official-certificate-root .oc-candidate-name {
          font-family: 'Alex Brush', 'Great Vibes', cursive !important;
          font-weight: 400 !important;
        }
        .official-certificate-root .oc-signature-hand {
          font-family: 'Sacramento', 'Alex Brush', cursive !important;
          font-weight: 500 !important;
        }
        .official-certificate-root .oc-main-title {
          font-family: 'Cinzel', 'Playfair Display', serif !important;
        }
        .official-certificate-root .oc-presentation-lead,
        .official-certificate-root .oc-father-relation,
        .official-certificate-root .oc-evaluation-desc {
          font-family: 'Roboto Serif', 'Georgia', serif !important;
        }
      `}</style>
      {/* ── Background Watermark Texture (Subtle Guilloche Waves) ── */}
      <svg className="oc-bg-watermark" viewBox="0 0 1000 707" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fffdfa" />
            <stop offset="50%" stopColor="#fdf8ef" />
            <stop offset="100%" stopColor="#faf3e6" />
          </linearGradient>
        </defs>
        <rect width="1000" height="707" fill="url(#bgGrad)" />
        {/* Subtle decorative concentric waves */}
        <g stroke="#c5a059" strokeWidth="0.5" fill="none" opacity="0.15">
          <ellipse cx="500" cy="353" rx="420" ry="280" />
          <ellipse cx="500" cy="353" rx="400" ry="265" />
          <ellipse cx="500" cy="353" rx="380" ry="250" />
          <ellipse cx="500" cy="353" rx="360" ry="235" />
          <ellipse cx="500" cy="353" rx="340" ry="220" />
          <ellipse cx="500" cy="353" rx="320" ry="205" />
          <ellipse cx="500" cy="353" rx="300" ry="190" />
        </g>
      </svg>

      {/* ── Inner Gold Double Line Border ── */}
      <div className="oc-inner-border" />

      {/* ── 4 Luxury Geometric Corners (Pure SVG Native Coordinates) ── */}
      {/* Top Left */}
      <svg className="oc-corner-svg oc-corner-tl" viewBox="0 0 130 130" xmlns="http://www.w3.org/2000/svg">
        <polygon points="0,0 130,0 0,130" fill="#0a192f" />
        <line x1="0" y1="130" x2="130" y2="0" stroke="#c5a059" strokeWidth="3" />
        <line x1="0" y1="138" x2="138" y2="0" stroke="#c5a059" strokeWidth="1.5" />
        <line x1="0" y1="144" x2="144" y2="0" stroke="#0a192f" strokeWidth="2" />
        <polygon points="0,0 45,0 0,45" fill="#c5a059" opacity="0.4" />
      </svg>

      {/* Top Right */}
      <svg className="oc-corner-svg oc-corner-tr" viewBox="0 0 130 130" xmlns="http://www.w3.org/2000/svg">
        <polygon points="0,0 130,0 130,130" fill="#0a192f" />
        <line x1="0" y1="0" x2="130" y2="130" stroke="#c5a059" strokeWidth="3" />
        <line x1="0" y1="8" x2="122" y2="130" stroke="#c5a059" strokeWidth="1.5" />
        <line x1="0" y1="14" x2="116" y2="130" stroke="#0a192f" strokeWidth="2" />
        <polygon points="85,0 130,0 130,45" fill="#c5a059" opacity="0.4" />
      </svg>

      {/* Bottom Left */}
      <svg className="oc-corner-svg oc-corner-bl" viewBox="0 0 130 130" xmlns="http://www.w3.org/2000/svg">
        <polygon points="0,0 0,130 130,130" fill="#0a192f" />
        <line x1="0" y1="0" x2="130" y2="130" stroke="#c5a059" strokeWidth="3" />
        <line x1="8" y1="0" x2="130" y2="122" stroke="#c5a059" strokeWidth="1.5" />
        <line x1="14" y1="0" x2="130" y2="116" stroke="#0a192f" strokeWidth="2" />
        <polygon points="0,85 0,130 45,130" fill="#c5a059" opacity="0.4" />
      </svg>

      {/* Bottom Right */}
      <svg className="oc-corner-svg oc-corner-br" viewBox="0 0 130 130" xmlns="http://www.w3.org/2000/svg">
        <polygon points="130,0 130,130 0,130" fill="#0a192f" />
        <line x1="130" y1="0" x2="0" y2="130" stroke="#c5a059" strokeWidth="3" />
        <line x1="122" y1="0" x2="0" y2="122" stroke="#c5a059" strokeWidth="1.5" />
        <line x1="116" y1="0" x2="0" y2="116" stroke="#0a192f" strokeWidth="2" />
        <polygon points="85,130 130,130 130,85" fill="#c5a059" opacity="0.4" />
      </svg>

      {/* ── Left Medallion: Laurel Wreath + Crown + Star ── */}
      <div className="oc-medallion-left">
        <svg viewBox="0 0 100 100" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          {/* Gold Crown on Top */}
          <path d="M40,16 L43,23 L50,14 L57,23 L60,16 L58,26 L42,26 Z" fill="#c5a059" stroke="#b08b3e" strokeWidth="0.5" />
          <circle cx="40" cy="15" r="1.5" fill="#c5a059" />
          <circle cx="50" cy="13" r="1.8" fill="#c5a059" />
          <circle cx="60" cy="15" r="1.5" fill="#c5a059" />

          {/* Laurel Wreath Leaves (Left & Right) */}
          <g fill="#c5a059" stroke="#b08b3e" strokeWidth="0.3">
            {/* Left branch leaves */}
            <path d="M26,30 C20,34 22,42 27,40 C28,36 29,32 26,30 Z" />
            <path d="M20,42 C14,46 16,54 21,52 C22,48 23,44 20,42 Z" />
            <path d="M18,56 C12,60 15,68 20,66 C21,62 22,58 18,56 Z" />
            <path d="M22,70 C18,75 22,82 27,80 C27,76 26,72 22,70 Z" />
            <path d="M30,82 C28,87 34,92 39,89 C38,85 36,82 30,82 Z" />
            <path d="M42,90 C42,95 48,97 51,93 C49,90 46,88 42,90 Z" />

            {/* Right branch leaves */}
            <path d="M74,30 C80,34 78,42 73,40 C72,36 71,32 74,30 Z" />
            <path d="M80,42 C86,46 84,54 79,52 C78,48 77,44 80,42 Z" />
            <path d="M82,56 C88,60 85,68 80,66 C79,62 78,58 82,56 Z" />
            <path d="M78,70 C82,75 78,82 73,80 C73,76 74,72 78,70 Z" />
            <path d="M70,82 C72,87 66,92 61,89 C62,85 64,82 70,82 Z" />
            <path d="M58,90 C58,95 52,97 49,93 C51,90 54,88 58,90 Z" />
          </g>

          {/* Star at Bottom */}
          <polygon points="50,88 52,93 57,93 53,96 55,100 50,97 45,100 47,96 43,93 48,93" fill="#c5a059" />

          {/* Center Medallion Disc */}
          <circle cx="50" cy="54" r="23" fill="#c5a059" stroke="#b08b3e" strokeWidth="1" />
          <circle cx="50" cy="54" r="20" fill="#0a192f" />
          <circle cx="50" cy="54" r="18.5" fill="none" stroke="#c5a059" strokeWidth="0.8" strokeDasharray="1.5,1.5" />

          {/* Keyboard Icon Centered */}
          <g fill="#c5a059" transform="translate(38, 45) scale(0.6)">
            <rect x="0" y="0" width="40" height="28" rx="4" fill="#c5a059" />
            <rect x="2" y="2" width="36" height="24" rx="3" fill="#0a192f" />
            {/* Keys */}
            <rect x="5" y="5" width="4" height="4" rx="1" fill="#c5a059" />
            <rect x="11" y="5" width="4" height="4" rx="1" fill="#c5a059" />
            <rect x="17" y="5" width="4" height="4" rx="1" fill="#c5a059" />
            <rect x="23" y="5" width="4" height="4" rx="1" fill="#c5a059" />
            <rect x="29" y="5" width="6" height="4" rx="1" fill="#c5a059" />

            <rect x="5" y="11" width="5" height="4" rx="1" fill="#c5a059" />
            <rect x="12" y="11" width="4" height="4" rx="1" fill="#c5a059" />
            <rect x="18" y="11" width="4" height="4" rx="1" fill="#c5a059" />
            <rect x="24" y="11" width="4" height="4" rx="1" fill="#c5a059" />
            <rect x="30" y="11" width="5" height="4" rx="1" fill="#c5a059" />

            <rect x="5" y="17" width="6" height="4" rx="1" fill="#c5a059" />
            <rect x="13" y="17" width="14" height="4" rx="1" fill="#c5a059" />
            <rect x="29" y="17" width="6" height="4" rx="1" fill="#c5a059" />
          </g>
        </svg>
      </div>

      {/* ── Right Medallion: Gold Rosette Badge + 3 Stars + Ribbon Tails ── */}
      <div className="oc-medallion-right">
        <svg viewBox="0 0 100 120" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          {/* Ribbon Tails */}
          <g fill="#0a192f" stroke="#c5a059" strokeWidth="1">
            {/* Left tail */}
            <polygon points="36,65 24,112 36,102 46,112 44,65" />
            {/* Right tail */}
            <polygon points="64,65 56,112 64,102 76,112 66,65" />
          </g>

          {/* Rosette Scalloped Outer Disc */}
          <g fill="#c5a059" stroke="#b08b3e" strokeWidth="0.8">
            <circle cx="50" cy="46" r="30" />
            {/* 16 scalloped star-burst points */}
            <circle cx="50" cy="16" r="5" />
            <circle cx="61" cy="18" r="5" />
            <circle cx="71" cy="25" r="5" />
            <circle cx="78" cy="35" r="5" />
            <circle cx="80" cy="46" r="5" />
            <circle cx="78" cy="57" r="5" />
            <circle cx="71" cy="67" r="5" />
            <circle cx="61" cy="74" r="5" />
            <circle cx="50" cy="76" r="5" />
            <circle cx="39" cy="74" r="5" />
            <circle cx="29" cy="67" r="5" />
            <circle cx="22" cy="57" r="5" />
            <circle cx="20" cy="46" r="5" />
            <circle cx="22" cy="35" r="5" />
            <circle cx="29" cy="25" r="5" />
            <circle cx="39" cy="18" r="5" />
          </g>

          {/* 3 Gold Stars on Top of Medallion */}
          <polygon points="40,24 41,26 44,26 42,28 43,30 40,29 37,30 38,28 36,26 39,26" fill="#c5a059" />
          <polygon points="50,20 51.5,23 55,23 52,25.5 53.5,29 50,27 46.5,29 48,25.5 45,23 48.5,23" fill="#c5a059" />
          <polygon points="60,24 61,26 64,26 62,28 63,30 60,29 57,30 58,28 56,26 59,26" fill="#c5a059" />

          {/* Navy Center Disc */}
          <circle cx="50" cy="48" r="21" fill="#0a192f" stroke="#c5a059" strokeWidth="1.5" />
          <circle cx="50" cy="48" r="18" fill="none" stroke="#c5a059" strokeWidth="0.8" strokeDasharray="1.5,1.5" />

          {/* Keyboard Icon */}
          <g fill="#c5a059" transform="translate(38, 39) scale(0.6)">
            <rect x="0" y="0" width="40" height="28" rx="4" fill="#c5a059" />
            <rect x="2" y="2" width="36" height="24" rx="3" fill="#0a192f" />
            <rect x="5" y="5" width="4" height="4" rx="1" fill="#c5a059" />
            <rect x="11" y="5" width="4" height="4" rx="1" fill="#c5a059" />
            <rect x="17" y="5" width="4" height="4" rx="1" fill="#c5a059" />
            <rect x="23" y="5" width="4" height="4" rx="1" fill="#c5a059" />
            <rect x="29" y="5" width="6" height="4" rx="1" fill="#c5a059" />
            <rect x="5" y="11" width="5" height="4" rx="1" fill="#c5a059" />
            <rect x="12" y="11" width="4" height="4" rx="1" fill="#c5a059" />
            <rect x="18" y="11" width="4" height="4" rx="1" fill="#c5a059" />
            <rect x="24" y="11" width="4" height="4" rx="1" fill="#c5a059" />
            <rect x="30" y="11" width="5" height="4" rx="1" fill="#c5a059" />
            <rect x="5" y="17" width="6" height="4" rx="1" fill="#c5a059" />
            <rect x="13" y="17" width="14" height="4" rx="1" fill="#c5a059" />
            <rect x="29" y="17" width="6" height="4" rx="1" fill="#c5a059" />
          </g>
        </svg>
      </div>

      {/* ── Main Content Layer ── */}
      <div className="oc-content-layer">
        
        {/* 1. Header (Logo + Brand Title + Subtitle) */}
        <div className="oc-header-block">
          <div className="oc-brand-row">
            {/* Speedometer + Keyboard Vector Logo */}
            <svg className="oc-logo-icon-svg" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">
              {/* Speed Lines */}
              <line x1="2" y1="18" x2="16" y2="18" stroke="#0a192f" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="6" y1="24" x2="18" y2="24" stroke="#0a192f" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="4" y1="30" x2="16" y2="30" stroke="#0a192f" strokeWidth="2.5" strokeLinecap="round" />

              {/* Speedometer Gauge Dial */}
              <path d="M22,32 A16,16 0 1,1 54,32" fill="none" stroke="#0a192f" strokeWidth="3" strokeLinecap="round" />
              <line x1="38" y1="32" x2="48" y2="22" stroke="#c5a059" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="38" cy="32" r="2.5" fill="#0a192f" />

              {/* Keyboard underneath */}
              <rect x="18" y="34" width="38" height="22" rx="3.5" fill="#0a192f" />
              {/* Keyboard Grid Keys */}
              <rect x="21" y="37" width="3.5" height="3" rx="0.5" fill="#c5a059" />
              <rect x="26.5" y="37" width="3.5" height="3" rx="0.5" fill="#c5a059" />
              <rect x="32" y="37" width="3.5" height="3" rx="0.5" fill="#c5a059" />
              <rect x="37.5" y="37" width="3.5" height="3" rx="0.5" fill="#c5a059" />
              <rect x="43" y="37" width="3.5" height="3" rx="0.5" fill="#c5a059" />
              <rect x="48.5" y="37" width="4.5" height="3" rx="0.5" fill="#c5a059" />

              <rect x="21" y="42" width="4.5" height="3" rx="0.5" fill="#c5a059" />
              <rect x="27.5" y="42" width="3.5" height="3" rx="0.5" fill="#c5a059" />
              <rect x="33" y="42" width="3.5" height="3" rx="0.5" fill="#c5a059" />
              <rect x="38.5" y="42" width="3.5" height="3" rx="0.5" fill="#c5a059" />
              <rect x="44" y="42" width="4" height="3" rx="0.5" fill="#c5a059" />
              <rect x="49.5" y="42" width="3.5" height="3" rx="0.5" fill="#c5a059" />

              <rect x="21" y="47" width="5.5" height="3" rx="0.5" fill="#c5a059" />
              <rect x="28.5" y="47" width="17" height="3" rx="0.5" fill="#c5a059" />
              <rect x="47.5" y="47" width="5.5" height="3" rx="0.5" fill="#c5a059" />
            </svg>

            {/* Brand Title: TYPING HUB */}
            <div className="oc-brand-text-wrap">
              <div className="oc-brand-title">
                <span className="oc-brand-typing">TYPING</span>
                <span className="oc-brand-hub">HUB</span>
              </div>
              <div className="oc-brand-tagline">TYPING HUB ASSESSMENT PLATFORM</div>
            </div>
          </div>
        </div>

        {/* 2. Certificate Title */}
        <div className="oc-title-block">
          <h1 className="oc-main-title">
            {certificateType === 'course_completion' ? 'CERTIFICATE OF COURSE COMPLETION' : 'CERTIFICATE OF PROFICIENCY'}
          </h1>
          <div className="oc-subtitle-row">
            <div className="oc-subtitle-line" />
            <span className="oc-subtitle-text">
              {certificateType === 'course_completion' 
                ? '• In Professional Touch Typing & Keyboard Operations Mastery •' 
                : '• In Professional Keyboard Operation & Speed Assessment •'}
            </span>
            <div className="oc-subtitle-line" />
          </div>
        </div>

        {/* 3. Recipient Presentation Block */}
        <div className="oc-recipient-section">
          <div className="oc-presentation-lead">This is proudly certified and presented to</div>
          
          {/* Candidate Name in Alex Brush / Great Vibes Cursive */}
          <h2 className="oc-candidate-name" style={{ fontFamily: "'Alex Brush', 'Great Vibes', cursive !important", minHeight: '52px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{userName || 'Candidate Name'}</h2>
          
          {/* Decorative Divider */}
          <div className="oc-name-flourish-row">
            <div className="oc-name-line" />
            <span className="oc-flourish-diamond">❖</span>
            <div className="oc-name-line" />
          </div>

          {/* Father / Guardian / Husband Relation */}
          <div className="oc-father-relation">
            {formattedRelation}
          </div>

          {/* Verification Statement */}
          <p className="oc-evaluation-desc">
            {certificateType === 'course_completion'
              ? `for successfully completing all ${totalModules} structured milestone modules, mastering QWERTY touch-typing finger discipline, and achieving verified professional speed & accuracy standards.`
              : 'for successfully passing the rigorous typing evaluation and demonstrating professional proficiency in keyboard operations.'}
          </p>
        </div>

        {/* 4. Stats Row (Speed + Accuracy + Modules) */}
        <div className="oc-stats-container">
          {certificateType === 'course_completion' && (
            <>
              {/* Modules Completed Card */}
              <div className="oc-stat-card">
                <svg className="oc-stat-icon-svg" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
                  <path d="M16,4 L30,11 L16,18 L2,11 Z" fill="none" stroke="#0a192f" strokeWidth="2" strokeLinejoin="round" />
                  <path d="M7,14 L7,22 C7,25 11,28 16,28 C21,28 25,25 25,22 L25,14" fill="none" stroke="#0a192f" strokeWidth="2" />
                  <path d="M28,13 L28,24" stroke="#c5a059" strokeWidth="2.5" strokeLinecap="round" />
                  <circle cx="28" cy="25" r="1.5" fill="#c5a059" />
                </svg>
                <div className="oc-stat-info">
                  <span className="oc-stat-label">Modules Completed:</span>
                  <span className="oc-stat-value">{totalModules} / {totalModules}</span>
                </div>
              </div>

              <span className="oc-stats-star-divider">✦</span>
            </>
          )}

          {/* Average Speed Card */}
          <div className="oc-stat-card">
            <svg className="oc-stat-icon-svg" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
              <path d="M6,22 A12,12 0 1,1 26,22" fill="none" stroke="#0a192f" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="16" y1="20" x2="22" y2="12" stroke="#0a192f" strokeWidth="2" strokeLinecap="round" />
              <circle cx="16" cy="20" r="2" fill="#0a192f" />
              <line x1="8" y1="22" x2="10" y2="20" stroke="#0a192f" strokeWidth="1.5" />
              <line x1="16" y1="8" x2="16" y2="11" stroke="#0a192f" strokeWidth="1.5" />
              <line x1="24" y1="22" x2="22" y2="20" stroke="#0a192f" strokeWidth="1.5" />
            </svg>
            <div className="oc-stat-info">
              <span className="oc-stat-label">{certificateType === 'course_completion' ? 'Graduation Speed:' : 'Average Speed:'}</span>
              <span className="oc-stat-value">{typingSpeed || 30} WPM</span>
            </div>
          </div>

          {/* Divider */}
          <span className="oc-stats-star-divider">✦</span>

          {/* Accuracy Card */}
          <div className="oc-stat-card">
            <svg className="oc-stat-icon-svg" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
              <circle cx="16" cy="16" r="12" fill="none" stroke="#0a192f" strokeWidth="2" />
              <circle cx="16" cy="16" r="7.5" fill="none" stroke="#0a192f" strokeWidth="1.5" />
              <circle cx="16" cy="3" fill="#0a192f" />
              {/* Target Crosshairs */}
              <line x1="16" y1="2" x2="16" y2="6" stroke="#0a192f" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="16" y1="26" x2="16" y2="30" stroke="#0a192f" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="2" y1="16" x2="6" y2="16" stroke="#0a192f" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="26" y1="16" x2="30" y2="16" stroke="#0a192f" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <div className="oc-stat-info">
              <span className="oc-stat-label">Overall Accuracy:</span>
              <span className="oc-stat-value">{accuracy || 95}%</span>
            </div>
          </div>
        </div>

        {/* 5. Footer (Left: QR Code + 4 Meta Rows | Right: Handwritten Signature) */}
        <div className="oc-footer-row">
          
          {/* Left Metadata & QR Code */}
          <div className="oc-footer-left">
            <div className="oc-qr-box">
              <QRCodeSVG
                value={verifyUrl}
                size={58}
                level="M"
                includeMargin={false}
              />
            </div>

            <div className="oc-metadata-list">
              {/* Row 1: Certificate ID */}
              <div className="oc-meta-item">
                <span className="oc-meta-icon-badge">🪪</span>
                <span className="oc-meta-label">Certificate ID:</span>
                <span className="oc-meta-val">{certificateId || 'CERT-1784567427934-DGGNOI'}</span>
              </div>

              {/* Row 2: Verification Code */}
              <div className="oc-meta-item">
                <span className="oc-meta-icon-badge">🔒</span>
                <span className="oc-meta-label">Verification Code:</span>
                <span className="oc-meta-val">{verificationCode || 'VC-DDNS766K'}</span>
              </div>

              {/* Row 3: Date of Issue */}
              <div className="oc-meta-item">
                <span className="oc-meta-icon-badge">📅</span>
                <span className="oc-meta-label">Date of Issue:</span>
                <span className="oc-meta-val">{formattedDate}</span>
              </div>

              {/* Row 4: Verify Online Link */}
              <div className="oc-meta-item">
                <span className="oc-meta-icon-badge">🌐</span>
                <span className="oc-meta-label">verify online:</span>
                <span className="oc-meta-link">https://typinghub.in/certificate-verification</span>
              </div>
            </div>
          </div>

          {/* Right Handwritten Signature */}
          <div className="oc-footer-right">
            <span className="oc-signature-hand">Ajay Mehra</span>
            <div className="oc-sig-line" />
            <div className="oc-sig-name">Ajay Mehra</div>
            <div className="oc-sig-role">Authorized Signatory</div>
            <div className="oc-sig-team">Typing Hub Team</div>
          </div>
        </div>

      </div>
    </div>
  );
});

OfficialCertificate.displayName = 'OfficialCertificate';
