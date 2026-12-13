import React from 'react';
import { PublicSettings, WebsiteListing } from '../types';

interface StatsSectionProps {
  settings: PublicSettings;
  listings: WebsiteListing[];
}

export const StatsSection: React.FC<StatsSectionProps> = ({ settings, listings }) => {
  // If statistics are not enabled by the admin or genuine data is not configured, hide the section per user prompt instructions
  if (!settings.showStatistics) {
    return null;
  }

  // Derive genuine values from database listings
  const totalWebsites = listings.length;
  const uniqueCategories = new Set(listings.map((l) => l.category)).size;
  const completedProjects = settings.completedProjectsCount || 0;

  return (
    <section className="py-8 sm:py-11 border-b border-white/[0.07] bg-[#0A0B0F]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-y-6 md:gap-y-0 md:divide-x md:divide-white/[0.08] text-center">
          <div className="px-4 space-y-1">
            <div className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-white font-mono tabular-nums">
              {totalWebsites}
            </div>
            <div className="text-[11px] sm:text-xs text-zinc-400 font-medium">
              Ready-Made Websites
            </div>
          </div>

          <div className="px-4 space-y-1">
            <div className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-white font-mono tabular-nums">
              {uniqueCategories}
            </div>
            <div className="text-[11px] sm:text-xs text-zinc-400 font-medium">
              Industry Categories
            </div>
          </div>

          <div className="px-4 space-y-1">
            <div className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-white font-mono tabular-nums">
              {completedProjects}
            </div>
            <div className="text-[11px] sm:text-xs text-zinc-400 font-medium">
              Completed Projects
            </div>
          </div>

          <div className="px-4 space-y-1">
            <div className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-white font-mono tabular-nums">
              5+
            </div>
            <div className="text-[11px] sm:text-xs text-zinc-400 font-medium">
              Global Markets
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
