/**
 * 1200x630 professional result card for sharing and download.
 * Matches TypingHub's official certificate brand and candidate evaluation sheet.
 * Includes logo, exam name, status badge, hero net speed and accuracy cards,
 * 4 secondary metric cards (gross speed, mistakes, duration, language),
 * and official verification stamp.
 */

export const SHARE_CARD_WIDTH = 1200;
export const SHARE_CARD_HEIGHT = 630;
const LOGO_SRC = '/images/Main_LOGO.webp';
const FONT = "'Montserrat', 'Inter', -apple-system, Arial, sans-serif";

export interface ShareCardData {
  testName: string;
  netWpm: number;
  grossWpm?: number;
  accuracy: number;
  wordAccuracy?: number;
  mistakes?: number;
  durationSeconds?: number;
  isQualified?: boolean;
  verdictLabel?: string;
  language?: 'english' | 'hindi';
  layout?: string;
  date: Date;
}

const loadLogo = (): Promise<HTMLImageElement | null> =>
  new Promise((resolve) => {
    try {
      if (typeof Image === 'undefined') {
        resolve(null);
        return;
      }
      const img = new Image();
      const timer = window.setTimeout(() => resolve(null), 2500);
      img.onload = () => { window.clearTimeout(timer); resolve(img); };
      img.onerror = () => { window.clearTimeout(timer); resolve(null); };
      img.src = LOGO_SRC;
    } catch {
      resolve(null);
    }
  });

/** Helper to draw rounded rectangles on HTML5 Canvas */
const drawRoundedRect = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fillColor?: string | CanvasGradient,
  strokeColor?: string,
  strokeWidth: number = 1
) => {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  if (fillColor) {
    ctx.fillStyle = fillColor;
    ctx.fill();
  }
  if (strokeColor && strokeWidth > 0) {
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = strokeWidth;
    ctx.stroke();
  }
  ctx.restore();
};

/** Splits text into at most `maxLines` lines that fit `maxWidth`. */
const wrapText = (ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number) => {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width <= maxWidth || !line) {
      line = next;
    } else {
      lines.push(line);
      line = word;
      if (lines.length === maxLines) break;
    }
  }
  if (lines.length < maxLines && line) lines.push(line);
  if (lines.length === maxLines && words.join(' ') !== lines.join(' ')) {
    let last = lines[maxLines - 1];
    while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) last = last.slice(0, -1);
    lines[maxLines - 1] = `${last.trimEnd()}…`;
  }
  return lines;
};

const formatNumber = (value: number) => {
  const n = Number(value) || 0;
  return Number.isInteger(n) ? String(n) : n.toFixed(1).replace(/\.0$/, '');
};

const formatDuration = (seconds: number) => {
  const s = Math.round(seconds || 0);
  if (s >= 60) {
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return rem > 0 ? `${m}m ${rem}s` : `${m} min`;
  }
  return `${s}s`;
};

