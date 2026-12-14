import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';

interface LaunchBannerProps {
  onExplore: () => void;
  onContact: () => void;
}

export const LaunchBanner: React.FC<LaunchBannerProps> = ({ onExplore, onContact }) => {
  const [photoError, setPhotoError] = useState(false);

  return (
    <section className="py-14 sm:py-20 lg:py-24 bg-[#111114] border-b border-white/[0.09]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-14 items-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 space-y-5 sm:space-y-6"
          >
            <div className="space-y-3 max-w-2xl">
              <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.14em] text-zinc-400">
                <span className="inline-block w-4 h-[2px] bg-[#2563EB]" aria-hidden="true" />
                <span>08 — Direct Studio Delivery</span>
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-[-0.03em] text-[#F4F2ED] leading-[1.08] [text-wrap:balance]">
                Ready to Launch Your{' '}
                <span className="font-editorial italic font-medium">Next Website?</span>
              </h2>
              <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
                Select a production-tested template for immediate handover or collaborate directly with our engineering studio to bring a custom platform online.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onExplore}
                className="min-h-[48px] px-7 py-3.5 text-sm font-semibold text-[#09090B] bg-[#F4F2ED] hover:bg-white rounded-md transition-colors flex items-center justify-center gap-2 cursor-pointer group"
              >
                <span>Browse Websites</span>
                <ArrowRight className="w-4 h-4 text-[#2563EB] group-hover:translate-x-0.5 transition-transform" />
              </button>
              <button
                type="button"
                onClick={onContact}
                className="min-h-[48px] px-7 py-3.5 text-sm font-semibold text-[#F4F2ED] bg-transparent hover:bg-white/[0.06] border border-white/[0.2] hover:border-[#2563EB]/70 rounded-md transition-colors flex items-center justify-center cursor-pointer"
              >
                <span>Contact Studio</span>
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            {!photoError && (
              <div className="rounded-lg overflow-hidden border border-white/[0.12] bg-[#09090B] aspect-[16/10]">
                <img
                  src="/assets/images/banner_studio_team_1797159228006.jpg"
                  alt="Elvora Vision architectural engineering office"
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
