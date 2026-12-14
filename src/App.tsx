import React, { useState, useEffect, useRef, useCallback, useMemo, lazy, Suspense } from 'react';
import type { User } from 'firebase/auth';
import { MotionConfig, motion } from 'motion/react';
import { WebsiteListing, CurrencyCode, PublicSettings, FAQItem, CustomerProfile, OrderStatus, ActivityEvent, PublicTeamMember, WebsiteNotificationItem } from './types';
import { Navbar } from './components/Navbar';
import { HeroShowcase } from './components/HeroShowcase';
import { IntroLoader } from './components/IntroLoader';
import { StatsSection } from './components/StatsSection';
import { CategoriesSection } from './components/CategoriesSection';
import { WhyChooseUs } from './components/WhyChooseUs';
import { TeamSection } from './components/TeamSection';
import { CustomDevSection } from './components/CustomDevSection';
import { HowItWorks } from './components/HowItWorks';
import { FAQSection } from './components/FAQSection';
import { LaunchBanner } from './components/LaunchBanner';
import { Footer } from './components/Footer';
import { WebsiteCard } from './components/WebsiteCard';
import { PromoAnnouncementBanner } from './components/PromoAnnouncementBanner';
import { ArrowRight, Loader2, BellRing, X } from 'lucide-react';
import { getCachedPublicDataSync, INITIAL_PUBLIC_SETTINGS, STORAGE_KEYS } from './utils/initialData';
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
  const [publicTeam, setPublicTeam] = useState<PublicTeamMember[]>(initialCache.publicTeam);

  // Defer mounting non-critical floating overlays until after first paint
  const [overlaysMounted, setOverlaysMounted] = useState(false);
  const [heroIntroPending, setHeroIntroPending] = useState<boolean>(false);
  const [promoBannerDismissed, setPromoBannerDismissed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('elvora_promo_banner_dismissed') === 'true';
    } catch {
      return false;
    }
  });

  // Modals
  const [activeDemoListing, setActiveDemoListing] = useState<WebsiteListing | null>(null);
  const [activePurchaseListing, setActivePurchaseListing] = useState<WebsiteListing | null>(null);
  const [activePurchaseAddons, setActivePurchaseAddons] = useState<string[]>([]);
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
  const [ownerLiveAlert, setOwnerLiveAlert] = useState<ActivityEvent | null>(null);
  const [websiteNotifications, setWebsiteNotifications] = useState<WebsiteNotificationItem[]>(() => {
    try {
      const saved = localStorage.getItem('elvora_website_notifications_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed.slice(0, 30);
      }
    } catch {
      // ignore parse errors
    }
    return [];
  });
  const [liveWebsiteToast, setLiveWebsiteToast] = useState<WebsiteNotificationItem | null>(null);
  const websiteToastTimerRef = useRef<ReturnType<typeof globalThis.setTimeout> | undefined>(undefined);
  const knownListingIdsRef = useRef<Set<string>>(new Set());
  const listingsInitializedRef = useRef(false);
  const lastKnownOrderStatusRef = useRef<Record<string, OrderStatus>>({});
  const ordersInitializedRef = useRef(false);
  const lastKnownInquiryStatusRef = useRef<Record<string, string>>({});
  const inquiriesInitializedRef = useRef(false);
  const ownerActivityInitializedRef = useRef(false);
  const seenOwnerActivityIdsRef = useRef<Set<string>>(new Set());
  const [adminToken, setAdminToken] = useState<string | null>(() => {
    return localStorage.getItem('smart_developer_admin_token') || null;
  });

  const pushWebsiteNotification = useCallback(
    (
      item: Omit<WebsiteNotificationItem, 'read' | 'createdAt'> & { createdAt?: string },
      options?: { showToast?: boolean }
    ) => {
      const normalized: WebsiteNotificationItem = {
        ...item,
        read: false,
        createdAt: item.createdAt || new Date().toISOString()
      };

      setWebsiteNotifications((prev) => {
        if (prev.some((existing) => existing.id === normalized.id)) {
          return prev;
        }
        const next = [normalized, ...prev].slice(0, 30);
        try {
          localStorage.setItem('elvora_website_notifications_v1', JSON.stringify(next));
        } catch {
          // ignore storage quota
        }
        return next;
      });

      if (options?.showToast !== false) {
        setLiveWebsiteToast(normalized);
        if (websiteToastTimerRef.current) {
          globalThis.clearTimeout(websiteToastTimerRef.current);
        }
        websiteToastTimerRef.current = globalThis.setTimeout(() => {
          setLiveWebsiteToast(null);
        }, 9000);
      }
    },
    []
  );

  const markAllWebsiteNotificationsRead = useCallback(() => {
    setWebsiteNotifications((prev) => {
      const next = prev.map((n) => ({ ...n, read: true }));
      try {
        localStorage.setItem('elvora_website_notifications_v1', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const clearAllWebsiteNotifications = useCallback(() => {
    setWebsiteNotifications([]);
    setLiveWebsiteToast(null);
    try {
      localStorage.removeItem('elvora_website_notifications_v1');
    } catch {
      // ignore
    }
  }, []);

  // Listen to real website notification events dispatched across modals/forms/status listeners
  useEffect(() => {
    const handleWebsiteNotificationEvent = (event: Event) => {
      const detail = (event as CustomEvent)?.detail;
      if (!detail?.id || !detail?.title || !detail?.message) return;
      const targetView: WebsiteNotificationItem['targetView'] =
        detail.url === '/admin'
          ? 'admin'
          : detail.type === 'order'
          ? 'orders'
          : detail.type === 'listing'
          ? 'marketplace'
          : undefined;
      pushWebsiteNotification({
        id: String(detail.id),
        type: detail.type || 'system',
        title: String(detail.title),
        message: String(detail.message),
        url: detail.url,
        targetView,
        createdAt: detail.createdAt
      });
    };

    window.addEventListener('elvora:website-notification', handleWebsiteNotificationEvent);
    return () => {
      window.removeEventListener('elvora:website-notification', handleWebsiteNotificationEvent);
      if (websiteToastTimerRef.current) {
        globalThis.clearTimeout(websiteToastTimerRef.current);
      }
    };
  }, [pushWebsiteNotification]);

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
      const [dataListings, dataSettings, dataFaqs, dataTeam] = await Promise.all([
        storageService.getListings(),
        storageService.getSettings(),
        storageService.getFaqs(),
        storageService.getPublicTeam()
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
      if (dataTeam && Array.isArray(dataTeam)) {
        setPublicTeam(dataTeam);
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
    let unsubPublicTeam: (() => void) | undefined;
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

          if (!listingsInitializedRef.current) {
            items.forEach((item) => knownListingIdsRef.current.add(item.id));
            listingsInitializedRef.current = true;
            return;
          }

          items.forEach((item) => {
            if (!knownListingIdsRef.current.has(item.id)) {
              knownListingIdsRef.current.add(item.id);
              import('./utils/notifications')
                .then(({ showBrowserNotification }) =>
                  showBrowserNotification({
                    title: `New Website Available: ${item.title}`,
                    body: `${item.category} package is now live with full source code and demo preview.`,
                    tag: `elvora-new-listing-${item.id}`,
                    url: '/',
                    type: 'listing'
                  })
                )
                .catch(() => {});
            }
          });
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
        unsubPublicTeam = firestoreService.subscribePublicTeam((items) => {
          setPublicTeam(items);
          localStorage.setItem(STORAGE_KEYS.PUBLIC_TEAM, JSON.stringify(items));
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
              const existingToken = localStorage.getItem('smart_developer_admin_token');
              if (!existingToken || !existingToken.startsWith('token_')) {
                const loginRes = await safeFetchJson<{ success: boolean; token?: string }>('/api/admin/google-login', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ email: cleanEmail })
                }).catch(() => null);
                const resolvedToken = loginRes?.ok && loginRes.data?.token ? loginRes.data.token : await user.getIdToken();
                localStorage.setItem('smart_developer_admin_token', resolvedToken);
                setAdminToken(resolvedToken);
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
        unsubPublicTeam?.();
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
        unsubPublicTeam?.();
        unsubAuth?.();
      };
    }

    return () => {
      active = false;
      window.removeEventListener('smart_developer_data_changed', fetchPublicData);
      unsubListings?.();
      unsubSettings?.();
      unsubFaqs?.();
      unsubPublicTeam?.();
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
                  url: '/',
                  type: 'order'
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
                  url: '/',
                  type: 'inquiry'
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

  // Owner real-time notification bar alerts + Web Push sync even when browsing outside /admin
  useEffect(() => {
    ownerActivityInitializedRef.current = false;
    seenOwnerActivityIdsRef.current.clear();

    const ownerEmail = firebaseUser?.email?.toLowerCase().trim();
    if (!ownerEmail || currentPath.startsWith('/admin')) {
      return;
    }

    let active = true;
    let unsubActivity: (() => void) | undefined;
    let toastTimer: ReturnType<typeof globalThis.setTimeout> | undefined;

    Promise.all([
      import('./firebase'),
      import('./utils/firestoreService'),
      import('./utils/notifications')
    ]).then(async ([{ isOwnerEmail }, { firestoreService }, { showBrowserNotification, subscribeDeviceToWebPush }]) => {
      if (!active || !isOwnerEmail(ownerEmail)) return;

      if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        subscribeDeviceToWebPush(ownerEmail, adminToken || undefined).catch(() => {});
      }

      const cfg = await firestoreService.getNotificationSettings();

      unsubActivity = firestoreService.subscribeActivityLogs((events) => {
        if (!ownerActivityInitializedRef.current) {
          events.forEach((ev) => seenOwnerActivityIdsRef.current.add(ev.id));
          ownerActivityInitializedRef.current = true;
          return;
        }

        const freshUnread = events.filter(
          (ev) => !ev.read && !seenOwnerActivityIdsRef.current.has(ev.id)
        );
        events.forEach((ev) => seenOwnerActivityIdsRef.current.add(ev.id));

        if (freshUnread.length === 0) return;

        freshUnread.forEach((ev) => {
          const typeAllowed =
            (ev.type === 'order' && cfg.notifyOnOrders) ||
            (ev.type === 'inquiry' && cfg.notifyOnInquiries) ||
            ((ev.type === 'listing' || ev.type === 'category' || ev.type === 'faq') && cfg.notifyOnListings) ||
            ev.type === 'system';

          if (!typeAllowed) return;

          setOwnerLiveAlert(ev);
          if (toastTimer) globalThis.clearTimeout(toastTimer);
          toastTimer = globalThis.setTimeout(() => setOwnerLiveAlert(null), 10000);

          pushWebsiteNotification(
            {
              id: ev.id,
              type: ev.type === 'order' ? 'order' : ev.type === 'inquiry' ? 'inquiry' : ev.type === 'listing' ? 'listing' : 'system',
              title: ev.title,
              message: ev.message,
              url: '/admin',
              targetView: 'admin',
              createdAt: ev.createdAt
            },
            { showToast: false }
          );

          if (cfg.pushEnabled) {
            showBrowserNotification({
              title: `Elvora Vision • ${ev.title}`,
              body: ev.message,
              tag: ev.referenceId ? `elvora-${ev.referenceId}` : ev.id,
              url: '/admin',
              emitWebsiteEvent: false
            }).catch(() => {});
          }
        });
      });
    });

    return () => {
      active = false;
      unsubActivity?.();
      if (toastTimer) globalThis.clearTimeout(toastTimer);
    };
  }, [firebaseUser?.email, currentPath, adminToken]);

  const handleEnableNotificationsFromMenu = useCallback(async () => {
    const current = readNotificationPermission();
    if (current !== 'default') {
      setNotificationPermission(current);
      setNotifPromptOpen(true);
      return;
    }
    try {
      const [{ subscribeUserToNotifications, subscribeDeviceToWebPush }, { isOwnerEmail }] = await Promise.all([
        import('./utils/notifications'),
        import('./firebase')
      ]);
      const res = await subscribeUserToNotifications({
        uid: firebaseUser?.uid,
        email: firebaseUser?.email || undefined
      });
      if (firebaseUser?.email && isOwnerEmail(firebaseUser.email)) {
        subscribeDeviceToWebPush(firebaseUser.email, adminToken || undefined).catch(() => {});
      }
      setNotificationPermission(res.permission);
    } catch {
      setNotificationPermission(readNotificationPermission());
      setNotifPromptOpen(true);
    }
  }, [firebaseUser?.uid, firebaseUser?.email, adminToken]);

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
  const handleBuy = useCallback((l: WebsiteListing, initialAddons?: string[]) => {
    setActivePurchaseAddons(initialAddons || []);
    setActivePurchaseListing(l);
  }, []);

  const handleIntroComplete = useCallback(() => {
    setHeroIntroPending(false);
  }, []);

  const handleDismissPromoBanner = useCallback(() => {
    setPromoBannerDismissed(true);
    try {
      sessionStorage.setItem('elvora_promo_banner_dismissed', 'true');
    } catch {
      // ignore sessionStorage restrictions
    }
  }, []);

  const handleClaimOffer = useCallback(() => {
    if (window.location.pathname !== '/') {
      window.history.pushState(null, '', '/');
      setCurrentPath('/');
    }
    setCurrentView('custom');
    setSelectedListing(null);
    window.setTimeout(() => {
      const formTarget = document.getElementById('custom-inquiry-form');
      if (formTarget) {
        formTarget.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 80);
  }, []);

  // Safely handle /admin and /admin/login redirects in effect instead of during render
  useEffect(() => {
    if (!authReady) return;
    if (currentPath === '/admin/login' && adminToken && firebaseUser) {
      navigateToPath('/admin');
    } else if (currentPath === '/admin' && (!adminToken || !firebaseUser)) {
      navigateToPath('/admin/login');
    }
  }, [authReady, currentPath, adminToken, firebaseUser, navigateToPath]);

  // -------------------------------------------------------------
  // ROUTE 1: /admin/login (Dedicated Admin Login Page)
  // -------------------------------------------------------------
  if (currentPath === '/admin/login') {
    if (!authReady || (adminToken && firebaseUser)) {
      return (
        <div className="min-h-screen bg-[#07080e] flex items-center justify-center text-slate-400 text-xs">
          <Loader2 className="w-5 h-5 animate-spin mr-2 text-blue-500" />
          <span>Checking Cloud Authentication...</span>
        </div>
      );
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
    if (!authReady || !adminToken || !firebaseUser) {
      return (
        <div className="min-h-screen bg-[#07080e] flex items-center justify-center text-slate-400 text-xs">
          <Loader2 className="w-5 h-5 animate-spin mr-2 text-blue-500" />
          <span>Connecting to Cloud Admin Portal...</span>
        </div>
      );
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
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen bg-[#09090B] text-[#F4F2ED] flex flex-col selection:bg-[#2563EB]/30 selection:text-white">
      <IntroLoader onComplete={handleIntroComplete} />
      {/* Promotional Announcement Banner above Navigation */}
      <PromoAnnouncementBanner
        visible={!promoBannerDismissed}
        onClaimOffer={handleClaimOffer}
        onDismiss={handleDismissPromoBanner}
      />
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
        unreadNotificationCount={websiteNotifications.filter((n) => !n.read).length}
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
              animateIntro={heroIntroPending}
            />

            {/* Trust & Genuine Statistics (Only visible if enabled in settings) */}
            <StatsSection settings={settings} listings={listings} />

            {/* Featured Ready-Made Websites — Asymmetric Magazine Layout */}
            <section className="py-14 sm:py-20 lg:py-24 border-b border-white/[0.09] bg-[#09090B]">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-12 gap-4 sm:gap-5"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.14em] text-zinc-400">
                      <span className="inline-block w-4 h-[2px] bg-[#2563EB]" aria-hidden="true" />
                      <span>01 — Featured Releases</span>
                    </div>
                    <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#F4F2ED] [text-wrap:balance]">
                      Turnkey Website{' '}
                      <span className="font-editorial italic font-medium">Packages</span>
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateTo('marketplace')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-[#F4F2ED] bg-[#111114] hover:bg-[#17171B] border border-white/[0.12] hover:border-[#2563EB]/60 rounded-md transition-colors self-start cursor-pointer group"
                  >
                    <span>View all {listings.length} websites</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#60A5FA] group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </motion.div>

                {displayListings.length > 0 && (
                  <div className="space-y-6">
                    {/* Lead Spotlight Full-Width Split Row */}
                    <motion.div
                      initial={{ opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <WebsiteCard
                        listing={displayListings[0]}
                        currency={currency}
                        onLiveDemo={handleLiveDemo}
                        onViewDetails={handleOpenDetail}
                        onBuy={handleBuy}
                        featuredLead
                      />
                    </motion.div>

                    {/* Secondary 2-Column Companion Grid */}
                    {displayListings.length > 1 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {displayListings.slice(1).map((listing, idx) => (
                          <motion.div
                            key={listing.id}
                            initial={{ opacity: 0, y: 18 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.15 }}
                            transition={{
                              duration: 0.5,
                              delay: (idx + 1) * 0.06,
                              ease: [0.16, 1, 0.3, 1],
                            }}
                          >
                            <WebsiteCard
                              listing={listing}
                              currency={currency}
                              onLiveDemo={handleLiveDemo}
                              onViewDetails={handleOpenDetail}
                              onBuy={handleBuy}
                            />
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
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
              <TeamSection members={publicTeam} />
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

            <div className="content-auto">
              <LaunchBanner
                onExplore={() => navigateTo('marketplace')}
                onContact={() => navigateTo('contact')}
              />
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
          <div>
            <CategoriesSection
              onSelectCategory={handleCategorySelect}
              listings={listings}
            />
          </div>
        )}

        {/* VIEW 4: CUSTOM WEBSITE ORDER FORM */}
        {currentView === 'custom' && (
          <div id="custom-inquiry-form" className="scroll-mt-20">
            <Suspense fallback={<RouteFallback label="Loading Custom Order Form..." />}>
              <CustomOrderForm
                onExploreMarketplace={() => navigateTo('marketplace')}
                customerUser={firebaseUser}
                customerProfile={customerProfile}
                onCustomerSignedIn={(profile) => setCustomerProfile(profile)}
              />
            </Suspense>
          </div>
        )}

        {/* VIEW 5: ABOUT THE DEVELOPER */}
        {currentView === 'about' && (
          <Suspense fallback={<RouteFallback label="Loading About..." />}>
            <AboutSection
              onExplore={() => navigateTo('marketplace')}
              onRequestCustom={() => navigateTo('custom')}
              teamMembers={publicTeam}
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
            initialAddons={activePurchaseAddons}
            onClose={() => {
              setActivePurchaseListing(null);
              setActivePurchaseAddons([]);
            }}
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

      {/* Website/App Notification Center & Opt-In Prompt */}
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
            notifications={websiteNotifications}
            onMarkAllRead={markAllWebsiteNotificationsRead}
            onClearAll={clearAllWebsiteNotifications}
            onSelectNotification={(item) => {
              setWebsiteNotifications((prev) => {
                const next = prev.map((n) => (n.id === item.id ? { ...n, read: true } : n));
                try {
                  localStorage.setItem('elvora_website_notifications_v1', JSON.stringify(next));
                } catch {
                  // ignore
                }
                return next;
              });
              setNotifPromptOpen(false);
              if (item.targetView === 'admin' || item.url === '/admin') {
                navigateToPath('/admin');
              } else if (item.targetView === 'orders') {
                if (firebaseUser) {
                  setAccountModalOpen(true);
                } else {
                  setOrderStatusOpen(true);
                }
              } else if (item.targetView === 'marketplace') {
                navigateTo('marketplace');
              }
            }}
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

      {/* Live Website Notification Bar Toast for Real Events */}
      {liveWebsiteToast && !ownerLiveAlert && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-[84px] right-4 z-50 w-[min(390px,calc(100vw-2rem))] p-4 rounded-lg bg-[#111114] border border-white/[0.16] shadow-2xl text-[#F4F2ED] animate-in fade-in slide-in-from-top-3 duration-200"
        >
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-md bg-[#17171B] border border-white/[0.12] flex items-center justify-center text-[#F4F2ED] shrink-0">
              <BellRing className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                  Elvora Vision · {liveWebsiteToast.type}
                </span>
                <button
                  type="button"
                  onClick={() => setLiveWebsiteToast(null)}
                  className="p-1 text-zinc-400 hover:text-white rounded-md hover:bg-white/10 cursor-pointer"
                  aria-label="Dismiss notification"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-xs font-bold text-[#F4F2ED] leading-snug">{liveWebsiteToast.title}</p>
              <p className="text-[11px] text-zinc-400 leading-relaxed line-clamp-2">{liveWebsiteToast.message}</p>
            </div>
          </div>
        </div>
      )}

      {/* Live Owner Activity Toast Banner when browsing public site */}
      {ownerLiveAlert && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-[84px] right-4 z-50 w-[min(390px,calc(100vw-2rem))] p-4 rounded-lg bg-[#111114] border border-[#2563EB]/60 shadow-2xl text-[#F4F2ED] animate-in fade-in slide-in-from-top-3 duration-200"
        >
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-md bg-[#2563EB]/15 border border-[#2563EB]/40 flex items-center justify-center text-[#60A5FA] shrink-0">
              <BellRing className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#60A5FA]">
                  Admin Alert · {ownerLiveAlert.targetEmail}
                </span>
                <button
                  type="button"
                  onClick={() => setOwnerLiveAlert(null)}
                  className="p-1 text-zinc-400 hover:text-white rounded-md hover:bg-white/10 cursor-pointer"
                  aria-label="Dismiss alert"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-xs font-bold text-[#F4F2ED] leading-snug">{ownerLiveAlert.title}</p>
              <p className="text-[11px] text-zinc-400 leading-relaxed line-clamp-2">{ownerLiveAlert.message}</p>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setOwnerLiveAlert(null);
                    navigateToPath('/admin');
                  }}
                  className="px-3 py-1.5 rounded-md bg-[#2563EB] hover:bg-blue-500 text-white text-[11px] font-semibold cursor-pointer transition-colors"
                >
                  Open Admin Panel →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Non-intrusive Offline Mode Indicator */}
      {overlaysMounted && (
        <Suspense fallback={null}>
          <OfflineIndicator />
        </Suspense>
      )}
    </div>
    </MotionConfig>
  );
}
