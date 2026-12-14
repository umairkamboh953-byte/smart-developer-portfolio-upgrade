import React, { useState, useEffect } from 'react';
import { WebsiteListing, CurrencyCode } from '../types';
import { formatPrice } from '../utils/currency';
import {
  Eye,
  ShoppingBag,
  ArrowLeft,
  Check,
  Layers,
  Smartphone,
  ShieldCheck,
  Code2,
  FileCode,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { ImageWithFallback } from './ImageWithFallback';

interface WebsiteDetailViewProps {
  listing: WebsiteListing;
  allListings: WebsiteListing[];
  currency: CurrencyCode;
  onBack: () => void;
  onLiveDemo: (listing: WebsiteListing) => void;
  onBuy: (listing: WebsiteListing, initialAddons?: string[]) => void;
  onSelectListing: (listing: WebsiteListing) => void;
  onRequestCustom: () => void;
}

export const WebsiteDetailView: React.FC<WebsiteDetailViewProps> = ({
  listing,
  allListings,
  currency,
  onBack,
  onLiveDemo,
  onBuy,
  onSelectListing,
  onRequestCustom
}) => {
  const [activeImage, setActiveImage] = useState<string>(listing.thumbnail);

  useEffect(() => {
    setActiveImage(listing.thumbnail);
  }, [listing.id, listing.thumbnail]);

  const relatedListings = allListings
    .filter((l) => l.id !== listing.id && (l.category === listing.category || l.featured))
    .slice(0, 3);

  return (
    <div className="py-8 sm:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12 animate-in fade-in duration-300">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-400 hover:text-[#F4F2ED] transition-colors cursor-pointer min-h-[40px] py-1"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Catalog</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        {/* Left Column: Media & Architectural Specs */}
        <div className="lg:col-span-8 space-y-8 sm:space-y-10">
          <div className="rounded-lg overflow-hidden border border-white/[0.1] bg-[#111114]">
            <div className="h-8 px-3.5 bg-[#0B0B0E] border-b border-white/[0.08] flex items-center justify-between gap-2 select-none">
              <div className="flex items-center gap-2 min-w-0">
                <span className="inline-block w-2 h-2 border border-white/30 rounded-[2px] shrink-0" aria-hidden="true" />
                <span className="font-mono text-[11px] text-zinc-400 truncate">
                  elvoravision.studio/{listing.slug || listing.id}
                </span>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#60A5FA] shrink-0">
                Production Package
              </span>
            </div>
            <div className="aspect-[16/10] overflow-hidden bg-[#17171B]">
              <ImageWithFallback
                src={activeImage || listing.thumbnail}
                alt={listing.title}
                category={listing.category}
                title={listing.title}
                loading="eager"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-4 bg-[#111114] border-t border-white/[0.08] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
                <span className="font-semibold text-[#F4F2ED]">{listing.category}</span>
                <span aria-hidden="true">/</span>
                <span>{listing.techStack[0]}</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onLiveDemo(listing)}
                  className="min-h-[42px] px-4 py-2 text-xs font-semibold text-[#F4F2ED] bg-[#17171B] hover:bg-white/[0.08] border border-white/[0.14] rounded-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                  <span>Launch Interactive Demo</span>
                </button>
                {listing.liveDemoUrl && (listing.liveDemoUrl.startsWith('http://') || listing.liveDemoUrl.startsWith('https://')) && (
                  <a
                    href={listing.liveDemoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="min-h-[42px] px-3.5 py-2 text-xs font-semibold text-emerald-300 hover:text-white bg-emerald-950/50 hover:bg-emerald-900/70 border border-emerald-700/50 rounded-md transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Open Live Site</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          {listing.screenshots && listing.screenshots.length > 1 && (
            <div className="space-y-2.5">
              <h4 className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
                Page Previews &amp; Mockups
              </h4>
              <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none">
                {listing.screenshots.map((img, idx) => (
                  <button
                    type="button"
                    key={idx}
                    onClick={() => setActiveImage(img)}
                    aria-label={`Show preview image ${idx + 1} of ${listing.screenshots.length}`}
                    aria-pressed={activeImage === img}
                    className={`w-24 h-16 sm:w-28 sm:h-20 rounded-md overflow-hidden border shrink-0 transition-all cursor-pointer ${
                      activeImage === img ? 'border-[#2563EB] ring-1 ring-[#2563EB] opacity-100' : 'border-white/[0.1] opacity-65 hover:opacity-100'
                    }`}
                  >
                    <ImageWithFallback
                      src={img}
                      alt={`${listing.title} preview ${idx + 1}`}
                      category={listing.category}
                      title={listing.title}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-3">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#F4F2ED]">Project Overview</h2>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed whitespace-pre-line">
              {listing.fullDescription || listing.shortDescription}
            </p>
          </div>

          <div className="space-y-4 p-5 sm:p-6 rounded-lg border border-white/[0.1] bg-[#111114]">
            <div className="flex items-center gap-2 text-sm font-bold text-[#F4F2ED]">
              <Layers className="w-4 h-4 text-[#2563EB]" />
              <span>Included Modules &amp; Screens</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {listing.includedPages.map((page, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs text-zinc-300">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>{page}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="p-5 sm:p-6 rounded-lg border border-white/[0.1] bg-[#111114] space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-[#F4F2ED]">
                <Code2 className="w-4 h-4 text-[#2563EB]" />
                <span>Technology Stack</span>
              </div>
              <ul className="space-y-2 text-xs text-zinc-300 font-mono">
                {listing.techStack.map((tech, idx) => (
                  <li key={idx} className="flex items-center gap-2.5">
                    <span className="text-[10px] text-[#60A5FA] tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span>{tech}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-5 sm:p-6 rounded-lg border border-white/[0.1] bg-[#111114] space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-[#F4F2ED]">
                <Smartphone className="w-4 h-4 text-[#2563EB]" />
                <span>Responsive Viewport Specs</span>
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed">
                {listing.responsiveSpecs}
              </p>
              <div className="pt-2 text-[11px] text-zinc-500">
                Fluid CSS grid and flexbox layout without fixed viewport breaks.
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-6 rounded-lg border border-white/[0.1] bg-[#111114] space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-[#F4F2ED]">
              <FileCode className="w-4 h-4 text-[#2563EB]" />
              <span>What You Receive (Deliverables Package)</span>
            </div>
            <ul className="space-y-2.5">
              {listing.whatYouReceive.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-xs text-zinc-300">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right Column: Sticky Purchase Panel */}
        <div className="lg:col-span-4 space-y-6">
          <div className="lg:sticky lg:top-24 rounded-lg border border-white/[0.14] bg-[#111114] p-6 space-y-6">
            <div className="space-y-1.5">
              <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">{listing.category}</div>
              <h1 className="text-xl font-bold text-[#F4F2ED]">{listing.title}</h1>
            </div>

            <div className="pt-4 border-t border-white/[0.08]">
              <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider mb-1">
                Full Source Code License
              </div>
              <div className="text-3xl font-bold text-[#F4F2ED] font-mono tabular-nums">
                {formatPrice(listing.priceUSD, currency, listing.pricePKR)}
              </div>
              <p className="text-[11px] text-zinc-400 mt-1">
                Single commercial project license with unlimited end-users.
              </p>
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => onBuy(listing)}
                className="w-full min-h-[46px] py-3 px-4 text-xs sm:text-sm font-semibold text-[#09090B] bg-[#F4F2ED] hover:bg-white rounded-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4 text-[#2563EB]" />
                <span>Buy Website ({formatPrice(listing.priceUSD, currency, listing.pricePKR)})</span>
              </button>

              <button
                type="button"
                onClick={() => onLiveDemo(listing)}
                className="w-full min-h-[44px] py-3 px-4 text-xs font-medium text-[#F4F2ED] bg-[#09090B] hover:bg-white/[0.06] border border-white/[0.15] rounded-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Eye className="w-4 h-4" />
                <span>Interactive Live Demo</span>
              </button>

              {listing.liveDemoUrl && (listing.liveDemoUrl.startsWith('http://') || listing.liveDemoUrl.startsWith('https://')) && (
                <a
                  href={listing.liveDemoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full min-h-[40px] py-2 px-3 text-xs font-semibold text-emerald-300 hover:text-white bg-emerald-950/40 hover:bg-emerald-900/60 border border-emerald-700/40 rounded-md transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Live Website (New Tab)</span>
                </a>
              )}
            </div>

            <div className="pt-4 border-t border-white/[0.08] space-y-2 text-xs text-zinc-400">
              <div className="flex items-center gap-2 text-zinc-200">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Verified Handover &amp; Unminified Code</span>
              </div>
              <p className="text-[11px] leading-relaxed">
                Source repository archive delivered upon payment verification.
              </p>
            </div>

            {listing.customizationServices && listing.customizationServices.length > 0 && (
              <div className="pt-4 border-t border-white/[0.08] space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold text-[#F4F2ED]">
                  <span>Available Customization</span>
                  <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
                </div>
                <div className="space-y-2">
                  {listing.customizationServices.map((service, idx) => (
                    <button
                      type="button"
                      key={idx}
                      onClick={() => onBuy(listing, [service.title])}
                      className="w-full text-left p-2.5 rounded-md bg-[#09090B] hover:bg-[#17171B] border border-white/[0.08] hover:border-white/[0.22] flex items-center justify-between text-xs gap-2 transition-colors cursor-pointer"
                      title="Select this customization add-on"
                    >
                      <span className="text-zinc-300 text-[11px] sm:text-xs">{service.title}</span>
                      <span className="font-mono text-[#F4F2ED] font-semibold shrink-0">
                        +{formatPrice(service.priceUSD, currency)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-white/[0.08]">
              <button
                type="button"
                onClick={onRequestCustom}
                className="w-full min-h-[40px] py-2 text-xs text-zinc-400 hover:text-white flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>Need tailored custom development?</span>
                <span className="text-[#F4F2ED] font-medium underline underline-offset-2">Inquire →</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Related Websites */}
      {relatedListings.length > 0 && (
        <div className="pt-10 border-t border-white/[0.09] space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg sm:text-xl font-bold text-[#F4F2ED]">Related Website Packages</h3>
            <button
              type="button"
              onClick={onBack}
              className="text-xs text-zinc-300 hover:text-white font-semibold cursor-pointer py-1 underline underline-offset-2"
            >
              Browse All ({allListings.length})
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
            {relatedListings.map((rel) => (
              <button
                type="button"
                key={rel.id}
                onClick={() => onSelectListing(rel)}
                className="group text-left rounded-lg overflow-hidden border border-white/[0.1] bg-[#111114] hover:border-white/[0.25] transition-colors cursor-pointer"
              >
                <div className="aspect-[16/10] overflow-hidden bg-[#17171B] border-b border-white/[0.08]">
                  <img
                    src={rel.thumbnail}
                    alt={rel.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  />
                </div>
                <div className="p-4 space-y-1">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 block">{rel.category}</span>
                  <h4 className="text-sm font-semibold text-[#F4F2ED] truncate">{rel.title}</h4>
                  <div className="text-xs font-bold text-zinc-200 font-mono pt-1 tabular-nums">
                    {formatPrice(rel.priceUSD, currency, rel.pricePKR)}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
