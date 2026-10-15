import { getStoredUser } from './authToken';

const SCRIPT_ID = 'google-gsi-client';
const SCRIPT_SRC = 'https://accounts.google.com/gsi/client';

type GsiWindow = Window & {
  google?: {
    accounts?: {
      id?: {
        initialize: (config: Record<string, unknown>) => void;
        renderButton: (parent: HTMLElement, options: Record<string, unknown>) => void;
      };
    };
  };
};

let loadPromise: Promise<void> | null = null;

const hasGsi = () => Boolean((window as GsiWindow).google?.accounts?.id);

const ensurePreconnect = () => {
  if (document.querySelector('link[data-gsi-preconnect]')) return;
  const link = document.createElement('link');
  link.rel = 'preconnect';
  link.href = 'https://accounts.google.com';
  // No crossorigin: the GSI <script> is a no-cors request, and a CORS
  // preconnect sits in a separate connection pool it never uses.
  link.setAttribute('data-gsi-preconnect', '1');
  document.head.appendChild(link);
};

export const loadGoogleGsi = (options?: { urgent?: boolean }): Promise<void> => {
  if (hasGsi()) return Promise.resolve();
  if (loadPromise) return loadPromise;

  ensurePreconnect();

  loadPromise = new Promise((resolve, reject) => {
    if (hasGsi()) {
      resolve();
      return;
    }

    const existing = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
    if (existing) {
      if (existing.dataset.loaded === '1' && hasGsi()) {
        resolve();
        return;
      }
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => {
        loadPromise = null;
        reject(new Error('Google Sign-In script failed to load'));
      }, { once: true });
      return;
    }

    const script = document.createElement('script');
    script.id = SCRIPT_ID;
    script.src = SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    if (options?.urgent) {
      script.setAttribute('fetchpriority', 'high');
    }
    script.onload = () => {
      script.dataset.loaded = '1';
      resolve();
    };
    script.onerror = () => {
      loadPromise = null;
      script.remove();
      reject(new Error('Google Sign-In script blocked or failed to load'));
    };
    document.head.appendChild(script);
  });

  return loadPromise;
};

export const warmupGoogleGsi = () => {
  if (typeof window === 'undefined') return;
  if (window.location.pathname.includes('admin-secret')) return;
  // A signed-in visitor will not see the login modal, so skip the ~100 KB
  // download; the modal still loads it on demand after a logout.
  try {
    if (getStoredUser()) return;
  } catch {
    /* Storage unavailable: warm up as before. */
  }

  const run = () => {
    loadGoogleGsi({ urgent: false }).catch(() => {
      /* Modal will retry with a high-priority fetch if the user opens login. */
    });
  };

  const idle = window.requestIdleCallback?.bind(window);
  if (idle) {
    idle(run, { timeout: 2500 });
  } else {
    window.setTimeout(run, 1200);
  }
};

export const getGoogleGsi = () => (window as GsiWindow).google?.accounts?.id;
