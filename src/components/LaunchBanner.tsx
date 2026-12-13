import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';

interface LaunchBannerProps {
  onExplore: () => void;
  onContact: () => void;
}

export const LaunchBanner: React.FC<LaunchBannerProps> = ({ onExplore, onContact }) => {
  const [bannerError, setBannerError] = useState(false);

  return (
    <section className="py-16 sm:py-24 bg-[#07080A] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl overflow-hidden border border-white/[0.1] bg-[#0C0E13] shadow-2xl">
          {/* Bright Studio Collaboration Banner Backdrop */}
          <div className="absolute inset-0 pointer-events-none select-none overflow-hidden" aria-hidden="true">
            {!bannerError && (
              <img
                src="/assets/images/banner_studio_team_1797159228006.jpg"
                alt=""
                width={1376}
                height={768}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setBannerError(true)}
                className="w-full h-full object-cover object-center brightness-110 contrast-105 saturate-105 opacity-95"
              />
            )}
            <div className="lg:hidden absolute inset-0 bg-gradient-to-b from-[#07080A]/78 via-[#07080A]/72 to-[#07080A]/94" />
            <div className="hidden lg:block absolute inset-0 bg-gradient-to-r from-[#07080A]/95 via-[#07080A]/75 to-[#07080A]/22" />
            <div className="hidden lg:block absolute inset-0 bg-gradient-to-b from-[#07080A]/20 via-transparent to-[#07080A]/82" />
          </div>

          <div className="relative z-10 p-7 sm:p-10 md:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-3.5 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-sky-400">
                <span>Direct Studio Delivery</span>
                <span aria-hidden="true" className="text-white/30">·</span>
                <span className="text-zinc-200">Full Commercial Code Ownership</span>
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-white [text-wrap:balance] drop-shadow-[0_2px_14px_rgba(0,0,0,0.85)]">
                Ready to Launch Your Next Website?
              </h2>
              <p className="text-xs sm:text-sm md:text-base text-zinc-200 leading-relaxed drop-shadow-[0_1px_12px_rgba(0,0,0,0.9)]">
                Choose a production-tested package for rapid deployment or collaborate directly with our engineering team to launch your brand online.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onExplore}
                className="min-h-[48px] px-7 py-3.5 text-sm font-semibold text-[#07080A] bg-white hover:bg-zinc-200 rounded-xl shadow-[0_10px_30px_rgba(255,255,255,0.16)] transition-all flex items-center justify-center gap-2 cursor-pointer group"
              >
                <span>Browse Websites</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                type="button"
                onClick={onContact}
                className="min-h-[48px] px-7 py-3.5 text-sm font-semibold text-white bg-[#0C0E13]/80 backdrop-blur-md hover:bg-white/[0.12] border border-white/25 hover:border-white/45 rounded-xl shadow-lg transition-colors flex items-center justify-center cursor-pointer"
              >
                <span>Contact Studio</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
