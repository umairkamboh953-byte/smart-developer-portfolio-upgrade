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
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (!visible) {
      onCompleteRef.current?.();
      return;
    }

    const panel = panelRef.current;
    const progressBar = progressRef.current;
    if (!panel || typeof panel.animate !== 'function') {
      setVisible(false);
      onCompleteRef.current?.();
      return;
    }

    let cancelled = false;
    let progressAnim: Animation | null = null;
    let wipeAnim: Animation | null = null;
    let started = false;

    const finishIntro = () => {
      if (cancelled) return;
      setVisible(false);
      onCompleteRef.current?.();
    };

    try {
      if (progressBar && typeof progressBar.animate === 'function') {
        progressBar.style.transform = 'scaleX(0)';
        progressBar.style.transformOrigin = 'left center';
        progressAnim = progressBar.animate(
          [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
          {
            duration: 650,
            easing: 'cubic-bezier(.16, 1, .3, 1)',
            fill: 'forwards',
          }
        );
      }
    } catch {
      // Ignore Web Animations API errors on restricted browsers
    }

    const runWipe = () => {
      if (cancelled || started) return;
      started = true;

      try {
        wipeAnim = panel.animate(
          [
            { clipPath: 'inset(0 0 0 0)', opacity: 1 },
            { clipPath: 'inset(0 0 100% 0)', opacity: 0.98 },
          ],
          {
            delay: 480,
            duration: 520,
            easing: 'cubic-bezier(.77, 0, .175, 1)',
            fill: 'forwards',
          }
        );

        wipeAnim.onfinish = finishIntro;
        wipeAnim.oncancel = finishIntro;
      } catch {
        finishIntro();
      }
    };

    const fontsReady =
      typeof document !== 'undefined' && document.fonts?.ready
        ? document.fonts.ready.catch(() => {})
        : Promise.resolve();

    Promise.race([
      fontsReady,
      new Promise<void>((resolve) => globalThis.setTimeout(resolve, 420)),
    ]).then(runWipe);

    const failsafeTimer = globalThis.setTimeout(runWipe, 900);
    const hardDismissTimer = globalThis.setTimeout(finishIntro, 1800);

    return () => {
      cancelled = true;
      globalThis.clearTimeout(failsafeTimer);
      globalThis.clearTimeout(hardDismissTimer);
      progressAnim?.cancel();
      wipeAnim?.cancel();
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      ref={panelRef}
      aria-hidden="true"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#07080A] select-none pointer-events-none"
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
