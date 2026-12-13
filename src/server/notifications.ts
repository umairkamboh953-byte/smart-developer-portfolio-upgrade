import fs from 'fs';
import path from 'path';
import * as webpush from 'web-push';
import type { PushSubscription } from 'web-push';
import nodemailer from 'nodemailer';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const VAPID_FILE = path.join(DATA_DIR, 'vapid-keys.json');
const SUBSCRIPTIONS_FILE = path.join(DATA_DIR, 'push-subscriptions.json');

export const DEFAULT_ADMIN_NOTIFICATION_EMAIL =
  (process.env.ADMIN_NOTIFICATION_EMAIL || 'elvoravision@gmail.com').toLowerCase().trim();

export const OWNER_NOTIFICATION_EMAILS = [
  DEFAULT_ADMIN_NOTIFICATION_EMAIL,
  'elvoravision@gmail.com',
  'smartdeveloper125@gmail.com',
  'umairkamboh953@gmail.com',
].map((e) => e.toLowerCase().trim());

export const ALLOWED_ACTIVITY_TYPES = new Set([
  'order',
  'inquiry',
  'listing',
  'faq',
  'category',
  'system',
]);

export function resolveSafeAdminTargetEmail(candidate?: string): string {
  const clean = String(candidate || '').toLowerCase().trim();
  if (clean && OWNER_NOTIFICATION_EMAILS.includes(clean)) {
    return clean;
  }
  return DEFAULT_ADMIN_NOTIFICATION_EMAIL;
}

interface StoredSubscription {
  id: string;
  email: string;
  uid?: string;
  role: 'admin' | 'customer';
  deviceLabel: string;
  subscription: PushSubscription;
  updatedAt: string;
}

interface VapidKeys {
  publicKey: string;
  privateKey: string;
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadOrCreateVapidKeys(): VapidKeys {
  if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
    return {
      publicKey: process.env.VAPID_PUBLIC_KEY,
      privateKey: process.env.VAPID_PRIVATE_KEY,
    };
  }

  ensureDataDir();
  if (fs.existsSync(VAPID_FILE)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(VAPID_FILE, 'utf-8'));
      if (parsed?.publicKey && parsed?.privateKey) {
        return parsed;
      }
    } catch {
      // regenerate
    }
  }

  const generated = webpush.generateVAPIDKeys();
  fs.writeFileSync(VAPID_FILE, JSON.stringify(generated, null, 2), 'utf-8');
  return generated;
}

const vapidKeys = loadOrCreateVapidKeys();
webpush.setVapidDetails(
  `mailto:${DEFAULT_ADMIN_NOTIFICATION_EMAIL}`,
  vapidKeys.publicKey,
  vapidKeys.privateKey
);

