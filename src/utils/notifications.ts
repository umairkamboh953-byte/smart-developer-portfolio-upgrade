import { safeFetchJson } from './api';
import { firestoreService } from './firestoreService';

export function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

async function getActiveServiceWorkerRegistration(
  timeoutMs = 2500
): Promise<ServiceWorkerRegistration | null> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }
  try {
    let existing = await navigator.serviceWorker.getRegistration();
    if (!existing) {
      await navigator.serviceWorker.register('/notification-sw.js', { scope: '/' }).catch(() => null);
    }
    return await Promise.race([
      navigator.serviceWorker.ready,
      new Promise<null>((resolve) => globalThis.setTimeout(() => resolve(null), timeoutMs)),
    ]);
  } catch {
    return null;
  }
}

export async function showBrowserNotification(params: {
  title: string;
  body: string;
  tag?: string;
  url?: string;
  type?: 'order' | 'inquiry' | 'listing' | 'account' | 'system';
  emitWebsiteEvent?: boolean;
}): Promise<boolean> {
  const notifTag = params.tag || `elvora-${Date.now()}`;

  if (typeof window !== 'undefined' && params.emitWebsiteEvent !== false) {
    window.dispatchEvent(
      new CustomEvent('elvora:website-notification', {
        detail: {
          id: notifTag,
          type: params.type || 'system',
          title: params.title,
          message: params.body,
          url: params.url || '/',
          createdAt: new Date().toISOString(),
        },
      })
    );
  }

  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }
  if (Notification.permission !== 'granted') {
    return false;
  }

  const options: NotificationOptions & { vibrate?: number[]; renotify?: boolean } = {
    body: params.body,
    icon: '/pwa-192x192.png?v=3',
    badge: '/pwa-192x192.png?v=3',
    tag: notifTag,
    renotify: true,
    vibrate: [200, 100, 200],
    data: { url: params.url || '/' },
  };

  try {
    const registration = await getActiveServiceWorkerRegistration();
    if (registration && typeof registration.showNotification === 'function') {
      await registration.showNotification(params.title, options);
      return true;
    }
    new Notification(params.title, options);
    return true;
  } catch (err) {
    console.warn('Browser notification failed:', err);
    return false;
  }
}

async function resolveBackendAdminToken(email: string, existingToken?: string): Promise<string | undefined> {
  if (existingToken && existingToken.startsWith('token_')) {
    return existingToken;
  }
  const res = await safeFetchJson<{ success: boolean; token?: string }>('/api/admin/google-login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  if (res.ok && res.data?.token) {
    localStorage.setItem('smart_developer_admin_token', res.data.token);
    return res.data.token;
  }
  return existingToken;
}

function getDeviceLabel(): string {
  const ua = navigator.userAgent || '';
  if (/android/i.test(ua)) return 'Android Mobile (Chrome PWA)';
  if (/iphone|ipad|ipod/i.test(ua)) return 'iOS Mobile Safari';
  if (/macintosh/i.test(ua)) return 'macOS Desktop';
  if (/windows/i.test(ua)) return 'Windows Desktop';
  return 'Web Browser';
}

