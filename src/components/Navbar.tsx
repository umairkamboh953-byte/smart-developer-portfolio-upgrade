import React, { useState, useEffect } from 'react';
import type { User } from 'firebase/auth';
import { CurrencyCode, CustomerProfile } from '../types';
import { CURRENCIES } from '../utils/currency';
import { Globe, Menu, X, ArrowUpRight, FileCheck, Lock, UserCircle2, BellRing } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { PWAInstallButton } from './PWAInstallButton';

interface NavbarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  currency: CurrencyCode;
  onCurrencyChange: (c: CurrencyCode) => void;
  onOpenOrderStatus: () => void;
  onOpenAdminLogin?: () => void;
  customerUser?: User | null;
  customerProfile?: CustomerProfile | null;
  onOpenAccount?: () => void;
  notificationPermission?: 'unsupported' | NotificationPermission;
  unreadNotificationCount?: number;
  onEnableNotifications?: () => void;
  onOpenNotificationPrompt?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onNavigate,
  currency,
  onCurrencyChange,
  onOpenOrderStatus,
  onOpenAdminLogin,
  customerUser,
  customerProfile,
  onOpenAccount,
  notificationPermission,
  unreadNotificationCount = 0,
  onEnableNotifications,
  onOpenNotificationPrompt
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const accountDisplayName =
    customerProfile?.displayName ||
    customerUser?.displayName ||
    customerUser?.email?.split('@')[0] ||
    'Account';
  const accountFirstName = accountDisplayName.split(' ')[0];
  const accountPhoto = customerProfile?.photoURL || customerUser?.photoURL || '';

  const handleLinkClick = (view: string) => {
    onNavigate(view);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAdminClick = () => {
    setMobileMenuOpen(false);
    if (onOpenAdminLogin) {
      onOpenAdminLogin();
    } else {
      window.history.pushState(null, '', '/admin/login');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/[0.09] bg-[#09090B]/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-2 sm:gap-4">
        {/* Zone 1: Brand mark & single-line wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('home')}
          className="flex items-center gap-2.5 text-left font-bold tracking-tight text-[#F4F2ED] whitespace-nowrap shrink-0 hover:opacity-85 transition-opacity cursor-pointer min-h-[44px] py-1"
          aria-label="Elvora Vision Home"
        >
          <BrandLogo size="md" />
          <span className="font-bold tracking-[-0.02em] text-[#F4F2ED] text-[15px] sm:text-[17px]">
            Elvora Vision
          </span>
        </button>

        {/* Zone 2: Clean typographic navigation with crisp Cobalt active underline */}
        <nav className="hidden lg:flex items-center gap-5 xl:gap-7 text-[13px] font-medium shrink-0" aria-label="Primary Navigation">
          {[
            { id: 'home', label: 'Home' },
            { id: 'marketplace', label: 'Explore Websites', compact: 'Websites' },
            { id: 'categories', label: 'Categories' },
            { id: 'custom', label: 'Custom Development', compact: 'Custom Dev' },
            { id: 'about', label: 'About' },
            { id: 'contact', label: 'Contact' },
          ].map((item) => {
            const active = currentView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => handleLinkClick(item.id)}
                className={`group relative whitespace-nowrap shrink-0 py-2.5 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#F4F2ED]'
                    : 'text-zinc-400 hover:text-[#F4F2ED]'
                }`}
              >
                {item.compact ? (
                  <>
                    <span className="xl:hidden">{item.compact}</span>
                    <span className="hidden xl:inline">{item.label}</span>
                  </>
                ) : (
                  <span>{item.label}</span>
                )}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 bottom-0 h-[2px] transition-transform duration-200 origin-left ${
                    active
                      ? 'bg-[#2563EB] scale-x-100'
                      : 'bg-white/40 scale-x-0 group-hover:scale-x-100'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Desktop utility controls & single crisp CTA */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          <div className="relative flex items-center bg-[#111114] border border-white/[0.1] hover:border-white/[0.2] rounded-md px-2.5 h-9 text-xs text-zinc-300 transition-colors">
            <Globe className="w-3.5 h-3.5 mr-1.5 text-zinc-400 shrink-0" />
            <select
              value={currency}
              onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
              className="bg-transparent border-none text-[#F4F2ED] text-xs font-medium focus:outline-none cursor-pointer pr-0.5"
              aria-label="Select Currency"
            >
              {(Object.keys(CURRENCIES) as CurrencyCode[]).map((c) => (
                <option key={c} value={c} className="bg-[#111114] text-[#F4F2ED]">
                  {c} ({CURRENCIES[c].symbol})
                </option>
              ))}
            </select>
          </div>

          <PWAInstallButton variant="navbar" />

          {onOpenNotificationPrompt && (
            <button
              type="button"
              onClick={onOpenNotificationPrompt}
              className="relative w-9 h-9 text-zinc-300 hover:text-[#F4F2ED] bg-[#111114] hover:bg-[#17171B] border border-white/[0.1] hover:border-white/[0.2] rounded-md transition-colors flex items-center justify-center shrink-0 cursor-pointer"
              aria-label="Open notifications"
              title={
                notificationPermission === 'granted'
                  ? 'Notifications & Device Bar Active'
                  : 'Notifications & Alerts'
              }
            >
              <BellRing
                className={`w-4 h-4 ${
                  notificationPermission === 'granted'
                    ? 'text-emerald-400'
                    : notificationPermission === 'denied'
                    ? 'text-amber-400'
                    : 'text-zinc-200'
                }`}
              />
              {unreadNotificationCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#2563EB] text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-[#09090B] tabular-nums">
                  {unreadNotificationCount > 9 ? '9+' : unreadNotificationCount}
                </span>
              )}
            </button>
          )}

          {onOpenAccount && (
            <button
              type="button"
              onClick={onOpenAccount}
              className="inline-flex items-center gap-1.5 px-3 h-9 text-xs font-medium text-zinc-200 hover:text-[#F4F2ED] bg-[#111114] hover:bg-[#17171B] border border-white/[0.1] hover:border-white/[0.2] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title={customerUser ? `Signed in as ${customerUser.email}` : 'Sign in or create customer account'}
            >
              {customerUser ? (
                accountPhoto ? (
                  <img
                    src={accountPhoto}
                    alt={accountFirstName}
                    width={16}
                    height={16}
                    decoding="async"
                    className="w-4 h-4 rounded-full object-cover shrink-0"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <span className="w-4 h-4 rounded-full bg-white/10 text-[#F4F2ED] text-[10px] font-bold flex items-center justify-center shrink-0">
                    {accountFirstName.charAt(0).toUpperCase()}
                  </span>
                )
              ) : (
                <UserCircle2 className="w-4 h-4 text-zinc-400 shrink-0" />
              )}
              <span className="max-w-[90px] truncate">{customerUser ? accountFirstName : 'Sign In'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => handleLinkClick('marketplace')}
            className="inline-flex items-center gap-1.5 px-4 h-9 text-xs font-semibold text-[#09090B] bg-[#F4F2ED] hover:bg-white rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Browse Websites</span>
            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>

        {/* Mobile & Tablet Compact Controls */}
        <div className="flex lg:hidden items-center gap-2 shrink-0">
          {onOpenNotificationPrompt && (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenNotificationPrompt();
              }}
              className="relative w-10 h-10 sm:w-11 sm:h-11 text-zinc-200 hover:text-white rounded-md bg-[#111114] border border-white/[0.1] hover:border-white/[0.2] transition-colors cursor-pointer flex items-center justify-center shrink-0"
              aria-label="Open notifications"
            >
              <BellRing
                className={`w-[18px] h-[18px] ${
                  notificationPermission === 'granted'
                    ? 'text-emerald-400'
                    : notificationPermission === 'denied'
                    ? 'text-amber-400'
                    : 'text-zinc-200'
                }`}
              />
              {unreadNotificationCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#2563EB] text-white text-[9px] font-bold flex items-center justify-center ring-2 ring-[#09090B] tabular-nums">
                  {unreadNotificationCount > 9 ? '9+' : unreadNotificationCount}
                </span>
              )}
            </button>
          )}

          {onOpenAccount && (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAccount();
              }}
              className="w-10 h-10 sm:w-11 sm:h-11 text-zinc-200 hover:text-white rounded-md bg-[#111114] border border-white/[0.1] hover:border-white/[0.2] transition-colors cursor-pointer flex items-center justify-center relative shrink-0"
              aria-label={customerUser ? `Customer Account (${accountDisplayName})` : 'Sign in to Customer Account'}
            >
              {customerUser ? (
                accountPhoto ? (
                  <img
                    src={accountPhoto}
                    alt={accountFirstName}
                    width={22}
                    height={22}
                    decoding="async"
                    className="w-[22px] h-[22px] rounded-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <span className="w-[22px] h-[22px] rounded-full bg-[#2563EB]/25 text-[#F4F2ED] text-[11px] font-bold flex items-center justify-center">
                    {accountFirstName.charAt(0).toUpperCase()}
                  </span>
                )
              ) : (
                <UserCircle2 className="w-[18px] h-[18px] text-zinc-200" />
              )}
              {customerUser && (
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-[#09090B]" />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="w-10 h-10 sm:w-11 sm:h-11 text-zinc-200 hover:text-white rounded-md bg-[#111114] border border-white/[0.1] hover:border-white/[0.2] transition-colors cursor-pointer flex items-center justify-center shrink-0"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="w-[18px] h-[18px] text-[#F4F2ED]" />
            ) : (
              <Menu className="w-[18px] h-[18px] text-[#F4F2ED]" />
            )}
          </button>
        </div>
      </div>

      {/* Handcrafted Architectural Mobile Menu Sheet */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden border-b border-white/[0.1] bg-[#09090B] px-4 pt-4 pb-6 space-y-5 max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain animate-in fade-in slide-in-from-top-2 duration-200"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <button
            type="button"
            onClick={() => handleLinkClick('marketplace')}
            className="w-full min-h-[46px] py-3 px-4 text-xs font-semibold text-[#09090B] bg-[#F4F2ED] hover:bg-white rounded-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Browse All Websites</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>

          <nav className="divide-y divide-white/[0.07] border-y border-white/[0.07]" aria-label="Mobile menu links">
            {[
              { id: 'home', label: 'Home', num: '01' },
              { id: 'marketplace', label: 'Explore Websites', num: '02' },
              { id: 'categories', label: 'Industry Categories', num: '03' },
              { id: 'custom', label: 'Request Custom Development', num: '04' },
              { id: 'about', label: 'About Studio', num: '05' },
              { id: 'contact', label: 'Contact Us', num: '06' },
            ].map((item) => {
              const active = currentView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => handleLinkClick(item.id)}
                  className={`w-full text-left min-h-[46px] py-3 px-1 text-sm transition-colors flex items-center justify-between cursor-pointer ${
                    active ? 'text-[#F4F2ED] font-semibold' : 'text-zinc-400 hover:text-[#F4F2ED]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[11px] text-zinc-500 tabular-nums">{item.num}</span>
                    <span>{item.label}</span>
                  </div>
                  <ArrowUpRight className={`w-3.5 h-3.5 ${active ? 'text-[#2563EB]' : 'text-zinc-600'}`} />
                </button>
              );
            })}
          </nav>

          {/* Compact Utility Stack */}
          <div className="space-y-2.5">
            <PWAInstallButton
              variant="drawer"
              onActionComplete={() => setMobileMenuOpen(false)}
            />

            {onOpenAccount && (
              <button
                type="button"
                onClick={() => {
                  onOpenAccount();
                  setMobileMenuOpen(false);
                }}
                className="w-full min-h-[44px] py-2.5 px-3.5 bg-[#111114] border border-white/[0.09] text-zinc-200 rounded-md text-xs font-medium flex items-center justify-between transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {customerUser && accountPhoto ? (
                    <img
                      src={accountPhoto}
                      alt={accountFirstName}
                      width={20}
                      height={20}
                      decoding="async"
                      className="w-5 h-5 rounded-full object-cover shrink-0"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <UserCircle2 className="w-4 h-4 text-zinc-400 shrink-0" />
                  )}
                  <div className="text-left truncate">
                    <div className="font-semibold text-[#F4F2ED] truncate">
                      {customerUser ? accountDisplayName : 'Customer Account'}
                    </div>
                    {customerUser?.email && (
                      <div className="text-[10px] text-zinc-400 truncate">{customerUser.email}</div>
                    )}
                  </div>
                </div>
                <span className="text-[11px] text-zinc-300 font-semibold shrink-0 ml-2">
                  {customerUser ? 'Orders →' : 'Sign In →'}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                onOpenOrderStatus();
                setMobileMenuOpen(false);
              }}
              className="w-full min-h-[44px] py-2.5 px-3.5 bg-[#111114] border border-white/[0.09] text-zinc-200 rounded-md text-xs font-medium flex items-center justify-between transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-zinc-400" />
                <span>Track Order / Access Code</span>
              </div>
              <span className="text-[11px] text-zinc-300 font-semibold">Track →</span>
            </button>

            {onEnableNotifications && notificationPermission !== 'unsupported' && (
              <button
                type="button"
                onClick={() => {
                  onEnableNotifications();
                  setMobileMenuOpen(false);
                }}
                className="w-full min-h-[44px] py-2.5 px-3.5 bg-[#111114] border border-white/[0.09] text-zinc-200 rounded-md text-xs font-medium flex items-center justify-between transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <BellRing
                    className={`w-4 h-4 ${
                      notificationPermission === 'granted'
                        ? 'text-emerald-400'
                        : notificationPermission === 'denied'
                        ? 'text-rose-400'
                        : 'text-zinc-400'
                    }`}
                  />
                  <span>Live Push Notifications</span>
                </div>
                <span
                  className={`text-[11px] font-semibold ${
                    notificationPermission === 'granted'
                      ? 'text-emerald-400'
                      : notificationPermission === 'denied'
                      ? 'text-rose-400'
                      : 'text-zinc-300'
                  }`}
                >
                  {notificationPermission === 'granted'
                    ? 'Active'
                    : notificationPermission === 'denied'
                    ? 'Blocked'
                    : 'Enable →'}
                </span>
              </button>
            )}

            <div className="px-3.5 py-2.5 bg-[#111114] border border-white/[0.09] rounded-md flex items-center justify-between min-h-[44px]">
              <div className="flex items-center gap-2 text-xs text-zinc-300">
                <Globe className="w-4 h-4 text-zinc-400" />
                <span>Display Currency</span>
              </div>

              <select
                value={currency}
                onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
                className="bg-[#17171B] text-[#F4F2ED] border border-white/[0.12] rounded-md px-2.5 py-1 text-xs font-medium focus:outline-none cursor-pointer"
                aria-label="Select Currency"
              >
                {(Object.keys(CURRENCIES) as CurrencyCode[]).map((c) => (
                  <option key={c} value={c} className="bg-[#111114] text-[#F4F2ED]">
                    {c} ({CURRENCIES[c].symbol})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleAdminClick}
              className="w-full min-h-[44px] py-2 px-3 text-zinc-500 hover:text-zinc-200 rounded-md text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Administrator Portal Login</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