export const formatShareDate = (date: Date) =>
  date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export const drawShareCardCanvas = async (data: ShareCardData): Promise<HTMLCanvasElement | null> => {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = SHARE_CARD_WIDTH;
  canvas.height = SHARE_CARD_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  try {
    const fonts = (document as any).fonts;
    if (fonts && typeof fonts.load === 'function') {
      await Promise.race([
        Promise.all([
          fonts.load(`700 14px ${FONT}`),
          fonts.load(`800 28px ${FONT}`),
          fonts.load(`900 80px ${FONT}`)
        ]),
        new Promise((resolve) => window.setTimeout(resolve, 1200)),
      ]);
    }
  } catch {
    /* Fallback fonts are fine. */
  }

  const logo = await loadLogo();

  // 1. Base canvas background: Clean off-white luxury gradient
  const bg = ctx.createLinearGradient(0, 0, SHARE_CARD_WIDTH, SHARE_CARD_HEIGHT);
  bg.addColorStop(0, '#f8fafc');
  bg.addColorStop(0.5, '#ffffff');
  bg.addColorStop(1, '#f1f5f9');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, SHARE_CARD_WIDTH, SHARE_CARD_HEIGHT);

  // 2. Double border frame matching OfficialCertificate
  // Outer navy border
  drawRoundedRect(ctx, 16, 16, SHARE_CARD_WIDTH - 32, SHARE_CARD_HEIGHT - 32, 16, undefined, '#1e3a8a', 2);
  // Inner gold border
  drawRoundedRect(ctx, 22, 22, SHARE_CARD_WIDTH - 44, SHARE_CARD_HEIGHT - 44, 12, undefined, 'rgba(217, 119, 6, 0.45)', 1.5);

  // Top header ribbon: Deep navy to vibrant royal blue
  const topRibbon = ctx.createLinearGradient(22, 22, SHARE_CARD_WIDTH - 44, 22);
  topRibbon.addColorStop(0, '#0f172a');
  topRibbon.addColorStop(0.5, '#1e3a8a');
  topRibbon.addColorStop(1, '#2563eb');
  ctx.fillStyle = topRibbon;
  ctx.beginPath();
  ctx.rect(22, 22, SHARE_CARD_WIDTH - 44, 6);
  ctx.fill();

  // 3. Header row: Brand & Official Scorecard Pill
  const headerY = 38;
  let brandX = 42;

  // Logo badge
  if (logo) {
    const logoSize = 48;
    drawRoundedRect(ctx, 42, headerY, logoSize, logoSize, 24, '#ffffff', '#e2e8f0', 1);
    ctx.save();
    ctx.beginPath();
    ctx.arc(42 + logoSize / 2, headerY + logoSize / 2, logoSize / 2 - 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(logo, 42 + 2, headerY + 2, logoSize - 4, logoSize - 4);
    ctx.restore();
    brandX = 42 + logoSize + 14;
  }

  // Wordmark: Typing (Navy) + Hub (Blue) + .in (Gold)
  ctx.textBaseline = 'alphabetic';
  ctx.font = `800 26px ${FONT}`;
  ctx.fillStyle = '#0f172a';
  ctx.fillText('Typing', brandX, headerY + 28);
  const typingW = ctx.measureText('Typing').width;

  ctx.fillStyle = '#2563eb';
  ctx.fillText('Hub', brandX + typingW, headerY + 28);
  const hubW = ctx.measureText('Hub').width;

  ctx.fillStyle = '#d97706';
  ctx.fillText('.in', brandX + typingW + hubW, headerY + 28);

  // Platform tagline
  ctx.font = `600 11.5px ${FONT}`;
  ctx.fillStyle = '#64748b';
  ctx.fillText('Government & Mock Typing Examination Simulator', brandX, headerY + 45);

  // Top Right: Official Candidate Scorecard Pill
  const pillText = '★ OFFICIAL CANDIDATE SCORECARD';
  ctx.font = `700 11.5px ${FONT}`;
  const pillTextW = ctx.measureText(pillText).width;
  const pillW = pillTextW + 28;
  const pillH = 30;
  const pillX = SHARE_CARD_WIDTH - 42 - pillW;
  const pillY = headerY + 9;
  drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 15, '#eff6ff', '#bfdbfe', 1);
  ctx.fillStyle = '#1d4ed8';
  ctx.fillText(pillText, pillX + 14, pillY + 19);

  // 4. Exam Name & Qualification Status Row
  const sepY1 = 102;
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(42, sepY1);
  ctx.lineTo(SHARE_CARD_WIDTH - 42, sepY1);
  ctx.stroke();

  // Left: Exam Sub-label & Title
  ctx.font = `700 11px ${FONT}`;
  ctx.fillStyle = '#64748b';
  ctx.fillText('EXAMINATION / TEST NAME', 42, sepY1 + 22);

  ctx.font = `800 25px ${FONT}`;
  ctx.fillStyle = '#0f172a';
  const nameLines = wrapText(ctx, data.testName || 'Typing Examination', 680, 1);
  ctx.fillText(nameLines[0] || 'Typing Examination', 42, sepY1 + 52);

  // Right: Verdict / Status Pill
  const isQual = !!data.isQualified;
  const statusLabel = isQual
    ? '✓ QUALIFIED'
    : (data.verdictLabel ? `● ${data.verdictLabel.toUpperCase()}` : '● PRACTICE EVALUATION');
  ctx.font = `800 13px ${FONT}`;
  const statusTextW = ctx.measureText(statusLabel).width;
  const statusW = statusTextW + 26;
  const statusH = 34;
  const statusX = SHARE_CARD_WIDTH - 42 - statusW;
  const statusY = sepY1 + 23;

  if (isQual) {
    drawRoundedRect(ctx, statusX, statusY, statusW, statusH, 8, '#f0fdf4', '#86efac', 1.5);
    ctx.fillStyle = '#15803d';
  } else {
    drawRoundedRect(ctx, statusX, statusY, statusW, statusH, 8, '#eff6ff', '#bfdbfe', 1.5);
    ctx.fillStyle = '#1d4ed8';
  }
  ctx.fillText(statusLabel, statusX + 13, statusY + 22);

  // 5. Hero Metric Cards (2 Big Cards: Net Speed & Accuracy)
  const heroY = 175;
  const heroH = 168;
  const heroW = 548;

  // Card 1: Net Speed (Blue theme)
  const hero1X = 42;
  const netGrad = ctx.createLinearGradient(hero1X, heroY, hero1X, heroY + heroH);
  netGrad.addColorStop(0, '#f0f7ff');
  netGrad.addColorStop(1, '#ffffff');
  drawRoundedRect(ctx, hero1X, heroY, heroW, heroH, 14, netGrad, '#bfdbfe', 1.5);

  // Card 1 Header Pill
  drawRoundedRect(ctx, hero1X + 16, heroY + 14, 185, 24, 6, '#dbeafe', '#bfdbfe', 1);
  ctx.font = `700 10.5px ${FONT}`;
  ctx.fillStyle = '#1e40af';
  ctx.fillText('NET SPEED (QUALIFYING)', hero1X + 26, heroY + 30);

  // Card 1 Big Number & Unit
  ctx.font = `900 78px ${FONT}`;
  ctx.fillStyle = '#1e3a8a';
  const speedVal = formatNumber(data.netWpm);
  ctx.fillText(speedVal, hero1X + 18, heroY + 115);
  const speedValW = ctx.measureText(speedVal).width;

  ctx.font = `800 28px ${FONT}`;
  ctx.fillStyle = '#2563eb';
  ctx.fillText('WPM', hero1X + 18 + speedValW + 10, heroY + 115);

  // Card 1 Footnote
  ctx.font = `600 11.5px ${FONT}`;
  ctx.fillStyle = '#64748b';
  ctx.fillText('Calculated with standard exam error penalty rules', hero1X + 20, heroY + 148);

  // Card 2: Accuracy (Green theme)
  const hero2X = 610;
  const accGrad = ctx.createLinearGradient(hero2X, heroY, hero2X, heroY + heroH);
  accGrad.addColorStop(0, '#f0fdf4');
  accGrad.addColorStop(1, '#ffffff');
  drawRoundedRect(ctx, hero2X, heroY, heroW, heroH, 14, accGrad, '#bbf7d0', 1.5);

  // Card 2 Header Pill
  drawRoundedRect(ctx, hero2X + 16, heroY + 14, 175, 24, 6, '#dcfce7', '#bbf7d0', 1);
  ctx.font = `700 10.5px ${FONT}`;
  ctx.fillStyle = '#15803d';
  ctx.fillText('ACCURACY (PRECISION)', hero2X + 26, heroY + 30);

  // Card 2 Big Number & Unit
  ctx.font = `900 78px ${FONT}`;
  ctx.fillStyle = '#15803d';
  const accVal = formatNumber(data.accuracy);
  ctx.fillText(accVal, hero2X + 18, heroY + 115);
  const accValW = ctx.measureText(accVal).width;

  ctx.font = `800 32px ${FONT}`;
  ctx.fillStyle = '#16a34a';
  ctx.fillText('%', hero2X + 18 + accValW + 8, heroY + 115);

  // Card 2 Footnote
  ctx.font = `600 11.5px ${FONT}`;
  ctx.fillStyle = '#64748b';
  ctx.fillText('Character accuracy across entire typed passage', hero2X + 20, heroY + 148);

  // 6. Secondary 4-Stat Grid (Gross Speed, Mistakes, Time, Language)
  const gridY = 360;
  const gridH = 108;
  const gridGap = 16;
  const cardW = (SHARE_CARD_WIDTH - 84 - 3 * gridGap) / 4; // ~266px

  const statItems = [
    {
      label: 'GROSS SPEED',
      value: `${formatNumber(data.grossWpm || data.netWpm)} WPM`,
      sub: 'Raw speed before penalties',
      valColor: '#0f172a',
    },
    {
      label: 'TOTAL MISTAKES',
      value: `${data.mistakes ?? 0}`,
      sub: (data.mistakes ?? 0) === 0 ? 'Zero typing errors' : 'Full & half mistake count',
      valColor: (data.mistakes ?? 0) > 0 ? '#dc2626' : '#15803d',
    },
    {
      label: 'DURATION',
      value: formatDuration(data.durationSeconds || 0),
      sub: 'Total time elapsed',
      valColor: '#0f172a',
    },
    {
      label: 'LANGUAGE & MODE',
      value: data.language === 'hindi' ? 'Hindi Typing' : 'English Typing',
      sub: data.layout ? data.layout.toUpperCase() : 'Standard Examination',
      valColor: '#0f172a',
    },
  ];

  for (let i = 0; i < statItems.length; i++) {
    const item = statItems[i];
    const cardX = 42 + i * (cardW + gridGap);
    drawRoundedRect(ctx, cardX, gridY, cardW, gridH, 10, '#ffffff', '#e2e8f0', 1);

    ctx.font = `700 10.5px ${FONT}`;
    ctx.fillStyle = '#64748b';
    ctx.fillText(item.label, cardX + 14, gridY + 26);

    ctx.font = `800 23px ${FONT}`;
    ctx.fillStyle = item.valColor;
    ctx.fillText(item.value, cardX + 14, gridY + 62);

    ctx.font = `500 11px ${FONT}`;
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(item.sub, cardX + 14, gridY + 88);
  }

  // 7. Footer: Security Seal, Date, Verification & CTA
  const footerSepY = 486;
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(42, footerSepY);
  ctx.lineTo(SHARE_CARD_WIDTH - 42, footerSepY);
  ctx.stroke();

  // Left: Verification & Date
  ctx.font = `700 12px ${FONT}`;
  ctx.fillStyle = '#334155';
  ctx.fillText('🛡️ Verified by TypingHub Forensic Evaluation Engine', 42, footerSepY + 30);

  ctx.font = `500 12px ${FONT}`;
  ctx.fillStyle = '#64748b';
  ctx.fillText(`Test Date: ${formatShareDate(data.date)} • Authenticated Simulation`, 42, footerSepY + 52);

  // Right: Practice CTA & URL
  ctx.font = `800 17px ${FONT}`;
  ctx.fillStyle = '#1e3a8a';
  const cta = 'Practise free at typinghub.in →';
  const ctaW = ctx.measureText(cta).width;
  ctx.fillText(cta, SHARE_CARD_WIDTH - 42 - ctaW, footerSepY + 30);

  ctx.font = `600 11px ${FONT}`;
  ctx.fillStyle = '#94a3b8';
  const ctaSub = 'India’s Dedicated Exam Typing Practice Platform';
  const ctaSubW = ctx.measureText(ctaSub).width;
  ctx.fillText(ctaSub, SHARE_CARD_WIDTH - 42 - ctaSubW, footerSepY + 50);

  // 8. Bottom Gold Ribbon
  ctx.fillStyle = '#d97706';
  ctx.beginPath();
  ctx.rect(22, SHARE_CARD_HEIGHT - 28, SHARE_CARD_WIDTH - 44, 6);
  ctx.fill();

  return canvas;
};

