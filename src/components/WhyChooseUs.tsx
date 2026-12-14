import React from 'react';
import { motion } from 'motion/react';
import { Check } from 'lucide-react';

export const WhyChooseUs: React.FC = () => {
  const pillars = [
    {
      title: 'Responsive Architecture',
      description: 'Engineered fluid grids tested across mobile viewports, tablets, and ultra-wide desktop displays with zero layout shifts.'
    },
    {
      title: 'Editorial UI & Visual Precision',
      description: 'Structured typographic hierarchy, measured tonal contrast, and restrained micro-interactions built for brand credibility.'
    },
    {
      title: 'Modular Unminified Codebase',
      description: 'Readable TypeScript files, decoupled React components, and zero obfuscated bundles or bloated agency scripts.'
    },
    {
      title: 'Built for Rapid Adaptation',
      description: 'Swap brand assets, color variables, copy, and checkout credentials cleanly without rewriting core mechanics.'
    },
    {
      title: 'Direct Engineer Handover',
      description: 'Receive setup documentation and practical deployment support directly from the engineers who authored the code.'
    },
    {
      title: 'Full Commercial Rights',
      description: 'Every package grants permanent single-entity commercial ownership with zero recurring template royalties.'
    }
  ];

  return (
    <section className="py-14 sm:py-20 lg:py-24 border-b border-white/[0.09] bg-[#09090B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 sm:gap-12 lg:gap-16 items-start">
          {/* Left Editorial Manifesto & Client Assurance */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 space-y-6"
          >
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.14em] text-zinc-400">
                <span className="inline-block w-4 h-[2px] bg-[#2563EB]" aria-hidden="true" />
                <span>03 — Engineering Standards</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#F4F2ED] leading-[1.08] [text-wrap:balance]">
                Why Founders &amp; Agencies Choose{' '}
                <span className="font-editorial italic font-medium">Elvora Vision</span>
              </h2>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Every release is authored with commercial-grade discipline so your team launches on a fast, maintainable foundation rather than brittle site builders.
              </p>
            </div>

            <div className="pt-6 border-t border-white/[0.12] space-y-4">
              <div className="text-xs font-mono uppercase tracking-[0.12em] text-[#F4F2ED]">
                Deliverable Integrity Guarantee
              </div>
              <p className="text-xs sm:text-[13px] text-zinc-400 leading-relaxed">
                No encrypted templates, no proprietary runtime lock-in, and no hidden subscription gates. You own the source directory outright.
              </p>
              <ul className="space-y-2.5 pt-1 text-xs text-zinc-200">
                <li className="flex items-center gap-2.5">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Full unminified TypeScript &amp; React source ZIP</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Production Vite &amp; Tailwind build configuration</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Verified live preview before acquisition</span>
                </li>
              </ul>
            </div>
          </motion.div>

          {/* Right Structural Hairline Spec Grid */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 border-t border-l border-white/[0.1]">
            {pillars.map((pillar, idx) => {
              const indexLabel = String(idx + 1).padStart(2, '0');
              return (
                <motion.div
                  key={pillar.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.4, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
                  className="p-5 sm:p-7 border-r border-b border-white/[0.1] bg-[#09090B] hover:bg-[#111114] transition-colors space-y-2.5 sm:space-y-3"
                >
                  <span className="font-mono text-[11px] font-medium text-zinc-500 tabular-nums block">
                    {indexLabel}
                  </span>
                  <h3 className="text-base font-bold text-[#F4F2ED] tracking-tight">
                    {pillar.title}
                  </h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    {pillar.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
