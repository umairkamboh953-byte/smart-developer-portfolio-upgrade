import React, { useEffect, useRef, useState } from 'react';

interface IntroLoaderProps {
  onComplete?: () => void;
}

export const IntroLoader: React.FC<IntroLoaderProps> = ({ onComplete }) => {
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
    return !window.location.pathname.startsWith('/admin');
  });

  const panelRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!visible) {
      onComplete?.();
      return;
    }

    const panel = panelRef.current;
    const progressBar = progressRef.current;
    if (!panel) {
      setVisible(false);
      onComplete?.();
      return;
    }

    let cancelled = false;
    let progressAnim: Animation | null = null;
    let wipeAnim: Animation | null = null;
    let started = false;

    if (progressBar) {
      progressBar.style.transform = 'scaleX(0)';
      progressBar.style.transformOrigin = 'left center';
      progressAnim = progressBar.animate(
        [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
        {
          duration: 760,
          easing: 'cubic-bezier(.16, 1, .3, 1)',
          fill: 'forwards',
        }
      );
    }

    const runWipe = () => {
      if (cancelled || started) return;
      started = true;

      wipeAnim = panel.animate(
        [
          { clipPath: 'inset(0 0 0 0)', opacity: 1 },
          { clipPath: 'inset(0 0 100% 0)', opacity: 0.98 },
        ],
        {
          delay: 720,
          duration: 620,
          easing: 'cubic-bezier(.77, 0, .175, 1)',
          fill: 'forwards',
        }
      );

      wipeAnim.onfinish = () => {
        if (!cancelled) {
          setVisible(false);
          onComplete?.();
        }
      };
    };

    const fontsReady =
      typeof document !== 'undefined' && document.fonts?.ready
        ? document.fonts.ready
        : Promise.resolve();

    Promise.race([
      fontsReady,
      new Promise<void>((resolve) => globalThis.setTimeout(resolve, 520)),
    ]).then(runWipe);

    const failsafeTimer = globalThis.setTimeout(runWipe, 1150);

    return () => {
      cancelled = true;
      globalThis.clearTimeout(failsafeTimer);
      progressAnim?.cancel();
      wipeAnim?.cancel();
    };
  }, [visible, onComplete]);

  if (!visible) return null;

  return (
    <div
      ref={panelRef}
      aria-hidden="true"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#05070e] select-none pointer-events-auto"
      style={{ willChange: 'clip-path' }}
    >
      <div className="flex flex-col items-center gap-5 px-6">
        {/* Precision geometric brand lockup */}
        <div className="flex items-center gap-3">
          <svg
            width="30"
            height="30"
            viewBox="0 0 30 30"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect
              x="1.5"
              y="1.5"
              width="27"
              height="27"
              rx="7"
              stroke="rgba(56, 189, 248, 0.45)"
              strokeWidth="1.5"
            />
            <path
              d="M11 10.5 7 15l4 4.5M19 10.5l4 4.5-4 4.5M16.4 9.5l-2.8 11"
              stroke="#f8fafc"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span
            className="text-lg sm:text-xl font-bold tracking-[0.14em] uppercase text-white"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Elvora Vision
          </span>
        </div>

        {/* Razor-thin horizon progress sweep */}
        <div className="w-40 sm:w-48 h-[1.5px] bg-white/10 overflow-hidden rounded-full">
          <div
            ref={progressRef}
            className="w-full h-full bg-gradient-to-r from-blue-500 via-cyan-300 to-indigo-400"
          />
        </div>
      </div>
    </div>
  );
};
