import React from 'react';
import { motion } from 'motion/react';
import { Smartphone, Layout, FileCode2, Sliders, Headset, CheckCircle2 } from 'lucide-react';

export const WhyChooseUs: React.FC = () => {
  const pillars = [
    {
      icon: Smartphone,
      title: 'Responsive Architecture',
      description: 'Tested across mobile viewports, high-density tablets, and ultra-wide desktop displays with zero layout breaks.'
    },
    {
      icon: Layout,
      title: 'Modern UI & Design Precision',
      description: 'Crafted with premium typography, refined dark-mode contrast ratios, and purposeful micro-interactions.'
    },
    {
      icon: FileCode2,
      title: 'Organized, Modular Source Code',
      description: 'Clean TypeScript structures, reusable React components, and zero tangled dependencies or messy spaghetti scripts.'
    },
    {
      icon: Sliders,
      title: 'Ready for Customization',
      description: 'Adapt logos, colors, typography, payment providers, and content without breaking underlying mechanics.'
    },
    {
      icon: Headset,
      title: 'Direct Developer Support',
      description: 'Receive direct assistance from the developer who built the codebase, including setup guidance and deployment tips.'
    }
  ];

  return (
    <section className="py-20 sm:py-24 border-b border-white/[0.07] bg-[#07080A] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col lg:flex-row lg:items-end justify-between mb-12 sm:mb-14 gap-5"
        >
          <div className="space-y-2 max-w-xl">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-sky-400">
              Engineering Standards
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
              Why Choose Elvora Vision?
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-md leading-relaxed">
            Every website is designed and coded with commercial-grade rigor, ensuring your business launches on a fast, maintainable foundation.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {/* Flagship Assurance Bento Card spanning 2 cols on desktop */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="md:col-span-2 lg:col-span-2 p-7 sm:p-8 rounded-2xl border border-white/[0.12] bg-gradient-to-br from-[#121620] via-[#0C0E13] to-[#090B0F] flex flex-col justify-between gap-6 relative overflow-hidden group"
          >
            <div className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 bg-sky-500/10 blur-3xl rounded-full" aria-hidden="true" />
            <div className="space-y-3 max-w-xl relative z-10">
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-sky-400">
                Client Assurance
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                Deliverable Integrity &amp; Zero Lock-In
              </h3>
              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                No obscured files, encrypted templates, or proprietary lock-in. You receive clean, unminified TypeScript &amp; React source code with full commercial rights for your business or agency clients.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 border-t border-white/[0.07] text-xs text-emerald-400 font-medium relative z-10">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Full commercial rights included</span>
              </div>
              <div className="flex items-center gap-2 text-zinc-300">
                <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
                <span>Direct deployment guidance</span>
              </div>
            </div>
          </motion.div>

          {pillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            const indexLabel = String(idx + 1).padStart(2, '0');
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                className="p-6 rounded-2xl border border-white/[0.08] bg-[#0C0E13] hover:border-white/[0.18] hover:bg-[#11141C] transition-all duration-300 flex flex-col justify-between gap-4"
              >
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-sky-400">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="font-mono text-[11px] font-semibold text-zinc-500">
                    {indexLabel}
                  </span>
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-base font-bold text-white">{pillar.title}</h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">{pillar.description}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
