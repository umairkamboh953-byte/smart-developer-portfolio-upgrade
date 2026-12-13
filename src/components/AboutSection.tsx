import React, { useState } from 'react';
import { Code2, Cpu, Globe, CheckCircle2, ShieldCheck, Terminal, Award, ArrowRight } from 'lucide-react';
import { PublicTeamMember } from '../types';
import { TeamSection } from './TeamSection';

interface AboutSectionProps {
  onExplore: () => void;
  onRequestCustom: () => void;
  teamMembers?: PublicTeamMember[];
}

export const AboutSection: React.FC<AboutSectionProps> = ({ onExplore, onRequestCustom, teamMembers = [] }) => {
  const [bannerError, setBannerError] = useState(false);

  return (
    <div className="py-10 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-16 animate-in fade-in duration-300">
      <div className="relative rounded-3xl overflow-hidden border border-white/[0.1] bg-[#0C0E13] shadow-2xl">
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
          <div className="hidden lg:block absolute inset-0 bg-gradient-to-r from-[#07080A]/94 via-[#07080A]/72 to-[#07080A]/22" />
          <div className="hidden lg:block absolute inset-0 bg-gradient-to-b from-[#07080A]/20 via-transparent to-[#07080A]/80" />
        </div>

        <div className="relative z-10 p-7 sm:p-10 md:p-14 max-w-3xl space-y-3.5">
          <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-sky-400">
            <span>Developer Studio</span>
            <span aria-hidden="true" className="text-white/30">·</span>
            <span className="text-zinc-200">Engineering Architecture</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance] drop-shadow-[0_2px_14px_rgba(0,0,0,0.85)]">
            Architecting High-Performance Websites with Modern AI Tooling
          </h1>
          <p className="text-xs sm:text-base text-zinc-200 leading-relaxed drop-shadow-[0_1px_12px_rgba(0,0,0,0.9)]">
            Elvora Vision is an independent web engineering studio founded to bridge high-end architectural web design, rapid AI-assisted development workflows, and clean unminified source code delivery.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-6 text-sm text-zinc-300 leading-relaxed">
          <h2 className="text-2xl font-bold text-white tracking-tight">
            Engineering Philosophy
          </h2>
          <p>
            Modern businesses need more than cookie-cutter site builders. They need fast, responsive, and maintainable web applications with zero vendor lock-in. By leveraging modern AI-assisted engineering tools alongside rigorous software design principles, we produce production-grade websites in a fraction of traditional agency timelines without compromising on code quality.
          </p>
          <p>
            Whether you are purchasing a complete ready-made website package or contracting a bespoke development solution, you receive unminified, clean TypeScript and React source code that your team can run, customize, and deploy anywhere.
          </p>

          <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="flex items-center gap-2 text-zinc-200">
              <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
              <span>Full unminified code ownership</span>
            </div>
            <div className="flex items-center gap-2 text-zinc-200">
              <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
              <span>No proprietary dependencies</span>
            </div>
            <div className="flex items-center gap-2 text-zinc-200">
              <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
              <span>Zero bloated page builders</span>
            </div>
            <div className="flex items-center gap-2 text-zinc-200">
              <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
              <span>Direct engineer communication</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="p-6 rounded-2xl border border-white/[0.08] bg-[#0C0E13] space-y-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-white">
              Primary Technology Ecosystem
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              {[
                'React 19',
                'TypeScript',
                'Tailwind CSS v4',
                'Node.js & Express',
                'Vite Bundler',
                'Stripe Checkout API',
                'REST & WebSockets',
                'Cloud Run & Vercel'
              ].map((tech) => (
                <span
                  key={tech}
                  className="px-3 py-1.5 rounded-lg bg-[#12151D] border border-white/[0.08] text-zinc-300"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="p-6 rounded-2xl border border-white/[0.1] bg-[#0C0E13] space-y-3">
            <div className="text-[11px] uppercase tracking-[0.14em] text-sky-400 font-semibold">
              International Delivery
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">
              Serving businesses across Pakistan, the United States, United Kingdom, Canada, Australia, and worldwide with multi-currency payment workflows and direct WhatsApp support.
            </p>
          </div>
        </div>
      </div>

      {teamMembers.length > 0 && (
        <div className="pt-4 border-t border-white/[0.07]">
          <TeamSection members={teamMembers} embedded />
        </div>
      )}

      <div className="p-8 rounded-3xl border border-white/[0.08] bg-[#0C0E13] text-center space-y-4 max-w-3xl mx-auto">
        <h3 className="text-xl font-bold text-white">Ready to elevate your online presence?</h3>
        <p className="text-xs sm:text-sm text-zinc-400">
          Browse our collection of turnkey website templates or schedule a custom quote today.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={onExplore}
            className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 text-xs font-semibold text-[#07080A] bg-white hover:bg-zinc-200 rounded-xl transition-colors cursor-pointer"
          >
            Explore Ready-Made Catalog
          </button>
          <button
            onClick={onRequestCustom}
            className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 text-xs font-semibold text-zinc-200 hover:text-white bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.09] rounded-xl transition-colors cursor-pointer"
          >
            Request Custom Development
          </button>
        </div>
      </div>
    </div>
  );
};
