import { createRoot } from 'react-dom/client';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);

// Register production Service Worker after initial load & idle.
// Skip in Vite dev mode and ais-dev-* proxy hosts where /dev-sw.js sits behind an auth redirect.
if (
  typeof window !== 'undefined' &&
  'serviceWorker' in navigator &&
  import.meta.env.PROD &&
  !window.location.hostname.startsWith('ais-dev-')
) {
  const initSW = async () => {
    try {
      const probe = await fetch('/sw.js', {
        method: 'GET',
        credentials: 'same-origin',
        redirect: 'manual',
      });
      const contentType = probe.headers.get('content-type') || '';
      if (probe.type === 'opaqueredirect' || !probe.ok || !contentType.includes('javascript')) {
        return;
      }

      const { registerSW } = await import('virtual:pwa-register');
      const updateSW = registerSW({
        immediate: false,
        onNeedRefresh() {
          updateSW(true);
        },
        onRegisterError() {
          // Suppress non-fatal registration errors in iframe/redirected contexts
        },
      });
    } catch {
      // ignore SW registration failure
    }
  };

  window.addEventListener(
    'load',
    () => {
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(() => initSW(), { timeout: 2500 });
      } else {
        globalThis.setTimeout(initSW, 1500);
      }
    },
    { once: true }
  );
}