export async function subscribeDeviceToWebPush(
  email: string,
  adminToken?: string
): Promise<{
  permission: NotificationPermission;
  subscribedToPushManager: boolean;
  backendSynced: boolean;
  firestoreSynced: boolean;
  endpoint?: string;
}> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    throw new Error('This browser does not support mobile/desktop notifications.');
  }

  let permission = Notification.permission;
  if (permission === 'default') {
    permission = await Notification.requestPermission();
  }

  if (permission !== 'granted') {
    throw new Error('Notification permission was denied. Please allow notifications in your browser settings.');
  }

  let subscribedToPushManager = false;
  let backendSynced = false;
  let firestoreSynced = false;
  let endpoint = `local-sw-${email.toLowerCase().trim()}`;

  if ('serviceWorker' in navigator && 'PushManager' in window) {
    try {
      const registration = await getActiveServiceWorkerRegistration();
      if (registration) {
        let subscription = await registration.pushManager.getSubscription();

        const keyRes = await safeFetchJson<{ success: boolean; publicKey?: string }>('/api/push/vapid-public-key');
        if (!subscription && keyRes.ok && keyRes.data?.publicKey) {
          const applicationServerKey = urlBase64ToUint8Array(keyRes.data.publicKey);
          subscription = await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: applicationServerKey as BufferSource,
          });
        }

        if (subscription) {
          subscribedToPushManager = true;
          endpoint = subscription.endpoint;
          const resolvedToken = await resolveBackendAdminToken(email, adminToken);
          if (resolvedToken) {
            const subRes = await safeFetchJson<{ success: boolean }>('/api/push/subscribe', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${resolvedToken}`,
              },
              body: JSON.stringify({
                subscription: subscription.toJSON(),
                deviceLabel: getDeviceLabel(),
              }),
            });
            backendSynced = subRes.ok;
          }
        }
      }
    } catch (err) {
      console.warn('Web Push PushManager setup note:', err);
    }
  }

  try {
    await firestoreService.savePushSubscriptionRecord(email, endpoint, getDeviceLabel());
    firestoreSynced = true;
  } catch (err) {
    console.warn('Firestore push subscription metadata note:', err);
  }

  return {
    permission,
    subscribedToPushManager,
    backendSynced,
    firestoreSynced,
    endpoint,
  };
}

export async function getBackendPushStatus(email: string, adminToken?: string) {
  const resolvedToken = await resolveBackendAdminToken(email, adminToken);
  if (!resolvedToken) return null;
  const res = await safeFetchJson<{
    success: boolean;
    vapidConfigured: boolean;
    subscriptionCount: number;
    emailConfigured: boolean;
    emailProvider: string;
    defaultNotificationEmail: string;
  }>('/api/push/status', {
    headers: { Authorization: `Bearer ${resolvedToken}` },
  });
  return res.ok ? res.data : null;
}

export async function sendTestPushAndEmail(
  email: string,
  targetEmail: string,
  adminToken?: string
) {
  await showBrowserNotification({
    title: 'Elvora Vision Alert Active',
    body: `Mobile notification bar alerts enabled for ${targetEmail}`,
    tag: `elvora-local-test-${Date.now()}`,
    url: '/admin',
  });

  const resolvedToken = await resolveBackendAdminToken(email, adminToken);
  if (!resolvedToken) return null;

  const res = await safeFetchJson<{
    success: boolean;
    push: { sent: number; total: number };
    email: { sent: boolean; provider: string; reason?: string };
  }>('/api/push/test', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${resolvedToken}`,
    },
    body: JSON.stringify({ targetEmail }),
  });

  return res.ok ? res.data : null;
}

export function getNotificationPermissionState(): 'unsupported' | NotificationPermission {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function subscribeUserToNotifications(params?: {
  uid?: string;
  email?: string;
  silentSyncOnly?: boolean;
}): Promise<{
  permission: NotificationPermission;
  subscribedToPushManager: boolean;
  backendSynced: boolean;
}> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    throw new Error('This browser does not support notifications.');
  }

  let permission = Notification.permission;
  if (!params?.silentSyncOnly && permission === 'default') {
    permission = await Notification.requestPermission();
  }

  if (permission !== 'granted') {
    throw new Error('Notification permission was not granted. Please enable notifications in browser settings.');
  }

  let subscribedToPushManager = false;
  let backendSynced = false;

  if ('serviceWorker' in navigator && 'PushManager' in window) {
    try {
      const registration = await getActiveServiceWorkerRegistration();
      if (registration) {
        let subscription = await registration.pushManager.getSubscription();

        const keyRes = await safeFetchJson<{ success: boolean; publicKey?: string }>('/api/push/vapid-public-key');
        if (!subscription && keyRes.ok && keyRes.data?.publicKey) {
          const applicationServerKey = urlBase64ToUint8Array(keyRes.data.publicKey);
          subscription = await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: applicationServerKey as BufferSource,
          });
        }

        if (subscription) {
          subscribedToPushManager = true;
          const subRes = await safeFetchJson<{ success: boolean }>('/api/push/user-subscribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              subscription: subscription.toJSON(),
              deviceLabel: getDeviceLabel(),
              uid: params?.uid || undefined,
              email: params?.email || undefined,
            }),
          });
          backendSynced = subRes.ok;
        }
      }
    } catch (err) {
      console.warn('User Web Push subscription note:', err);
    }
  }

  localStorage.setItem('elvora_user_notifications_enabled', 'true');

  return {
    permission,
    subscribedToPushManager,
    backendSynced,
  };
}

export async function disableUserNotifications(): Promise<void> {
  localStorage.removeItem('elvora_user_notifications_enabled');
  if (typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window) {
    try {
      const registration = await getActiveServiceWorkerRegistration();
      const subscription = await registration?.pushManager.getSubscription();
      if (subscription) {
        await safeFetchJson('/api/push/user-unsubscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ endpoint: subscription.endpoint }),
        }).catch(() => {});
        await subscription.unsubscribe().catch(() => {});
      }
    } catch {
      // ignore unsubscribe errors
    }
  }
}
