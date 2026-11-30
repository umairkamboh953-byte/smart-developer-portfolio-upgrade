import React, { useState, useEffect, useRef, useCallback, useMemo, lazy, Suspense } from 'react';
import type { User } from 'firebase/auth';
import { WebsiteListing, CurrencyCode, PublicSettings, FAQItem, CustomerProfile, OrderStatus } from './types';
import { Navbar } from './components/Navbar';
import { HeroShowcase } from './components/HeroShowcase';
import { StatsSection } from './components/StatsSection';
import { CategoriesSection } from './components/CategoriesSection';
import { WhyChooseUs } from './components/WhyChooseUs';
import { CustomDevSection } from './components/CustomDevSection';
import { HowItWorks } from './components/HowItWorks';
import { FAQSection } from './components/FAQSection';
import { Footer } from './components/Footer';
import { WebsiteCard } from './components/WebsiteCard';
import { ArrowRight, Loader2 } from 'lucide-react';
import { getCachedPublicDataSync, INITIAL_PUBLIC_SETTINGS } from './utils/initialData';
import { safeFetchJson } from './utils/api';

// Code-split secondary views, modals, and admin portal so initial homepage bundle stays lean
const WebsiteDetailView = lazy(() => import('./components/WebsiteDetailView').then((m) => ({ default: m.WebsiteDetailView })));
const MarketplaceView = lazy(() => import('./components/MarketplaceView').then((m) => ({ default: m.MarketplaceView })));
const CustomOrderForm = lazy(() => import('./components/CustomOrderForm').then((m) => ({ default: m.CustomOrderForm })));
const ContactSection = lazy(() => import('./components/ContactSection').then((m) => ({ default: m.ContactSection })));
const AboutSection = lazy(() => import('./components/AboutSection').then((m) => ({ default: m.AboutSection })));
const LiveDemoModal = lazy(() => import('./components/LiveDemoModal').then((m) => ({ default: m.LiveDemoModal })));
const PurchaseOrderModal = lazy(() => import('./components/PurchaseOrderModal').then((m) => ({ default: m.PurchaseOrderModal })));
const OrderStatusModal = lazy(() => import('./components/OrderStatusModal').then((m) => ({ default: m.OrderStatusModal })));
const CustomerAccountModal = lazy(() => import('./components/CustomerAccountModal').then((m) => ({ default: m.CustomerAccountModal })));
const PolicyModal = lazy(() => import('./components/PolicyModal').then((m) => ({ default: m.PolicyModal })));
const NotificationPromptBanner = lazy(() => import('./components/NotificationPromptBanner').then((m) => ({ default: m.NotificationPromptBanner })));
const FloatingChatbot = lazy(() => import('./components/FloatingChatbot').then((m) => ({ default: m.FloatingChatbot })));
const OfflineIndicator = lazy(() => import('./components/OfflineIndicator').then((m) => ({ default: m.OfflineIndicator })));
const AdminLoginPage = lazy(() => import('./admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage })));
const AdminDashboard = lazy(() => import('./admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard })));

function readNotificationPermission(): 'unsupported' | NotificationPermission {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

const RouteFallback = ({ label = 'Loading view...' }: { label?: string }) => (
  <div className="py-28 flex items-center justify-center text-slate-400 text-xs">
    <Loader2 className="w-5 h-5 animate-spin mr-2 text-blue-500" />
    <span>{label}</span>
  </div>
);

export default function App() {
  // URL Route State: detects /admin, /admin/login, or public paths
  const [currentPath, setCurrentPath] = useState<string>(() => window.location.pathname);

  // In-app public views
  const [currentView, setCurrentView] = useState<'home' | 'marketplace' | 'categories' | 'custom' | 'about' | 'contact' | 'detail'>('home');
  const [selectedListing, setSelectedListing] = useState<WebsiteListing | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Currency (Default: PKR - Pakistani Rupee)
  const [currency, setCurrency] = useState<CurrencyCode>(() => {
    const saved = localStorage.getItem('smart_dev_currency');
    if (saved && ['PKR', 'USD', 'EUR', 'GBP', 'CAD', 'AUD'].includes(saved)) {
      return saved as CurrencyCode;
    }
    return 'PKR';
  });

  const handleCurrencyChange = useCallback((newCurr: CurrencyCode) => {
    setCurrency(newCurr);
    localStorage.setItem('smart_dev_currency', newCurr);
  }, []);

  // Synchronously hydrate from localStorage/initial defaults so Frame 1 paints Hero + Cards immediately (zero spinner block, zero CLS)
  const initialCache = useMemo(() => getCachedPublicDataSync(), []);
  const [listings, setListings] = useState<WebsiteListing[]>(initialCache.listings);
  const [settings, setSettings] = useState<PublicSettings>(initialCache.settings);
  const [faqs, setFaqs] = useState<FAQItem[]>(initialCache.faqs);

  // Defer mounting non-critical floating overlays until after first paint
  const [overlaysMounted, setOverlaysMounted] = useState(false);

  // Modals
  const [activeDemoListing, setActiveDemoListing] = useState<WebsiteListing | null>(null);
  const [activePurchaseListing, setActivePurchaseListing] = useState<WebsiteListing | null>(null);
  const [orderStatusOpen, setOrderStatusOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [notifPromptOpen, setNotifPromptOpen] = useState(false);
  const [activePolicy, setActivePolicy] = useState<'terms' | 'privacy' | 'refund' | null>(null);

  // Firebase Auth State (Shared across Customer Account & Admin Portal)
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [customerProfile, setCustomerProfile] = useState<CustomerProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [notificationPermission, setNotificationPermission] = useState<'unsupported' | NotificationPermission>(() =>
    readNotificationPermission()
  );
  const lastKnownOrderStatusRef = useRef<Record<string, OrderStatus>>({});
  const ordersInitializedRef = useRef(false);
  const lastKnownInquiryStatusRef = useRef<Record<string, string>>({});
  const inquiriesInitializedRef = useRef(false);
  const [adminToken, setAdminToken] = useState<string | null>(() => {
    return localStorage.getItem('smart_developer_admin_token') || null;
  });

  // Listen to browser navigation popstate
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Mount non-critical floating overlays after initial paint/idle
  useEffect(() => {
    let cancelled = false;
    const mount = () => {
      if (!cancelled) setOverlaysMounted(true);
    };
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(mount, { timeout: 1200 });
      return () => {
        cancelled = true;
        window.cancelIdleCallback(id);
      };
    }
    const timer = globalThis.setTimeout(mount, 450);
    return () => {
      cancelled = true;
      globalThis.clearTimeout(timer);
    };
  }, []);

  const navigateToPath = useCallback((path: string) => {
    window.history.pushState(null, '', path);
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Fetch initial public store data from persistent backend & cache (background sync)
  const fetchPublicData = useCallback(async () => {
    try {
      const { storageService } = await import('./utils/storage');
      const [dataListings, dataSettings, dataFaqs] = await Promise.all([
        storageService.getListings(),
        storageService.getSettings(),
        storageService.getFaqs()
      ]);

      if (dataListings && Array.isArray(dataListings)) {
        setListings(dataListings);
      }
      if (dataSettings) {
        setSettings(dataSettings);
      }
      if (dataFaqs && Array.isArray(dataFaqs)) {
        setFaqs(dataFaqs);
      }
    } catch (err) {
      console.error('Error fetching public store data:', err);
    }
  }, []);

  // Start background Cloud Firestore sync & auth listener without blocking Frame 1 paint
  useEffect(() => {
    let active = true;
    let unsubListings: (() => void) | undefined;
    let unsubSettings: (() => void) | undefined;
    let unsubFaqs: (() => void) | undefined;
    let unsubAuth: (() => void) | undefined;

    const initCloudSync = async () => {
      try {
        const [{ firestoreService }, { auth, isOwnerEmail }, { onAuthStateChanged }] = await Promise.all([
          import('./utils/firestoreService'),
          import('./firebase'),
          import('firebase/auth'),
        ]);

        if (!active) return;

        fetchPublicData();

        unsubListings = firestoreService.subscribePublishedListings((items) => {
          setListings(items);
          localStorage.setItem('smart_developer_listings_v2', JSON.stringify(items));
        });
        unsubSettings = firestoreService.subscribePublicSettings((cloudSettings) => {
          const merged = { ...INITIAL_PUBLIC_SETTINGS, ...cloudSettings };
          setSettings(merged);
          localStorage.setItem('smart_developer_settings_v2', JSON.stringify(merged));
        });
        unsubFaqs = firestoreService.subscribeFaqs((items) => {
          setFaqs(items);
          localStorage.setItem('smart_developer_faqs_v2', JSON.stringify(items));
        });

        unsubAuth = onAuthStateChanged(auth, async (user) => {
          setFirebaseUser(user);
          if (user) {
            firestoreService
              .upsertCustomerProfile(user)
              .then((profile) => setCustomerProfile(profile))
              .catch(() => {});
          } else {
            setCustomerProfile(null);
          }

          if (user?.email) {
            const cleanEmail = user.email.toLowerCase().trim();
            const owner = isOwnerEmail(cleanEmail);
            const member = !owner ? await firestoreService.isInvitedTeamMember(cleanEmail) : false;
            if (owner || member) {
              localStorage.setItem('smart_developer_admin_email', cleanEmail);
              localStorage.setItem('smart_developer_admin_role', owner ? 'owner' : 'member');
              if (!localStorage.getItem('smart_developer_admin_token')) {
                const idToken = await user.getIdToken();
                localStorage.setItem('smart_developer_admin_token', idToken);
                setAdminToken(idToken);
              }
            }
          }
          setAuthReady(true);
        });
      } catch (err) {
        console.error('Cloud sync initialization error:', err);
        setAuthReady(true);
      }
    };

    window.addEventListener('smart_developer_data_changed', fetchPublicData);

    // On /admin routes initialize immediately; on public pages yield 1 frame/idle so Hero paints cleanly first
    if (currentPath.startsWith('/admin')) {
      initCloudSync();
    } else if (typeof window.requestIdleCallback === 'function') {
      const idleId = window.requestIdleCallback(() => initCloudSync(), { timeout: 600 });
      return () => {
        active = false;
        window.cancelIdleCallback(idleId);
        window.removeEventListener('smart_developer_data_changed', fetchPublicData);
        unsubListings?.();
        unsubSettings?.();
        unsubFaqs?.();
        unsubAuth?.();
      };
    } else {
      const timerId = globalThis.setTimeout(() => initCloudSync(), 50);
      return () => {
        active = false;
        globalThis.clearTimeout(timerId);
        window.removeEventListener('smart_developer_data_changed', fetchPublicData);
        unsubListings?.();
        unsubSettings?.();
        unsubFaqs?.();
        unsubAuth?.();
      };
    }

    return () => {
      active = false;
      window.removeEventListener('smart_developer_data_changed', fetchPublicData);
      unsubListings?.();
      unsubSettings?.();
      unsubFaqs?.();
      unsubAuth?.();
    };
  }, [fetchPublicData, currentPath]);

  // Real-time customer order & inquiry status notifications while signed in
  useEffect(() => {
    ordersInitializedRef.current = false;
    lastKnownOrderStatusRef.current = {};
    inquiriesInitializedRef.current = false;
    lastKnownInquiryStatusRef.current = {};

    if (!firebaseUser?.uid || currentPath.startsWith('/admin')) {
      return;
    }

    let active = true;
    let unsubOrders: (() => void) | undefined;
    let unsubInquiries: (() => void) | undefined;

    Promise.all([import('./utils/firestoreService'), import('./utils/notifications')]).then(
      ([{ firestoreService, resolveOrderStatus }, { showBrowserNotification }]) => {
        if (!active) return;

        unsubOrders = firestoreService.subscribeCustomerOrders(
          firebaseUser.uid,
          (orders) => {
            if (!ordersInitializedRef.current) {
              const initialMap: Record<string, OrderStatus> = {};
              orders.forEach((o) => {
                initialMap[o.orderNumber] = resolveOrderStatus(o);
              });
              lastKnownOrderStatusRef.current = initialMap;
              ordersInitializedRef.current = true;
              return;
            }

            orders.forEach((order) => {
              const nextStatus = resolveOrderStatus(order);
              const prevStatus = lastKnownOrderStatusRef.current[order.orderNumber];
              if (prevStatus && prevStatus !== nextStatus) {
                showBrowserNotification({
                  title: `Order ${order.orderNumber}: ${nextStatus}`,
                  body: `Your website package "${order.websiteTitle}" moved from ${prevStatus} to ${nextStatus}.`,
                  tag: `elvora-order-${order.orderNumber}-${nextStatus}`,
                  url: '/'
                }).catch(() => {});
              }
              lastKnownOrderStatusRef.current[order.orderNumber] = nextStatus;
            });
          }
        );

        unsubInquiries = firestoreService.subscribeCustomerInquiries(
          firebaseUser.uid,
          (inquiries) => {
            if (!inquiriesInitializedRef.current) {
              const initialMap: Record<string, string> = {};
              inquiries.forEach((inq) => {
                initialMap[inq.id] = inq.status;
              });
              lastKnownInquiryStatusRef.current = initialMap;
              inquiriesInitializedRef.current = true;
              return;
            }

            inquiries.forEach((inq) => {
              const prevStatus = lastKnownInquiryStatusRef.current[inq.id];
              if (prevStatus && prevStatus !== inq.status) {
                showBrowserNotification({
                  title: `Inquiry ${inq.id}: ${inq.status}`,
                  body: `Your inquiry for "${inq.businessName}" is now ${inq.status}.`,
                  tag: `elvora-user-inq-${inq.id}-${inq.status}`,
                  url: '/'
                }).catch(() => {});
              }
              lastKnownInquiryStatusRef.current[inq.id] = inq.status;
            });
          }
        );
      }
    );

    return () => {
      active = false;
      unsubOrders?.();
      unsubInquiries?.();
    };
  }, [firebaseUser?.uid, currentPath]);

  const handleEnableNotificationsFromMenu = useCallback(async () => {
    const current = readNotificationPermission();
    if (current !== 'default') {
      setNotificationPermission(current);
      setNotifPromptOpen(true);
      return;
    }
    try {
      const { subscribeUserToNotifications } = await import('./utils/notifications');
      const res = await subscribeUserToNotifications({
        uid: firebaseUser?.uid,
        email: firebaseUser?.email || undefined
      });
      setNotificationPermission(res.permission);
    } catch {
      setNotificationPermission(readNotificationPermission());
      setNotifPromptOpen(true);
    }
  }, [firebaseUser?.uid, firebaseUser?.email]);

  const handleCustomerSignOut = useCallback(async () => {
    try {
      const [{ auth }, { signOut }] = await Promise.all([import('./firebase'), import('firebase/auth')]);
      await signOut(auth);
    } catch {
      // ignore signOut errors
    }
    localStorage.removeItem('smart_developer_admin_token');
    localStorage.removeItem('smart_developer_admin_email');
    localStorage.removeItem('smart_developer_admin_role');
    setAdminToken(null);
    setCustomerProfile(null);
  }, []);

  // Check Express backend admin token validity if available
  useEffect(() => {
    if (adminToken) {
      safeFetchJson('/api/admin/check-auth', {
        headers: { Authorization: `Bearer ${adminToken}` }
      })
        .then((res) => {
          if (res.isJson && !res.ok && (res.status === 401 || res.status === 403) && !firebaseUser) {
            localStorage.removeItem('smart_developer_admin_token');
            localStorage.removeItem('smart_developer_admin_email');
            localStorage.removeItem('smart_developer_admin_role');
            setAdminToken(null);
          }
        })
        .catch(() => {});
    }
  }, [adminToken, firebaseUser]);

  // Featured listings for homepage (memoized to avoid re-renders)
  const displayListings = useMemo(() => {
    const featuredListings = listings.filter((l) => l.featured).slice(0, 3);
    return featuredListings.length > 0 ? featuredListings : listings.slice(0, 3);
  }, [listings]);

  // Public Navigation router
  const navigateTo = useCallback((view: string) => {
    if (window.location.pathname !== '/') {
      window.history.pushState(null, '', '/');
      setCurrentPath('/');
    }
    if (view === 'home' || view === 'marketplace' || view === 'categories' || view === 'custom' || view === 'about' || view === 'contact') {
      setCurrentView(view as any);
      setSelectedListing(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenDetail = useCallback((listing: WebsiteListing) => {
    setSelectedListing(listing);
    setCurrentView('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleCategorySelect = useCallback((category: string | null) => {
    setSelectedCategory(category);
    setCurrentView('marketplace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleLiveDemo = useCallback((l: WebsiteListing) => setActiveDemoListing(l), []);
  const handleBuy = useCallback((l: WebsiteListing) => setActivePurchaseListing(l), []);

  // -------------------------------------------------------------
  // ROUTE 1: /admin/login (Dedicated Admin Login Page)
  // -------------------------------------------------------------
  if (currentPath === '/admin/login') {
    if (!authReady) {
      return (
        <div className="min-h-screen bg-[#07080e] flex items-center justify-center text-slate-400 text-xs">
          <Loader2 className="w-5 h-5 animate-spin mr-2 text-blue-500" />
          <span>Checking Cloud Authentication...</span>
        </div>
      );
    }

    if (adminToken && firebaseUser) {
      navigateToPath('/admin');
      return null;
    }

    return (
      <Suspense fallback={<RouteFallback label="Loading Admin Login..." />}>
        <AdminLoginPage
          onLoginSuccess={(token) => {
            setAdminToken(token);
            navigateToPath('/admin');
            fetchPublicData();
          }}
          onNavigateHome={() => navigateToPath('/')}
        />
      </Suspense>
    );
  }

  // -------------------------------------------------------------
  // ROUTE 2: /admin (Dedicated Admin Dashboard Page)
  // -------------------------------------------------------------
  if (currentPath === '/admin') {
    if (!authReady) {
      return (
        <div className="min-h-screen bg-[#07080e] flex items-center justify-center text-slate-400 text-xs">
          <Loader2 className="w-5 h-5 animate-spin mr-2 text-blue-500" />
          <span>Connecting to Cloud Admin Portal...</span>
        </div>
      );
    }

    if (!adminToken || !firebaseUser) {
      navigateToPath('/admin/login');
      return null;
    }

    return (
      <Suspense fallback={<RouteFallback label="Loading Admin Portal..." />}>
        <AdminDashboard
          token={adminToken}
          onLogout={async () => {
            try {
              const [{ auth }, { signOut }] = await Promise.all([import('./firebase'), import('firebase/auth')]);
              await signOut(auth);
            } catch {
              // ignore
            }
            localStorage.removeItem('smart_developer_admin_token');
            localStorage.removeItem('smart_developer_admin_email');
            localStorage.removeItem('smart_developer_admin_role');
            setAdminToken(null);
            navigateToPath('/admin/login');
            fetchPublicData();
          }}
          onClose={() => {
            navigateToPath('/');
            fetchPublicData();
          }}
        />
      </Suspense>
    );
  }

  const anyModalOpen = Boolean(
    activeDemoListing ||
      activePurchaseListing ||
      orderStatusOpen ||
      accountModalOpen ||
      activePolicy
  );

  // -------------------------------------------------------------
  // ROUTE 3: PUBLIC WEBSITE (Preserves 100% of existing site)
  // -------------------------------------------------------------
  return (
    <div className="min-h-screen bg-[#08090E] text-slate-100 flex flex-col selection:bg-blue-600/30 selection:text-blue-200">
      {/* Top Bar Contract Navigation */}
      <Navbar
        currentView={currentView}
        onNavigate={navigateTo}
        currency={currency}
        onCurrencyChange={handleCurrencyChange}
        onOpenOrderStatus={() => setOrderStatusOpen(true)}
        onOpenAdminLogin={() => navigateToPath('/admin/login')}
        customerUser={firebaseUser}
        customerProfile={customerProfile}
        onOpenAccount={() => setAccountModalOpen(true)}
        notificationPermission={notificationPermission}
        onEnableNotifications={handleEnableNotificationsFromMenu}
        onOpenNotificationPrompt={() => setNotifPromptOpen((prev) => !prev)}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {/* VIEW 1: HOMEPAGE */}
        {currentView === 'home' && (
          <div className="space-y-0">
            {/* Hero Showcase */}
            <HeroShowcase
              onExplore={() => navigateTo('marketplace')}
              onRequestCustom={() => navigateTo('custom')}
            />

            {/* Trust & Genuine Statistics (Only visible if enabled in settings) */}
            <StatsSection settings={settings} listings={listings} />

            {/* Featured Ready-Made Websites */}
            <section className="py-20 border-b border-white/[0.08] relative">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-blue-400">Featured Releases</div>
                    <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                      Turnkey Website Packages
                    </h2>
                  </div>
                  <button
                    onClick={() => navigateTo('marketplace')}
                    className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1 self-start cursor-pointer"
                  >
                    <span>View all {listings.length} websites</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {displayListings.map((listing) => (
                    <WebsiteCard
                      key={listing.id}
                      listing={listing}
                      currency={currency}
                      onLiveDemo={handleLiveDemo}
                      onViewDetails={handleOpenDetail}
                      onBuy={handleBuy}
                    />
                  ))}
                </div>
              </div>
            </section>

            {/* Below-the-fold sections with content-visibility: auto to skip offscreen layout/paint */}
            <div className="content-auto">
              <CategoriesSection
                onSelectCategory={handleCategorySelect}
                listings={listings}
              />
            </div>

            <div className="content-auto">
              <WhyChooseUs />
            </div>

            <div className="content-auto">
              <CustomDevSection onOpenCustomQuote={() => navigateTo('custom')} />
            </div>

            <div className="content-auto">
              <HowItWorks />
            </div>

            <div className="content-auto">
              <FAQSection faqs={faqs} />
            </div>
          </div>
        )}

        {/* VIEW 2: EXPLORE WEBSITES / MARKETPLACE */}
        {currentView === 'marketplace' && (
          <Suspense fallback={<RouteFallback label="Loading Marketplace..." />}>
            <MarketplaceView
              listings={listings}
              currency={currency}
              selectedCategory={selectedCategory}
              onSelectCategory={(cat) => setSelectedCategory(cat)}
              onLiveDemo={handleLiveDemo}
              onViewDetails={handleOpenDetail}
              onBuy={handleBuy}
              onRequestCustom={() => navigateTo('custom')}
            />
          </Suspense>
        )}

        {/* VIEW 3: CATEGORIES DEDICATED VIEW */}
        {currentView === 'categories' && (
          <div className="py-12">
            <CategoriesSection
              onSelectCategory={handleCategorySelect}
              listings={listings}
            />
          </div>
        )}

        {/* VIEW 4: CUSTOM WEBSITE ORDER FORM */}
        {currentView === 'custom' && (
          <Suspense fallback={<RouteFallback label="Loading Custom Order Form..." />}>
            <CustomOrderForm
              onExploreMarketplace={() => navigateTo('marketplace')}
              customerUser={firebaseUser}
              customerProfile={customerProfile}
              onCustomerSignedIn={(profile) => setCustomerProfile(profile)}
            />
          </Suspense>
        )}

        {/* VIEW 5: ABOUT THE DEVELOPER */}
        {currentView === 'about' && (
          <Suspense fallback={<RouteFallback label="Loading About..." />}>
            <AboutSection
              onExplore={() => navigateTo('marketplace')}
              onRequestCustom={() => navigateTo('custom')}
            />
          </Suspense>
        )}

        {/* VIEW 6: CONTACT & COMMUNICATION */}
        {currentView === 'contact' && (
          <Suspense fallback={<RouteFallback label="Loading Contact..." />}>
            <ContactSection settings={settings} />
          </Suspense>
        )}

        {/* VIEW 7: INDIVIDUAL WEBSITE DETAIL PAGE */}
        {currentView === 'detail' && selectedListing && (
          <Suspense fallback={<RouteFallback label="Loading Website Details..." />}>
            <WebsiteDetailView
              listing={selectedListing}
              allListings={listings}
              currency={currency}
              onBack={() => navigateTo('marketplace')}
              onLiveDemo={handleLiveDemo}
              onBuy={handleBuy}
              onSelectListing={handleOpenDetail}
              onRequestCustom={() => navigateTo('custom')}
            />
          </Suspense>
        )}
      </main>

      {/* Footer */}
      <div className="content-auto">
        <Footer
          settings={settings}
          onNavigate={navigateTo}
          onSelectCategory={handleCategorySelect}
          onOpenAdminLogin={() => navigateToPath('/admin/login')}
          onOpenPolicy={(p) => setActivePolicy(p)}
          onOpenOrderStatus={() => setOrderStatusOpen(true)}
        />
      </div>

      {/* Floating Cute Robot AI Chatbot (Deferred until post-paint idle) */}
      {overlaysMounted && (
        <Suspense fallback={null}>
          <FloatingChatbot
            settings={settings}
            hideWhenModalOpen={anyModalOpen}
          />
        </Suspense>
      )}

      {/* Live Demo Modal Viewer */}
      {activeDemoListing && (
        <Suspense fallback={null}>
          <LiveDemoModal
            listing={activeDemoListing}
            currency={currency}
            onClose={() => setActiveDemoListing(null)}
            onBuy={(l) => {
              setActiveDemoListing(null);
              setActivePurchaseListing(l);
            }}
          />
        </Suspense>
      )}

      {/* Purchase Order Modal */}
      {activePurchaseListing && (
        <Suspense fallback={null}>
          <PurchaseOrderModal
            listing={activePurchaseListing}
            currency={currency}
            onClose={() => setActivePurchaseListing(null)}
            onOrderCreated={() => {
              fetchPublicData();
            }}
            customerUser={firebaseUser}
            customerProfile={customerProfile}
            onCustomerSignedIn={(profile) => setCustomerProfile(profile)}
          />
        </Suspense>
      )}

      {/* Customer Account Modal (Continue with Google, Profile & My Orders) */}
      {accountModalOpen && (
        <Suspense fallback={null}>
          <CustomerAccountModal
            firebaseUser={firebaseUser}
            customerProfile={customerProfile}
            onClose={() => setAccountModalOpen(false)}
            onProfileUpdated={(profile) => setCustomerProfile(profile)}
            onSignOut={handleCustomerSignOut}
            onOpenOrderTracker={() => setOrderStatusOpen(true)}
            onNotificationPermissionChanged={(perm) => setNotificationPermission(perm)}
          />
        </Suspense>
      )}

      {/* Website/App Launch Notification Opt-In Prompt */}
      {(overlaysMounted || notifPromptOpen) && (
        <Suspense fallback={null}>
          <NotificationPromptBanner
            uid={firebaseUser?.uid}
            email={firebaseUser?.email || undefined}
            isReady={true}
            manualOpen={notifPromptOpen}
            onCloseManual={() => setNotifPromptOpen(false)}
            hideWhenModalOpen={anyModalOpen}
            onPermissionChanged={(perm) => setNotificationPermission(perm)}
          />
        </Suspense>
      )}

      {/* Order Status Checker Modal */}
      {orderStatusOpen && (
        <Suspense fallback={null}>
          <OrderStatusModal onClose={() => setOrderStatusOpen(false)} />
        </Suspense>
      )}

      {/* Legal & Policy Modals */}
      {activePolicy && (
        <Suspense fallback={null}>
          <PolicyModal
            type={activePolicy}
            onClose={() => setActivePolicy(null)}
          />
        </Suspense>
      )}

      {/* Non-intrusive Offline Mode Indicator */}
      {overlaysMounted && (
        <Suspense fallback={null}>
          <OfflineIndicator />
        </Suspense>
      )}
    </div>
  );
}
