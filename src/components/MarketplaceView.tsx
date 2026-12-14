import React, { useState, useMemo } from 'react';
import { WebsiteListing, CurrencyCode } from '../types';
import { WebsiteCard } from './WebsiteCard';
import { Search, ArrowUpDown, X, ArrowUpRight } from 'lucide-react';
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

  const allTechs = useMemo(() => {
    const set = new Set<string>();
    listings.forEach((l) => (l.techStack || []).forEach((t) => set.add(t)));
    return Array.from(set).slice(0, 10);
  }, [listings]);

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
    <div className="py-10 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10 animate-in fade-in duration-300">
      {/* Clean Editorial Catalog Masthead */}
      <div className="pb-8 border-b border-white/[0.1] flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="inline-flex items-center gap-2.5 text-[11px] font-mono uppercase tracking-[0.14em] text-zinc-400">
            <span className="w-5 h-[2px] bg-[#2563EB]" />
            <span>01 &mdash; Production Catalog &middot; {listings.length} Releases</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.03em] text-[#F4F2ED] [text-wrap:balance]">
            Explore Ready-Made{' '}
            <span className="font-editorial italic font-medium">Websites</span>
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed max-w-xl">
            Inspect interactive multi-device previews, review full technology stacks, and acquire clean unminified source code packages.
          </p>
        </div>

        <button
          type="button"
          onClick={onRequestCustom}
          className="self-start md:self-end shrink-0 min-h-[44px] px-5 py-2.5 text-xs font-semibold text-[#09090B] bg-[#F4F2ED] hover:bg-white rounded-md transition-colors cursor-pointer flex items-center gap-1.5"
        >
          <span>Request a Custom Build</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Architectural Filter & Search Toolbar */}
      <div className="space-y-4 p-4 sm:p-5 rounded-lg border border-white/[0.1] bg-[#111114]">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-8 relative" role="search">
            <label htmlFor="marketplace-search" className="sr-only">
              Search websites by title or technology tags
            </label>
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="marketplace-search"
              type="search"
              placeholder="Search by title, industry, or stack (e.g., React, Tailwind, SaaS)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape' && searchQuery) {
                  setSearchQuery('');
                }
              }}
              autoComplete="off"
              spellCheck={false}
              className="w-full min-h-[44px] pl-10 pr-10 py-2.5 bg-[#09090B] border border-white/[0.12] rounded-md text-xs sm:text-sm text-[#F4F2ED] placeholder-zinc-500 focus:outline-none focus:border-[#2563EB] transition-colors [&::-webkit-search-cancel-button]:hidden"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="min-w-[40px] min-h-[40px] absolute right-1 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white flex items-center justify-center cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="md:col-span-4 flex items-center gap-2">
            <ArrowUpDown className="w-4 h-4 text-zinc-400 shrink-0" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc' | 'newest')}
              className="w-full min-h-[44px] px-3 py-2.5 bg-[#09090B] border border-white/[0.12] rounded-md text-xs text-zinc-200 focus:outline-none focus:border-[#2563EB] cursor-pointer"
              aria-label="Sort websites"
            >
              <option value="featured">Featured First</option>
              <option value="newest">Newest Releases</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="pt-3 border-t border-white/[0.08] flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none text-xs">
          <button
            type="button"
            onClick={() => onSelectCategory(null)}
            className={`min-h-[36px] px-3.5 py-1.5 rounded-md whitespace-nowrap transition-colors font-medium shrink-0 cursor-pointer flex items-center border ${
              selectedCategory === null
                ? 'bg-[#F4F2ED] text-[#09090B] border-[#F4F2ED]'
                : 'text-zinc-400 hover:text-[#F4F2ED] bg-[#09090B] border-white/[0.08]'
            }`}
          >
            All ({listings.length})
          </button>

          {CATEGORIES_LIST.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            const count = listings.filter((l) => l.category === cat.id).length;
            return (
              <button
                type="button"
                key={cat.id}
                onClick={() => onSelectCategory(isSelected ? null : cat.id)}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-md whitespace-nowrap transition-colors font-medium shrink-0 cursor-pointer flex items-center gap-1.5 border ${
                  isSelected
                    ? 'bg-[#F4F2ED] text-[#09090B] border-[#F4F2ED]'
                    : 'text-zinc-400 hover:text-[#F4F2ED] bg-[#09090B] border-white/[0.08]'
                }`}
              >
                <span>{cat.title}</span>
                <span className="text-[10px] font-mono opacity-70">({count})</span>
              </button>
            );
          })}
        </div>

        {/* Tech Stack Filter Strip */}
        {allTechs.length > 0 && (
          <div className="flex items-center gap-1.5 pt-1 text-[11px] text-zinc-400 overflow-x-auto pb-1 scrollbar-none">
            <span className="shrink-0 font-mono uppercase tracking-wider text-zinc-500 mr-1">Stack:</span>
            {allTechs.map((t) => (
              <button
                type="button"
                key={t}
                onClick={() => setTechFilter(techFilter === t ? null : t)}
                className={`min-h-[30px] px-2.5 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center border font-mono ${
                  techFilter === t
                    ? 'bg-[#2563EB] border-[#2563EB] text-white'
                    : 'bg-[#09090B] border-white/[0.08] text-zinc-300 hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
            {techFilter && (
              <button
                type="button"
                onClick={() => setTechFilter(null)}
                className="text-xs text-rose-400 hover:text-rose-300 ml-1 underline cursor-pointer shrink-0"
              >
                Clear
              </button>
            )}
          </div>
        )}

        {/* Match Counter */}
        <div
          aria-live="polite"
          className="pt-2.5 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400"
        >
          <span>
            Showing <strong className="text-[#F4F2ED] font-mono">{filteredListings.length}</strong> of{' '}
            <strong className="text-[#F4F2ED] font-mono">{listings.length}</strong>{' '}
            {listings.length === 1 ? 'website' : 'websites'}
            {searchQuery.trim() ? (
              <>
                {' '}matching <span className="text-[#F4F2ED] font-medium">&ldquo;{searchQuery.trim()}&rdquo;</span>
              </>
            ) : null}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="text-xs font-medium text-zinc-200 hover:text-white underline underline-offset-2 cursor-pointer"
            >
              Reset all filters
            </button>
          )}
        </div>
      </div>

      {/* Results Grid */}
      {filteredListings.length === 0 ? (
        <div className="py-16 text-center rounded-lg border border-white/[0.1] bg-[#111114] space-y-4 px-4">
          <div className="w-12 h-12 rounded-md bg-[#17171B] border border-white/[0.1] flex items-center justify-center text-zinc-400 mx-auto">
            <Search className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-[#F4F2ED]">No websites match your filter</h3>
            <p className="text-xs text-zinc-400">
              Try a different keyword or clear your active filters.
            </p>
          </div>
          <button
            type="button"
            onClick={resetAllFilters}
            className="min-h-[44px] px-5 py-2.5 bg-[#F4F2ED] hover:bg-white text-[#09090B] rounded-md text-xs font-semibold cursor-pointer transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
