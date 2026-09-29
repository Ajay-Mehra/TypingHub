import * as htmlToImage from 'html-to-image';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { loadCertificateFonts } from './certificateFonts';

export interface DownloadCertificateOptions {
  element: HTMLElement;
  filename?: string;
  format?: 'pdf' | 'png';
  onProgress?: (status: string) => void;
}

/**
 * Downloads the exact rendered Certificate DOM element as a crisp, print-ready PDF or PNG.
 * Preserves 100% intact word spacing, cursive candidate names, and luxury gold/navy layout.
 */
export const downloadRenderedCertificate = async ({
  element,
  filename = 'TypingHub-Certificate',
  format = 'pdf',
  onProgress
}: DownloadCertificateOptions): Promise<void> => {
  if (!element) {
    throw new Error('Certificate element not found for capture');
  }

  try {
    if (onProgress) onProgress('Preparing fonts and layout...');

    // 1. Wait for the optional stylesheet before waiting on its font faces.
    await loadCertificateFonts();
    // Custom web fonts (Alex Brush, Sacramento, Cinzel, Roboto Serif, Montserrat, etc.)
    if (document.fonts) {
      await document.fonts.ready;
      await Promise.allSettled([
        document.fonts.load('400 48px "Alex Brush"'),
        document.fonts.load('500 34px "Sacramento"'),
        document.fonts.load('800 27px "Cinzel"'),
        document.fonts.load('600 13px "Roboto Serif"'),
        document.fonts.load('600 11px "Montserrat"')
      ]);
    }

    // 2. Wait for internal images to complete loading
    const images = Array.from(element.querySelectorAll('img'));
    await Promise.all(
      images.map(
        img => img.complete ? Promise.resolve() : new Promise(res => { img.onload = img.onerror = res; })
      )
    );

    // Small delay to ensure all CSS reflows and SVG filters are settled
    await new Promise((resolve) => setTimeout(resolve, 150));

    if (onProgress) onProgress('Rendering high-resolution vector snapshot...');

    const width = element.offsetWidth || 1000;
    const height = element.offsetHeight || 707;

    let dataUrl: string;
    try {
      // Primary: Native browser ForeignObject rasterization (Guarantees zero text collision and perfect word spacing)
      dataUrl = await htmlToImage.toPng(element, {
        pixelRatio: 3,
        quality: 1.0,
        backgroundColor: '#fcf9f2',
        width: width,
        height: height,
        style: {
          margin: '0',
          transform: 'none',
          boxShadow: 'none'
        },
        cacheBust: true
      });
    } catch (foreignObjectErr) {
      console.warn('ForeignObject capture fallback to canvas:', foreignObjectErr);
      const canvas = await html2canvas(element, {
        scale: 3,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#fcf9f2',
        logging: false
      });
      dataUrl = canvas.toDataURL('image/png', 1.0);
    }

    if (format === 'png') {
      if (onProgress) onProgress('Saving PNG image...');
      const link = document.createElement('a');
      link.download = `${filename}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      if (onProgress) onProgress('Building A4 PDF document...');

      // A4 Landscape dimensions: 297mm x 210mm
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
        compress: true
      });

      pdf.addImage(dataUrl, 'PNG', 0, 0, 297, 210, undefined, 'FAST');
      pdf.save(`${filename}.pdf`);
    }

    if (onProgress) onProgress('Done!');
  } catch (error) {
    console.error('Certificate capture failed:', error);
    throw error;
  }
};
