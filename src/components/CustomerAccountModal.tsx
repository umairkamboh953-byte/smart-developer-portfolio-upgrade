import React, { useState, useEffect } from 'react';
import { User, signInWithPopup } from 'firebase/auth';
import {
  X,
  LogOut,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ShoppingBag,
  Download,
  UserCheck,
  ShieldCheck,
  Sparkles,
  FileText,
  Save,
  Radio,
  Search,
  BellRing,
  BellOff,
  RefreshCw,
  Clock,
  Check,
  XCircle
} from 'lucide-react';
import { auth, googleProvider } from '../firebase';
import { CustomerProfile, PurchaseOrder, CustomInquiry, OrderStatus } from '../types';
import { firestoreService, resolveOrderStatus } from '../utils/firestoreService';
import { CURRENCIES } from '../utils/currency';
import {
  getNotificationPermissionState,
  subscribeUserToNotifications,
  disableUserNotifications
} from '../utils/notifications';

interface CustomerAccountModalProps {
  firebaseUser: User | null;
  customerProfile: CustomerProfile | null;
  onClose: () => void;
  onProfileUpdated: (profile: CustomerProfile) => void;
  onSignOut: () => Promise<void>;
  onOpenOrderTracker?: () => void;
  onNotificationPermissionChanged?: (permission: NotificationPermission) => void;
}