export const drawShareCard = async (data: ShareCardData): Promise<Blob | null> => {
  const canvas = await drawShareCardCanvas(data);
  if (!canvas) return null;
  return new Promise((resolve) => {
    try {
      canvas.toBlob((blob) => resolve(blob), 'image/png');
    } catch {
      resolve(null);
    }
  });
};

/**
 * Downloads the evaluated scorecard directly as a crisp, print-ready A4 PDF.
 */
export const downloadReportPdf = async (
  data: ShareCardData,
  filename = 'TypingHub-Evaluation-Scorecard'
): Promise<boolean> => {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = await drawShareCardCanvas(data);
    if (!canvas) return false;

    const { jsPDF } = await import('jspdf');
    const imgData = canvas.toDataURL('image/png', 1.0);
    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    // A4 Landscape dimensions: 297mm x 210mm
    // Canvas aspect ratio: 1200 x 630 = 1.904
    // We fit width to 280mm, height = 280 / (1200 / 630) = 147mm
    const pdfWidth = 280;
    const pdfHeight = (canvas.height / canvas.width) * pdfWidth;
    const x = (297 - pdfWidth) / 2;
    const y = (210 - pdfHeight) / 2;

    pdf.addImage(imgData, 'PNG', x, y, pdfWidth, pdfHeight, undefined, 'FAST');
    pdf.save(`${filename}.pdf`);
    return true;
  } catch (err) {
    console.error('Failed to generate PDF:', err);
    return false;
  }
};

/** True where the Web Share API can share an image file. */
export const canShareImage = (): boolean => {
  try {
    const nav = navigator as Navigator & { canShare?: (data: ShareData) => boolean };
    if (typeof nav.share !== 'function' || typeof nav.canShare !== 'function') return false;
    const probe = new File([new Blob([''], { type: 'image/png' })], 'result.png', { type: 'image/png' });
    return nav.canShare({ files: [probe] });
  } catch {
    return false;
  }
};

export const downloadBlob = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
};
