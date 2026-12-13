import React, { useState, useMemo } from 'react';
import { WebsiteListing, CurrencyCode } from '../types';
import { WebsiteCard } from './WebsiteCard';
import { Search, ArrowUpDown, X } from 'lucide-react';
import { CATEGORIES_LIST } from './CategoriesSection';

interface MarketplaceViewProps {
  listings: WebsiteListing[];
  currency: CurrencyCode;
  selectedCategory: string | null;
  onSelectCategory: (category: string | null) => void;
  onLiveDemo: (listing: WebsiteListing) => void;
  onViewDetails: (listing: WebsiteListing) => void;
  onBuy: (listing: WebsiteListing) => void;
  onRequestCustom: () => void;
}

export const MarketplaceView: React.FC<MarketplaceViewProps> = ({
  listings,
  currency,
  selectedCategory,
  onSelectCategory,
  onLiveDemo,
  onViewDetails,
  onBuy,
  onRequestCustom
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'newest'>('featured');
  const [techFilter, setTechFilter] = useState<string | null>(null);
  const [bannerError, setBannerError] = useState(false);

  // Available unique technologies
  const allTechs = useMemo(() => {
    const set = new Set<string>();
    listings.forEach((l) => (l.techStack || []).forEach((t) => set.add(t)));
    return Array.from(set).slice(0, 10);
  }, [listings]);

  // Real-time filter (title, technology tags, category, description) and sort logic
  const filteredListings = useMemo(() => {
    const terms = searchQuery
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    return listings
      .filter((l) => {
        const techStack = l.techStack || [];
        if (selectedCategory && l.category !== selectedCategory) return false;
        if (techFilter && !techStack.includes(techFilter)) return false;

        if (terms.length > 0) {
          const titleText = (l.title || '').toLowerCase();
          const descText = (l.shortDescription || '').toLowerCase();
          const categoryText = (l.category || '').toLowerCase();
          const techTags = techStack.map((t) => t.toLowerCase());

          const matchesAllTerms = terms.every(
            (term) =>
              titleText.includes(term) ||
              techTags.some((tag) => tag.includes(term)) ||
              categoryText.includes(term) ||
              descText.includes(term)
          );
          if (!matchesAllTerms) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') {
          const pA = a.pricePKR || Math.round((a.priceUSD || 0) * 278.5);
          const pB = b.pricePKR || Math.round((b.priceUSD || 0) * 278.5);
          return pA - pB;
        }
        if (sortBy === 'price-desc') {
          const pA = a.pricePKR || Math.round((a.priceUSD || 0) * 278.5);
          const pB = b.pricePKR || Math.round((b.priceUSD || 0) * 278.5);
          return pB - pA;
        }
        if (sortBy === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        // Default: featured first
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
      });
  }, [listings, selectedCategory, techFilter, searchQuery, sortBy]);

  const hasActiveFilters = Boolean(searchQuery.trim() || selectedCategory || techFilter);

  const resetAllFilters = () => {
    setSearchQuery('');
    onSelectCategory(null);
    setTechFilter(null);
  };

  return (
    <div className="py-8 sm:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-10 animate-in fade-in duration-300">
      {/* Page Title & Catalog Showcase Banner */}
      <div className="relative rounded-3xl overflow-hidden border border-white/[0.1] bg-[#0C0E13] shadow-2xl">
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden" aria-hidden="true">
          {!bannerError && (
            <img
              src="/assets/images/banner_catalog_showcase_1797159225258.jpg"
              alt=""
              width={1376}
              height={768}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setBannerError(true)}
              className="w-full h-full object-cover object-[72%_45%] sm:object-center brightness-115 contrast-105 saturate-110 opacity-95"
            />
          )}
          <div className="lg:hidden absolute inset-0 bg-gradient-to-b from-[#07080A]/78 via-[#07080A]/72 to-[#07080A]/94" />
          <div className="hidden lg:block absolute inset-0 bg-gradient-to-r from-[#07080A]/94 via-[#07080A]/72 to-[#07080A]/22" />
          <div className="hidden lg:block absolute inset-0 bg-gradient-to-b from-[#07080A]/20 via-transparent to-[#07080A]/80" />
        </div>

        <div className="relative z-10 p-7 sm:p-10 md:p-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-sky-400">
              <span>Production Code Catalog</span>
              <span aria-hidden="true" className="text-white/30">·</span>
              <span className="text-zinc-200">Unminified Source Delivery</span>
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-white [text-wrap:balance] drop-shadow-[0_2px_14px_rgba(0,0,0,0.85)]">
              Explore Ready-Made Websites
            </h1>
            <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed drop-shadow-[0_1px_12px_rgba(0,0,0,0.9)]">
              Browse our full-stack website packages. Inspect live interactive demos, examine included tech stacks, and purchase clean unminified source code.
            </p>
          </div>

          {/* Custom Request Callout */}
          <button
            type="button"
            onClick={onRequestCustom}
            className="self-start md:self-end shrink-0 min-h-[44px] px-5 py-2.5 text-xs font-semibold text-[#07080A] bg-white hover:bg-zinc-200 rounded-xl shadow-lg transition-all cursor-pointer flex items-center gap-1.5"
          >
            <span>Need a custom website? Get a quote →</span>
          </button>
        </div>
      </div>

      {/* Search, Category Filter & Sorting Toolbar */}
      <div className="space-y-3 sm:space-y-4 p-4 sm:p-5 rounded-2xl border border-white/[0.08] bg-[#0C0E13]">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          {/* Real-time Search Input */}
          <div className="md:col-span-8 relative" role="search">
            <label htmlFor="marketplace-search" className="sr-only">
              Search websites by title or technology tags
            </label>
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="marketplace-search"
              type="search"
              placeholder="Search by title or technology tags (e.g., React, Tailwind, SaaS)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape' && searchQuery) {
                  setSearchQuery('');
                }
              }}
              autoComplete="off"
              spellCheck={false}
              className="w-full min-h-[44px] pl-10 pr-10 py-2.5 bg-[#121628] border border-white/10 rounded-xl text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/40 transition-colors [&::-webkit-search-cancel-button]:hidden"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="min-w-[40px] min-h-[40px] absolute right-1 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Sort Selector */}
          <div className="md:col-span-4 flex items-center gap-2">
            <ArrowUpDown className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc' | 'newest')}
              className="w-full min-h-[44px] px-3 py-2.5 bg-[#121628] border border-white/10 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500 cursor-pointer"
              aria-label="Sort websites"
            >
              <option value="featured">Featured First</option>
              <option value="newest">Newest Releases</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category Pills (Touch-friendly horizontal scrollbar with smooth momentum swipe) */}
        <div className="pt-2 border-t border-white/5 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none text-xs -mx-1 px-1">
          <button
            onClick={() => onSelectCategory(null)}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg whitespace-nowrap transition-colors font-medium shrink-0 cursor-pointer flex items-center ${
              selectedCategory === null
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white bg-white/5'
            }`}
          >
            All Categories ({listings.length})
          </button>

          {CATEGORIES_LIST.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            const count = listings.filter((l) => l.category === cat.id).length;
            return (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(isSelected ? null : cat.id)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-lg whitespace-nowrap transition-colors font-medium shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white bg-white/5'
                }`}
              >
                <span>{cat.title}</span>
                <span className="text-[10px] opacity-70">({count})</span>
              </button>
            );
          })}
        </div>

        {/* Secondary Tech Stack Filter if present */}
        {allTechs.length > 0 && (
          <div className="flex items-center gap-1.5 pt-1 text-[11px] text-slate-400 overflow-x-auto pb-1 scrollbar-none">
            <span className="shrink-0 font-medium text-slate-400 mr-1">Tech tags:</span>
            {allTechs.map((t) => (
              <button
                key={t}
                onClick={() => setTechFilter(techFilter === t ? null : t)}
                className={`min-h-[32px] px-2.5 py-1 rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center ${
                  techFilter === t
                    ? 'bg-indigo-600 text-white'
                    : 'bg-[#141829] text-slate-300 hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
            {techFilter && (
              <button
                onClick={() => setTechFilter(null)}
                className="text-xs text-rose-400 hover:text-rose-300 ml-1 underline cursor-pointer shrink-0"
              >
                Clear
              </button>
            )}
          </div>
        )}

        {/* Live Match Counter & Quick Clear */}
        <div
          aria-live="polite"
          className="pt-2 border-t border-white/5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400"
        >
          <span>
            Showing <strong className="text-slate-200 font-semibold">{filteredListings.length}</strong> of{' '}
            <strong className="text-slate-200 font-semibold">{listings.length}</strong>{' '}
            {listings.length === 1 ? 'website' : 'websites'}
            {searchQuery.trim() ? (
              <>
                {' '}matching <span className="text-blue-400 font-medium">&ldquo;{searchQuery.trim()}&rdquo;</span>
              </>
            ) : null}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="text-xs font-medium text-blue-400 hover:text-blue-300 underline underline-offset-2 cursor-pointer"
            >
              Reset all filters
            </button>
          )}
        </div>
      </div>

      {/* Grid of Website Cards */}
      {filteredListings.length === 0 ? (
        <div className="py-16 text-center rounded-3xl border border-white/10 bg-[#0c0f1c] space-y-4 px-4">
          <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-slate-400 mx-auto">
            <Search className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-white">No websites match your filter</h3>
            <p className="text-xs text-slate-400">
              Try searching a different title or technology tag, or clear your active filters.
            </p>
          </div>
          <button
            onClick={resetAllFilters}
            className="min-h-[44px] px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold cursor-pointer transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {filteredListings.map((listing) => (
            <WebsiteCard
              key={listing.id}
              listing={listing}
              currency={currency}
              onLiveDemo={onLiveDemo}
              onViewDetails={onViewDetails}
              onBuy={onBuy}
            />
          ))}
        </div>
      )}
    </div>
  );
};
