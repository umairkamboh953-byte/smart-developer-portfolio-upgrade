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
  BellOff
} from 'lucide-react';
import { auth, googleProvider } from '../firebase';
import { CustomerProfile, PurchaseOrder, CustomInquiry } from '../types';
import { firestoreService, resolveOrderStatus } from '../utils/firestoreService';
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

  useEffect(() => {
    if (!firebaseUser?.uid) {
      setOrders([]);
      setInquiries([]);
      return;
    }

    setOrdersLoading(true);
    const unsubOrders = firestoreService.subscribeCustomerOrders(
      firebaseUser.uid,
      (items) => {
        setOrders(items);
        setOrdersLoading(false);
      },
      () => {
        setOrdersLoading(false);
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
            <div className="grid grid-cols-3 gap-2 p-1 bg-[#121628] border border-white/10 rounded-xl text-xs">
              <button
                type="button"
                onClick={() => setActiveTab('orders')}
                className={`min-h-[40px] px-3 py-2 rounded-lg font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === 'orders'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Orders ({orders.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('inquiries')}
                className={`min-h-[40px] px-3 py-2 rounded-lg font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === 'inquiries'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Inquiries ({inquiries.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('profile')}
                className={`min-h-[40px] px-3 py-2 rounded-lg font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === 'profile'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>Profile</span>
              </button>
            </div>

            {/* TAB 1: ORDERS */}
            {activeTab === 'orders' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
                    <Radio className="w-3 h-3 animate-pulse" />
                    Live order updates enabled
                  </span>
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

                {ordersLoading ? (
                  <div className="py-12 flex items-center justify-center gap-2 text-xs text-slate-400">
                    <Loader2 className="w-4 h-4 animate-spin text-blue-400" />
                    <span>Loading your orders...</span>
                  </div>
                ) : orders.length === 0 ? (
                  <div className="p-6 rounded-2xl bg-[#121628] border border-white/10 text-center space-y-2">
                    <ShoppingBag className="w-7 h-7 text-slate-500 mx-auto" />
                    <div className="text-sm font-semibold text-white">No account orders yet</div>
                    <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                      Any website package you order while signed in will appear here automatically with live status and downloads.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {orders.map((order) => {
                      const status = resolveOrderStatus(order);
                      const canDownload =
                        order.paymentStatus === 'Verified & Paid' &&
                        (order.deliveryStatus === 'Delivered' || status === 'Completed') &&
                        Boolean(order.downloadLink);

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
                              className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border shrink-0 ${
                                status === 'Completed'
                                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                  : status === 'In Progress'
                                  ? 'bg-blue-500/15 text-blue-300 border-blue-500/30'
                                  : status === 'Cancelled'
                                  ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                                  : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                              }`}
                            >
                              {status}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-white/5 text-[11px]">
                            <div>
                              <span className="text-slate-500 block">Amount</span>
                              <span className="text-white font-mono font-semibold">
                                {order.currency === 'PKR' ? '₨' : '$'}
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
                          </div>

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
                )}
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
