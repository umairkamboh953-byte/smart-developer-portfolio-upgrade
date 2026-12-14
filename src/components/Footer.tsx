import React from 'react';
import { PublicSettings } from '../types';
import { Mail, MessageSquare, Lock } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { SocialLinksBar } from './SocialLinksBar';

interface FooterProps {
  settings: PublicSettings;
  onNavigate: (view: string) => void;
  onSelectCategory: (cat: string) => void;
  onOpenAdminLogin: () => void;
  onOpenPolicy: (type: 'terms' | 'privacy' | 'refund') => void;
  onOpenOrderStatus: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  settings,
  onNavigate,
  onSelectCategory,
  onOpenAdminLogin,
  onOpenPolicy,
  onOpenOrderStatus
}) => {
  const contactBlock = (
    <>
      <div className="pt-1 space-y-2.5">
        <div className="flex items-center gap-2.5 text-zinc-300">
          <Mail className="w-4 h-4 text-zinc-400 shrink-0" />
          <a
            href={`mailto:${settings.businessEmail || 'smartbuy9@gmail.com'}`}
            className="hover:text-[#F4F2ED] transition-colors break-all"
          >
            {settings.businessEmail || 'smartbuy9@gmail.com'}
          </a>
        </div>

        {settings.whatsappEnabled && settings.whatsappNumber && (
          <div className="flex items-center gap-2.5 text-zinc-300">
            <MessageSquare className="w-4 h-4 text-emerald-400 shrink-0" />
            <a
              href={`https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, '')}`}
              target="_blank"
              rel="noreferrer"
              className="hover:text-emerald-300 transition-colors"
            >
              WhatsApp Support ({settings.whatsappNumber})
            </a>
          </div>
        )}
      </div>

      <div className="pt-2 space-y-2">
        <span className="text-[10px] font-mono uppercase tracking-[0.12em] text-zinc-500 block">
          Follow Us
        </span>
        <SocialLinksBar socialLinks={settings.socialLinks} />
      </div>
    </>
  );

  return (
    <footer className="border-t border-white/[0.09] bg-[#060608] text-zinc-400 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-24 sm:py-16">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-x-6 gap-y-8 lg:gap-10">
          {/* Col 1 & 2: Brand & (on desktop) Contact Info */}
          <div className="col-span-2 lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3.5">
              <BrandLogo size="lg" />
              <div>
                <span className="font-bold text-lg sm:text-xl tracking-tight text-[#F4F2ED] block leading-tight">
                  Elvora Vision
                </span>
                <span className="text-[10px] font-mono tracking-[0.14em] uppercase text-zinc-400">
                  Building Digital Excellence
                </span>
              </div>
            </div>

            <p className="text-zinc-400 max-w-sm leading-relaxed">
              Independent web engineering studio and source code marketplace delivering production-ready websites, unminified TypeScript code, and bespoke software.
            </p>

            <div className="hidden lg:block space-y-4 pt-1">{contactBlock}</div>
          </div>

          {/* Col 3: Quick Links (Left side-by-side column on mobile) */}
          <div className="col-span-1 space-y-3 lg:order-2">
            <h4 className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#F4F2ED]">
              Quick Links
            </h4>
            <ul className="space-y-1.5">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="py-1 text-left hover:text-[#F4F2ED] transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('marketplace')}
                  className="py-1 text-left hover:text-[#F4F2ED] transition-colors cursor-pointer"
                >
                  Explore Websites
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('custom')}
                  className="py-1 text-left hover:text-[#F4F2ED] transition-colors cursor-pointer"
                >
                  Custom Development
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="py-1 text-left hover:text-[#F4F2ED] transition-colors cursor-pointer"
                >
                  About Developer
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="py-1 text-left hover:text-[#F4F2ED] transition-colors cursor-pointer"
                >
                  Contact Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenOrderStatus}
                  className="py-1 text-left hover:text-[#F4F2ED] transition-colors cursor-pointer"
                >
                  Track Order Status
                </button>
              </li>
            </ul>
          </div>

          {/* Col 5: Customer Service (Right side-by-side column on mobile) */}
          <div className="col-span-1 space-y-3 lg:order-4">
            <h4 className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#F4F2ED]">
              Customer Service
            </h4>
            <ul className="space-y-1.5">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('terms')}
                  className="py-1 text-left hover:text-[#F4F2ED] transition-colors cursor-pointer"
                >
                  Terms &amp; Conditions
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('privacy')}
                  className="py-1 text-left hover:text-[#F4F2ED] transition-colors cursor-pointer"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('refund')}
                  className="py-1 text-left hover:text-[#F4F2ED] transition-colors cursor-pointer"
                >
                  Refund Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenOrderStatus}
                  className="py-1 text-left hover:text-[#F4F2ED] transition-colors cursor-pointer"
                >
                  Order Tracking
                </button>
              </li>
              <li className="pt-2 mt-1 border-t border-white/[0.07]">
                <button
                  type="button"
                  onClick={onOpenAdminLogin}
                  className="py-1 flex items-center gap-1.5 text-zinc-400 hover:text-[#F4F2ED] transition-colors cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                  <span>Admin Login</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Popular Categories (2-column grid on mobile, single column on desktop) */}
          <div className="col-span-2 lg:col-span-1 space-y-3 lg:order-3 pt-2 lg:pt-0 border-t border-white/[0.07] lg:border-t-0">
            <h4 className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#F4F2ED]">
              Popular Categories
            </h4>
            <ul className="grid grid-cols-2 lg:grid-cols-1 gap-x-6 gap-y-1.5">
              {[
                'E-commerce Stores',
                'Real Estate Websites',
                'Clothing Brand Websites',
                'SaaS Websites',
                'Portfolio Websites',
                'Landing Pages'
              ].map((cat) => (
                <li key={cat}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCategory(cat);
                      onNavigate('marketplace');
                    }}
                    className="py-1 hover:text-[#F4F2ED] transition-colors text-left cursor-pointer"
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Mobile Contact & Social block below side-by-side link columns */}
          <div className="col-span-2 lg:hidden space-y-3 pt-2 border-t border-white/[0.07]">
            <h4 className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#F4F2ED]">
              Contact
            </h4>
            {contactBlock}
          </div>
        </div>

        {/* Bottom copyright line */}
        <div className="pt-8 sm:pt-12 mt-8 sm:mt-12 border-t border-white/[0.07] flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left text-[11px] text-zinc-500">
          <div>
            © {new Date().getFullYear()} Elvora Vision. All commercial rights reserved.
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <span>Serving Pakistan, USA, UK, Canada, Australia &amp; Worldwide</span>
            <span aria-hidden="true">·</span>
            <span>Unminified Clean Code</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
