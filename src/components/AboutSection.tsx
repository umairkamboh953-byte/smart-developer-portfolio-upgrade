import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { PublicTeamMember } from '../types';
import { TeamSection } from './TeamSection';

interface AboutSectionProps {
  onExplore: () => void;
  onRequestCustom: () => void;
  teamMembers?: PublicTeamMember[];
}

export const AboutSection: React.FC<AboutSectionProps> = ({ onExplore, onRequestCustom, teamMembers = [] }) => {
  const [photoError, setPhotoError] = useState(false);

  return (
    <div className="py-10 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 sm:space-y-20 animate-in fade-in duration-300">
      {/* Split Architectural Studio Masthead */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center pb-12 border-b border-white/[0.1]">
        <div className="lg:col-span-6 space-y-4">
          <div className="inline-flex items-center gap-2.5 text-[11px] font-mono uppercase tracking-[0.14em] text-zinc-400">
            <span className="w-5 h-[2px] bg-[#2563EB]" />
            <span>01 &mdash; About Elvora Vision</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-[-0.03em] text-[#F4F2ED] leading-[1.08] [text-wrap:balance]">
            Architecting High-Performance{' '}
            <span className="font-editorial italic font-medium">Web Systems</span>
          </h1>
          <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
            Elvora Vision is an independent web engineering studio built to bridge architectural interface craft, rapid modern development workflows, and unminified source code ownership.
          </p>
        </div>

        <div className="lg:col-span-6">
          {!photoError && (
            <div className="rounded-lg overflow-hidden border border-white/[0.12] bg-[#111114] aspect-[16/10]">
              <img
                src="/assets/images/banner_studio_team_1797159228006.jpg"
                alt="Elvora Vision engineering studio workspace"
                width={1376}
                height={768}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setPhotoError(true)}
                className="w-full h-full object-cover"
              />
            </div>
          )}
        </div>
      </div>

      {/* Philosophy & Ecosystem */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        <div className="lg:col-span-7 space-y-5 text-sm text-zinc-300 leading-relaxed">
          <h2 className="text-2xl font-bold text-[#F4F2ED] tracking-tight">
            Engineering Philosophy
          </h2>
          <p>
            Modern businesses need more than cookie-cutter site builders. They need fast, responsive, and maintainable web applications with zero vendor lock-in. By pairing modern engineering tooling with disciplined software design, we deliver production-grade websites without agency bloat.
          </p>
          <p>
            Whether acquiring a turnkey website package or contracting bespoke engineering, clients receive unminified TypeScript and React source code that their team can customize, host, and scale anywhere.
          </p>

          <div className="pt-4 border-t border-white/[0.09] grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="flex items-center gap-2.5 text-zinc-200">
              <Check className="w-4 h-4 text-[#2563EB] shrink-0" />
              <span>Full unminified code ownership</span>
            </div>
            <div className="flex items-center gap-2.5 text-zinc-200">
              <Check className="w-4 h-4 text-[#2563EB] shrink-0" />
              <span>Zero proprietary runtime lock-in</span>
            </div>
            <div className="flex items-center gap-2.5 text-zinc-200">
              <Check className="w-4 h-4 text-[#2563EB] shrink-0" />
              <span>Clean component separation</span>
            </div>
            <div className="flex items-center gap-2.5 text-zinc-200">
              <Check className="w-4 h-4 text-[#2563EB] shrink-0" />
              <span>Direct engineer handover</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <div className="p-6 rounded-lg border border-white/[0.1] bg-[#111114] space-y-4">
            <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-zinc-400">
              Primary Technology Ecosystem
            </div>
            <div className="flex flex-wrap gap-2 text-xs font-mono">
              {[
                'React 19',
                'TypeScript',
                'Tailwind CSS v4',
                'Node.js & Express',
                'Vite Bundler',
                'Stripe API',
                'Firebase & Firestore',
                'Cloud Run & Vercel'
              ].map((tech) => (
                <span
                  key={tech}
                  className="px-2.5 py-1 rounded-md bg-[#09090B] border border-white/[0.1] text-zinc-300"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="p-6 rounded-lg border border-white/[0.1] bg-[#111114] space-y-2.5">
            <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-zinc-400">
              International Delivery
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">
              Serving clients across Pakistan, the United States, United Kingdom, Canada, Australia, and worldwide with multi-currency payment support and direct WhatsApp communication.
            </p>
          </div>
        </div>
      </div>

      {teamMembers.length > 0 && (
        <div className="pt-8 border-t border-white/[0.09]">
          <TeamSection members={teamMembers} embedded />
        </div>
      )}

      {/* Clean Closing Row */}
      <div className="pt-10 border-t border-white/[0.1] flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <h3 className="text-xl font-bold text-[#F4F2ED]">Ready to launch your next platform?</h3>
          <p className="text-xs sm:text-sm text-zinc-400">
            Browse ready-made packages or submit specifications for a tailored custom build.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onExplore}
            className="min-h-[44px] px-6 py-2.5 text-xs font-semibold text-[#09090B] bg-[#F4F2ED] hover:bg-white rounded-md transition-colors cursor-pointer"
          >
            Explore Catalog
          </button>
          <button
            type="button"
            onClick={onRequestCustom}
            className="min-h-[44px] px-6 py-2.5 text-xs font-semibold text-[#F4F2ED] bg-transparent hover:bg-white/[0.06] border border-white/[0.18] hover:border-[#2563EB]/60 rounded-md transition-colors cursor-pointer"
          >
            Request Custom Build
          </button>
        </div>
      </div>
    </div>
  );
};
