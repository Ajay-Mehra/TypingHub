// Keep remote decorative fonts out of the route's CSS dependency chain.
// A blocked Google Fonts request must not reject the entire lazy page chunk.
const FONT_URL = 'https://fonts.googleapis.com/css2?family=Alex+Brush&family=Cinzel:wght@700;800;900&family=Great+Vibes&family=Montserrat:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@0,700;1,700&family=Sacramento&family=Roboto+Serif:wght@400;500;600;700&display=swap';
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
    const timeout = window.setTimeout(finish, 6000);
    link.addEventListener('load', finish);
    link.addEventListener('error', finish);
    document.head.appendChild(link);
  });
  return loading;
}
