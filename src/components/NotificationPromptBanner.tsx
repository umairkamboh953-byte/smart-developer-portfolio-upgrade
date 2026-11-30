import React, { useState, useEffect } from 'react';
import {
  BellRing,
  X,
  CheckCircle2,
  Loader2,
  BellOff,
  Send
} from 'lucide-react';
import {
  getNotificationPermissionState,
  subscribeUserToNotifications,
  disableUserNotifications,
  showBrowserNotification
} from '../utils/notifications';

interface NotificationPromptBannerProps {
  uid?: string;
  email?: string;
  isReady?: boolean;
  manualOpen?: boolean;
  onCloseManual?: () => void;
  hideWhenModalOpen?: boolean;
  onPermissionChanged?: (permission: 'unsupported' | NotificationPermission) => void;
}

const SESSION_DISMISS_KEY = 'elvora_notif_prompt_dismissed_session';
const ACCEPTED_STORAGE_KEY = 'elvora_notif_prompt_accepted';

export const NotificationPromptBanner: React.FC<NotificationPromptBannerProps> = ({
  uid,
  email,
  isReady = true,
  manualOpen = false,
  onCloseManual,
  hideWhenModalOpen = false,
  onPermissionChanged,
}) => {
  const [autoVisible, setAutoVisible] = useState(false);
  const [permissionState, setPermissionState] = useState<'unsupported' | NotificationPermission>(() =>
    getNotificationPermissionState()
  );
  const [acceptedOnce, setAcceptedOnce] = useState<boolean>(() =>
    typeof window !== 'undefined' && localStorage.getItem(ACCEPTED_STORAGE_KEY) === 'true'
  );
  const [enabling, setEnabling] = useState(false);
  const [testing, setTesting] = useState(false);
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
        onCloseManual?.();
        setEnabledSuccess(false);
      }, 1400);
    }
  };

  const handleTestNotification = async () => {
    setTesting(true);
    try {
      await showBrowserNotification({
        title: 'Elvora Vision Alerts Active',
        body: 'You will receive live mobile notification bar alerts for orders, inquiries, and updates.',
        tag: `elvora-test-${Date.now()}`,
        url: '/',
      });
    } finally {
      setTesting(false);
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
      handleClose();
    } finally {
      setDisabling(false);
    }
  };

  if (!isVisible) {
    return null;
  }

  return (
    <div
      className="fixed top-[86px] inset-x-3 sm:top-auto sm:left-auto sm:bottom-5 sm:right-5 sm:w-[385px] z-40 animate-in fade-in slide-in-from-top-3 sm:slide-in-from-bottom-4 duration-300"
      role="dialog"
      aria-label="Enable notifications"
    >
      <div className="bg-gradient-to-br from-[#071f15]/98 via-[#0a261a]/98 to-[#061811]/98 backdrop-blur-xl border border-emerald-500/45 rounded-2xl p-4 shadow-2xl shadow-emerald-950/70 text-emerald-50 space-y-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border bg-emerald-500/20 border-emerald-400/40 text-emerald-300">
            {enabledSuccess || isActive ? (
              <CheckCircle2 className="w-5 h-5" />
            ) : (
              <BellRing className="w-5 h-5" />
            )}
          </div>

          <div className="flex-1 min-w-0 pr-5">
            <h3 className="text-xs sm:text-sm font-bold text-white leading-snug">
              {enabledSuccess
                ? 'Notifications Allowed'
                : isActive && manualOpen
                ? 'Live Notifications Active'
                : 'Enable Live Notifications'}
            </h3>
            <p className="text-[11px] sm:text-xs text-emerald-100/80 mt-0.5 leading-relaxed">
              {enabledSuccess
                ? 'You will receive real-time alerts for orders, inquiries, and account updates.'
                : isActive && manualOpen
                ? 'Alerts are enabled on this device for your orders, inquiries, and updates.'
                : 'Get instant mobile notification bar alerts when you submit inquiries, place orders, or receive updates.'}
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="min-w-[36px] min-h-[36px] -mt-1 -mr-1 p-1.5 text-emerald-200/75 hover:text-white rounded-lg hover:bg-emerald-500/15 transition-colors cursor-pointer flex items-center justify-center shrink-0"
            aria-label="Close notification prompt"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!enabledSuccess && (
          <div className="flex items-center gap-2 pt-0.5">
            {isActive && manualOpen ? (
              <>
                <button
                  type="button"
                  onClick={handleTestNotification}
                  disabled={testing}
                  className="flex-1 min-h-[44px] px-3.5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 rounded-xl shadow-lg shadow-emerald-600/30 border border-emerald-400/20 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {testing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  <span>Send Test Alert</span>
                </button>
                <button
                  type="button"
                  onClick={handleDisable}
                  disabled={disabling}
                  className="min-h-[44px] px-3.5 py-2 text-xs font-medium text-rose-300 hover:text-white bg-rose-950/40 hover:bg-rose-900/60 border border-rose-800/40 rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                >
                  <BellOff className="w-3.5 h-3.5" />
                  <span>Disable</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleAllow}
                  disabled={enabling}
                  className="flex-1 min-h-[44px] px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 rounded-xl shadow-lg shadow-emerald-600/30 border border-emerald-400/20 transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98]"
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
                  className="min-h-[44px] px-4 py-2 text-xs font-medium text-emerald-100 hover:text-white bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/25 rounded-xl transition-colors cursor-pointer shrink-0"
                >
                  Close
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
