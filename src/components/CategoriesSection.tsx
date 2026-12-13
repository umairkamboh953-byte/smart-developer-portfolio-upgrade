import React, { useState } from 'react';
import {
  ShoppingBag,
  Building2,
  Shirt,
  Sparkles,
  Briefcase,
  Utensils,
  Globe,
  Rocket,
  Layers,
  ArrowRight
} from 'lucide-react';
import { WebsiteListing } from '../types';

interface CategoriesSectionProps {
  onSelectCategory: (category: string) => void;
  listings: WebsiteListing[];
}

export const CATEGORIES_LIST = [
  {
    id: 'E-commerce Stores',
    title: 'E-commerce Stores',
    description: 'High-converting luxury stores, cart drawers, Stripe ready checkout architectures.',
    icon: ShoppingBag,
  },
  {
    id: 'Real Estate Websites',
    title: 'Real Estate Websites',
    description: 'Architectural property search portals, immersive luxury villa listings, viewing inquiry capture.',
    icon: Building2,
  },
  {
    id: 'Clothing Brand Websites',
    title: 'Clothing Brand Websites',
    description: 'High-fashion streetwear drops, seasonal lookbooks, variant size pickers, rapid bag flows.',
    icon: Shirt,
  },
  {
    id: 'Beauty and Cosmetics Stores',
    title: 'Beauty and Cosmetics Stores',
    description: 'Skincare formulations, ingredient accordions, beauty routine selectors, authentic customer reviews.',
    icon: Sparkles,
  },
  {
    id: 'Portfolio Websites',
    title: 'Portfolio Websites',
    description: 'Impactful editorial portfolios for developers, creative directors, and digital agencies.',
    icon: Briefcase,
  },
  {
    id: 'Restaurant Websites',
    title: 'Restaurant Websites',
    description: 'Culinary menus, private dining reservation workflows, fine dining aesthetic layouts.',
    icon: Utensils,
  },
  {
    id: 'Business Websites',
    title: 'Business Websites',
    description: 'Corporate B2B presentation, multi-tier service pricing matrices, client intake pipelines.',
    icon: Globe,
  },
  {
    id: 'SaaS Websites',
    title: 'SaaS Websites',
    description: 'High-tech developer tool interfaces, interactive pricing toggles, documentation layouts.',
    icon: Rocket,
  },
  {
    id: 'Landing Pages',
    title: 'Landing Pages',
    description: 'Ultra-fast focused campaign landers engineered for maximum conversion with zero distractions.',
    icon: Layers,
  }
];

export const CategoriesSection: React.FC<CategoriesSectionProps> = ({
  onSelectCategory,
  listings
}) => {
  const [bannerError, setBannerError] = useState(false);

  return (
    <section className="py-16 sm:py-24 border-b border-white/[0.07] bg-[#0A0B0F] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
        {/* Bright Studio Multi-Device Showcase Banner */}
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
            {/* Measured contrast scrims */}
            <div className="lg:hidden absolute inset-0 bg-gradient-to-t from-[#07080A]/94 via-[#07080A]/70 to-[#07080A]/30" />
            <div className="hidden lg:block absolute inset-0 bg-gradient-to-r from-[#07080A]/94 via-[#07080A]/68 to-[#07080A]/15" />
            <div className="hidden lg:block absolute inset-0 bg-gradient-to-b from-[#07080A]/20 via-transparent to-[#07080A]/80" />
          </div>

          <div className="relative z-10 p-6 sm:p-10 md:p-12 flex flex-col md:flex-row md:items-end justify-between gap-6 min-h-[220px] sm:min-h-[260px]">
            <div className="space-y-2.5 max-w-2xl">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-sky-400">
                <span>Curated Specializations</span>
                <span aria-hidden="true" className="text-white/30">·</span>
                <span className="text-zinc-200">9 Core Industries</span>
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-white [text-wrap:balance] drop-shadow-[0_2px_14px_rgba(0,0,0,0.8)]">
                Industry-Specific Website Solutions
              </h2>
              <p className="text-xs sm:text-sm text-zinc-200 max-w-xl leading-relaxed drop-shadow-[0_1px_10px_rgba(0,0,0,0.85)]">
                Every template is tailored for real industry workflows, from responsive product carousels and property portals to multi-tier SaaS platforms.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onSelectCategory('E-commerce Stores')}
              className="self-start md:self-end shrink-0 min-h-[44px] px-5 py-2.5 rounded-xl text-xs font-semibold text-[#07080A] bg-white hover:bg-zinc-200 shadow-lg transition-all flex items-center gap-2 cursor-pointer group"
            >
              <span>Browse Popular Stores</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {CATEGORIES_LIST.map((cat) => {
            const Icon = cat.icon;
            const count = listings.filter((l) => l.category === cat.id).length;

            return (
              <div
                key={cat.id}
                onClick={() => onSelectCategory(cat.id)}
                className="group p-5 sm:p-6 rounded-2xl border border-white/[0.08] bg-[#0C0E13] hover:border-white/[0.2] hover:bg-[#12151E] transition-all duration-300 cursor-pointer flex flex-col justify-between active:scale-[0.99] relative overflow-hidden"
              >
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-zinc-300 group-hover:text-sky-400 group-hover:border-sky-400/30 group-hover:bg-sky-400/10 transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] text-zinc-500 font-mono tabular-nums">
                      {count > 0 ? `${count} available` : 'Custom build'}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-white group-hover:text-sky-300 transition-colors">
                      {cat.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-zinc-400 leading-relaxed">
                      {cat.description}
                    </p>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-white/[0.06] flex items-center justify-between text-xs text-zinc-400 group-hover:text-white transition-colors">
                  <span className="font-medium">Explore category</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
