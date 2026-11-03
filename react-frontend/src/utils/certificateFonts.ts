// Certificate-only handwriting font is self-hosted and loaded on demand.
// A slow font response never blocks the page indefinitely; CSS has a fallback.
const FONT_URL = '/fonts/certificate/certificate-fonts.css';
let loading: Promise<void> | undefined;

export function loadCertificateFonts(): Promise<void> {
  if (typeof document === 'undefined') return Promise.resolve();
  if (loading) return loading;

  loading = new Promise(resolve => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = FONT_URL;
    link.dataset.certificateFonts = 'true';
    const finish = () => {
      window.clearTimeout(timeout);
      link.removeEventListener('load', finish);
      link.removeEventListener('error', finish);
      resolve(); // Existing CSS fallback families remain usable offline.
    };
    const timeout = window.setTimeout(finish, 1500);
    link.addEventListener('load', finish);
    link.addEventListener('error', finish);
    document.head.appendChild(link);
  });
  return loading;
}
