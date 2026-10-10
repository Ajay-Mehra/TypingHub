/**
 * 1200x630 result card for sharing (the Open Graph image size, so it previews
 * cleanly in WhatsApp and Telegram). Shows only the candidate's own result:
 * logo, exam name, net WPM, accuracy and date. No user counts or quotes.
 */

export const SHARE_CARD_WIDTH = 1200;
export const SHARE_CARD_HEIGHT = 630;
const LOGO_SRC = '/images/Main_LOGO.webp';
const FONT = "Montserrat, 'Inter', Arial, sans-serif";

export interface ShareCardData {
  testName: string;
  netWpm: number;
  accuracy: number;
  date: Date;
}

const loadLogo = (): Promise<HTMLImageElement | null> =>
  new Promise((resolve) => {
    try {
      const img = new Image();
      const timer = window.setTimeout(() => resolve(null), 3000);
      img.onload = () => { window.clearTimeout(timer); resolve(img); };
      img.onerror = () => { window.clearTimeout(timer); resolve(null); };
      img.src = LOGO_SRC;
    } catch {
      resolve(null);
    }
  });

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

export const formatShareDate = (date: Date) =>
  date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export const drawShareCard = async (data: ShareCardData): Promise<Blob | null> => {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = SHARE_CARD_WIDTH;
  canvas.height = SHARE_CARD_HEIGHT;
  let ctx: CanvasRenderingContext2D | null = null;
  try {
    ctx = canvas.getContext('2d');
  } catch {
    ctx = null;
  }
  if (!ctx) return null;

  try {
    const fonts = (document as any).fonts;
    if (fonts && typeof fonts.load === 'function') {
      await Promise.race([
        Promise.all([fonts.load(`700 40px ${FONT}`), fonts.load(`800 120px ${FONT}`)]),
        new Promise((resolve) => window.setTimeout(resolve, 1500)),
      ]);
    }
  } catch {
    /* Fallback fonts are fine. */
  }
  const logo = await loadLogo();

  // Page and header band in the report modal's navy.
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, SHARE_CARD_WIDTH, SHARE_CARD_HEIGHT);
  const band = ctx.createLinearGradient(0, 0, 0, 132);
  band.addColorStop(0, '#24438f');
  band.addColorStop(1, '#1a3175');
  ctx.fillStyle = band;
  ctx.fillRect(0, 0, SHARE_CARD_WIDTH, 132);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(0, SHARE_CARD_HEIGHT - 10, SHARE_CARD_WIDTH, 10);

  ctx.textBaseline = 'middle';
  let brandX = 64;
  if (logo) {
    const h = 76;
    const w = (logo.naturalWidth || 120) * (h / (logo.naturalHeight || 112));
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    const r = 14;
    const bx = 56; const by = 26; const bw = w + 16; const bh = h + 4;
    ctx.moveTo(bx + r, by);
    ctx.arcTo(bx + bw, by, bx + bw, by + bh, r);
    ctx.arcTo(bx + bw, by + bh, bx, by + bh, r);
    ctx.arcTo(bx, by + bh, bx, by, r);
    ctx.arcTo(bx, by, bx + bw, by, r);
    ctx.closePath();
    ctx.fill();
    ctx.drawImage(logo, 64, 28, w, h);
    brandX = 64 + w + 28;
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 44px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('TypingHub.in', brandX, 66);
  ctx.font = `600 26px ${FONT}`;
  ctx.textAlign = 'right';
  ctx.fillStyle = '#dbe4ff';
  ctx.fillText('Typing Test Result', SHARE_CARD_WIDTH - 64, 66);

  // Exam name, up to two lines.
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#0f172a';
  ctx.font = `800 46px ${FONT}`;
  const nameLines = wrapText(ctx, data.testName || 'Typing Test', SHARE_CARD_WIDTH - 128, 2);
  nameLines.forEach((line, i) => ctx!.fillText(line, 64, 204 + i * 56));

  // Two figures side by side.
  const figTop = nameLines.length > 1 ? 300 : 270;
  const drawFigure = (x: number, value: string, unit: string, label: string, color: string) => {
    ctx!.fillStyle = color;
    ctx!.font = `800 136px ${FONT}`;
    ctx!.fillText(value, x, figTop + 128);
    const valueWidth = ctx!.measureText(value).width;
    ctx!.font = `700 40px ${FONT}`;
    ctx!.fillText(unit, x + valueWidth + 14, figTop + 128);
    ctx!.fillStyle = '#576578';
    ctx!.font = `600 28px ${FONT}`;
    ctx!.fillText(label, x + 4, figTop + 178);
  };
  drawFigure(64, formatNumber(data.netWpm), 'WPM', 'Net speed', '#1e3a8a');
  drawFigure(640, formatNumber(data.accuracy), '%', 'Accuracy', '#15803d');

  ctx.strokeStyle = '#e3e9f2';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(600, figTop + 30);
  ctx.lineTo(600, figTop + 190);
  ctx.stroke();

  ctx.fillStyle = '#576578';
  ctx.font = `600 26px ${FONT}`;
  ctx.fillText(formatShareDate(data.date), 64, SHARE_CARD_HEIGHT - 44);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#1e3a8a';
  ctx.font = `700 26px ${FONT}`;
  ctx.fillText('Practise free at typinghub.in', SHARE_CARD_WIDTH - 64, SHARE_CARD_HEIGHT - 44);

  return new Promise((resolve) => {
    try {
      canvas.toBlob((blob) => resolve(blob), 'image/png');
    } catch {
      resolve(null);
    }
  });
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
