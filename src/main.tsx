import { createRoot } from 'react-dom/client';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);

// Register PWA or dedicated notification Service Worker for mobile & desktop notification bar alerts
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  const initSW = async () => {
    try {
      const canUseProdPwaSw =
        import.meta.env.PROD && !window.location.hostname.startsWith('ais-dev-');

      if (canUseProdPwaSw) {
        const probe = await fetch('/sw.js', {
          method: 'GET',
          credentials: 'same-origin',
          redirect: 'manual',
        });
        const contentType = probe.headers.get('content-type') || '';
        if (probe.type !== 'opaqueredirect' && probe.ok && contentType.includes('javascript')) {
          const { registerSW } = await import('virtual:pwa-register');
          const updateSW = registerSW({
            immediate: false,
            onNeedRefresh() {
              updateSW(true);
            },
            onRegisterError() {
              // Fall back below
            },
          });
          return;
        }
      }

      if (!canUseProdPwaSw) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(
          regs
            .filter((r) => {
              const url = r.active?.scriptURL || r.installing?.scriptURL || r.waiting?.scriptURL || '';
              return url && !url.endsWith('/notification-sw.js');
            })
            .map((r) => r.unregister())
        );
      }

      const existing = await navigator.serviceWorker.getRegistration();
      if (!existing) {
        await navigator.serviceWorker.register('/notification-sw.js', { scope: '/' });
      }
    } catch {
      // Ignore SW registration failure in restricted environments
    }
  };

  window.addEventListener(
    'load',
    () => {
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(() => initSW(), { timeout: 1500 });
      } else {
        globalThis.setTimeout(initSW, 600);
      }
    },
    { once: true }
  );
}
