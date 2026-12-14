import React from 'react';
import { motion } from 'motion/react';

export const HowItWorks: React.FC = () => {
  const steps = [
    {
      num: '01',
      title: 'Explore Catalog',
      desc: 'Browse categorized production websites and select the architecture aligned with your market.'
    },
    {
      num: '02',
      title: 'Inspect Live Demo',
      desc: 'Test interactive layouts across desktop and mobile viewports before committing.'
    },
    {
      num: '03',
      title: 'Review Specs & Price',
      desc: 'Verify transparent pricing in your currency, included modules, and optional add-ons.'
    },
    {
      num: '04',
      title: 'Place Order Request',
      desc: 'Complete checkout via Bank Wire, Wise, Payoneer, USDT, or direct card invoice.'
    },
    {
      num: '05',
      title: 'Receive Source Code',
      desc: 'Download the unminified ZIP repository, documentation, and direct developer support.'
    }
  ];

  return (
    <section className="py-14 sm:py-20 lg:py-24 border-b border-black/[0.1] bg-[#F4F2ED] text-[#09090B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col lg:flex-row lg:items-end justify-between mb-10 sm:mb-14 gap-4 sm:gap-5"
        >
          <div className="space-y-2.5 max-w-xl">
            <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.14em] text-zinc-600">
              <span className="inline-block w-4 h-[2px] bg-[#2563EB]" aria-hidden="true" />
              <span>06 — Acquisition Workflow</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#09090B] [text-wrap:balance]">
              How It <span className="font-editorial italic font-medium">Works</span>
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-zinc-600 max-w-md leading-relaxed">
            A clear, verifiable five-stage acquisition path from initial demo inspection to clean repository delivery.
          </p>
        </motion.div>

        {/* Open Architectural Sequence — zero enclosing card box */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 sm:gap-8 lg:gap-6">
          {steps.map((s, idx) => (
            <motion.div
              key={s.num}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="pt-4 sm:pt-5 border-t-2 border-[#09090B] hover:border-[#2563EB] transition-colors flex flex-col justify-between gap-3 group"
            >
              <div className="space-y-2.5">
                <span className="font-mono text-xs font-semibold text-zinc-500 group-hover:text-[#2563EB] transition-colors tabular-nums block">
                  {s.num}
                </span>
                <h3 className="text-base font-bold text-[#09090B] tracking-tight">
                  {s.title}
                </h3>
                <p className="text-xs sm:text-[13px] text-zinc-600 leading-relaxed">
                  {s.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
