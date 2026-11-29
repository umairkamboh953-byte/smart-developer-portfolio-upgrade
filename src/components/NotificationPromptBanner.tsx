import React, { useState, useEffect } from 'react';
import { BellRing, X, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import {
  getNotificationPermissionState,
  subscribeUserToNotifications,
} from '../utils/notifications';

interface NotificationPromptBannerProps {
  uid?: string;
  email?: string;
  hideWhenModalOpen?: boolean;
  onPermissionChanged?: (permission: NotificationPermission) => void;
}

const DISMISS_STORAGE_KEY = 'elvora_notif_prompt_dismissed_at';
const SNOOZE_MS = 3 * 24 * 60 * 60 * 1000; // 3 days

export const NotificationPromptBanner: React.FC<NotificationPromptBannerProps> = ({
  uid,
  email,
  hideWhenModalOpen = false,
  onPermissionChanged,
}) => {
  const [visible, setVisible] = useState(false);
  const [enabling, setEnabling] = useState(false);
  const [enabledSuccess, setEnabledSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const state = getNotificationPermissionState();

    if (state === 'granted') {
      // Silently sync customer push subscription if already granted
      subscribeUserToNotifications({ uid, email, silentSyncOnly: true }).catch(() => {});
      return;
    }

    if (state !== 'default') {
      return;
    }

    const dismissedAt = Number(localStorage.getItem(DISMISS_STORAGE_KEY) || '0');
    if (dismissedAt && Date.now() - dismissedAt < SNOOZE_MS) {
      return;
    }

    const timer = window.setTimeout(() => {
      setVisible(true);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [uid, email]);

  const handleDismiss = () => {
    localStorage.setItem(DISMISS_STORAGE_KEY, String(Date.now()));
    setVisible(false);
  };

  const handleEnable = async () => {
    setEnabling(true);
    setErrorMsg(null);
    try {
      const result = await subscribeUserToNotifications({ uid, email });
      setEnabledSuccess(true);
      onPermissionChanged?.(result.permission);
      window.setTimeout(() => {
        setVisible(false);
      }, 1800);
    } catch (err: any) {
      const currentState = getNotificationPermissionState();
      if (currentState !== 'unsupported') {
        onPermissionChanged?.(currentState);
      }
      setErrorMsg(err?.message || 'Unable to enable notifications.');
    } finally {
      setEnabling(false);
    }
  };

  if (!visible || hideWhenModalOpen) {
    return null;
  }

  return (
    <div
      className="fixed top-[86px] inset-x-3 sm:top-auto sm:left-auto sm:bottom-5 sm:right-5 sm:w-[375px] z-30 animate-in fade-in slide-in-from-top-3 sm:slide-in-from-bottom-4 duration-300"
      role="dialog"
      aria-label="Enable notifications"
    >
      <div className="bg-[#0c0f1d]/98 backdrop-blur-xl border border-white/15 rounded-2xl p-4 shadow-2xl shadow-black/60 text-slate-100 space-y-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 text-blue-400 flex items-center justify-center shrink-0">
            {enabledSuccess ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            ) : (
              <BellRing className="w-5 h-5" />
            )}
          </div>

          <div className="flex-1 min-w-0 pr-5">
            <h3 className="text-xs sm:text-sm font-bold text-white leading-snug">
              {enabledSuccess ? 'Notifications Enabled' : 'Enable Live Notifications'}
            </h3>
            <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5 leading-relaxed">
              {enabledSuccess
                ? 'You will receive real-time alerts for order progress and new launches.'
                : 'Get instant alerts on your device for order updates, source code delivery, and new websites.'}
            </p>
          </div>

          <button
            type="button"
            onClick={handleDismiss}
            className="min-w-[36px] min-h-[36px] -mt-1 -mr-1 p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer flex items-center justify-center shrink-0"
            aria-label="Dismiss notification prompt"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {errorMsg && (
          <div className="p-2.5 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-200 text-[11px] flex items-start gap-2">
            <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {!enabledSuccess && (
          <div className="flex items-center gap-2 pt-0.5">
            <button
              type="button"
              onClick={handleEnable}
              disabled={enabling}
              className="flex-1 min-h-[44px] px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-60 rounded-xl shadow-lg shadow-blue-600/25 transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98]"
            >
              {enabling ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Enabling...</span>
                </>
              ) : (
                <>
                  <BellRing className="w-3.5 h-3.5" />
                  <span>Enable Notifications</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDismiss}
              disabled={enabling}
              className="min-h-[44px] px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-colors cursor-pointer shrink-0"
            >
              Not Now
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
