import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Check } from 'lucide-react';

interface CustomDevSectionProps {
  onOpenCustomQuote: () => void;
}

export const CustomDevSection: React.FC<CustomDevSectionProps> = ({ onOpenCustomQuote }) => {
  const [photoError, setPhotoError] = useState(false);

  return (
    <section className="py-14 sm:py-20 lg:py-24 border-b border-white/[0.09] bg-[#09090B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-14 items-center">
          {/* Left Editorial Specification Brief */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 space-y-5 sm:space-y-6"
          >
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.14em] text-zinc-400">
                <span className="inline-block w-4 h-[2px] bg-[#2563EB]" aria-hidden="true" />
                <span>05 — Bespoke Engineering Services</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#F4F2ED] leading-[1.08] [text-wrap:balance]">
                Need Something Built{' '}
                <span className="font-editorial italic font-medium">From Scratch?</span>
              </h2>
              <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
                When your business requires custom user workflows, bespoke visual identity, private database architecture, or tailored payment integrations beyond ready-made templates, we engineer dedicated builds end to end.
              </p>
            </div>

            <div className="border-t border-white/[0.1] pt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-zinc-200">
              <div className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-[#2563EB] shrink-0" />
                <span>Custom UI &amp; Design Systems</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-[#2563EB] shrink-0" />
                <span>Database &amp; REST API Integration</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-[#2563EB] shrink-0" />
                <span>Milestone-Based Delivery</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-[#2563EB] shrink-0" />
                <span>Response Within 4–12 Hours</span>
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={onOpenCustomQuote}
                className="w-full sm:w-auto min-h-[48px] px-7 py-3.5 text-sm font-semibold text-[#09090B] bg-[#F4F2ED] hover:bg-white rounded-md transition-colors inline-flex items-center justify-center gap-2 cursor-pointer group"
              >
                <span>Get a Custom Quote</span>
                <ArrowRight className="w-4 h-4 text-[#2563EB] group-hover:translate-x-0.5 transition-transform" />
              </button>
              <span className="text-xs text-zinc-400">
                Reviewed directly by our lead engineer.
              </span>
            </div>
          </motion.div>

          {/* Right Clean Un-Obscured Studio Photography */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            {!photoError && (
              <div className="rounded-lg overflow-hidden border border-white/[0.12] bg-[#111114] aspect-[16/10]">
                <img
                  src="/assets/images/banner_custom_engineering_1797159225375.jpg"
                  alt="Elvora Vision dual-monitor engineering studio"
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
          </motion.div>
        </div>
      </div>
    </section>
  );
};
