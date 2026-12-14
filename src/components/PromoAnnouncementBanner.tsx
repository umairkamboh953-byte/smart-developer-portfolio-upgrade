import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, ArrowRight, X } from 'lucide-react';

interface PromoAnnouncementBannerProps {
  visible: boolean;
  onClaimOffer: () => void;
  onDismiss: () => void;
}

export const PromoAnnouncementBanner: React.FC<PromoAnnouncementBannerProps> = ({
  visible,
  onClaimOffer,
  onDismiss,
}) => {
  return (
    <AnimatePresence initial={false}>
      {visible && (
        <motion.aside
          key="elvora-promo-banner"
          aria-label="Promotional offer"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full overflow-hidden bg-[#060913] border-b border-[#2563EB]/35 text-[#F4F2ED] z-40 print:hidden"
        >
          {/* Subtle electric-blue top hairline & ambient glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#3B82F6]/80 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_120%_at_50%_0%,rgba(37,99,235,0.22),transparent_75%)]"
          />

          <div className="relative max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2 sm:py-0 sm:min-h-[42px] flex items-center justify-between sm:justify-center gap-2 sm:gap-4">
            {/* Announcement Content + CTA */}
            <div className="flex flex-wrap sm:flex-nowrap items-center justify-start sm:justify-center gap-x-2.5 gap-y-1 min-w-0 flex-1 sm:flex-initial pr-1 sm:pr-8">
              <div className="flex items-center gap-2 min-w-0">
                <motion.span
                  aria-hidden="true"
                  animate={{
                    scale: [1, 1.16, 1],
                    opacity: [0.85, 1, 0.85],
                    rotate: [0, 8, 0],
                  }}
                  transition={{
                    duration: 3.2,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#2563EB]/15 border border-[#3B82F6]/35 text-[#60A5FA] shrink-0"
                >
                  <Sparkles className="w-3 h-3" />
                </motion.span>

                <p className="text-[11px] sm:text-[13px] font-medium tracking-[-0.01em] text-zinc-200 leading-snug">
                  Get{' '}
                  <span className="font-bold text-[#3B82F6] sm:text-[#60A5FA] tracking-tight">
                    20% OFF
                  </span>{' '}
                  on Custom Website Development
                </p>
              </div>

              <button
                type="button"
                onClick={onClaimOffer}
                className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1 rounded-full bg-[#2563EB]/15 hover:bg-[#2563EB] text-[#93C5FD] hover:text-white border border-[#3B82F6]/45 hover:border-[#3B82F6] text-[11px] font-semibold tracking-tight transition-all duration-200 cursor-pointer shrink-0 whitespace-nowrap group shadow-[0_0_14px_rgba(37,99,235,0.2)] hover:shadow-[0_0_18px_rgba(37,99,235,0.45)]"
              >
                <span>Claim Offer</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform duration-200" />
              </button>
            </div>

            {/* Dismiss Button */}
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss promotional announcement"
              className="sm:absolute sm:right-6 lg:right-8 min-w-[28px] min-h-[28px] sm:min-w-[30px] sm:min-h-[30px] flex items-center justify-center rounded-md text-zinc-400 hover:text-[#F4F2ED] hover:bg-white/[0.08] transition-colors cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};