function readSubscriptions(): StoredSubscription[] {
  ensureDataDir();
  if (!fs.existsSync(SUBSCRIPTIONS_FILE)) {
    return [];
  }
  try {
    const raw = JSON.parse(fs.readFileSync(SUBSCRIPTIONS_FILE, 'utf-8'));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function writeSubscriptions(subs: StoredSubscription[]): void {
  ensureDataDir();
  fs.writeFileSync(SUBSCRIPTIONS_FILE, JSON.stringify(subs, null, 2), 'utf-8');
}

export const pushNotificationService = {
  getPublicKey(): string {
    return vapidKeys.publicKey;
  },

  saveSubscription(
    email: string,
    subscription: PushSubscription,
    deviceLabel = 'Mobile / Desktop',
    role: 'admin' | 'customer' = 'admin',
    uid?: string
  ): StoredSubscription {
    const cleanEmail = email.toLowerCase().trim();
    const effectiveRole: 'admin' | 'customer' =
      role === 'admin' || OWNER_NOTIFICATION_EMAILS.includes(cleanEmail) ? 'admin' : 'customer';
    const subs = readSubscriptions();
    const existingIdx = subs.findIndex((s) => s.subscription?.endpoint === subscription.endpoint);
    const record: StoredSubscription = {
      id: existingIdx !== -1 ? subs[existingIdx].id : `sub_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      email: cleanEmail,
      ...(uid ? { uid: String(uid).trim().slice(0, 128) } : {}),
      role: effectiveRole,
      deviceLabel: String(deviceLabel || 'Mobile / Desktop').slice(0, 120),
      subscription,
      updatedAt: new Date().toISOString(),
    };

    if (existingIdx !== -1) {
      subs[existingIdx] = record;
    } else {
      subs.push(record);
    }
    writeSubscriptions(subs);
    return record;
  },

  removeSubscription(endpoint: string): boolean {
    const subs = readSubscriptions();
    const filtered = subs.filter((s) => s.subscription?.endpoint !== endpoint);
    if (filtered.length !== subs.length) {
      writeSubscriptions(filtered);
      return true;
    }
    return false;
  },

  getStatus() {
    const subs = readSubscriptions();
    const hasSmtp = Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);
    const hasResend = Boolean(process.env.RESEND_API_KEY);
    return {
      vapidConfigured: Boolean(vapidKeys.publicKey && vapidKeys.privateKey),
      subscriptionCount: subs.length,
      emailConfigured: hasSmtp || hasResend,
      emailProvider: hasSmtp ? 'SMTP' : hasResend ? 'Resend' : 'None',
      defaultNotificationEmail: DEFAULT_ADMIN_NOTIFICATION_EMAIL,
    };
  },

  async sendPushToAdmins(payload: {
    title: string;
    body: string;
    url?: string;
    tag?: string;
    targetEmail?: string;
  }): Promise<{ sent: number; total: number; removedExpired: number }> {
    const allSubs = readSubscriptions();
    const targetEmail = resolveSafeAdminTargetEmail(payload.targetEmail);
    const subs = allSubs.filter(
      (s) =>
        s.role !== 'customer' ||
        OWNER_NOTIFICATION_EMAILS.includes((s.email || '').toLowerCase().trim()) ||
        (s.email || '').toLowerCase().trim() === targetEmail
    );
    if (subs.length === 0) {
      return { sent: 0, total: 0, removedExpired: 0 };
    }

    const message = JSON.stringify({
      title: payload.title,
      body: payload.body,
      url: payload.url || '/admin',
      tag: payload.tag || `elvora-${Date.now()}`,
      targetEmail,
    });

    let sent = 0;
    const expiredEndpoints = new Set<string>();

    await Promise.all(
      subs.map(async (entry) => {
        try {
          await webpush.sendNotification(entry.subscription, message);
          sent += 1;
        } catch (err: any) {
          if (err?.statusCode === 404 || err?.statusCode === 410) {
            expiredEndpoints.add(entry.subscription.endpoint);
          } else {
            console.warn('Web Push send error:', err?.message || err);
          }
        }
      })
    );

    if (expiredEndpoints.size > 0) {
      const remaining = allSubs.filter((s) => !expiredEndpoints.has(s.subscription.endpoint));
      writeSubscriptions(remaining);
    }

    return { sent, total: subs.length, removedExpired: expiredEndpoints.size };
  },

  async sendPushToCustomer(payload: {
    uid?: string;
    email?: string;
    broadcastToCustomers?: boolean;
    title: string;
    body: string;
    url?: string;
    tag?: string;
  }): Promise<{ sent: number; total: number; removedExpired: number }> {
    const allSubs = readSubscriptions();
    const cleanUid = payload.uid?.trim();
    const cleanEmail = payload.email?.toLowerCase().trim();

    const targets = allSubs.filter((s) => {
      if (payload.broadcastToCustomers) return true;
      if (cleanUid && s.uid && s.uid === cleanUid) return true;
      if (cleanEmail && s.email && s.email === cleanEmail) return true;
      return false;
    });

    if (targets.length === 0) {
      return { sent: 0, total: 0, removedExpired: 0 };
    }

    const message = JSON.stringify({
      title: payload.title,
      body: payload.body,
      url: payload.url || '/',
      tag: payload.tag || `elvora-customer-${Date.now()}`,
    });

    let sent = 0;
    const expiredEndpoints = new Set<string>();

    await Promise.all(
      targets.map(async (entry) => {
        try {
          await webpush.sendNotification(entry.subscription, message);
          sent += 1;
        } catch (err: any) {
          if (err?.statusCode === 404 || err?.statusCode === 410) {
            expiredEndpoints.add(entry.subscription.endpoint);
          } else {
            console.warn('Customer Web Push send error:', err?.message || err);
          }
        }
      })
    );

    if (expiredEndpoints.size > 0) {
      const remaining = allSubs.filter((s) => !expiredEndpoints.has(s.subscription.endpoint));
      writeSubscriptions(remaining);
    }

    return { sent, total: targets.length, removedExpired: expiredEndpoints.size };
  },

  async sendEmailAlert(payload: {
    to?: string;
    title: string;
    body: string;
    type?: string;
    referenceId?: string;
  }): Promise<{ sent: boolean; provider: string; reason?: string }> {
    const recipient = resolveSafeAdminTargetEmail(payload.to);
    const eventTypeLabel = (payload.type && ALLOWED_ACTIVITY_TYPES.has(payload.type) ? payload.type : 'system').toUpperCase();
    const timestamp = new Date().toISOString();
    const subject = `[Elvora Vision • ${eventTypeLabel}] ${payload.title}`;
    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background:#0b0f1c; color:#e2e8f0; padding:24px; border-radius:12px; border:1px solid #1e293b;">
        <div style="margin:0 0 12px;">
          <span style="display:inline-block; background:#1d4ed8; color:#ffffff; font-size:11px; font-weight:700; padding:4px 10px; border-radius:6px; letter-spacing:0.06em;">${escapeHtml(eventTypeLabel)}</span>
        </div>
        <h2 style="margin:0 0 8px; color:#38bdf8;">Elvora Vision — Customer Activity Alert</h2>
        <p style="margin:0 0 12px; font-size:15px; font-weight:600; color:#ffffff;">${escapeHtml(payload.title)}</p>
        <p style="margin:0 0 16px; font-size:14px; color:#cbd5e1; line-height:1.6;">${escapeHtml(payload.body)}</p>
        ${payload.referenceId ? `<p style="margin:0 0 8px; font-size:12px; color:#94a3b8;">Reference ID: <strong>${escapeHtml(payload.referenceId)}</strong></p>` : ''}
        <p style="margin:0 0 14px; font-size:11px; color:#64748b;">Recorded at: ${escapeHtml(timestamp)}</p>
        <p style="margin:0; font-size:12px; color:#64748b;">Sent automatically to ${escapeHtml(recipient)} from Elvora Vision.</p>
      </div>
    `;
    const plainText = `[${eventTypeLabel}] ${payload.title}\n\n${payload.body}${payload.referenceId ? `\nReference: ${payload.referenceId}` : ''}\nRecorded at: ${timestamp}\nTarget: ${recipient}`;

    // Option 1: SMTP / Gmail App Password
    if (process.env.SMTP_USER && process.env.SMTP_PASS) {
      try {
        const port = Number(process.env.SMTP_PORT || 465);
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST || 'smtp.gmail.com',
          port,
          secure: port === 465,
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          },
        });

        await transporter.sendMail({
          from: `"Elvora Vision Alerts" <${process.env.SMTP_USER}>`,
          to: recipient,
          subject,
          text: plainText,
          html,
        });

        return { sent: true, provider: 'SMTP' };
      } catch (err: any) {
        return { sent: false, provider: 'SMTP', reason: err?.message || 'SMTP delivery failed' };
      }
    }

    // Option 2: Resend API
    if (process.env.RESEND_API_KEY) {
      try {
        const res = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: process.env.RESEND_FROM || 'Elvora Vision <onboarding@resend.dev>',
            to: [recipient],
            subject,
            text: plainText,
            html,
          }),
        });
        if (!res.ok) {
          const text = await res.text();
          return { sent: false, provider: 'Resend', reason: text };
        }
        return { sent: true, provider: 'Resend' };
      } catch (err: any) {
        return { sent: false, provider: 'Resend', reason: err?.message || 'Resend delivery failed' };
      }
    }

    return {
      sent: false,
      provider: 'None',
      reason: 'SMTP_USER/SMTP_PASS or RESEND_API_KEY not configured on server',
    };
  },
};

function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
