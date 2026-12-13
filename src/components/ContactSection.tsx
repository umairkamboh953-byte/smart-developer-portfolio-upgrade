import React, { useState } from 'react';
import { PublicSettings } from '../types';
import { Mail, MessageSquare, Send, CheckCircle2, Clock, Globe2, AlertCircle, BellRing, Loader2 } from 'lucide-react';
import { safeFetchJson } from '../utils/api';
import { firestoreService } from '../utils/firestoreService';
import { SocialLinksBar } from './SocialLinksBar';
import { auth } from '../firebase';
import { getNotificationPermissionState, subscribeUserToNotifications } from '../utils/notifications';

interface ContactSectionProps {
  settings: PublicSettings;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ settings }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastSubmittedEmail, setLastSubmittedEmail] = useState('');
  const [notifPerm, setNotifPerm] = useState<'unsupported' | NotificationPermission>(() =>
    getNotificationPermissionState()
  );
  const [enablingNotif, setEnablingNotif] = useState(false);
  const [bannerError, setBannerError] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please fill out all required fields.');
      return;
    }

    setLoading(true);

    try {
      const inquiryPayload = {
        fullName: name,
        email,
        businessName: subject || 'General Inquiry',
        country: 'Direct Message',
        websiteType: 'General Consultation',
        requiredFeatures: [] as string[],
        budgetRange: 'Consultation',
        projectDescription: message
      };

      await firestoreService.createInquiry(inquiryPayload);

      safeFetchJson('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(inquiryPayload)
      }).catch(() => {});

      setSuccess(true);
      setLastSubmittedEmail(email);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err: any) {
      setError(err.message || 'Error sending message.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-8 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-12 animate-in fade-in duration-300">
      <div className="relative rounded-3xl overflow-hidden border border-white/[0.1] bg-[#0C0E13] shadow-2xl">
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden" aria-hidden="true">
          {!bannerError && (
            <img
              src="/assets/images/banner_custom_engineering_1797159225375.jpg"
              alt=""
              width={1376}
              height={768}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setBannerError(true)}
              className="w-full h-full object-cover object-center brightness-115 contrast-105 saturate-110 opacity-95"
            />
          )}
          <div className="lg:hidden absolute inset-0 bg-gradient-to-b from-[#07080A]/78 via-[#07080A]/72 to-[#07080A]/94" />
          <div className="hidden lg:block absolute inset-0 bg-gradient-to-r from-[#07080A]/94 via-[#07080A]/72 to-[#07080A]/22" />
          <div className="hidden lg:block absolute inset-0 bg-gradient-to-b from-[#07080A]/20 via-transparent to-[#07080A]/80" />
        </div>

        <div className="relative z-10 p-7 sm:p-10 md:p-12 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-sky-400">
            <span>Direct Studio Communication</span>
            <span aria-hidden="true" className="text-white/30">·</span>
            <span className="text-zinc-200">Global Support</span>
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-white [text-wrap:balance] drop-shadow-[0_2px_14px_rgba(0,0,0,0.85)]">
            Get in Touch
          </h1>
          <p className="text-xs sm:text-sm md:text-base text-zinc-200 leading-relaxed drop-shadow-[0_1px_12px_rgba(0,0,0,0.9)]">
            Have questions about ready-made website source code or want to discuss a custom contract? We are here to help.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
        {/* Left Column: Direct Contact Details & Info */}
        <div className="lg:col-span-5 space-y-4 sm:space-y-6">
          <div className="p-4 sm:p-6 rounded-2xl border border-white/[0.08] bg-[#0C0E13] space-y-4">
            <h3 className="text-xs sm:text-sm font-bold text-white uppercase tracking-wider">
              Verified Contact Channels
            </h3>

            <div className="space-y-4 pt-1">
              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-blue-600/15 border border-blue-500/25 flex items-center justify-center text-blue-400 shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] sm:text-[11px] text-slate-400 block uppercase">Primary Business Email</span>
                  <a
                    href={`mailto:${settings.businessEmail || 'smartbuy9@gmail.com'}`}
                    className="text-xs sm:text-sm font-semibold text-white hover:text-blue-400 transition-colors truncate block"
                  >
                    {settings.businessEmail || 'smartbuy9@gmail.com'}
                  </a>
                </div>
              </div>

              {settings.whatsappEnabled && settings.whatsappNumber ? (
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-600/15 border border-emerald-500/25 flex items-center justify-center text-emerald-400 shrink-0">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] sm:text-[11px] text-slate-400 block uppercase">WhatsApp Business</span>
                    <a
                      href={`https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs sm:text-sm font-semibold text-white hover:text-emerald-400 transition-colors truncate block"
                    >
                      {settings.whatsappNumber}
                    </a>
                  </div>
                </div>
              ) : null}

              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-violet-600/15 border border-violet-500/25 flex items-center justify-center text-violet-400 shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] sm:text-[11px] text-slate-400 block uppercase">Response Turnaround</span>
                  <span className="text-xs sm:text-sm font-semibold text-white">Within 4 to 12 Hours</span>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-600/15 border border-indigo-500/25 flex items-center justify-center text-indigo-400 shrink-0">
                  <Globe2 className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] sm:text-[11px] text-slate-400 block uppercase">International Markets</span>
                  <span className="text-xs text-slate-300">
                    Pakistan, USA, UK, Canada, Australia & global clients
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 space-y-2.5">
              <span className="text-[10px] sm:text-[11px] text-slate-400 block uppercase font-semibold tracking-wider">
                Social Media Channels
              </span>
              <SocialLinksBar socialLinks={settings.socialLinks} showLabels />
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl border border-white/[0.06] bg-[#0A0B0F] text-xs text-zinc-400 space-y-2">
            <div className="font-semibold text-zinc-200">Source Code Delivery Assurance</div>
            <p className="leading-relaxed">
              Every digital purchase inquiry is assigned a permanent reference tracking number. You can verify order statuses anytime through the portal.
            </p>
          </div>
        </div>

        {/* Right Column: Contact Message Form */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="p-5 sm:p-8 rounded-2xl sm:rounded-3xl border border-white/[0.08] bg-[#0C0E13] space-y-4 sm:space-y-5 shadow-2xl"
          >
            <h3 className="text-sm sm:text-base font-bold text-white">Send a Direct Message</h3>

            {error && (
              <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-200 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="space-y-2.5">
                <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-800 text-emerald-200 text-xs flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Your message has been received! We will follow up via email shortly.</span>
                </div>
                {notifPerm === 'default' && (
                  <div className="p-3.5 rounded-xl bg-[#121620] border border-white/[0.1] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
                    <span className="text-zinc-300">
                      Enable mobile notifications to receive live replies and status updates.
                    </span>
                    <button
                      type="button"
                      disabled={enablingNotif}
                      onClick={async () => {
                        setEnablingNotif(true);
                        try {
                          const res = await subscribeUserToNotifications({
                            uid: auth.currentUser?.uid,
                            email: lastSubmittedEmail || auth.currentUser?.email || undefined
                          });
                          setNotifPerm(res.permission);
                        } catch {
                          setNotifPerm(getNotificationPermissionState());
                        } finally {
                          setEnablingNotif(false);
                        }
                      }}
                      className="min-h-[38px] px-3.5 py-1.5 bg-white hover:bg-zinc-200 text-[#07080A] rounded-lg font-semibold flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                    >
                      {enablingNotif ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <BellRing className="w-3.5 h-3.5" />
                      )}
                      <span>Enable Alerts</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-300">Your Name *</label>
                <input
                  type="text"
                  required
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#12151D] border border-white/[0.09] rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-sky-400/60 transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-300">Your Email *</label>
                <input
                  type="email"
                  required
                  placeholder="john@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#12151D] border border-white/[0.09] rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-sky-400/60 transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-300">Subject / Website of Interest</label>
              <input
                type="text"
                placeholder="e.g. Inquiring about Aura Luxe e-commerce template"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#12151D] border border-white/[0.09] rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-sky-400/60 transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-300">Your Message *</label>
              <textarea
                required
                rows={4}
                placeholder="Write your questions or project requirements here..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full p-3.5 bg-[#12151D] border border-white/[0.09] rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-sky-400/60 leading-relaxed transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto min-h-[44px] px-7 py-3 text-xs font-semibold text-[#07080A] bg-white hover:bg-zinc-200 disabled:opacity-50 rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{loading ? 'Sending...' : 'Send Message'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
