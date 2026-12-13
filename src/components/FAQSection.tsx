import React, { useState } from 'react';
import { FAQItem } from '../types';
import { ChevronDown, HelpCircle } from 'lucide-react';

interface FAQSectionProps {
  faqs: FAQItem[];
}

export const FAQSection: React.FC<FAQSectionProps> = ({ faqs }) => {
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id || null);

  const toggle = (id: string) => {
    setOpenId(openId === id ? null : id);
  };

  return (
    <section className="py-20 sm:py-24 border-b border-white/[0.07] bg-[#0A0B0F] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-3">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-sky-400">
              Clear Answers
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
              Frequently Asked Questions
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              Everything you need to know about purchasing website source code, live interactive previews, and custom contracts.
            </p>
          </div>

          <div className="lg:col-span-8 rounded-2xl border border-white/[0.08] bg-[#0C0E13] divide-y divide-white/[0.07] overflow-hidden">
            {faqs.map((faq) => {
              const isOpen = openId === faq.id;
              return (
                <div key={faq.id} className="transition-colors">
                  <button
                    onClick={() => toggle(faq.id)}
                    className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors cursor-pointer"
                  >
                    <div className="space-y-1">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-sky-400 block">
                        {faq.category}
                      </span>
                      <h3 className="text-sm sm:text-base font-semibold text-white">
                        {faq.question}
                      </h3>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-zinc-400 transition-transform duration-200 shrink-0 ${
                        isOpen ? 'rotate-180 text-white' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-6 pt-1 text-xs sm:text-sm text-zinc-300 leading-relaxed">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
