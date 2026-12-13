import React, { useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

interface CustomDevSectionProps {
  onOpenCustomQuote: () => void;
}

export const CustomDevSection: React.FC<CustomDevSectionProps> = ({ onOpenCustomQuote }) => {
  const [bannerError, setBannerError] = useState(false);

  return (
    <section className="py-20 sm:py-24 border-b border-white/[0.07] bg-[#07080A] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-white/[0.1] bg-[#0C0E13] p-7 sm:p-10 md:p-14 shadow-2xl relative overflow-hidden">
          {/* Bright Engineering Workstation Banner Backdrop */}
          <div className="absolute inset-0 pointer-events-none select-none overflow-hidden" aria-hidden="true">
            {!bannerError && (
              <img
                src="/assets/images/banner_custom_engineering_1797159225375.jpg"
                alt=""
                width={1376}
                height={768}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setBannerError(true)}
                className="w-full h-full object-cover object-[72%_40%] lg:object-center brightness-115 contrast-105 saturate-110 opacity-95"
              />
            )}
            {/* Measured contrast scrims */}
            <div className="lg:hidden absolute inset-0 bg-gradient-to-b from-[#07080A]/78 via-[#07080A]/72 to-[#07080A]/94" />
            <div className="hidden lg:block absolute inset-0 bg-gradient-to-r from-[#07080A]/95 via-[#07080A]/74 to-[#07080A]/22" />
            <div className="hidden lg:block absolute inset-0 bg-gradient-to-b from-[#07080A]/20 via-transparent to-[#07080A]/82" />
          </div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-5">
              <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-sky-400">
                <span>Bespoke Engineering Services</span>
                <span aria-hidden="true" className="text-white/30">·</span>
                <span className="text-zinc-200">Tailored for Global Brands</span>
              </div>

              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance] drop-shadow-[0_2px_14px_rgba(0,0,0,0.85)]">
                Need Something Unique?
              </h2>

              <p className="text-sm sm:text-base text-zinc-200 max-w-2xl leading-relaxed drop-shadow-[0_1px_12px_rgba(0,0,0,0.9)]">
                If your business requires a customized architecture, bespoke brand identity, private database integration, or specialized functionality not covered in ready-made templates, we engineer complete tailored solutions from scratch.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="flex items-center gap-2.5 text-xs text-zinc-100 bg-[#07080A]/65 sm:bg-transparent backdrop-blur-sm sm:backdrop-blur-none px-3.5 py-2.5 sm:p-0 rounded-xl border border-white/10 sm:border-0">
                  <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>Custom UI / UX Design</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs text-zinc-100 bg-[#07080A]/65 sm:bg-transparent backdrop-blur-sm sm:backdrop-blur-none px-3.5 py-2.5 sm:p-0 rounded-xl border border-white/10 sm:border-0">
                  <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>Database &amp; API Integration</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs text-zinc-100 bg-[#07080A]/65 sm:bg-transparent backdrop-blur-sm sm:backdrop-blur-none px-3.5 py-2.5 sm:p-0 rounded-xl border border-white/10 sm:border-0">
                  <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>Guaranteed Milestones</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col items-start lg:items-end justify-center space-y-4">
              <button
                onClick={onOpenCustomQuote}
                className="w-full sm:w-auto min-h-[48px] px-8 py-3.5 text-sm font-semibold text-[#07080A] bg-white hover:bg-zinc-200 rounded-xl shadow-[0_10px_30px_rgba(255,255,255,0.16)] transition-all flex items-center justify-center gap-2 cursor-pointer group"
              >
                <span>Get a Custom Quote</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <p className="text-xs text-zinc-300 text-left lg:text-right drop-shadow-[0_1px_10px_rgba(0,0,0,0.85)]">
                Inquiries reviewed directly by the lead developer. Fast response within 4–12 hours.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