export const CustomerAccountModal: React.FC<CustomerAccountModalProps> = ({
  firebaseUser,
  customerProfile,
  onClose,
  onProfileUpdated,
  onSignOut,
  onOpenOrderTracker,
  onNotificationPermissionChanged
}) => {
  const [activeTab, setActiveTab] = useState<'orders' | 'inquiries' | 'profile'>('orders');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [refreshingOrders, setRefreshingOrders] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [orderStatusFilter, setOrderStatusFilter] = useState<'All' | OrderStatus>('All');
  const [orderSortBy, setOrderSortBy] = useState<'newest' | 'oldest' | 'amount'>('newest');
  const [inquiries, setInquiries] = useState<CustomInquiry[]>([]);

  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('Pakistan');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [notifState, setNotifState] = useState<'unsupported' | NotificationPermission>(() =>
    getNotificationPermissionState()
  );
  const [notifBusy, setNotifBusy] = useState(false);

  useEffect(() => {
    setDisplayName(
      customerProfile?.displayName ||
        firebaseUser?.displayName ||
        firebaseUser?.email?.split('@')[0] ||
        ''
    );
    setPhone(customerProfile?.phone || '');
    setCountry(customerProfile?.country || 'Pakistan');
  }, [customerProfile, firebaseUser]);

  const fetchOrderHistory = async (uid: string, manual = false) => {
    if (manual) {
      setRefreshingOrders(true);
    } else {
      setOrdersLoading(true);
    }
    setOrdersError(null);
    try {
      const fetched = await firestoreService.getCustomerOrders(uid);
      setOrders(fetched);
    } catch (err: any) {
      setOrdersError(err?.message || 'Unable to load order history.');
    } finally {
      setOrdersLoading(false);
      setRefreshingOrders(false);
    }
  };

  useEffect(() => {
    if (!firebaseUser?.uid) {
      setOrders([]);
      setInquiries([]);
      setOrdersError(null);
      return;
    }

    fetchOrderHistory(firebaseUser.uid);

    const unsubOrders = firestoreService.subscribeCustomerOrders(
      firebaseUser.uid,
      (items) => {
        setOrders(items);
        setOrdersLoading(false);
        setOrdersError(null);
      },
      (err: any) => {
        setOrdersLoading(false);
        if (err?.message) {
          setOrdersError(err.message);
        }
      }
    );

    const unsubInquiries = firestoreService.subscribeCustomerInquiries(
      firebaseUser.uid,
      (items) => {
        setInquiries(items);
      }
    );

    return () => {
      unsubOrders();
      unsubInquiries();
    };
  }, [firebaseUser?.uid]);

  const handleContinueWithGoogle = async () => {
    setAuthLoading(true);
    setAuthError(null);

    try {
      googleProvider.setCustomParameters({ prompt: 'select_account' });
      const credential = await signInWithPopup(auth, googleProvider);
      const profile = await firestoreService.upsertCustomerProfile(credential.user);
      onProfileUpdated(profile);
    } catch (err: any) {
      if (err?.code === 'auth/popup-closed-by-user') {
        setAuthError('Google sign-in window was closed before completing login.');
      } else if (err?.code === 'auth/popup-blocked') {
        setAuthError('Sign-in popup was blocked by your browser. Please allow popups and try again.');
      } else if (err?.code === 'auth/unauthorized-domain') {
        setAuthError(
          'This domain needs to be added to Firebase Authentication -> Settings -> Authorized domains.'
        );
      } else {
        setAuthError(err?.message || 'Unable to sign in with Google right now.');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    setSavingProfile(true);
    setProfileMessage(null);
    setProfileError(null);

    try {
      const updated = await firestoreService.upsertCustomerProfile(firebaseUser, {
        displayName: displayName.trim() || firebaseUser.displayName || 'Customer',
        phone: phone.trim(),
        country: country.trim() || 'Pakistan'
      });
      onProfileUpdated(updated);
      setProfileMessage('Profile details saved. Checkout forms will auto-fill for you.');
    } catch (err: any) {
      setProfileError(err?.message || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSignOutClick = async () => {
    setSigningOut(true);
    try {
      await onSignOut();
      onClose();
    } finally {
      setSigningOut(false);
    }
  };

  const avatarUrl = customerProfile?.photoURL || firebaseUser?.photoURL || '';
  const accountName =
    customerProfile?.displayName ||
    firebaseUser?.displayName ||
    firebaseUser?.email?.split('@')[0] ||
    'Customer';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-[#0c0f1d] border border-white/10 rounded-2xl sm:rounded-3xl p-5 sm:p-7 shadow-2xl text-slate-100 my-4 max-h-[92vh] overflow-y-auto overscroll-contain">
        <button
          onClick={onClose}
          className="min-w-[44px] min-h-[44px] absolute top-3 right-3 sm:top-5 sm:right-5 p-2 text-slate-400 hover:text-white rounded-xl hover:bg-white/5 transition-colors cursor-pointer flex items-center justify-center"
          aria-label="Close customer account dialog"
        >
          <X className="w-5 h-5" />
        </button>

        {!firebaseUser ? (
          /* Signed-Out View: Continue with Google */
          <div className="space-y-6 py-2">
            <div className="space-y-2 pr-10">
              <div className="text-xs font-semibold text-blue-400 uppercase tracking-wider">
                Elvora Vision Client Portal
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white">
                Sign In to Your Customer Account
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Continue with your Google account to save billing contact details, track all website purchases in real time, and access approved source code downloads anytime.
              </p>
            </div>

            {authError && (
              <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-200 text-xs flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
                <span className="leading-relaxed font-medium">{authError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-[#121628] border border-white/10 space-y-1">
                <ShoppingBag className="w-4 h-4 text-blue-400" />
                <div className="font-semibold text-white">Order History</div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  View every purchase and custom project in one dashboard.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#121628] border border-white/10 space-y-1">
                <Download className="w-4 h-4 text-emerald-400" />
                <div className="font-semibold text-white">Instant Downloads</div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Download verified source code ZIPs directly from your account.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#121628] border border-white/10 space-y-1">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <div className="font-semibold text-white">1-Click Checkout</div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Auto-fill name, email, WhatsApp, and country on future orders.
                </p>
              </div>
            </div>

            <div className="space-y-3 pt-1">
              <button
                type="button"
                onClick={handleContinueWithGoogle}
                disabled={authLoading}
                className="w-full min-h-[48px] py-3.5 px-5 text-xs sm:text-sm font-bold text-slate-900 bg-white hover:bg-slate-100 disabled:opacity-50 rounded-xl shadow-lg shadow-white/5 transition-all flex items-center justify-center gap-3 cursor-pointer active:scale-[0.99]"
              >
                {authLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-slate-900" />
                    <span>Connecting with Google...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      />
                    </svg>
                    <span>Continue with Google</span>
                  </>
                )}
              </button>

              {onOpenOrderTracker && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenOrderTracker();
                  }}
                  className="w-full min-h-[44px] py-2.5 px-4 text-xs font-medium text-slate-300 hover:text-white bg-[#121628] hover:bg-[#171c33] border border-white/10 rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5 text-blue-400" />
                  <span>Or track an order with Order Reference ID</span>
                </button>
              )}
            </div>

            <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Secured by Firebase Google Auth
              </span>
              <span>Guest checkout stays enabled</span>
            </div>
          </div>
        ) : (
          /* Signed-In View: Profile Header + Tabs + Orders / Inquiries / Profile */
          <div className="space-y-5">
            {/* Customer Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pr-10 pb-4 border-b border-white/10">
              <div className="flex items-center gap-3.5 min-w-0">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={accountName}
                    className="w-12 h-12 rounded-2xl object-cover border border-white/15 shrink-0"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-300 font-bold text-lg shrink-0">
                    {accountName.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="text-base sm:text-lg font-bold text-white truncate">
                      {accountName}
                    </h2>
                    <UserCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  </div>
                  <p className="text-xs text-slate-400 truncate">{firebaseUser.email}</p>
                  <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-2">
                    <span>Google Verified Account</span>
                    {customerProfile?.country && (
                      <>
                        <span>·</span>
                        <span>{customerProfile.country}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSignOutClick}
                disabled={signingOut}
                className="min-h-[44px] px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white bg-white/5 hover:bg-rose-500/15 hover:border-rose-500/30 border border-white/10 rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shrink-0"
              >
                {signingOut ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <LogOut className="w-3.5 h-3.5" />
                )}
                <span>Sign Out</span>
              </button>
            </div>

            {/* Section Switcher */}
            <div className="grid grid-cols-3 gap-1.5 sm:gap-2 p-1 bg-[#121628] border border-white/10 rounded-xl text-[11px] sm:text-xs">
              <button
                type="button"
                onClick={() => setActiveTab('orders')}
                className={`min-h-[40px] px-2 sm:px-3 py-2 rounded-lg font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  activeTab === 'orders'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                <span>Order History</span>
                <span className="px-1.5 py-0.5 rounded bg-black/25 text-[10px] font-mono">
                  {orders.length}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('inquiries')}
                className={`min-h-[40px] px-2 sm:px-3 py-2 rounded-lg font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  activeTab === 'inquiries'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <FileText className="w-3.5 h-3.5 shrink-0" />
                <span>Inquiries</span>
                <span className="px-1.5 py-0.5 rounded bg-black/25 text-[10px] font-mono">
                  {inquiries.length}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('profile')}
                className={`min-h-[40px] px-2 sm:px-3 py-2 rounded-lg font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  activeTab === 'profile'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5 shrink-0" />
                <span>Profile</span>
              </button>
            </div>

            {/* TAB 1: ORDER HISTORY */}
            {activeTab === 'orders' && (
              <div className="space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                  <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
                    <Radio className="w-3 h-3 animate-pulse" />
                    Live order status sync active
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => firebaseUser?.uid && fetchOrderHistory(firebaseUser.uid, true)}
                      disabled={refreshingOrders || ordersLoading}
                      className="inline-flex items-center gap-1 text-slate-300 hover:text-white disabled:opacity-50 font-medium cursor-pointer"
                    >
                      <RefreshCw className={`w-3 h-3 ${refreshingOrders ? 'animate-spin' : ''}`} />
                      <span>Refresh</span>
                    </button>
                    {onOpenOrderTracker && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenOrderTracker();
                        }}
                        className="text-blue-400 hover:text-blue-300 font-semibold cursor-pointer"
                      >
                        Track by Order ID →
                      </button>
                    )}
                  </div>
                </div>

                {ordersError && (
                  <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-200 text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <span>{ordersError}</span>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-0.5">
                  <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter orders by status">
                    {(['All', 'Pending', 'In Progress', 'Completed', 'Cancelled'] as const).map((statusOption) => {
                      const count =
                        statusOption === 'All'
                          ? orders.length
                          : orders.filter((o) => resolveOrderStatus(o) === statusOption).length;
                      if (statusOption === 'Cancelled' && count === 0) return null;
                      return (
                        <button
                          key={statusOption}
                          type="button"
                          onClick={() => setOrderStatusFilter(statusOption)}
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                            orderStatusFilter === statusOption
                              ? 'bg-blue-600/25 text-blue-200 border-blue-500/50 shadow-sm'
                              : 'bg-[#121628] text-slate-400 hover:text-white border-white/10'
                          }`}
                        >
                          {statusOption} ({count})
                        </button>
                      );
                    })}
                  </div>

                  {orders.length > 1 && (
                    <select
                      value={orderSortBy}
                      onChange={(e) => setOrderSortBy(e.target.value as 'newest' | 'oldest' | 'amount')}
                      aria-label="Sort orders"
                      className="px-2.5 py-1.5 rounded-lg bg-[#121628] border border-white/10 text-[11px] font-medium text-slate-300 focus:outline-none focus:border-blue-500 cursor-pointer self-start sm:self-auto shrink-0"
                    >
                      <option value="newest">Sort: Newest First</option>
                      <option value="oldest">Sort: Oldest First</option>
                      <option value="amount">Sort: Highest Amount</option>
                    </select>
                  )}
                </div>

                {ordersLoading ? (
                  <div className="py-12 flex items-center justify-center gap-2 text-xs text-slate-400">
                    <Loader2 className="w-4 h-4 animate-spin text-blue-400" />
                    <span>Loading your order history...</span>
                  </div>
                ) : orders.length === 0 ? (
                  <div className="p-6 rounded-2xl bg-[#121628] border border-white/10 text-center space-y-2">
                    <ShoppingBag className="w-7 h-7 text-slate-500 mx-auto" />
                    <div className="text-sm font-semibold text-white">No past purchases yet</div>
                    <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                      Any website package you order while signed in will appear here automatically with live order status updates and downloads.
                    </p>
                  </div>
                ) : (() => {
                  const filteredOrders = orders
                    .filter((order) =>
                      orderStatusFilter === 'All' ? true : resolveOrderStatus(order) === orderStatusFilter
                    )
                    .sort((a, b) => {
                      if (orderSortBy === 'oldest') {
                        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
                      }
                      if (orderSortBy === 'amount') {
                        return Number(b.amount || 0) - Number(a.amount || 0);
                      }
                      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
                    });

                  if (filteredOrders.length === 0) {
                    return (
                      <div className="p-6 rounded-2xl bg-[#121628] border border-white/10 text-center space-y-2.5">
                        <div className="text-sm font-semibold text-white">
                          No {orderStatusFilter} orders found
                        </div>
                        <p className="text-xs text-slate-400">
                          You currently have no purchases with status "{orderStatusFilter}".
                        </p>
                        <button
                          type="button"
                          onClick={() => setOrderStatusFilter('All')}
                          className="inline-flex items-center px-3.5 py-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/40 text-blue-300 text-xs font-semibold cursor-pointer transition-colors"
                        >
                          Show All Orders ({orders.length})
                        </button>
                      </div>
                    );
                  }

                  return (
                    <div className="space-y-3">
                      {filteredOrders.map((order) => {
                        const status = resolveOrderStatus(order);
                        const currencySymbol =
                          CURRENCIES[order.currency as keyof typeof CURRENCIES]?.symbol || `${order.currency} `;
                        const canDownload =
                          order.paymentStatus === 'Verified & Paid' &&
                          (order.deliveryStatus === 'Delivered' || status === 'Completed') &&
                          Boolean(order.downloadLink);
                        const stepIdx =
                          status === 'Completed' ? 3 : status === 'In Progress' ? 2 : status === 'Pending' ? 1 : 0;

                        return (
                          <div
                            key={order.orderNumber}
                            className="p-4 rounded-2xl bg-[#121628] border border-white/10 space-y-3 text-xs"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div className="space-y-0.5 min-w-0">
                                <div className="font-bold text-white text-sm truncate">
                                  {order.websiteTitle}
                                </div>
                                <div className="text-[11px] text-slate-400 font-mono flex flex-wrap items-center gap-1.5">
                                  <span>{order.orderNumber}</span>
                                  <span>·</span>
                                  <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                                  <span>·</span>
                                  <span>{order.licenseType}</span>
                                </div>
                              </div>
                              <span
                                className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg border shrink-0 ${
                                  status === 'Completed'
                                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                    : status === 'In Progress'
                                    ? 'bg-blue-500/15 text-blue-300 border-blue-500/30'
                                    : status === 'Cancelled'
                                    ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                                    : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                                }`}
                              >
                                {status === 'Completed' ? (
                                  <Check className="w-3 h-3" />
                                ) : status === 'Cancelled' ? (
                                  <XCircle className="w-3 h-3" />
                                ) : status === 'In Progress' ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                  <Clock className="w-3 h-3" />
                                )}
                                <span>{status}</span>
                              </span>
                            </div>

                            {status !== 'Cancelled' && (
                              <div className="grid grid-cols-3 gap-1.5 pt-0.5 text-[10px]">
                                <div className={`px-2 py-1 rounded-md border text-center font-medium ${stepIdx >= 1 ? 'bg-blue-600/15 border-blue-500/30 text-blue-200' : 'bg-black/20 border-white/5 text-slate-500'}`}>
                                  1. Pending
                                </div>
                                <div className={`px-2 py-1 rounded-md border text-center font-medium ${stepIdx >= 2 ? 'bg-blue-600/20 border-blue-500/40 text-blue-200' : 'bg-black/20 border-white/5 text-slate-500'}`}>
                                  2. In Progress
                                </div>
                                <div className={`px-2 py-1 rounded-md border text-center font-medium ${stepIdx >= 3 ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-200' : 'bg-black/20 border-white/5 text-slate-500'}`}>
                                  3. Completed
                                </div>
                              </div>
                            )}

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-white/5 text-[11px]">
                              <div>
                                <span className="text-slate-500 block">Amount</span>
                                <span className="text-white font-mono font-semibold">
                                  {currencySymbol}
                                  {Number(order.amount || 0).toLocaleString()} {order.currency}
                                </span>
                              </div>
                              <div>
                                <span className="text-slate-500 block">Payment</span>
                                <span
                                  className={
                                    order.paymentStatus === 'Verified & Paid'
                                      ? 'text-emerald-400 font-semibold'
                                      : order.paymentStatus === 'Rejected'
                                      ? 'text-rose-400 font-semibold'
                                      : 'text-amber-400 font-semibold'
                                  }
                                >
                                  {order.paymentStatus}
                                </span>
                              </div>
                              <div>
                                <span className="text-slate-500 block">Delivery</span>
                                <span className="text-slate-200 font-medium">{order.deliveryStatus}</span>
                              </div>
                              <div>
                                <span className="text-slate-500 block">Method</span>
                                <span className="text-slate-300 font-medium truncate block">
                                  {order.preferredPaymentMethod || 'Bank Transfer'}
                                </span>
                              </div>
                            </div>

                            {Array.isArray(order.customizationAddons) && order.customizationAddons.length > 0 && (
                              <div className="text-[11px] text-slate-300 bg-black/20 rounded-xl px-3 py-2 border border-white/5">
                                <span className="text-slate-500 font-medium">Add-ons: </span>
                                <span>{order.customizationAddons.join(', ')}</span>
                              </div>
                            )}

                            {order.deliveryPackageNotes && order.paymentStatus === 'Verified & Paid' && (
                              <p className="text-[11px] text-slate-300 bg-black/30 rounded-xl p-2.5 border border-white/5 whitespace-pre-line">
                                {order.deliveryPackageNotes}
                              </p>
                            )}

                            {canDownload && (
                              <a
                                href={order.downloadLink}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold transition-colors"
                              >
                                <Download className="w-3.5 h-3.5" />
                                <span>Download Source Code Package</span>
                              </a>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            )}

            {/* TAB 2: CUSTOM INQUIRIES */}
            {activeTab === 'inquiries' && (
              <div className="space-y-3">
                {inquiries.length === 0 ? (
                  <div className="p-6 rounded-2xl bg-[#121628] border border-white/10 text-center space-y-2">
                    <FileText className="w-7 h-7 text-slate-500 mx-auto" />
                    <div className="text-sm font-semibold text-white">No custom inquiries yet</div>
                    <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                      Custom website project requests submitted while signed in will stay linked to your account here.
                    </p>
                  </div>
                ) : (
                  inquiries.map((inq) => (
                    <div
                      key={inq.id}
                      className="p-4 rounded-2xl bg-[#121628] border border-white/10 space-y-2 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-white text-sm">{inq.businessName}</div>
                          <div className="text-[11px] text-slate-400">
                            {inq.websiteType} · {inq.budgetRange} · {new Date(inq.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-lg bg-blue-500/15 border border-blue-500/30 text-blue-300 text-[11px] font-bold shrink-0">
                          {inq.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-300 line-clamp-2 leading-relaxed">
                        {inq.projectDescription}
                      </p>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* TAB 3: PROFILE SETTINGS */}
            {activeTab === 'profile' && (
              <form onSubmit={handleSaveProfile} className="space-y-4">
                {profileMessage && (
                  <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-700 text-emerald-200 text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{profileMessage}</span>
                  </div>
                )}
                {profileError && (
                  <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-200 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>{profileError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                  <div className="space-y-1.5">
                    <label className="font-medium text-slate-300 block">Full Name</label>
                    <input
                      type="text"
                      required
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#121628] border border-white/10 rounded-xl text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="font-medium text-slate-300 block">Google Email</label>
                    <input
                      type="email"
                      disabled
                      value={firebaseUser.email || ''}
                      className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#0e1220] border border-white/5 rounded-xl text-slate-400 cursor-not-allowed"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="font-medium text-slate-300 block">WhatsApp / Phone</label>
                    <input
                      type="tel"
                      placeholder="+92 300 0000000"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#121628] border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="font-medium text-slate-300 block">Country</label>
                    <input
                      type="text"
                      placeholder="Pakistan"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#121628] border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="min-h-[44px] px-5 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    {savingProfile ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    <span>Save Profile Details</span>
                  </button>
                </div>

                {notifState !== 'unsupported' && (
                  <div className="p-4 rounded-2xl bg-[#121628] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <BellRing
                        className={`w-4 h-4 mt-0.5 shrink-0 ${
                          notifState === 'granted' ? 'text-emerald-400' : 'text-blue-400'
                        }`}
                      />
                      <div className="space-y-0.5 text-xs">
                        <div className="font-semibold text-white">Device Push Notifications</div>
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                          {notifState === 'granted'
                            ? 'Active on this browser/app for live order progress alerts.'
                            : notifState === 'denied'
                            ? 'Blocked in browser site settings. Allow notifications in your browser bar to receive alerts.'
                            : 'Enable alerts for instant order status updates and downloads.'}
                        </p>
                      </div>
                    </div>

                    {notifState === 'granted' ? (
                      <button
                        type="button"
                        disabled={notifBusy}
                        onClick={async () => {
                          setNotifBusy(true);
                          await disableUserNotifications();
                          setNotifBusy(false);
                          setProfileMessage('Push subscription paused on this device.');
                        }}
                        className="min-h-[40px] px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                      >
                        <BellOff className="w-3.5 h-3.5" />
                        <span>Pause Device</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={notifBusy || notifState === 'denied'}
                        onClick={async () => {
                          setNotifBusy(true);
                          setProfileError(null);
                          try {
                            const res = await subscribeUserToNotifications({
                              uid: firebaseUser.uid,
                              email: firebaseUser.email || undefined
                            });
                            setNotifState(res.permission);
                            onNotificationPermissionChanged?.(res.permission);
                            setProfileMessage('Notifications enabled for this device.');
                          } catch (err: any) {
                            const updatedState = getNotificationPermissionState();
                            setNotifState(updatedState);
                            if (updatedState !== 'unsupported') {
                              onNotificationPermissionChanged?.(updatedState);
                            }
                            setProfileError(err?.message || 'Unable to enable notifications.');
                          } finally {
                            setNotifBusy(false);
                          }
                        }}
                        className="min-h-[40px] px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                      >
                        {notifBusy ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <BellRing className="w-3.5 h-3.5" />
                        )}
                        <span>{notifState === 'denied' ? 'Blocked in Browser' : 'Enable Alerts'}</span>
                      </button>
                    )}
                  </div>
                )}
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
