import './utils/fetchInterceptor';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { config as fontAwesomeConfig } from '@fortawesome/fontawesome-svg-core';
import '@fortawesome/fontawesome-svg-core/styles.css';
import './index.css';
import { prepareWebVitalsRum } from './utils/webVitalsRum';
import App, { preloadRoute } from './App';
import { BrowserRouter } from 'react-router-dom';

// Prerendered SVG icons need their sizing rules before the first paint.
// Shipping Font Awesome's own core stylesheet with the render-blocking app CSS
// prevents oversized default SVG boxes and avoids runtime style injection.
fontAwesomeConfig.autoAddCss = false;

// Console-only vitals reporting is useful while developing. In production
// the field (RUM) reporting in utils/webVitalsRum.ts loads web-vitals after
// the load event on an idle callback, so it never competes with startup.
const reportWebVitals = (onPerfEntry?: (metric: any) => void) => {
  if (onPerfEntry && onPerfEntry instanceof Function) {
    import('web-vitals').then(({ onCLS, onFCP, onINP, onLCP, onTTFB }) => {
      onCLS(onPerfEntry);
      onFCP(onPerfEntry);
      onINP(onPerfEntry);
      onLCP(onPerfEntry);
      onTTFB(onPerfEntry);
    });
  }
};

// Error tracking setup
const setupErrorTracking = () => {
  const isDev = process.env.NODE_ENV === 'development';

  // Add error handling for uncaught errors
  window.addEventListener('error', (event) => {
    const errorDetails = {
      message: event.error?.message || 'Unknown error',
      stack: event.error?.stack || '',
      filename: event.filename || 'Unknown file',
      lineno: event.lineno || 0,
      colno: event.colno || 0,
      timestamp: new Date().toISOString()
    };

    if (isDev) {
      console.error('Uncaught error:', errorDetails);
    } else {
      console.warn('Uncaught error:', errorDetails);
    }
    
    // Prevent default browser error handling
    event.preventDefault();
  });

  // Add error handling for unhandled promise rejections
  window.addEventListener('unhandledrejection', (event) => {
    let reasonStr = 'Unknown reason';
    if (event.reason) {
      if (event.reason.message) {
        reasonStr = event.reason.message;
      } else if (typeof event.reason === 'string') {
        reasonStr = event.reason;
      } else {
        try {
          reasonStr = JSON.stringify(event.reason);
        } catch {
          reasonStr = String(event.reason);
        }
      }
    }

    const errorDetails = {
      reason: reasonStr,
      stack: event.reason?.stack || '',
      timestamp: new Date().toISOString()
    };

    // Filter out obvious third-party script errors to keep console clean
    const reasonLower = reasonStr.toLowerCase();
    const isThirdParty = reasonLower.includes('adsbygoogle') || 
                         reasonLower.includes('adblock') || 
                         reasonLower.includes('cloudflare') || 
                         reasonLower.includes('beacon.min.js') ||
                         (event.reason?.stack && (
                           event.reason.stack.includes('pagead') || 
                           event.reason.stack.includes('cloudflare')
                         ));

    if (isThirdParty) {
      event.preventDefault();
      return;
    }

    if (isDev) {
      console.error('Unhandled promise rejection:', errorDetails);
    } else {
      console.warn('Unhandled promise rejection:', errorDetails);
    }
    
    // Prevent default browser error handling
    event.preventDefault();
  });
};

// Initialize error tracking
setupErrorTracking();

// Enable React Router v7 future flags
const router = {
  future: {
    v7_startTransition: true,
    v7_relativeSplatPath: true
  }
};

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Failed to find the root element');
}
// Custom error handler component
const ErrorFallback = ({ error }: { error: Error }) => (
  <div className="error-container">
    <h1>Application Error</h1>
    <p>Sorry, something went wrong while loading the application.</p>
    <details>
      <summary>Error Details</summary>
      <pre>{error.message}</pre>
      <pre>{error.stack}</pre>
    </details>
    <button onClick={() => window.location.reload()}>
      Refresh Page
    </button>
  </div>
);

// Audit is a separate entry tree, selected on full navigation. Do not mount
// App's operational providers: auth/presence checks and shared loads can write.
// The dashboard audit link intentionally uses an ordinary <a>, not SPA routing.
const isAffiliateAudit = window.location.pathname.replace(/\/+$/, '') === '/admin/affiliate-business'
  && new URLSearchParams(window.location.search).get('mode') === 'read-only';
const AffiliateReadOnlyAudit = React.lazy(() => import('./admin/components/Dashboard/AffiliateReadOnlyAudit'));
const app = (
  <React.StrictMode>
    <BrowserRouter future={router.future}>
      {isAffiliateAudit
        ? <React.Suspense fallback={<p>Loading read-only audit…</p>}><AffiliateReadOnlyAudit /></React.Suspense>
        : <App />}
    </BrowserRouter>
  </React.StrictMode>
);

const prerenderedRoute = (window.location.pathname.replace(/\/+$/, '') || '/');
// Only Home has a matching hydrate snapshot. Trust pages keep crawler HTML in
// the file, then client-render so a span-level mismatch cannot wipe the tree
// with recoverable #418/#425 errors.
const prerenderedPages: Record<string, string> = {
  '/': 'home'
};
const expectedPrerender = prerenderedPages[prerenderedRoute];

const renderApp = () => {
try {
  if (expectedPrerender && rootElement.dataset.prerendered === expectedPrerender && rootElement.hasChildNodes()) {
    ReactDOM.hydrateRoot(rootElement, app, {
      onRecoverableError: (error, errorInfo) => {
        const message = error instanceof Error
          ? error.message
          : String(error);
        const component = errorInfo.componentStack
          ?.trim()
          .split('\n')[0]
          .trim();
        const diagnostic = component ? `${message} (${component})` : message;
        rootElement.dataset.hydrationError = rootElement.dataset.hydrationError
          ? `${rootElement.dataset.hydrationError} | ${diagnostic}`
          : diagnostic;
        if (process.env.NODE_ENV === 'development') {
          console.error('Recoverable hydration error:', error);
        }
      }
    });
  } else {
    ReactDOM.createRoot(rootElement).render(app);
  }

  // Console-only vitals reporting is useful while developing. Production sends
  // field Core Web Vitals to GA4 via utils/webVitalsRum.ts, deferred after the
  // load event so the startup window Lighthouse measures stays untouched.
  if (process.env.NODE_ENV === 'development') {
    reportWebVitals(console.log);
  }
  startRumAfterRender();
} catch (error) {
  console.error('Error rendering app:', error);
  rootElement.replaceChildren();
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <ErrorFallback error={error as Error} />
    </React.StrictMode>
  );
}
};

// A directly opened trust page loads its chunk first; the crawler HTML stays
// visible meanwhile. Every other route renders synchronously as before.
// Capture the LCP target label before React can replace its snapshot node.
// The full web-vitals library still loads only after the load event/idle.
const startRumAfterRender = prepareWebVitalsRum();
const pendingPage = preloadRoute(window.location.pathname);
if (pendingPage) {
  pendingPage.then(renderApp);
} else {
  renderApp();
}

// Enable hot module replacement in development
declare const module: any;
if (process.env.NODE_ENV === 'development' && module.hot) {
  module.hot.accept();
}
