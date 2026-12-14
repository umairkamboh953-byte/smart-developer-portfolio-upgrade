import React from 'react';
import { PublicSettings, WebsiteListing } from '../types';

interface StatsSectionProps {
  settings: PublicSettings;
  listings: WebsiteListing[];
}

export const StatsSection: React.FC<StatsSectionProps> = ({ settings, listings }) => {
  if (!settings.showStatistics) {
    return null;
  }

  const totalWebsites = listings.length;
  const uniqueCategories = new Set(listings.map((l) => l.category)).size;
  const completedProjects = settings.completedProjectsCount || 0;

  return (
    <section className="py-6 sm:py-8 border-b border-white/[0.09] bg-[#09090B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-white/[0.09] md:divide-y-0 text-left">
          <div className="pr-4 pb-4 md:pb-0 md:px-6 md:first:pl-0 border-b border-white/[0.09] md:border-b-0 space-y-1">
            <div className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F2ED] font-mono tabular-nums">
              {totalWebsites}
            </div>
            <div className="text-[11px] uppercase tracking-[0.08em] text-zinc-400 font-medium">
              Ready-Made Websites
            </div>
          </div>

          <div className="pl-4 pb-4 md:pb-0 md:px-6 border-b border-white/[0.09] md:border-b-0 space-y-1">
            <div className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F2ED] font-mono tabular-nums">
              {uniqueCategories}
            </div>
            <div className="text-[11px] uppercase tracking-[0.08em] text-zinc-400 font-medium">
              Industry Categories
            </div>
          </div>

          <div className="pr-4 pt-4 md:pt-0 md:px-6 space-y-1">
            <div className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F2ED] font-mono tabular-nums">
              {completedProjects}
            </div>
            <div className="text-[11px] uppercase tracking-[0.08em] text-zinc-400 font-medium">
              Completed Projects
            </div>
          </div>

          <div className="pl-4 pt-4 md:pt-0 md:px-6 space-y-1">
            <div className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F2ED] font-mono tabular-nums">
              5+
            </div>
            <div className="text-[11px] uppercase tracking-[0.08em] text-zinc-400 font-medium">
              Global Markets
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
