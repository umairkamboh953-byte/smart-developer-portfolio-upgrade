import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';

interface HeroShowcaseProps {
  onExplore: () => void;
  onRequestCustom: () => void;
  animateIntro?: boolean;
}

const HERO_VIDEO_SRC = '/videos/developer-workspace.mp4';
const LEAD_WORDS = ['Premium', 'Websites.'];
const SUBHEAD_WORDS = ['Built', 'to', 'Grow', 'Your', 'Business.'];

export const HeroShowcase: React.FC<HeroShowcaseProps> = ({
  onExplore,
  onRequestCustom,
  animateIntro = true,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const vid1Ref = useRef<HTMLVideoElement>(null);
  const vid2Ref = useRef<HTMLVideoElement>(null);
  const runIntroRef = useRef<boolean>(animateIntro);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  // Preserve hero text & CTA entrance animation
  useEffect(() => {
    const shouldAnimateIntro = runIntroRef.current;
    const section = sectionRef.current;
    if (!section || !shouldAnimateIntro) return;

    const reducedMotion = Boolean(
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    );
    if (reducedMotion) return;

    let disposed = false;
    const anims: Animation[] = [];

    const wordNodes = Array.from(
      section.querySelectorAll<HTMLElement>('[data-hero-word]')
    );
    const fadeNodes = Array.from(
      section.querySelectorAll<HTMLElement>('[data-hero-fade]')
    );
    const ruleNode = section.querySelector<HTMLElement>('[data-hero-rule]');

    const easeOut = 'cubic-bezier(.16, 1, .3, 1)';
    const easeInOut = 'cubic-bezier(.65, 0, .35, 1)';
    const baseDelay = 820;
    const wordStagger = [0, 105, 200, 285, 370, 460, 555];

    let maxEnd = 0;
    let lastAnim: Animation | null = null;

    wordNodes.forEach((node, idx) => {
      node.style.transform = 'translateY(115%)';
      const delay = baseDelay + (wordStagger[idx] ?? idx * 95);
      const anim = node.animate(
        [{ transform: 'translateY(115%)' }, { transform: 'translateY(0)' }],
        { delay, duration: 740, easing: easeOut, fill: 'forwards' }
      );
      anims.push(anim);
      if (delay + 740 >= maxEnd) {
        maxEnd = delay + 740;
        lastAnim = anim;
      }
    });

    fadeNodes.forEach((node, idx) => {
      node.style.opacity = '0';
      node.style.transform = 'translateY(18px)';
      const delay = baseDelay + 230 + idx * 85;
      const anim = node.animate(
        [
          { opacity: 0, transform: 'translateY(18px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        { delay, duration: 780, easing: easeOut, fill: 'forwards' }
      );
      anims.push(anim);
      if (delay + 780 >= maxEnd) {
        maxEnd = delay + 780;
        lastAnim = anim;
      }
    });

    if (ruleNode) {
      ruleNode.style.transform = 'scaleX(0)';
      ruleNode.style.transformOrigin = 'left center';
      const delay = baseDelay + 410;
      const anim = ruleNode.animate(
        [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
        { delay, duration: 860, easing: easeInOut, fill: 'forwards' }
      );
      anims.push(anim);
      if (delay + 860 >= maxEnd) {
        maxEnd = delay + 860;
        lastAnim = anim;
      }
    }

    if (lastAnim) {
      (lastAnim as Animation).onfinish = () => {
        if (disposed) return;
        wordNodes.forEach((n) => {
          n.style.transform = '';
        });
        fadeNodes.forEach((n) => {
          n.style.opacity = '';
          n.style.transform = '';
        });
        if (ruleNode) {
          ruleNode.style.transform = '';
          ruleNode.style.transformOrigin = '';
        }
        anims.forEach((a) => a.cancel());
      };
    }

    return () => {
      disposed = true;
      anims.forEach((a) => a.cancel());
    };
  }, []);

  // Seamless dual-video crossfade playback for zero jumps or black frames
  useEffect(() => {
    const section = sectionRef.current;
    const vid1 = vid1Ref.current;
    const vid2 = vid2Ref.current;
    if (!section || !vid1 || !vid2 || videoFailed) return;

    vid1.muted = true;
    vid2.muted = true;

    const reducedMotion = Boolean(
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    );
    if (reducedMotion) return;

    let disposed = false;
    let rafId = 0;
    let isInView = true;
    let cur: HTMLVideoElement = vid1;
    let nxt: HTMLVideoElement = vid2;
    let crossfading = false;
    let useNativeLoop = false;

    const FADE_SEC = 0.85;

    const revealActive = () => {
      if (disposed) return;
      cur.style.opacity = '1';
      cur.style.zIndex = '1';
      nxt.style.opacity = '0';
      nxt.style.zIndex = '0';
      setVideoReady(true);
    };

    const syncMetadataMode = () => {
      if (disposed) return;
      if (Number.isFinite(cur.duration) && cur.duration > 0 && cur.duration <= 2.4) {
        useNativeLoop = true;
        cur.loop = true;
      } else {
        useNativeLoop = false;
        cur.loop = false;
      }
    };

    const startPlayback = () => {
      if (disposed || !isInView || document.hidden) return;
      const playPromise = cur.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Graceful fallback stays visible if browser blocks autoplay
        });
      }
    };

    const tick = () => {
      if (disposed) return;

      if (
        !useNativeLoop &&
        !crossfading &&
        isInView &&
        !document.hidden &&
        Number.isFinite(cur.duration) &&
        cur.duration > FADE_SEC * 2 &&
        cur.currentTime >= cur.duration - FADE_SEC
      ) {
        crossfading = true;
        nxt.getAnimations().forEach((a) => a.cancel());
        nxt.loop = false;
        nxt.currentTime = 0;
        nxt.style.opacity = '0';
        nxt.style.zIndex = '2';
        cur.style.zIndex = '1';

        const p = nxt.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            if (disposed) return;
            const fadeAnim = nxt.animate(
              [{ opacity: 0 }, { opacity: 1 }],
              { duration: Math.round(FADE_SEC * 1000), easing: 'ease-in-out', fill: 'forwards' }
            );
            fadeAnim.onfinish = () => {
              if (disposed) return;
              nxt.style.opacity = '1';
              fadeAnim.cancel();
              cur.pause();
              cur.currentTime = 0;
              cur.style.opacity = '0';
              cur.style.zIndex = '0';
              nxt.style.zIndex = '1';
              const prev = cur;
              cur = nxt;
              nxt = prev;
              crossfading = false;
            };
          }).catch(() => {
            crossfading = false;
          });
        } else {
          crossfading = false;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const handleLoadedData = () => {
      revealActive();
      syncMetadataMode();
      startPlayback();
    };

    const handleError = () => {
      if (!disposed) {
        setVideoFailed(true);
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        cur.pause();
        nxt.pause();
      } else if (isInView) {
        startPlayback();
      }
    };

    vid1.addEventListener('loadedmetadata', syncMetadataMode);
    vid1.addEventListener('loadeddata', handleLoadedData);
    vid1.addEventListener('error', handleError);
    vid2.addEventListener('error', handleError);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    if (vid1.readyState >= 2) {
      handleLoadedData();
    } else {
      startPlayback();
    }

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              isInView = entries[0]?.isIntersecting ?? true;
              if (isInView && !document.hidden) {
                startPlayback();
              } else {
                cur.pause();
                nxt.pause();
              }
            },
            { threshold: 0.05 }
          )
        : null;
    observer?.observe(section);

    rafId = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      vid1.removeEventListener('loadedmetadata', syncMetadataMode);
      vid1.removeEventListener('loadeddata', handleLoadedData);
      vid1.removeEventListener('error', handleError);
      vid2.removeEventListener('error', handleError);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      vid1.getAnimations().forEach((a) => a.cancel());
      vid2.getAnimations().forEach((a) => a.cancel());
      vid1.pause();
      vid2.pause();
    };
  }, [videoFailed]);

  return (
    <section
      ref={sectionRef}
      className="relative pt-10 pb-20 sm:pt-20 sm:pb-24 md:pt-24 md:pb-28 lg:py-32 min-h-[calc(100svh-4rem)] sm:min-h-[calc(100svh-5rem)] flex items-center overflow-hidden border-b border-white/[0.1] bg-[#0a0f1e]"
    >
      {/* Full-Screen Hero Background Layer (Bright studio showcase + Seamless Video Loop + Balanced Readability Scrim) */}
      <div
        className="absolute inset-0 pointer-events-none select-none overflow-hidden bg-[#0a0f1e]"
        aria-hidden="true"
      >
        {/* Crisp studio fallback backdrop (bright & focused on mobile and desktop) */}
        <picture className="block w-full h-full">
          <source
            type="image/webp"
            srcSet="/assets/images/agency_hero_banner-480w.webp 480w, /assets/images/agency_hero_banner-768w.webp 768w, /assets/images/agency_hero_banner-1200w.webp 1200w"
            sizes="100vw"
          />
          <img
            src="/assets/images/agency_hero_banner-1200w.webp"
            alt=""
            width={1376}
            height={768}
            loading="eager"
            fetchPriority="high"
            decoding="sync"
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover object-[76%_38%] sm:object-[68%_42%] lg:object-center brightness-125 contrast-105 saturate-115 transition-opacity duration-500 ${
              videoReady && !videoFailed ? 'opacity-0' : 'opacity-95'
            }`}
          />
        </picture>

        {/* Primary & Secondary Crossfade Video Elements */}
        {!videoFailed && (
          <>
            <video
              ref={vid1Ref}
              src={HERO_VIDEO_SRC}
              autoPlay
              muted
              playsInline
              preload="auto"
              style={{ objectFit: 'cover', zIndex: 1 }}
              className="absolute inset-0 w-full h-full object-cover object-[72%_center] lg:object-center brightness-115 contrast-105 opacity-0 transition-opacity duration-500 pointer-events-none"
            />
            <video
              ref={vid2Ref}
              src={HERO_VIDEO_SRC}
              muted
              playsInline
              preload="auto"
              style={{ objectFit: 'cover', zIndex: 0 }}
              className="absolute inset-0 w-full h-full object-cover object-[72%_center] lg:object-center brightness-115 contrast-105 opacity-0 pointer-events-none"
            />
          </>
        )}

        {/* Measured Readability Scrims (Keeps studio scene bright while preserving >4.5:1 text contrast) */}
        <div
          className="lg:hidden absolute inset-0 bg-gradient-to-b from-[#090e1c]/45 via-[#090e1c]/25 to-[#08090E]/90"
          style={{ zIndex: 2 }}
        />
        <div
          className="lg:hidden absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(8,12,26,0.58)_0%,rgba(8,12,26,0.18)_65%,transparent_100%)]"
          style={{ zIndex: 3 }}
        />
        <div
          className="hidden lg:block absolute inset-0 bg-gradient-to-r from-[#08090E]/82 via-[#08090E]/40 to-transparent"
          style={{ zIndex: 2 }}
        />
        <div
          className="hidden lg:block absolute inset-0 bg-gradient-to-b from-[#08090E]/20 via-transparent to-[#08090E]/90"
          style={{ zIndex: 3 }}
        />
      </div>

      {/* Vibrant ambient studio illumination on both mobile and desktop */}
      <div
        className="absolute -top-12 left-1/2 lg:left-1/4 -translate-x-1/2 w-[120%] max-w-[720px] h-[340px] sm:h-[420px] bg-gradient-to-b from-sky-400/25 via-blue-500/15 to-transparent blur-3xl pointer-events-none z-[4]"
        aria-hidden="true"
      />
      <div
        className="lg:hidden absolute bottom-10 right-0 w-64 h-64 bg-blue-500/20 blur-3xl rounded-full pointer-events-none z-[4]"
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Typographic Hierarchy & Primary CTAs */}
          <div className="lg:col-span-7 space-y-4 sm:space-y-6 text-center lg:text-left">
            {/* Word-by-word masked headline rise */}
            <h1
              aria-label="Premium Websites. Built to Grow Your Business."
              className="font-extrabold tracking-tight text-white leading-[1.12] text-3xl sm:text-4xl md:text-5xl lg:text-6xl drop-shadow-[0_4px_20px_rgba(0,0,0,0.85)] [text-wrap:balance]"
              style={{ fontSize: 'clamp(1.95rem, 4.7vw, 3.65rem)' }}
            >
              <span className="inline">
                {LEAD_WORDS.map((word, idx) => (
                  <React.Fragment key={word}>
                    <span className="inline-block overflow-hidden align-top pb-[0.14em] -mb-[0.14em]">
                      <span data-hero-word className="inline-block text-white">
                        {word}
                      </span>
                    </span>
                    {idx < LEAD_WORDS.length - 1 && (
                      <span className="inline-block w-[0.24em]" aria-hidden="true" />
                    )}
                  </React.Fragment>
                ))}
              </span>{' '}
              <span className="inline">
                {SUBHEAD_WORDS.map((word, idx) => (
                  <React.Fragment key={word}>
                    <span className="inline-block overflow-hidden align-top pb-[0.14em] -mb-[0.14em]">
                      <span
                        data-hero-word
                        className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-300 to-blue-400 drop-shadow-[0_2px_16px_rgba(56,189,248,0.35)]"
                      >
                        {word}
                      </span>
                    </span>
                    {idx < SUBHEAD_WORDS.length - 1 && (
                      <span className="inline-block w-[0.24em]" aria-hidden="true" />
                    )}
                  </React.Fragment>
                ))}
              </span>
            </h1>

            {/* Supporting Text */}
            <p
              data-hero-fade
              className="text-sm sm:text-base md:text-lg text-slate-100 max-w-xl mx-auto lg:mx-0 leading-relaxed drop-shadow-[0_2px_14px_rgba(0,0,0,0.9)]"
            >
              Discover ready-made websites and professional custom web solutions designed to help businesses establish a powerful online presence.
            </p>

            {/* Interactive Motion Spring CTAs */}
            <div
              data-hero-fade
              className="pt-1.5 sm:pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3 sm:gap-4"
            >
              <motion.button
                onClick={onExplore}
                whileHover={{ y: -2, scale: 1.015 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                className="w-full sm:w-auto min-h-[46px] px-6 py-3.5 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 via-blue-500 to-sky-500 hover:from-blue-500 hover:to-sky-400 rounded-xl shadow-lg shadow-sky-500/30 border border-sky-300/30 transition-all flex items-center justify-center gap-2 cursor-pointer group"
              >
                <span>Explore Websites</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
              </motion.button>

              <motion.button
                onClick={onRequestCustom}
                whileHover={{ y: -2, scale: 1.015 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                className="w-full sm:w-auto min-h-[46px] px-6 py-3.5 text-sm font-semibold text-white bg-slate-900/75 backdrop-blur-md hover:bg-slate-800/85 border border-white/25 hover:border-sky-300/50 rounded-xl shadow-lg shadow-black/30 transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Request a Custom Website</span>
              </motion.button>
            </div>

            {/* Hairline divider draw + Sub-hero trust attributes */}
            <div className="pt-3 sm:pt-6 max-w-xl mx-auto lg:mx-0">
              <div
                data-hero-rule
                className="h-px w-full bg-gradient-to-r from-sky-400/60 via-white/30 to-transparent mb-3.5 sm:mb-6"
                aria-hidden="true"
              />
              <div
                data-hero-fade
                className="grid grid-cols-3 gap-2 sm:gap-4 text-center sm:text-left"
              >
                <div className="px-2 py-2.5 sm:p-0 rounded-xl sm:rounded-none bg-slate-950/60 sm:bg-transparent backdrop-blur-md sm:backdrop-blur-none border border-white/15 sm:border-0">
                  <div className="text-[11px] sm:text-xs font-semibold text-white leading-tight">
                    Full Source Code
                  </div>
                  <div className="text-[10px] sm:text-[11px] text-sky-200/85 sm:text-slate-300 mt-0.5 leading-tight">
                    Clean &amp; unminified
                  </div>
                </div>
                <div className="px-2 py-2.5 sm:p-0 rounded-xl sm:rounded-none bg-slate-950/60 sm:bg-transparent backdrop-blur-md sm:backdrop-blur-none border border-white/15 sm:border-0">
                  <div className="text-[11px] sm:text-xs font-semibold text-white leading-tight">
                    Live Web Demos
                  </div>
                  <div className="text-[10px] sm:text-[11px] text-sky-200/85 sm:text-slate-300 mt-0.5 leading-tight">
                    Desktop &amp; mobile
                  </div>
                </div>
                <div className="px-2 py-2.5 sm:p-0 rounded-xl sm:rounded-none bg-slate-950/60 sm:bg-transparent backdrop-blur-md sm:backdrop-blur-none border border-white/15 sm:border-0">
                  <div className="text-[11px] sm:text-xs font-semibold text-white leading-tight">
                    Global Delivery
                  </div>
                  <div className="text-[10px] sm:text-[11px] text-sky-200/85 sm:text-slate-300 mt-0.5 leading-tight">
                    US, UK, PK, CA, AU
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
