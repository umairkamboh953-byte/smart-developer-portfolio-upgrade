import React, { useState } from 'react';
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
    <header className="sticky top-0 z-40 w-full border-b border-white/[0.07] bg-[#07080A]/90 backdrop-blur-xl transition-all">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-5 lg:px-4 xl:px-6 2xl:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-2 xl:gap-4">
        {/* Zone 1: Brand emblem + single-line wordmark */}
        <button
          onClick={() => handleLinkClick('home')}
          className="flex items-center gap-2.5 text-left font-bold tracking-tight text-white whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity cursor-pointer min-h-[44px] py-1"
          aria-label="Elvora Vision Home"
        >
          <BrandLogo size="md" />
          <span className="font-bold tracking-tight text-white text-base sm:text-lg">
            Elvora Vision
          </span>
        </button>

        {/* Zone 2: Desktop concise single-line nav links */}
        <nav className="hidden lg:flex items-center gap-1 xl:gap-2 text-[13px] font-medium shrink-0">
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
                onClick={() => handleLinkClick(item.id)}
                className={`relative whitespace-nowrap shrink-0 px-3 py-2 rounded-lg transition-colors cursor-pointer ${
                  active
                    ? 'text-white bg-white/[0.06]'
                    : 'text-zinc-400 hover:text-white hover:bg-white/[0.03]'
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
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Desktop Action Buttons & Currency */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          {/* Currency Switcher */}
          <div className="relative flex items-center bg-[#0E1016] border border-white/[0.09] hover:border-white/[0.16] rounded-lg px-2.5 h-9 text-xs text-zinc-300 transition-colors">
            <Globe className="w-3.5 h-3.5 mr-1.5 text-zinc-400 shrink-0" />
            <select
              value={currency}
              onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
              className="bg-transparent border-none text-zinc-200 text-xs font-medium focus:outline-none cursor-pointer pr-0.5"
              aria-label="Select Currency"
            >
              {(Object.keys(CURRENCIES) as CurrencyCode[]).map((c) => (
                <option key={c} value={c} className="bg-[#0E1016] text-zinc-200">
                  {c} ({CURRENCIES[c].symbol})
                </option>
              ))}
            </select>
          </div>

          {/* In-App PWA Install Button */}
          <PWAInstallButton variant="navbar" />

          {/* Notification Bell Button (Desktop) */}
          {onOpenNotificationPrompt && (
            <button
              type="button"
              onClick={onOpenNotificationPrompt}
              className="relative w-9 h-9 text-zinc-200 hover:text-white bg-[#0E1016] hover:bg-[#151821] border border-white/[0.09] hover:border-white/[0.18] rounded-lg transition-colors flex items-center justify-center shrink-0 cursor-pointer"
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
                    : 'text-sky-400'
                }`}
              />
              {unreadNotificationCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-sky-500 text-[#07080A] text-[10px] font-bold flex items-center justify-center ring-2 ring-[#07080A] tabular-nums">
                  {unreadNotificationCount > 9 ? '9+' : unreadNotificationCount}
                </span>
              )}
            </button>
          )}

          {/* Customer Account / Continue with Google */}
          {onOpenAccount && (
            <button
              onClick={onOpenAccount}
              className="inline-flex items-center gap-1.5 px-3 h-9 text-xs font-medium text-zinc-200 hover:text-white bg-[#0E1016] hover:bg-[#151821] border border-white/[0.09] hover:border-white/[0.18] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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
                  <span className="w-4 h-4 rounded-full bg-sky-500/20 text-sky-300 text-[10px] font-bold flex items-center justify-center shrink-0">
                    {accountFirstName.charAt(0).toUpperCase()}
                  </span>
                )
              ) : (
                <UserCircle2 className="w-4 h-4 text-zinc-400 shrink-0" />
              )}
              <span className="max-w-[90px] truncate">{customerUser ? accountFirstName : 'Sign In'}</span>
            </button>
          )}

          {/* Primary Action Button */}
          <button
            onClick={() => handleLinkClick('marketplace')}
            className="inline-flex items-center gap-1.5 px-3.5 xl:px-4 h-9 text-xs font-semibold text-[#07080A] bg-white hover:bg-zinc-200 rounded-lg shadow-sm transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Browse Websites</span>
            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>

        {/* Mobile & Tablet View: Notification Bell + Customer Account Icon + Hamburger Menu Button */}
        <div className="flex lg:hidden items-center gap-1.5 sm:gap-2 shrink-0">
          {onOpenNotificationPrompt && (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenNotificationPrompt();
              }}
              className="relative min-w-[42px] min-h-[42px] sm:min-w-[44px] sm:min-h-[44px] p-2 text-zinc-200 hover:text-white rounded-xl bg-[#0E1016] hover:bg-[#151821] border border-white/[0.1] transition-colors cursor-pointer flex items-center justify-center"
              aria-label="Open notifications"
              title={
                notificationPermission === 'granted'
                  ? 'Notifications & Device Bar Active'
                  : 'Notifications & Alerts'
              }
            >
              <BellRing
                className={`w-4 h-4 sm:w-5 sm:h-5 ${
                  notificationPermission === 'granted'
                    ? 'text-emerald-400'
                    : notificationPermission === 'denied'
                    ? 'text-amber-400'
                    : 'text-sky-400'
                }`}
              />
              {unreadNotificationCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-sky-500 text-[#07080A] text-[10px] font-bold flex items-center justify-center ring-2 ring-[#07080A] tabular-nums">
                  {unreadNotificationCount > 9 ? '9+' : unreadNotificationCount}
                </span>
              )}
            </button>
          )}

          {onOpenAccount && (
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAccount();
              }}
              className="min-w-[42px] min-h-[42px] sm:min-w-[44px] sm:min-h-[44px] p-2 text-zinc-200 hover:text-white rounded-xl bg-[#0E1016] hover:bg-[#151821] border border-white/[0.1] transition-colors cursor-pointer flex items-center justify-center relative"
              aria-label={customerUser ? `Customer Account (${accountDisplayName})` : 'Sign in to Customer Account'}
              title={customerUser ? `Signed in as ${customerUser.email}` : 'Sign in with Google'}
            >
              {customerUser ? (
                accountPhoto ? (
                  <img
                    src={accountPhoto}
                    alt={accountFirstName}
                    width={24}
                    height={24}
                    decoding="async"
                    className="w-6 h-6 rounded-full object-cover ring-1 ring-white/30"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <span className="w-6 h-6 rounded-full bg-sky-500/20 text-sky-300 text-xs font-bold flex items-center justify-center">
                    {accountFirstName.charAt(0).toUpperCase()}
                  </span>
                )
              ) : (
                <UserCircle2 className="w-5 h-5 text-zinc-300" />
              )}
              {customerUser && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-[#07080A]" />
              )}
            </button>
          )}

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="min-w-[42px] min-h-[42px] sm:min-w-[44px] sm:min-h-[44px] p-2 text-zinc-300 hover:text-white rounded-xl bg-[#0E1016] hover:bg-[#151821] border border-white/[0.1] transition-colors cursor-pointer flex items-center justify-center"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5 text-white" />
            ) : (
              <Menu className="w-5 h-5 text-white" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer with ALL buttons inside & auto-close on selection */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden border-b border-white/[0.08] bg-[#090B0F]/98 backdrop-blur-2xl px-4 pt-4 pb-6 space-y-4 animate-in slide-in-from-top-3 duration-200 shadow-2xl max-h-[calc(100vh-4rem)] overflow-y-auto overscroll-contain"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          {/* Prominent Primary CTA inside mobile drawer */}
          <button
            onClick={() => handleLinkClick('marketplace')}
            className="w-full min-h-[44px] py-3 px-4 text-xs font-semibold text-[#07080A] bg-white hover:bg-zinc-200 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Browse All Websites</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>

          {/* Navigation Links List with accessible min 44px touch target */}
          <nav className="space-y-1 pt-1 border-t border-white/5" aria-label="Mobile menu links">
            <button
              onClick={() => handleLinkClick('home')}
              className={`w-full text-left min-h-[44px] py-2.5 px-3.5 rounded-xl text-xs font-medium transition-colors flex items-center justify-between cursor-pointer ${
                currentView === 'home'
                  ? 'bg-white/[0.08] text-white font-semibold border border-white/[0.14]'
                  : 'text-zinc-300 hover:bg-white/[0.04] hover:text-white'
              }`}
            >
              <span>Home</span>
              <span className="text-zinc-600 text-xs">/</span>
            </button>

            <button
              onClick={() => handleLinkClick('marketplace')}
              className={`w-full text-left min-h-[44px] py-2.5 px-3.5 rounded-xl text-xs font-medium transition-colors flex items-center justify-between cursor-pointer ${
                currentView === 'marketplace'
                  ? 'bg-white/[0.08] text-white font-semibold border border-white/[0.14]'
                  : 'text-zinc-300 hover:bg-white/[0.04] hover:text-white'
              }`}
            >
              <span>Explore Websites</span>
              <span className="text-zinc-600 text-xs">/</span>
            </button>

            <button
              onClick={() => handleLinkClick('categories')}
              className={`w-full text-left min-h-[44px] py-2.5 px-3.5 rounded-xl text-xs font-medium transition-colors flex items-center justify-between cursor-pointer ${
                currentView === 'categories'
                  ? 'bg-white/[0.08] text-white font-semibold border border-white/[0.14]'
                  : 'text-zinc-300 hover:bg-white/[0.04] hover:text-white'
              }`}
            >
              <span>Categories</span>
              <span className="text-zinc-600 text-xs">/</span>
            </button>

            <button
              onClick={() => handleLinkClick('custom')}
              className={`w-full text-left min-h-[44px] py-2.5 px-3.5 rounded-xl text-xs font-medium transition-colors flex items-center justify-between cursor-pointer ${
                currentView === 'custom'
                  ? 'bg-white/[0.08] text-white font-semibold border border-white/[0.14]'
                  : 'text-zinc-300 hover:bg-white/[0.04] hover:text-white'
              }`}
            >
              <span>Request Custom Development</span>
              <span className="text-zinc-600 text-xs">/</span>
            </button>

            <button
              onClick={() => handleLinkClick('about')}
              className={`w-full text-left min-h-[44px] py-2.5 px-3.5 rounded-xl text-xs font-medium transition-colors flex items-center justify-between cursor-pointer ${
                currentView === 'about'
                  ? 'bg-white/[0.08] text-white font-semibold border border-white/[0.14]'
                  : 'text-zinc-300 hover:bg-white/[0.04] hover:text-white'
              }`}
            >
              <span>About Developer</span>
              <span className="text-zinc-600 text-xs">/</span>
            </button>

            <button
              onClick={() => handleLinkClick('contact')}
              className={`w-full text-left min-h-[44px] py-2.5 px-3.5 rounded-xl text-xs font-medium transition-colors flex items-center justify-between cursor-pointer ${
                currentView === 'contact'
                  ? 'bg-white/[0.08] text-white font-semibold border border-white/[0.14]'
                  : 'text-zinc-300 hover:bg-white/[0.04] hover:text-white'
              }`}
            >
              <span>Contact Us</span>
              <span className="text-zinc-600 text-xs">/</span>
            </button>
          </nav>

          {/* Action Tools Section Inside Drawer */}
          <div className="pt-3 border-t border-white/[0.08] space-y-2.5">
            {/* In-App PWA Install Button for Android/iOS */}
            <PWAInstallButton
              variant="drawer"
              onActionComplete={() => setMobileMenuOpen(false)}
            />

            {/* Customer Account Button in Mobile Drawer */}
            {onOpenAccount && (
              <button
                onClick={() => {
                  onOpenAccount();
                  setMobileMenuOpen(false);
                }}
                className="w-full min-h-[44px] py-2.5 px-3.5 bg-[#0E1016] hover:bg-[#151821] border border-white/[0.09] text-zinc-200 rounded-xl text-xs font-medium flex items-center justify-between transition-colors cursor-pointer"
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
                    <UserCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
                  )}
                  <div className="text-left truncate">
                    <div className="font-semibold text-white truncate">
                      {customerUser ? accountDisplayName : 'Customer Account'}
                    </div>
                    {customerUser?.email && (
                      <div className="text-[10px] text-zinc-400 truncate">{customerUser.email}</div>
                    )}
                  </div>
                </div>
                <span className="text-[11px] text-sky-400 font-semibold shrink-0 ml-2">
                  {customerUser ? 'My Orders →' : 'Continue with Google →'}
                </span>
              </button>
            )}

            {/* Order Status Checker Button */}
            <button
              onClick={() => {
                onOpenOrderStatus();
                setMobileMenuOpen(false);
              }}
              className="w-full min-h-[44px] py-2.5 px-3.5 bg-[#0E1016] hover:bg-[#151821] border border-white/[0.09] text-zinc-200 rounded-xl text-xs font-medium flex items-center justify-between transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-sky-400" />
                <span>Track Order / Access Code</span>
              </div>
              <span className="text-[11px] text-sky-400 font-semibold">Track →</span>
            </button>

            {/* Mobile Notifications Opt-In Button */}
            {onEnableNotifications && notificationPermission !== 'unsupported' && (
              <button
                onClick={() => {
                  onEnableNotifications();
                  setMobileMenuOpen(false);
                }}
                className="w-full min-h-[44px] py-2.5 px-3.5 bg-[#0E1016] hover:bg-[#151821] border border-white/[0.09] text-zinc-200 rounded-xl text-xs font-medium flex items-center justify-between transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <BellRing
                    className={`w-4 h-4 ${
                      notificationPermission === 'granted'
                        ? 'text-emerald-400'
                        : notificationPermission === 'denied'
                        ? 'text-rose-400'
                        : 'text-sky-400'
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
                      : 'text-sky-400'
                  }`}
                >
                  {notificationPermission === 'granted'
                    ? 'Enabled ✓'
                    : notificationPermission === 'denied'
                    ? 'Blocked'
                    : 'Enable →'}
                </span>
              </button>
            )}

            {/* Currency Switcher in Mobile Drawer */}
            <div className="p-3 bg-[#0E1016] border border-white/[0.09] rounded-xl flex items-center justify-between min-h-[44px]">
              <div className="flex items-center gap-2 text-xs text-zinc-300">
                <Globe className="w-4 h-4 text-sky-400" />
                <span>Display Currency</span>
              </div>

              <select
                value={currency}
                onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
                className="bg-[#151821] text-white border border-white/[0.1] rounded-lg px-2.5 py-1 text-xs font-medium focus:outline-none cursor-pointer"
                aria-label="Select Currency"
              >
                {(Object.keys(CURRENCIES) as CurrencyCode[]).map((c) => (
                  <option key={c} value={c} className="bg-[#0E1016] text-zinc-200">
                    {c} ({CURRENCIES[c].symbol})
                  </option>
                ))}
              </select>
            </div>

            {/* Admin Login Link in Mobile Navigation */}
            <button
              onClick={handleAdminClick}
              className="w-full min-h-[44px] py-2 px-3 text-zinc-400 hover:text-zinc-200 rounded-xl text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-transparent hover:border-white/[0.06]"
            >
              <Lock className="w-3.5 h-3.5 text-zinc-500" />
              <span>Administrator Portal Login</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
