import React, { useState } from 'react';
import { motion } from 'motion/react';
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
  ArrowUpRight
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
    description: 'High-converting luxury storefronts, cart drawers, and Stripe-ready checkout architectures.',
    icon: ShoppingBag,
  },
  {
    id: 'Real Estate Websites',
    title: 'Real Estate Websites',
    description: 'Architectural property search portals, luxury villa listings, and private viewing inquiry flows.',
    icon: Building2,
  },
  {
    id: 'Clothing Brand Websites',
    title: 'Clothing Brand Websites',
    description: 'High-fashion streetwear drops, seasonal lookbooks, variant size pickers, and rapid bag UX.',
    icon: Shirt,
  },
  {
    id: 'Beauty and Cosmetics Stores',
    title: 'Beauty and Cosmetics Stores',
    description: 'Skincare formulation detail views, ingredient accordions, and routine selectors.',
    icon: Sparkles,
  },
  {
    id: 'Portfolio Websites',
    title: 'Portfolio Websites',
    description: 'Editorial portfolios for engineers, creative directors, and independent studios.',
    icon: Briefcase,
  },
  {
    id: 'Restaurant Websites',
    title: 'Restaurant Websites',
    description: 'Culinary menus, private dining reservation workflows, and fine dining visual systems.',
    icon: Utensils,
  },
  {
    id: 'Business Websites',
    title: 'Business Websites',
    description: 'Corporate B2B presentation, service pricing matrices, and client intake pipelines.',
    icon: Globe,
  },
  {
    id: 'SaaS Websites',
    title: 'SaaS Websites',
    description: 'Developer tool interfaces, interactive billing toggles, and structured documentation views.',
    icon: Rocket,
  },
  {
    id: 'Landing Pages',
    title: 'Landing Pages',
    description: 'Focused single-campaign landers engineered for clarity and speed with zero distractions.',
    icon: Layers,
  }
];

export const CategoriesSection: React.FC<CategoriesSectionProps> = ({
  onSelectCategory,
  listings
}) => {
  const [photoError, setPhotoError] = useState(false);

  return (
    <section className="py-14 sm:py-20 lg:py-24 border-b border-black/[0.1] bg-[#F4F2ED] text-[#09090B] stone-grid-bg relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 lg:gap-16 items-start">
          {/* Left Sticky Editorial Lead + Clean Un-Obscured Studio Photography */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 lg:sticky lg:top-28 space-y-5 sm:space-y-6"
          >
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.14em] text-zinc-600">
                <span className="inline-block w-4 h-[2px] bg-[#2563EB]" aria-hidden="true" />
                <span>02 — Curated Specializations</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#09090B] leading-[1.08] [text-wrap:balance]">
                Industry-Specific{' '}
                <span className="font-editorial italic font-medium">Web Systems</span>
              </h2>
              <p className="text-sm text-zinc-700 leading-relaxed max-w-md">
                Every architecture is purpose-built for real commercial workflows—from responsive multi-currency storefronts to structured SaaS marketing sites.
              </p>
            </div>

            {!photoError && (
              <div className="rounded-lg overflow-hidden border border-black/[0.12] bg-[#EAE7E0] aspect-[16/10]">
                <img
                  src="/assets/images/banner_catalog_showcase_1797159225258.jpg"
                  alt="Elvora Vision multi-device studio showcase"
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

            <div className="pt-1">
              <button
                type="button"
                onClick={() => onSelectCategory('E-commerce Stores')}
                className="min-h-[44px] px-6 py-3 rounded-md text-xs font-semibold text-[#F4F2ED] bg-[#09090B] hover:bg-[#1C1C22] transition-colors inline-flex items-center gap-2 cursor-pointer group"
              >
                <span>Browse Popular Stores</span>
                <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </button>
            </div>
          </motion.div>

          {/* Right Column: Interactive Numbered Architectural Directory */}
          <div className="lg:col-span-7 border-t border-black/[0.14] divide-y divide-black/[0.12]">
            {CATEGORIES_LIST.map((cat, idx) => {
              const count = listings.filter((l) => l.category === cat.id).length;
              const numLabel = String(idx + 1).padStart(2, '0');

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className="w-full text-left py-5 sm:py-6 px-2 sm:px-3 hover:bg-[#EAE7E0]/80 transition-colors cursor-pointer group flex items-start justify-between gap-4"
                >
                  <div className="flex items-start gap-4 sm:gap-6 min-w-0">
                    <span className="font-mono text-xs text-zinc-500 tabular-nums pt-1 shrink-0">
                      {numLabel}
                    </span>
                    <div className="space-y-1 min-w-0">
                      <h3 className="text-base sm:text-lg font-bold text-[#09090B] group-hover:text-[#2563EB] transition-colors leading-snug">
                        {cat.title}
                      </h3>
                      <p className="text-xs sm:text-[13px] text-zinc-600 leading-relaxed max-w-xl">
                        {cat.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 pt-1">
                    <span className="hidden sm:inline font-mono text-[11px] text-zinc-500 tabular-nums">
                      {count > 0 ? `${count} ready` : 'Custom'}
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-zinc-500 group-hover:text-[#09090B] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
