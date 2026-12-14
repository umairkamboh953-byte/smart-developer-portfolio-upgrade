import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';

interface HeroShowcaseProps {
  onExplore: () => void;
  onRequestCustom: () => void;
  animateIntro?: boolean;
}

const LEAD_WORDS = ['Premium', 'Websites.'];
const SUBHEAD_LEAD_WORDS = ['Built', 'to'];
const SUBHEAD_ACCENT_WORDS = ['Grow', 'Your', 'Business.'];

export const HeroShowcase: React.FC<HeroShowcaseProps> = ({
  onExplore,
  onRequestCustom,
}) => {
  return (
    <section
      className="relative pt-10 pb-24 sm:pt-16 sm:pb-20 lg:py-24 min-h-[calc(100svh-4rem)] sm:min-h-[calc(100svh-4.5rem)] flex items-center overflow-hidden border-b border-white/[0.09] bg-[#09090B]"
    >
      {/* Full-Bleed Architectural Workspace Layer */}
      <div
        className="absolute inset-0 pointer-events-none select-none overflow-hidden bg-[#09090B]"
        aria-hidden="true"
      >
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
            className="w-full h-full object-cover object-[72%_24%] sm:object-[68%_36%] lg:object-[78%_center] brightness-105 contrast-105 opacity-75 sm:opacity-85 lg:opacity-90"
          />
        </picture>

        {/* High-contrast directional scrims ensuring >= 7:1 editorial ink legibility */}
        <div
          className="lg:hidden absolute inset-0 bg-gradient-to-b from-[#09090B]/70 via-[#09090B]/82 to-[#09090B]/95"
          style={{ zIndex: 2 }}
        />
        <div
          className="hidden lg:block absolute inset-0 bg-gradient-to-r from-[#09090B] via-[#09090B]/82 to-[#09090B]/20"
          style={{ zIndex: 2 }}
        />
        <div
          className="hidden lg:block absolute inset-0 bg-gradient-to-b from-[#09090B]/30 via-transparent to-[#09090B]/90"
          style={{ zIndex: 3 }}
        />
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0.94, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl lg:max-w-3xl space-y-5 sm:space-y-6 text-left"
        >
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-mono tracking-[0.14em] uppercase text-zinc-300">
            <span className="inline-block w-5 h-[2px] bg-[#2563EB] shrink-0" aria-hidden="true" />
            <span className="text-[#F4F2ED]">Elvora Vision Studio</span>
            <span aria-hidden="true" className="text-white/30">·</span>
            <span className="text-zinc-300">Web Architecture &amp; Source Delivery</span>
          </div>

          <h1
            aria-label="Premium Websites. Built to Grow Your Business."
            className="font-bold tracking-[-0.03em] text-[#F4F2ED] leading-[1.05] [text-wrap:balance]"
            style={{ fontSize: 'clamp(2.15rem, 4.8vw, 4.1rem)' }}
          >
            <span className="block">
              {LEAD_WORDS.map((word, idx) => (
                <React.Fragment key={word}>
                  <span className="inline-block">{word}</span>
                  {idx < LEAD_WORDS.length - 1 && (
                    <span className="inline-block w-[0.24em]" aria-hidden="true" />
                  )}
                </React.Fragment>
              ))}
            </span>
            <span className="block mt-1">
              {SUBHEAD_LEAD_WORDS.map((word) => (
                <React.Fragment key={word}>
                  <span className="inline-block">{word}</span>
                  <span className="inline-block w-[0.24em]" aria-hidden="true" />
                </React.Fragment>
              ))}
              <span className="font-editorial italic font-medium text-white">
                {SUBHEAD_ACCENT_WORDS.map((word, idx) => (
                  <React.Fragment key={word}>
                    <span className="inline-block">{word}</span>
                    {idx < SUBHEAD_ACCENT_WORDS.length - 1 && (
                      <span className="inline-block w-[0.22em]" aria-hidden="true" />
                    )}
                  </React.Fragment>
                ))}
              </span>
            </span>
          </h1>

          <p className="text-sm sm:text-base md:text-[17px] text-zinc-200 max-w-xl leading-relaxed">
            Acquire turnkey production websites with full unminified source code, or partner with our engineering studio to build bespoke web platforms from scratch.
          </p>

          <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center justify-start gap-3">
            <motion.button
              type="button"
              onClick={onExplore}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.99 }}
              transition={{ duration: 0.16 }}
              className="w-full sm:w-auto min-h-[48px] px-7 py-3.5 text-sm font-semibold text-[#09090B] bg-[#F4F2ED] hover:bg-white rounded-md transition-colors flex items-center justify-center gap-2 cursor-pointer group"
            >
              <span>Explore Websites</span>
              <ArrowRight className="w-4 h-4 text-[#2563EB] group-hover:translate-x-0.5 transition-transform duration-200" />
            </motion.button>

            <motion.button
              type="button"
              onClick={onRequestCustom}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.99 }}
              transition={{ duration: 0.16 }}
              className="w-full sm:w-auto min-h-[48px] px-7 py-3.5 text-sm font-semibold text-[#F4F2ED] bg-[#111114]/95 hover:bg-[#17171B] border border-white/25 hover:border-[#2563EB]/70 rounded-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Request a Custom Website</span>
            </motion.button>
          </div>

          {/* Architectural Specification Strip */}
          <div className="pt-4 sm:pt-6 max-w-xl">
            <div className="h-px w-full bg-white/20 mb-4 sm:mb-5" aria-hidden="true" />
            <div className="grid grid-cols-3 divide-x divide-white/15 text-left">
              <div className="pr-2.5 sm:pr-6">
                <div className="text-[11px] sm:text-xs font-semibold text-[#F4F2ED] leading-tight">
                  Full Source Code
                </div>
                <div className="text-[10px] sm:text-[11px] text-zinc-300 mt-1 leading-tight font-mono">
                  Clean &amp; unminified
                </div>
              </div>
              <div className="px-2.5 sm:px-6">
                <div className="text-[11px] sm:text-xs font-semibold text-[#F4F2ED] leading-tight">
                  Live Web Demos
                </div>
                <div className="text-[10px] sm:text-[11px] text-zinc-300 mt-1 leading-tight font-mono">
                  Desktop &amp; mobile
                </div>
              </div>
              <div className="pl-2.5 sm:pl-6">
                <div className="text-[11px] sm:text-xs font-semibold text-[#F4F2ED] leading-tight">
                  Global Delivery
                </div>
                <div className="text-[10px] sm:text-[11px] text-zinc-300 mt-1 leading-tight font-mono">
                  US, UK, PK, CA, AU
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
