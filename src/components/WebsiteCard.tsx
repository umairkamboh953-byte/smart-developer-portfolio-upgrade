import React from 'react';
import { WebsiteListing, CurrencyCode } from '../types';
import { formatPrice } from '../utils/currency';
import { Eye, ShoppingBag, ArrowUpRight } from 'lucide-react';
import { ImageWithFallback } from './ImageWithFallback';

interface WebsiteCardProps {
  listing: WebsiteListing;
  currency: CurrencyCode;
  onLiveDemo: (listing: WebsiteListing) => void;
  onViewDetails: (listing: WebsiteListing) => void;
  onBuy: (listing: WebsiteListing) => void;
  featuredLead?: boolean;
}

export const WebsiteCard: React.FC<WebsiteCardProps> = React.memo(({
  listing,
  currency,
  onLiveDemo,
  onViewDetails,
  onBuy,
  featuredLead = false
}) => {
  const previewSlug = listing.slug || listing.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 28);

  if (featuredLead) {
    return (
      <article className="group rounded-lg overflow-hidden border border-white/[0.11] bg-[#111114] hover:border-white/[0.26] transition-colors duration-200 grid grid-cols-1 lg:grid-cols-12">
        {/* Left architectural viewport preview */}
        <button
          type="button"
          onClick={() => onViewDetails(listing)}
          aria-label={`View specifications for ${listing.title}`}
          className="lg:col-span-7 flex flex-col text-left bg-[#0B0B0E] border-b lg:border-b-0 lg:border-r border-white/[0.08] cursor-pointer overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
        >
          {/* Minimal studio browser chrome */}
          <div className="w-full h-8 px-3.5 bg-[#0B0B0E] border-b border-white/[0.08] flex items-center justify-between gap-3 select-none shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <span className="inline-block w-2 h-2 border border-white/30 rounded-[2px] shrink-0" aria-hidden="true" />
              <span className="font-mono text-[10px] text-zinc-400 truncate">
                elvoravision.studio/{previewSlug}
              </span>
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#60A5FA] shrink-0">
              Flagship Build
            </span>
          </div>

          <div className="relative w-full aspect-[16/10] lg:flex-1 lg:min-h-[330px] overflow-hidden bg-[#17171B]">
            <ImageWithFallback
              src={listing.thumbnail}
              alt={listing.title}
              category={listing.category}
              title={listing.title}
              loading="eager"
              width={1200}
              height={896}
              sizes="(max-width: 1024px) 100vw, 60vw"
              className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500 ease-out"
            />
          </div>
        </button>

        {/* Right architectural dossier */}
        <div className="lg:col-span-5 p-5 sm:p-7 lg:p-8 flex flex-col justify-between gap-5 sm:gap-6">
          <div className="space-y-3.5 sm:space-y-4">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/[0.08] text-[11px] font-mono uppercase tracking-[0.1em]">
              <span className="text-[#F4F2ED] truncate">{listing.category}</span>
              <span className="text-zinc-400 shrink-0">Featured Release</span>
            </div>

            <h3 className="text-xl sm:text-2xl font-bold text-[#F4F2ED] leading-snug tracking-tight">
              <button
                type="button"
                onClick={() => onViewDetails(listing)}
                className="text-left hover:text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] rounded-sm"
              >
                {listing.title}
              </button>
            </h3>

            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed line-clamp-3">
              {listing.shortDescription}
            </p>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono text-zinc-400 pt-1">
              {listing.techStack.slice(0, 4).map((tech, i) => (
                <React.Fragment key={tech}>
                  {i > 0 && <span aria-hidden="true" className="text-zinc-700">·</span>}
                  <span>{tech}</span>
                </React.Fragment>
              ))}
            </div>
          </div>

          <div className="pt-4 sm:pt-5 border-t border-white/[0.09] space-y-4">
            <div className="flex items-baseline justify-between gap-3">
              <div>
                <span className="text-[10px] font-mono text-zinc-500 block uppercase tracking-[0.1em]">
                  Unminified Source License
                </span>
                <span className="text-xl sm:text-2xl font-bold text-[#F4F2ED] font-mono tabular-nums">
                  {formatPrice(listing.priceUSD, currency, listing.pricePKR)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onViewDetails(listing)}
                className="text-xs font-medium text-zinc-300 hover:text-[#60A5FA] transition-colors flex items-center gap-1 cursor-pointer py-1"
              >
                <span>View Specs</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onLiveDemo(listing)}
                className="w-full min-h-[44px] py-2.5 px-3 text-xs font-medium text-[#F4F2ED] bg-transparent hover:bg-white/[0.06] border border-white/[0.16] hover:border-white/[0.32] rounded-md transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5 shrink-0" />
                <span>Live Demo</span>
              </button>

              <button
                type="button"
                onClick={() => onBuy(listing)}
                className="w-full min-h-[44px] py-2.5 px-3 text-xs font-semibold text-[#09090B] bg-[#F4F2ED] hover:bg-white rounded-md transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5 shrink-0 text-[#2563EB]" />
                <span>Buy Website</span>
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group h-full rounded-lg overflow-hidden border border-white/[0.1] bg-[#111114] hover:border-white/[0.26] transition-colors duration-200 flex flex-col justify-between">
      {/* Studio Viewport Chrome + Screenshot Frame */}
      <div className="flex flex-col bg-[#0B0B0E] border-b border-white/[0.08]">
        <div className="h-7 px-3 bg-[#0B0B0E] border-b border-white/[0.07] flex items-center justify-between gap-2 select-none">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="inline-block w-1.5 h-1.5 border border-white/30 rounded-[1px] shrink-0" aria-hidden="true" />
            <span className="font-mono text-[10px] text-zinc-500 truncate">
              /{previewSlug}
            </span>
          </div>
          <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-zinc-400 group-hover:text-[#60A5FA] transition-colors shrink-0">
            Preview
          </span>
        </div>

        <div className="relative aspect-[16/10] overflow-hidden bg-[#17171B]">
          <button
            type="button"
            onClick={() => onViewDetails(listing)}
            aria-label={`Inspect details for ${listing.title}`}
            className="block w-full h-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            <ImageWithFallback
              src={listing.thumbnail}
              alt={listing.title}
              category={listing.category}
              title={listing.title}
              loading="lazy"
              width={1200}
              height={896}
              sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 380px"
              className="w-full h-full object-cover group-hover:scale-[1.025] transition-transform duration-500 ease-out"
            />
          </button>

          {/* Minimal Desktop Hover Trigger */}
          <div className="hidden sm:flex pointer-events-none absolute inset-0 bg-[#09090B]/55 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-200 items-center justify-center">
            <button
              type="button"
              onClick={() => onLiveDemo(listing)}
              className="pointer-events-auto px-4 py-2 text-xs font-semibold text-[#09090B] bg-[#F4F2ED] hover:bg-white rounded-md transition-colors flex items-center gap-1.5 cursor-pointer shadow-lg"
            >
              <Eye className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>Interactive Demo</span>
            </button>
          </div>
        </div>
      </div>

      {/* Content Block */}
      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-5">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-[11px] font-mono text-zinc-400">
            <span className="text-zinc-200 uppercase tracking-[0.06em] truncate">{listing.category}</span>
            <span aria-hidden="true" className="text-zinc-600">·</span>
            <span className="shrink-0">{listing.techStack[0]}</span>
            {listing.techStack[1] && (
              <>
                <span aria-hidden="true" className="text-zinc-600 hidden sm:inline">·</span>
                <span className="hidden sm:inline shrink-0">{listing.techStack[1]}</span>
              </>
            )}
          </div>

          <h3 className="text-base sm:text-lg font-bold text-[#F4F2ED] line-clamp-2 leading-snug">
            <button
              type="button"
              onClick={() => onViewDetails(listing)}
              className="text-left hover:text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] rounded-sm"
            >
              {listing.title}
            </button>
          </h3>

          <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
            {listing.shortDescription}
          </p>
        </div>

        {/* Footer Specs & Flat Architectural CTAs */}
        <div className="pt-4 border-t border-white/[0.08] space-y-3.5">
          <div className="flex items-baseline justify-between">
            <div>
              <span className="text-[10px] font-mono text-zinc-500 block uppercase tracking-[0.1em]">
                Source Code
              </span>
              <span className="text-base sm:text-lg font-bold text-[#F4F2ED] font-mono tabular-nums">
                {formatPrice(listing.priceUSD, currency, listing.pricePKR)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onViewDetails(listing)}
              className="text-xs text-zinc-400 hover:text-[#60A5FA] transition-colors flex items-center gap-1 cursor-pointer py-1"
            >
              <span>View Specs</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onLiveDemo(listing)}
              className="w-full min-h-[44px] py-2 px-3 text-xs font-medium text-[#F4F2ED] bg-transparent hover:bg-white/[0.06] border border-white/[0.15] hover:border-white/[0.3] rounded-md transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 shrink-0" />
              <span>Live Demo</span>
            </button>

            <button
              type="button"
              onClick={() => onBuy(listing)}
              className="w-full min-h-[44px] py-2 px-3 text-xs font-semibold text-[#09090B] bg-[#F4F2ED] hover:bg-white rounded-md transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5 shrink-0 text-[#2563EB]" />
              <span>Buy Website</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
});
