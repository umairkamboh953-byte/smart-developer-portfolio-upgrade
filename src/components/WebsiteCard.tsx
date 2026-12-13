import React from 'react';
import { WebsiteListing, CurrencyCode } from '../types';
import { formatPrice } from '../utils/currency';
import { Eye, ShoppingBag, ArrowRight, Code } from 'lucide-react';
import { ImageWithFallback } from './ImageWithFallback';

interface WebsiteCardProps {
  listing: WebsiteListing;
  currency: CurrencyCode;
  onLiveDemo: (listing: WebsiteListing) => void;
  onViewDetails: (listing: WebsiteListing) => void;
  onBuy: (listing: WebsiteListing) => void;
}

export const WebsiteCard: React.FC<WebsiteCardProps> = React.memo(({
  listing,
  currency,
  onLiveDemo,
  onViewDetails,
  onBuy
}) => {
  return (
    <div className="group h-full rounded-2xl overflow-hidden border border-white/[0.08] bg-[#0C0E13] hover:border-white/[0.2] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between shadow-lg hover:shadow-2xl hover:shadow-black/70 relative">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10" />
      {/* Top Preview Image Container */}
      <div className="relative aspect-[16/10] overflow-hidden bg-[#12151D] ring-1 ring-inset ring-white/[0.05]">
        <ImageWithFallback
          src={listing.thumbnail}
          alt={listing.title}
          category={listing.category}
          title={listing.title}
          loading="lazy"
          width={1200}
          height={896}
          sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 380px"
          className="w-full h-full object-cover group-hover:scale-[1.035] transition-transform duration-500"
        />
        {/* Subtle bottom scrim blending cleanly into card surface */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0C0E13] via-transparent to-transparent opacity-60" />

        {/* Hover Quick-Demo Overlay (Desktop) */}
        <div className="hidden sm:flex absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity items-center justify-center gap-3 backdrop-blur-[2px]">
          <button
            onClick={() => onLiveDemo(listing)}
            className="px-4 py-2 text-xs font-semibold text-[#07080A] bg-white hover:bg-zinc-200 rounded-lg shadow-lg transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Interactive Demo</span>
          </button>
        </div>
      </div>

      {/* Content Container */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-2">
          {/* Metadata */}
          <div className="flex items-center gap-2 text-[11px] sm:text-xs text-zinc-400">
            <span className="text-sky-400 font-medium">{listing.category}</span>
            <span aria-hidden="true" className="text-zinc-600">·</span>
            <span>{listing.techStack[0]}</span>
            {listing.techStack[1] && (
              <>
                <span aria-hidden="true" className="text-zinc-600">·</span>
                <span className="hidden sm:inline">{listing.techStack[1]}</span>
              </>
            )}
          </div>

          {/* Title */}
          <h3
            onClick={() => onViewDetails(listing)}
            className="text-base font-bold text-white hover:text-sky-300 transition-colors cursor-pointer line-clamp-2 leading-snug"
          >
            {listing.title}
          </h3>

          {/* Short description */}
          <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
            {listing.shortDescription}
          </p>
        </div>

        {/* Footer Area: Price & Functional Action Controls */}
        <div className="pt-4 border-t border-white/[0.07] space-y-3">
          <div className="flex items-baseline justify-between">
            <div>
              <span className="text-[10px] text-zinc-500 block uppercase tracking-[0.1em] font-medium">
                Source Code
              </span>
              <span className="text-base sm:text-lg font-bold text-white font-mono tabular-nums">
                {formatPrice(listing.priceUSD, currency, listing.pricePKR)}
              </span>
            </div>
            <button
              onClick={() => onViewDetails(listing)}
              className="text-xs text-zinc-400 hover:text-white transition-colors flex items-center gap-1 cursor-pointer py-1"
            >
              <span>View Specs</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {/* Action Buttons Row with 44px min touch height on mobile */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => onLiveDemo(listing)}
              className="w-full min-h-[44px] py-2 px-3 text-xs font-medium text-zinc-200 bg-white/[0.05] hover:bg-white/[0.1] hover:text-white border border-white/[0.09] rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98]"
            >
              <Eye className="w-3.5 h-3.5 shrink-0" />
              <span>Live Demo</span>
            </button>

            <button
              onClick={() => onBuy(listing)}
              className="w-full min-h-[44px] py-2 px-3 text-xs font-semibold text-[#07080A] bg-white hover:bg-zinc-200 rounded-xl shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98]"
            >
              <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
              <span>Buy Website</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
});
