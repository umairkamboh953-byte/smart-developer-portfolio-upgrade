import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FAQItem } from '../types';
import { Plus, Minus } from 'lucide-react';

interface FAQSectionProps {
  faqs: FAQItem[];
}

export const FAQSection: React.FC<FAQSectionProps> = ({ faqs }) => {
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id || null);

  const toggle = (id: string) => {
    setOpenId(openId === id ? null : id);
  };

  return (
    <section className="py-14 sm:py-20 lg:py-24 border-b border-white/[0.09] bg-[#09090B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-16 items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-3">
            <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.14em] text-zinc-400">
              <span className="inline-block w-4 h-[2px] bg-[#2563EB]" aria-hidden="true" />
              <span>07 — Documentation</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#F4F2ED] [text-wrap:balance]">
              Frequently Asked{' '}
              <span className="font-editorial italic font-medium">Questions</span>
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              Clear answers regarding source code licensing, interactive demos, customization add-ons, and direct delivery.
            </p>
          </div>

          <div className="lg:col-span-8 border-y border-white/[0.12] divide-y divide-white/[0.09]">
            {faqs.map((faq) => {
              const isOpen = openId === faq.id;
              const triggerId = `faq-trigger-${faq.id}`;
              const panelId = `faq-panel-${faq.id}`;
              return (
                <div
                  key={faq.id}
                  className={`transition-colors ${isOpen ? 'bg-white/[0.02]' : ''}`}
                >
                  <button
                    id={triggerId}
                    type="button"
                    onClick={() => toggle(faq.id)}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    className="w-full py-4 sm:py-5 px-2 sm:px-3 text-left flex items-start justify-between gap-4 sm:gap-6 hover:text-white transition-colors cursor-pointer group"
                  >
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono uppercase tracking-[0.12em] text-zinc-500 block">
                        {faq.category}
                      </span>
                      <h3 className="text-sm sm:text-base font-semibold text-[#F4F2ED] group-hover:text-white leading-snug">
                        {faq.question}
                      </h3>
                    </div>
                    <span
                      className={`w-7 h-7 rounded-md border flex items-center justify-center transition-colors shrink-0 mt-1 ${
                        isOpen
                          ? 'border-[#2563EB] bg-[#2563EB]/15 text-[#60A5FA]'
                          : 'border-white/[0.12] text-zinc-400 group-hover:text-[#F4F2ED] group-hover:border-white/[0.25]'
                      }`}
                      aria-hidden="true"
                    >
                      {isOpen ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={panelId}
                        role="region"
                        aria-labelledby={triggerId}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-2 sm:px-3 pb-5 text-xs sm:text-sm text-zinc-300 leading-[1.7] max-w-2xl">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
