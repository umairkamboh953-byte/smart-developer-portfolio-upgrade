import React, { useState, useEffect } from 'react';
import {
  BellRing,
  X,
  CheckCircle2,
  Loader2,
  BellOff,
  CheckCheck,
  Trash2,
  ShoppingBag,
  MessageSquare,
  Globe,
  UserCheck
} from 'lucide-react';
import { WebsiteNotificationItem } from '../types';
import {
  getNotificationPermissionState,
  subscribeUserToNotifications,
  disableUserNotifications
} from '../utils/notifications';

interface NotificationPromptBannerProps {
  uid?: string;
  email?: string;
  isReady?: boolean;
  manualOpen?: boolean;
  onCloseManual?: () => void;
  hideWhenModalOpen?: boolean;
  onPermissionChanged?: (permission: 'unsupported' | NotificationPermission) => void;
  notifications?: WebsiteNotificationItem[];
  onMarkAllRead?: () => void;
  onClearAll?: () => void;
  onSelectNotification?: (item: WebsiteNotificationItem) => void;
}

const SESSION_DISMISS_KEY = 'elvora_notif_prompt_dismissed_session';
const ACCEPTED_STORAGE_KEY = 'elvora_notif_prompt_accepted';

function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return new Date(iso).toLocaleDateString();
}

