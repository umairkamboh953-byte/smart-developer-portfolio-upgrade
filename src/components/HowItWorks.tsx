import React from 'react';
import { Compass, Eye, Tag, Send, PackageCheck } from 'lucide-react';

export const HowItWorks: React.FC = () => {
  const steps = [
    {
      num: '01',
      icon: Compass,
      title: 'Explore Collection',
      desc: 'Browse our categorized marketplace of production-ready websites and choose the layout matching your business goals.'
    },
    {
      num: '02',
      icon: Eye,
      title: 'Preview Website',
      desc: 'Test the live interactive preview across desktop, tablet, and mobile to inspect responsive behavior and workflows.'
    },
    {
      num: '03',
      icon: Tag,
      title: 'Review Price & Features',
      desc: 'Check transparent pricing in your local currency, included pages, technology stack, and optional customization services.'
    },
    {
      num: '04',
      icon: Send,
      title: 'Submit Purchase Request',
      desc: 'Choose your preferred payment method (Bank Wire, Wise, Payoneer, Crypto USDT, or Card Invoice) and place your order.'
    },
    {
      num: '05',
      icon: PackageCheck,
      title: 'Receive Deliverables',
      desc: 'Once your order is verified by our team, your unminified source code ZIP, setup guides, and support access are delivered to your email.'
    }
  ];

  return (
    <section className="py-20 sm:py-24 border-b border-white/[0.07] bg-[#07080A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-12 sm:mb-14 gap-5">
          <div className="space-y-2 max-w-xl">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-sky-400">
              Streamlined Process
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
              How It Works
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-md leading-relaxed">
            A transparent and secure acquisition workflow from initial inspection to final repository handover.
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#0C0E13] overflow-hidden grid grid-cols-1 md:grid-cols-5 divide-y md:divide-y-0 md:divide-x divide-white/[0.07]">
          {steps.map((s, idx) => {
            const Icon = s.icon;
            return (
              <div
                key={idx}
                className="p-6 flex flex-col justify-between gap-5 hover:bg-white/[0.02] transition-colors"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-sky-400 tabular-nums">
                      {s.num}
                    </span>
                    <div className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-zinc-300">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white mb-2">{s.title}</h3>
                    <p className="text-xs text-zinc-400 leading-relaxed">{s.desc}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
