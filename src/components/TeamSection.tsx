import React, { useState } from 'react';
import { motion } from 'motion/react';
import { PublicTeamMember } from '../types';

interface TeamSectionProps {
  members: PublicTeamMember[];
  embedded?: boolean;
}

function getInitials(name: string): string {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'EV';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const TeamSection: React.FC<TeamSectionProps> = ({ members, embedded = false }) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  if (!members || members.length === 0) {
    return null;
  }

  const gridClass =
    members.length === 1
      ? 'grid grid-cols-1 max-w-sm gap-6'
      : members.length === 2
      ? 'grid grid-cols-1 sm:grid-cols-2 max-w-3xl gap-6'
      : members.length === 3
      ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'
      : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6';

  return (
    <section
      id="team"
      className={
        embedded
          ? 'py-4 relative'
          : 'py-14 sm:py-20 lg:py-24 border-b border-white/[0.09] bg-[#111114] relative'
      }
    >
      <div className={embedded ? 'space-y-8 sm:space-y-10' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'}>
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className={
            embedded
              ? 'flex flex-col lg:flex-row lg:items-end justify-between gap-4'
              : 'flex flex-col lg:flex-row lg:items-end justify-between mb-10 sm:mb-14 gap-4 sm:gap-5'
          }
        >
          <div className="space-y-2.5 max-w-xl">
            <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.14em] text-zinc-400">
              <span className="inline-block w-4 h-[2px] bg-[#2563EB]" aria-hidden="true" />
              <span>{embedded ? 'Core Leadership' : '04 — Studio Engineers & Designers'}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#F4F2ED] [text-wrap:balance]">
              Meet the <span className="font-editorial italic font-medium">Team</span>
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-md leading-relaxed">
            Every storefront package and custom web platform is authored, audited, and supported directly by our engineering team.
          </p>
        </motion.div>

        <div className={gridClass}>
          {members.map((member, idx) => {
            const imgFailed = Boolean(failedImages[member.id]) || !member.imageUrl;
            return (
              <motion.article
                key={member.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.45,
                  delay: Math.min(idx * 0.06, 0.24),
                  ease: [0.16, 1, 0.3, 1]
                }}
                className="rounded-lg border border-white/[0.1] bg-[#09090B] overflow-hidden flex flex-col hover:border-white/[0.24] transition-colors group"
              >
                {/* Clean Un-Obscured Editorial Portrait */}
                <div className="relative aspect-[4/3] sm:aspect-[4/5] w-full bg-[#17171B] border-b border-white/[0.08] overflow-hidden">
                  {imgFailed ? (
                    <div className="w-full h-full bg-[#17171B] flex flex-col items-center justify-center p-6 text-center select-none">
                      <span className="text-3xl font-bold tracking-wider text-[#F4F2ED]">
                        {getInitials(member.name)}
                      </span>
                      <span className="mt-1.5 text-[11px] font-mono text-zinc-400">
                        {member.role}
                      </span>
                    </div>
                  ) : (
                    <img
                      src={member.imageUrl}
                      alt={`${member.name} — ${member.role}`}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [member.id]: true }))
                      }
                      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  )}
                </div>

                {/* Member Dossier */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-2.5">
                  <div className="space-y-1">
                    <h3 className="text-base sm:text-lg font-bold text-[#F4F2ED] tracking-tight leading-snug">
                      {member.name}
                    </h3>
                    <p className="text-[11px] font-mono uppercase tracking-[0.06em] text-zinc-400 leading-snug">
                      {member.role}
                    </p>
                  </div>

                  {member.workSummary && (
                    <p className="text-xs text-zinc-400 leading-relaxed pt-1 border-t border-white/[0.07]">
                      {member.workSummary}
                    </p>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