export const NotificationPromptBanner: React.FC<NotificationPromptBannerProps> = ({
  uid,
  email,
  isReady = true,
  manualOpen = false,
  onCloseManual,
  hideWhenModalOpen = false,
  onPermissionChanged,
  notifications = [],
  onMarkAllRead,
  onClearAll,
  onSelectNotification,
}) => {
  const [autoVisible, setAutoVisible] = useState(false);
  const [permissionState, setPermissionState] = useState<'unsupported' | NotificationPermission>(() =>
    getNotificationPermissionState()
  );
  const [acceptedOnce, setAcceptedOnce] = useState<boolean>(() =>
    typeof window !== 'undefined' && localStorage.getItem(ACCEPTED_STORAGE_KEY) === 'true'
  );
  const [enabling, setEnabling] = useState(false);
  const [disabling, setDisabling] = useState(false);
  const [enabledSuccess, setEnabledSuccess] = useState(false);

  useEffect(() => {
    const state = getNotificationPermissionState();
    setPermissionState(state);

    if (state === 'granted') {
      localStorage.setItem(ACCEPTED_STORAGE_KEY, 'true');
      setAcceptedOnce(true);
      subscribeUserToNotifications({ uid, email, silentSyncOnly: true }).catch(() => {});
      return;
    }

    if (!isReady) {
      return;
    }

    if (localStorage.getItem(ACCEPTED_STORAGE_KEY) === 'true') {
      return;
    }

    const dismissedThisSession = sessionStorage.getItem(SESSION_DISMISS_KEY) === 'true';
    if (dismissedThisSession) {
      return;
    }

    const timer = window.setTimeout(() => {
      const latestState = getNotificationPermissionState();
      setPermissionState(latestState);
      if (latestState !== 'granted' && localStorage.getItem(ACCEPTED_STORAGE_KEY) !== 'true') {
        setAutoVisible(true);
      }
    }, 600);

    return () => window.clearTimeout(timer);
  }, [uid, email, isReady]);

  useEffect(() => {
    if (manualOpen) {
      setPermissionState(getNotificationPermissionState());
      setAcceptedOnce(localStorage.getItem(ACCEPTED_STORAGE_KEY) === 'true');
      setEnabledSuccess(false);
    }
  }, [manualOpen]);

  const isVisible = manualOpen || (autoVisible && !hideWhenModalOpen);
  const isActive = permissionState === 'granted' || acceptedOnce;
  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleClose = () => {
    sessionStorage.setItem(SESSION_DISMISS_KEY, 'true');
    setAutoVisible(false);
    onCloseManual?.();
  };

  const handleAllow = async () => {
    setEnabling(true);
    try {
      const result = await subscribeUserToNotifications({ uid, email });
      setPermissionState(result.permission);
      onPermissionChanged?.(result.permission);
    } catch {
      const latest = getNotificationPermissionState();
      setPermissionState(latest);
      onPermissionChanged?.(latest);
    } finally {
      localStorage.setItem(ACCEPTED_STORAGE_KEY, 'true');
      localStorage.setItem('elvora_user_notifications_enabled', 'true');
      setAcceptedOnce(true);
      setEnabledSuccess(true);
      setEnabling(false);
      window.setTimeout(() => {
        setAutoVisible(false);
        setEnabledSuccess(false);
      }, 1200);
    }
  };

  const handleDisable = async () => {
    setDisabling(true);
    try {
      await disableUserNotifications();
      localStorage.removeItem(ACCEPTED_STORAGE_KEY);
      setAcceptedOnce(false);
      const current = getNotificationPermissionState();
      setPermissionState(current);
      onPermissionChanged?.(current);
    } finally {
      setDisabling(false);
    }
  };

  if (!isVisible) {
    return null;
  }

  const renderTypeIcon = (type: WebsiteNotificationItem['type']) => {
    if (type === 'order') return <ShoppingBag className="w-4 h-4 text-sky-400" />;
    if (type === 'inquiry') return <MessageSquare className="w-4 h-4 text-emerald-400" />;
    if (type === 'listing') return <Globe className="w-4 h-4 text-indigo-400" />;
    if (type === 'account') return <UserCheck className="w-4 h-4 text-amber-400" />;
    return <BellRing className="w-4 h-4 text-sky-400" />;
  };

  // Manual Open -> Website Notification Center + Mobile/Desktop Bar Settings (zero test alert button)
  if (manualOpen) {
    return (
      <div
        className="fixed top-[82px] inset-x-3 sm:top-[84px] sm:left-auto sm:right-5 sm:w-[410px] z-50 animate-in fade-in slide-in-from-top-3 duration-200"
        role="dialog"
        aria-label="Website and device notifications"
      >
        <div className="bg-[#0b1120]/98 backdrop-blur-xl border border-white/15 rounded-2xl shadow-2xl shadow-black/70 text-slate-100 overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3.5 border-b border-white/10 flex items-center justify-between gap-3 bg-white/[0.02]">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                  isActive
                    ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300'
                    : 'bg-blue-500/15 border-blue-400/35 text-blue-300'
                }`}
              >
                {isActive ? <CheckCircle2 className="w-4 h-4" /> : <BellRing className="w-4 h-4" />}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-xs sm:text-sm font-bold text-white truncate">
                    Notifications
                  </h3>
                  {unreadCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-md bg-blue-600 text-white text-[10px] font-bold tabular-nums">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 truncate">
                  {isActive
                    ? 'Mobile & desktop notification bar active'
                    : permissionState === 'denied'
                    ? 'Blocked in browser settings · In-site feed active'
                    : 'Turn on mobile/desktop bar alerts below'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="min-w-[36px] min-h-[36px] p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer flex items-center justify-center shrink-0"
              aria-label="Close notifications"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Device Bar Permission Controls */}
          <div className="px-4 py-2.5 border-b border-white/[0.07] bg-white/[0.015] flex items-center justify-between gap-2">
            {isActive ? (
              <>
                <span className="text-[11px] text-emerald-300 font-medium">
                  Real-time device alerts enabled
                </span>
                <button
                  type="button"
                  onClick={handleDisable}
                  disabled={disabling}
                  className="min-h-[34px] px-3 py-1.5 text-[11px] font-medium text-rose-300 hover:text-white bg-rose-950/40 hover:bg-rose-900/60 border border-rose-800/40 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  {disabling ? <Loader2 className="w-3 h-3 animate-spin" /> : <BellOff className="w-3 h-3" />}
                  <span>Disable</span>
                </button>
              </>
            ) : (
              <>
                <span className="text-[11px] text-slate-300">
                  Receive orders &amp; updates in notification bar
                </span>
                <button
                  type="button"
                  onClick={handleAllow}
                  disabled={enabling || permissionState === 'unsupported'}
                  className="min-h-[34px] px-3.5 py-1.5 text-[11px] font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  {enabling ? <Loader2 className="w-3 h-3 animate-spin" /> : <BellRing className="w-3 h-3" />}
                  <span>Enable Bar Alerts</span>
                </button>
              </>
            )}
          </div>

          {/* Real Website Notification Feed */}
          <div className="max-h-[320px] overflow-y-auto divide-y divide-white/[0.06]">
            {notifications.length === 0 ? (
              <div className="px-5 py-8 text-center space-y-1.5">
                <BellRing className="w-6 h-6 text-slate-500 mx-auto" />
                <p className="text-xs font-semibold text-slate-300">No notifications yet</p>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Real notifications for orders, custom inquiries, account updates, and new website releases will appear here and in your device notification bar.
                </p>
              </div>
            ) : (
              notifications.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectNotification?.(item)}
                  className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors cursor-pointer hover:bg-white/[0.04] ${
                    !item.read ? 'bg-blue-500/[0.07]' : ''
                  }`}
                >
                  <div className="w-8 h-8 rounded-lg bg-white/[0.05] border border-white/10 flex items-center justify-center shrink-0 mt-0.5">
                    {renderTypeIcon(item.type)}
                  </div>
                  <div className="flex-1 min-w-0 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-white truncate">{item.title}</span>
                      <span className="text-[10px] text-slate-400 shrink-0 tabular-nums">
                        {formatRelativeTime(item.createdAt)}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed line-clamp-2">
                      {item.message}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>

          {/* Footer Actions */}
          {notifications.length > 0 && (
            <div className="px-4 py-2.5 border-t border-white/10 bg-white/[0.02] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={onMarkAllRead}
                className="text-[11px] font-medium text-sky-300 hover:text-white flex items-center gap-1 cursor-pointer py-1"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Mark all read</span>
              </button>
              <button
                type="button"
                onClick={onClearAll}
                className="text-[11px] font-medium text-slate-400 hover:text-rose-300 flex items-center gap-1 cursor-pointer py-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear all</span>
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // First-time Opt-In Bar (Auto Prompt only when notification permission is not yet granted)
  return (
    <div
      className="fixed top-[86px] inset-x-3 sm:top-auto sm:left-auto sm:bottom-5 sm:right-5 sm:w-[385px] z-40 animate-in fade-in slide-in-from-top-3 sm:slide-in-from-bottom-4 duration-300"
      role="dialog"
      aria-label="Enable notifications"
    >
      <div className="bg-gradient-to-br from-[#0a1326]/98 via-[#0d172e]/98 to-[#091020]/98 backdrop-blur-xl border border-sky-400/35 rounded-2xl p-4 shadow-2xl shadow-black/70 text-slate-100 space-y-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border bg-sky-500/20 border-sky-400/40 text-sky-300">
            {enabledSuccess ? <CheckCircle2 className="w-5 h-5" /> : <BellRing className="w-5 h-5" />}
          </div>

          <div className="flex-1 min-w-0 pr-5">
            <h3 className="text-xs sm:text-sm font-bold text-white leading-snug">
              {enabledSuccess ? 'Live Notifications Enabled' : 'Enable Live Notifications'}
            </h3>
            <p className="text-[11px] sm:text-xs text-slate-300 mt-0.5 leading-relaxed">
              {enabledSuccess
                ? 'Real alerts for orders, inquiries, and website releases are now active on this device.'
                : 'Receive real notifications in your mobile or desktop notification bar for orders, inquiries, and new websites.'}
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="min-w-[36px] min-h-[36px] -mt-1 -mr-1 p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer flex items-center justify-center shrink-0"
            aria-label="Close notification prompt"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!enabledSuccess && (
          <div className="flex items-center gap-2 pt-0.5">
            <button
              type="button"
              onClick={handleAllow}
              disabled={enabling}
              className="flex-1 min-h-[44px] px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-60 rounded-xl shadow-lg shadow-blue-600/25 border border-sky-300/25 transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98]"
            >
              {enabling ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Allowing...</span>
                </>
              ) : (
                <>
                  <BellRing className="w-3.5 h-3.5" />
                  <span>Allow</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleClose}
              disabled={enabling}
              className="min-h-[44px] px-4 py-2 text-xs font-medium text-slate-200 hover:text-white bg-white/5 hover:bg-white/10 border border-white/15 rounded-xl transition-colors cursor-pointer shrink-0"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
