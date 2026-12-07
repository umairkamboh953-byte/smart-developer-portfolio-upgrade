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
      ? 'grid grid-cols-1 max-w-sm mx-auto gap-6'
      : members.length === 2
      ? 'grid grid-cols-1 sm:grid-cols-2 max-w-3xl mx-auto gap-6'
      : members.length === 3
      ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'
      : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6';

  return (
    <section
      id="team"
      className={
        embedded
          ? 'py-4 relative'
          : 'py-20 border-b border-white/[0.08] relative'
      }
    >
      <div className={embedded ? 'space-y-10' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'}>
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className={
            embedded
              ? 'text-center max-w-2xl mx-auto space-y-3'
              : 'text-center max-w-2xl mx-auto mb-14 space-y-3'
          }
        >
          <div className="text-xs font-semibold text-blue-400">
            Our Studio Team
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Meet the Engineers &amp; Designers
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Every ready-made storefront and custom web application is crafted, reviewed, and supported directly by our core engineering team.
          </p>
        </motion.div>

        <div className={gridClass}>
          {members.map((member, idx) => {
            const imgFailed = Boolean(failedImages[member.id]) || !member.imageUrl;
            return (
              <motion.article
                key={member.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.5,
                  delay: Math.min(idx * 0.07, 0.28),
                  ease: [0.16, 1, 0.3, 1]
                }}
                className="rounded-2xl border border-white/[0.08] bg-[#0d101d] overflow-hidden flex flex-col hover:border-sky-400/35 hover:-translate-y-1 transition-all duration-300 group"
              >
                {/* Portrait Frame */}
                <div className="relative aspect-square w-full bg-[#121626] overflow-hidden">
                  {imgFailed ? (
                    <div className="w-full h-full bg-gradient-to-br from-[#141b33] via-[#0e1324] to-[#080a12] flex flex-col items-center justify-center p-6 text-center select-none">
                      <span className="text-3xl font-extrabold tracking-wider text-blue-300/90">
                        {getInitials(member.name)}
                      </span>
                      <span className="mt-1.5 text-[11px] font-medium text-slate-400">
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
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0d101d] via-[#0d101d]/30 to-transparent"
                  />
                </div>

                {/* Member Details: Name, Work Title & Work Summary */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-2.5">
                  <div className="space-y-1">
                    <h3 className="text-base sm:text-lg font-bold text-white tracking-tight leading-snug">
                      {member.name}
                    </h3>
                    <p className="text-xs font-semibold text-blue-400 leading-snug">
                      {member.role}
                    </p>
                  </div>

                  {member.workSummary && (
                    <p className="text-xs text-slate-400 leading-relaxed pt-1">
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
