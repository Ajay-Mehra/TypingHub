/**
 * Comprehensive A4 Candidate Evaluation Report PDF generator.
 * Produces an authentic, official government-style typing skill examination
 * marksheet and forensic evaluation sheet.
 */

import { ForensicReport } from '../typing/alignmentTypes';
import { ParagraphReviewResult } from './paragraphReview';

export interface FullReportPdfOptions {
  report: ForensicReport;
  testName: string;
  language?: 'english' | 'hindi';
  layout?: string;
  typedText?: string;
  passageText?: string;
  reviewData?: ParagraphReviewResult | null;
  date?: Date;
}

const formatDuration = (seconds: number) => {
  const s = Math.round(seconds || 0);
  if (s >= 60) {
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return rem > 0 ? `${m}m ${rem}s` : `${m} min`;
  }
  return `${s}s`;
};

const formatLongDate = (d: Date) =>
  d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

export const downloadFullReportPdf = async (options: FullReportPdfOptions): Promise<boolean> => {
  if (typeof document === 'undefined') return false;
  try {
    const { jsPDF } = await import('jspdf');
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    const { report, testName, language = 'english', layout, typedText = '', date = new Date() } = options;
    const { summary, errorBreakdown, errorLog } = report;

    const pageWidth = 210;
    const pageHeight = 297;
    const margin = 14;
    const contentW = pageWidth - margin * 2; // 182mm

    // --- Helper drawing functions ---
    const drawBox = (
      x: number,
      y: number,
      w: number,
      h: number,
      fillColor?: [number, number, number],
      borderColor?: [number, number, number],
      radius: number = 2
    ) => {
      pdf.saveGraphicsState();
      if (fillColor) {
        pdf.setFillColor(fillColor[0], fillColor[1], fillColor[2]);
      }
      if (borderColor) {
        pdf.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
        pdf.setLineWidth(0.3);
      }
      const style = fillColor && borderColor ? 'FD' : fillColor ? 'F' : 'S';
      pdf.roundedRect(x, y, w, h, radius, radius, style);
      pdf.restoreGraphicsState();
    };

    // ==========================================
    // 1. HEADER BANNER
    // ==========================================
    const headY = 12;
    const headH = 22;
    // Deep navy banner
    drawBox(margin, headY, contentW, headH, [26, 54, 93], [15, 23, 42], 3);

    // Gold top accent
    pdf.setFillColor(217, 119, 6);
    pdf.rect(margin + 3, headY, contentW - 6, 1.2, 'F');

    // Brand & Title
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(13);
    pdf.setTextColor(255, 255, 255);
    pdf.text('TYPINGHUB.IN', margin + 6, headY + 9);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    pdf.setTextColor(251, 191, 36);
    pdf.text('• CANDIDATE SKILL EXAMINATION REPORT', margin + 45, headY + 9);

    pdf.setFontSize(8);
    pdf.setTextColor(203, 213, 225);
    pdf.text('Official Evaluation Standard Simulator for Government & Speed Tests', margin + 6, headY + 16.5);

    // Right: Date & Verified Stamp
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8.5);
    pdf.setTextColor(255, 255, 255);
    pdf.text(`Date: ${formatLongDate(date)}`, margin + contentW - 6, headY + 9, { align: 'right' });

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7.5);
    pdf.setTextColor(147, 197, 253);
    pdf.text('VERIFIED FORENSIC EVALUATION', margin + contentW - 6, headY + 16.5, { align: 'right' });

    // ==========================================
    // 2. EXAM INFO & QUALIFICATION STATUS BAR
    // ==========================================
    const examY = 38;
    const examH = 20;
    drawBox(margin, examY, contentW, examH, [255, 255, 255], [203, 213, 225], 2.5);

    // Exam Name
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(13);
    pdf.setTextColor(15, 23, 42);
    const displayTestName = language === 'hindi' ? `${testName} (Hindi)` : testName;
    pdf.text(displayTestName, margin + 5, examY + 8);

    // Meta subtext
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(100, 116, 139);
    const metaStr = `Language: ${language.toUpperCase()}  |  Layout: ${layout ? layout.toUpperCase() : 'STANDARD'}  |  Duration: ${formatDuration(summary.durationSeconds)}`;
    pdf.text(metaStr, margin + 5, examY + 15);

    // Status Pill on Right
    const isQual = !!summary.isQualified;
    const statusW = 56;
    const statusH = 12;
    const statusX = margin + contentW - statusW - 5;
    const statusY = examY + 4;

    if (isQual) {
      drawBox(statusX, statusY, statusW, statusH, [240, 253, 244], [134, 239, 172], 2);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(9.5);
      pdf.setTextColor(21, 128, 61);
      pdf.text('QUALIFIED ✓', statusX + statusW / 2, statusY + 7.5, { align: 'center' });
    } else {
      drawBox(statusX, statusY, statusW, statusH, [239, 246, 255], [191, 219, 254], 2);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(8);
      pdf.setTextColor(29, 78, 216);
      pdf.text('PRACTICE EVALUATION', statusX + statusW / 2, statusY + 7.5, { align: 'center' });
    }

    // ==========================================
    // 3. SECTION: PERFORMANCE SUMMARY TABLE
    // ==========================================
    const sec1Y = 63;
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9.5);
    pdf.setTextColor(26, 54, 93);
    pdf.text('1. CANDIDATE PERFORMANCE SUMMARY', margin, sec1Y);

    const cardGap = 2.5;
    const cardW = (contentW - cardGap * 4) / 5; // ~34.4mm
    const cardH = 15;
    const grid1Y = sec1Y + 3;

    // Row 1
    const row1 = [
      { label: 'NET SPEED (WPM)', val: `${summary.netWpm}`, unit: 'WPM', fill: [239, 246, 255] as [number, number, number], stroke: [191, 219, 254] as [number, number, number], valCol: [30, 58, 138] },
      { label: 'GROSS SPEED', val: `${summary.grossWpm}`, unit: 'WPM', fill: [255, 255, 255] as [number, number, number], stroke: [226, 232, 240] as [number, number, number], valCol: [15, 23, 42] },
      { label: 'ACCURACY', val: `${summary.characterAccuracy}`, unit: '%', fill: [240, 253, 244] as [number, number, number], stroke: [187, 247, 208] as [number, number, number], valCol: [21, 128, 61] },
      { label: 'WORD ACCURACY', val: `${summary.wordAccuracy}`, unit: '%', fill: [255, 255, 255] as [number, number, number], stroke: [226, 232, 240] as [number, number, number], valCol: [15, 23, 42] },
      { label: 'TOTAL MISTAKES', val: `${summary.totalMistakes}`, unit: 'Errors', fill: [255, 255, 255] as [number, number, number], stroke: summary.totalMistakes > 0 ? [254, 202, 202] as [number, number, number] : [226, 232, 240] as [number, number, number], valCol: summary.totalMistakes > 0 ? [220, 38, 38] : [21, 128, 61] },
    ];

    row1.forEach((item, i) => {
      const cx = margin + i * (cardW + cardGap);
      drawBox(cx, grid1Y, cardW, cardH, item.fill, item.stroke, 2);

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(6.2);
      pdf.setTextColor(100, 116, 139);
      pdf.text(item.label, cx + 3, grid1Y + 4.5);

      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(12);
      pdf.setTextColor(item.valCol[0], item.valCol[1], item.valCol[2]);
      pdf.text(item.val, cx + 3, grid1Y + 11.5);

      pdf.setFontSize(7);
      pdf.text(item.unit, cx + cardW - 3, grid1Y + 11.5, { align: 'right' });
    });

    // Row 2
    const grid2Y = grid1Y + cardH + 2.5;
    const row2 = [
      { label: 'FULL MISTAKES (1.0)', val: `${summary.fullMistakes || 0}` },
      { label: 'HALF MISTAKES (0.5)', val: `${summary.halfMistakes || 0}` },
      { label: 'BACKSPACES USED', val: `${summary.backspaces || 0}` },
      { label: 'TEST DURATION', val: formatDuration(summary.durationSeconds) },
      { label: 'TYPED CHARACTERS', val: `${summary.totalTypedChars || 0}` },
    ];

    row2.forEach((item, i) => {
      const cx = margin + i * (cardW + cardGap);
      drawBox(cx, grid2Y, cardW, cardH, [255, 255, 255], [226, 232, 240], 2);

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(6.2);
      pdf.setTextColor(100, 116, 139);
      pdf.text(item.label, cx + 3, grid2Y + 4.5);

      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(10);
      pdf.setTextColor(15, 23, 42);
      pdf.text(item.val, cx + 3, grid2Y + 11.5);
    });

    // ==========================================
    // 4. SECTION: QUALIFICATION CRITERIA EVALUATION
    // ==========================================
    const sec2Y = grid2Y + cardH + 7;
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9.5);
    pdf.setTextColor(26, 54, 93);
    pdf.text('2. QUALIFICATION CRITERIA & ASSESSMENT TARGETS', margin, sec2Y);

    const critW = (contentW - cardGap * 3) / 4; // ~43.6mm
    const critH = 13.5;
    const critY = sec2Y + 3;

    const rawCriteria = report.evaluation?.criteria;
    const criteriaList = rawCriteria && rawCriteria.length > 0
      ? rawCriteria.slice(0, 4).map((c) => ({
          label: c.label,
          val: c.achieved,
          pass: c.met,
        }))
      : [
          {
            label: 'Speed Cut-off',
            val: `${summary.netWpm} WPM`,
            pass: summary.isQualified,
          },
          {
            label: 'Accuracy Target',
            val: `${summary.characterAccuracy}%`,
            pass: summary.characterAccuracy >= 85,
          },
          {
            label: 'Word Accuracy',
            val: `${summary.wordAccuracy}%`,
            pass: summary.wordAccuracy >= 80,
          },
          {
            label: 'Time Elapsed',
            val: formatDuration(summary.durationSeconds),
            pass: true,
          },
        ];

    criteriaList.forEach((c, i) => {
      const cx = margin + i * (critW + cardGap);
      drawBox(cx, critY, critW, critH, [255, 255, 255], c.pass ? [201, 228, 210] : [241, 208, 213], 2);

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(6.5);
      pdf.setTextColor(100, 116, 139);
      pdf.text(c.label, cx + 3, critY + 4.5);

      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(9);
      pdf.setTextColor(c.pass ? 21 : 185, c.pass ? 128 : 28, c.pass ? 61 : 28);
      pdf.text(c.val, cx + 3, critY + 10.5);
    });

    // ==========================================
    // 5. SECTION: ERROR CLASSIFICATION BREAKDOWN
    // ==========================================
    const sec3Y = critY + critH + 7;
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9.5);
    pdf.setTextColor(26, 54, 93);
    pdf.text('3. DETAILED ERROR CLASSIFICATION BREAKDOWN', margin, sec3Y);

    const errW = (contentW - cardGap * 5) / 6; // ~28.2mm
    const errH = 13;
    const errY = sec3Y + 3;

    const errorItems = [
      { label: 'Missing Chars', val: `${errorBreakdown.missingChars || 0}` },
      { label: 'Extra Chars', val: `${errorBreakdown.extraChars || 0}` },
      { label: 'Wrong Words', val: `${errorBreakdown.wrongWords || 0}` },
      { label: 'Missing Words', val: `${errorBreakdown.missingWords || 0}` },
      { label: 'Extra Words', val: `${errorBreakdown.extraWords || 0}` },
      { label: 'Capitalization', val: `${errorBreakdown.capitalizationErrors || 0}` },
    ];

    errorItems.forEach((item, i) => {
      const cx = margin + i * (errW + cardGap);
      drawBox(cx, errY, errW, errH, [255, 255, 255], [226, 232, 240], 2);

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(6.2);
      pdf.setTextColor(100, 116, 139);
      pdf.text(item.label, cx + 2.5, errY + 4.2);

      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(9.5);
      const valNum = Number(item.val) || 0;
      pdf.setTextColor(valNum > 0 ? 220 : 15, valNum > 0 ? 38 : 23, valNum > 0 ? 38 : 42);
      pdf.text(item.val, cx + 2.5, errY + 10);
    });

    // ==========================================
    // 6. SECTION: TYPED PASSAGE & MISTAKE ANALYSIS
    // ==========================================
    const sec4Y = errY + errH + 7;
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9.5);
    pdf.setTextColor(26, 54, 93);
    pdf.text('4. CANDIDATE TYPED PASSAGE & FORENSIC LOG', margin, sec4Y);

    const passBoxY = sec4Y + 3;
    const passBoxH = 48;
    drawBox(margin, passBoxY, contentW, passBoxH, [248, 250, 252], [226, 232, 240], 2.5);

    // Box Header
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7.5);
    pdf.setTextColor(71, 85, 105);
    pdf.text('Typed Passage Text:', margin + 4, passBoxY + 5.5);

    // Passage text content
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7.5);
    pdf.setTextColor(15, 23, 42);
    const cleanTyped = typedText.trim() || 'No text recorded in this attempt.';
    const wrappedLines = pdf.splitTextToSize(cleanTyped, contentW - 8);
    const displayLines = wrappedLines.slice(0, 6);
    displayLines.forEach((line: string, idx: number) => {
      pdf.text(line, margin + 4, passBoxY + 10 + idx * 4.2);
    });

    // Forensic Error Excerpts line inside or below box
    const logHeadY = passBoxY + 34;
    pdf.setDrawColor(226, 232, 240);
    pdf.line(margin + 4, logHeadY, margin + contentW - 4, logHeadY);

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7);
    pdf.setTextColor(100, 116, 139);
    pdf.text('Forensic Error Events Sample:', margin + 4, logHeadY + 4);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7);
    pdf.setTextColor(185, 28, 28);
    if (errorLog && errorLog.length > 0) {
      const topErrors = errorLog.slice(0, 3);
      const errStr = topErrors
        .map((e) => `[Pos ${e.position}] Expected: "${e.expected}" → Typed: "${e.typed}" (${e.errorType})`)
        .join('   |   ');
      pdf.text(errStr, margin + 4, logHeadY + 8.5);
    } else {
      pdf.setTextColor(21, 128, 61);
      pdf.text('Zero typing errors recorded across completed passage!', margin + 4, logHeadY + 8.5);
    }

    // ==========================================
    // 7. FOOTER & AUTHENTICATION SEAL
    // ==========================================
    const footY = pageHeight - 16;
    pdf.setDrawColor(203, 213, 225);
    pdf.setLineWidth(0.3);
    pdf.line(margin, footY, margin + contentW, footY);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7.5);
    pdf.setTextColor(100, 116, 139);
    pdf.text('🛡️ Generated by TypingHub Forensic Evaluation Engine • Official Government Typing Exam Simulator', margin, footY + 4.5);

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8);
    pdf.setTextColor(30, 58, 138);
    pdf.text('Practise free at https://typinghub.in', margin + contentW, footY + 4.5, { align: 'right' });

    // Bottom gold strip
    pdf.setFillColor(217, 119, 6);
    pdf.rect(margin, pageHeight - 8, contentW, 1, 'F');

    // Save PDF
    const cleanFileName = (testName || 'TypingHub')
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .replace(/_+/g, '_');
    pdf.save(`TypingHub_${cleanFileName}_Evaluation_Report.pdf`);
    return true;
  } catch (err) {
    console.error('Failed to generate full evaluation report PDF:', err);
    return false;
  }
};
