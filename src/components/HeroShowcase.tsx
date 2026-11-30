import React from 'react';
import { ArrowRight } from 'lucide-react';

interface HeroShowcaseProps {
  onExplore: () => void;
  onRequestCustom: () => void;
}

export const HeroShowcase: React.FC<HeroShowcaseProps> = ({
  onExplore,
  onRequestCustom
}) => {
  return (
    <section className="relative pt-10 pb-14 sm:pt-16 sm:pb-20 md:pt-24 md:pb-28 lg:py-28 overflow-hidden border-b border-white/[0.06]">
      {/* Full-bleed Hero Background Banner (Mobile & Desktop) */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        <picture className="block w-full h-full">
          <source
            type="image/webp"
            srcSet="/assets/images/agency_hero_banner-480w.webp 480w, /assets/images/agency_hero_banner-768w.webp 768w, /assets/images/agency_hero_banner-1200w.webp 1200w"
            sizes="100vw"
          />
          <img
            src="/assets/images/agency_hero_banner-768w.webp"
            alt="Elvora Vision Modern Web Development Agency Studio"
            width={1376}
            height={768}
            loading="eager"
            fetchPriority="high"
            decoding="sync"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-[68%_center] sm:object-[62%_center] lg:object-center opacity-80 lg:opacity-90"
          />
        </picture>

        {/* Mobile vertical contrast scrim & fade into #08090E */}
        <div className="lg:hidden absolute inset-0 bg-gradient-to-b from-[#08090E]/75 via-[#08090E]/55 to-[#08090E]" />
        <div className="lg:hidden absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(8,9,14,0.35)_0%,rgba(8,9,14,0.85)_100%)]" />

        {/* Desktop directional scrim: deep obsidian on left behind text, clean open showcase on right */}
        <div className="hidden lg:block absolute inset-0 bg-gradient-to-r from-[#08090E]/95 via-[#08090E]/70 to-[#08090E]/15" />
        <div className="hidden lg:block absolute inset-0 bg-gradient-to-b from-[#08090E]/60 via-transparent to-[#08090E]" />
      </div>

      {/* Subtle ambient glow behind hero copy */}
      <div className="hidden lg:block absolute top-0 left-1/4 -translate-x-1/2 w-full max-w-[700px] h-[420px] bg-gradient-to-b from-blue-600/15 via-violet-600/10 to-transparent blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Typographic Hierarchy & Primary CTAs */}
          <div className="lg:col-span-7 space-y-4 sm:space-y-6 text-center lg:text-left">
            {/* Main Heading with clamp fluid scaling */}
            <h1
              className="font-extrabold tracking-tight text-white leading-[1.15] text-balance text-3xl sm:text-4xl md:text-5xl lg:text-6xl drop-shadow-[0_2px_14px_rgba(0,0,0,0.85)]"
              style={{ fontSize: 'clamp(1.85rem, 5.5vw, 3.75rem)' }}
            >
              Premium Websites.{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-violet-400">
                Built to Grow Your Business.
              </span>
            </h1>

            {/* Supporting Text */}
            <p className="text-sm sm:text-base md:text-lg text-slate-200 max-w-xl mx-auto lg:mx-0 leading-relaxed drop-shadow-[0_1px_10px_rgba(0,0,0,0.85)]">
              Discover ready-made websites and professional custom web solutions designed to help businesses establish a powerful online presence.
            </p>

            {/* CTAs with 44px min touch target */}
            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3 sm:gap-4">
              <button
                onClick={onExplore}
                className="w-full sm:w-auto min-h-[44px] px-6 py-3.5 text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-lg shadow-blue-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer group active:scale-[0.98]"
              >
                <span>Explore Websites</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </button>

              <button
                onClick={onRequestCustom}
                className="w-full sm:w-auto min-h-[44px] px-6 py-3.5 text-xs sm:text-sm font-semibold text-slate-100 hover:text-white bg-[#131627]/85 backdrop-blur-sm hover:bg-[#1a1f35] border border-white/15 hover:border-white/25 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
              >
                <span>Request a Custom Website</span>
              </button>
            </div>

            {/* Sub-hero trust attributes - responsive grid */}
            <div className="pt-4 sm:pt-6 border-t border-white/[0.1] grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-xl mx-auto lg:mx-0 text-center sm:text-left">
              <div className="p-2 sm:p-0 rounded-lg sm:rounded-none bg-white/[0.04] sm:bg-transparent backdrop-blur-xs sm:backdrop-blur-none">
                <div className="text-xs font-semibold text-white">Full Source Code</div>
                <div className="text-[11px] text-slate-300">100% clean & unminified</div>
              </div>
              <div className="p-2 sm:p-0 rounded-lg sm:rounded-none bg-white/[0.04] sm:bg-transparent backdrop-blur-xs sm:backdrop-blur-none">
                <div className="text-xs font-semibold text-white">Live Web Demos</div>
                <div className="text-[11px] text-slate-300">Desktop & mobile ready</div>
              </div>
              <div className="p-2 sm:p-0 rounded-lg sm:rounded-none bg-white/[0.04] sm:bg-transparent backdrop-blur-xs sm:backdrop-blur-none">
                <div className="text-xs font-semibold text-white">Global Delivery</div>
                <div className="text-[11px] text-slate-300">US, UK, PK, CA, AU</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

