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
    <div className="py-10 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12 animate-in fade-in duration-300">
      {/* Clean Editorial Page Masthead */}
      <div className="pb-8 border-b border-white/[0.1] max-w-3xl space-y-2.5">
        <div className="inline-flex items-center gap-2.5 text-[11px] font-mono uppercase tracking-[0.14em] text-zinc-400">
          <span className="w-5 h-[2px] bg-[#2563EB]" />
          <span>01 &mdash; Direct Studio Communication</span>
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.03em] text-[#F4F2ED] [text-wrap:balance]">
          Get in <span className="font-editorial italic font-medium">Touch</span>
        </h1>
        <p className="text-xs sm:text-sm md:text-base text-zinc-400 leading-relaxed">
          Have questions about ready-made website source code or want to discuss a bespoke architecture? Connect directly with our team.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Hairline-Divided Verified Channels */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-lg border border-white/[0.1] bg-[#111114] divide-y divide-white/[0.08]">
            <div className="p-5 flex items-start gap-3.5">
              <Mail className="w-4 h-4 text-zinc-300 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 block">
                  Primary Business Email
                </span>
                <a
                  href={`mailto:${settings.businessEmail || 'smartbuy9@gmail.com'}`}
                  className="text-xs sm:text-sm font-semibold text-[#F4F2ED] hover:text-white transition-colors truncate block mt-0.5"
                >
                  {settings.businessEmail || 'smartbuy9@gmail.com'}
                </a>
              </div>
            </div>

            {settings.whatsappEnabled && settings.whatsappNumber ? (
              <div className="p-5 flex items-start gap-3.5">
                <MessageSquare className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 block">
                    WhatsApp Business
                  </span>
                  <a
                    href={`https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs sm:text-sm font-semibold text-[#F4F2ED] hover:text-emerald-400 transition-colors truncate block mt-0.5"
                  >
                    {settings.whatsappNumber}
                  </a>
                </div>
              </div>
            ) : null}

            <div className="p-5 flex items-start gap-3.5">
              <Clock className="w-4 h-4 text-zinc-300 shrink-0 mt-0.5" />
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 block">
                  Response Turnaround
                </span>
                <span className="text-xs sm:text-sm font-semibold text-[#F4F2ED] mt-0.5 block">
                  Within 4 to 12 Hours
                </span>
              </div>
            </div>

            <div className="p-5 flex items-start gap-3.5">
              <Globe2 className="w-4 h-4 text-zinc-300 shrink-0 mt-0.5" />
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 block">
                  International Markets
                </span>
                <span className="text-xs text-zinc-300 mt-0.5 block leading-relaxed">
                  Pakistan, USA, UK, Canada, Australia &amp; global clients
                </span>
              </div>
            </div>

            <div className="p-5 space-y-2.5">
              <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 block">
                Social Channels
              </span>
              <SocialLinksBar socialLinks={settings.socialLinks} showLabels />
            </div>
          </div>

          <div className="p-5 rounded-lg border border-white/[0.08] bg-[#09090B] text-xs text-zinc-400 space-y-1.5">
            <div className="font-semibold text-[#F4F2ED]">Source Code Delivery Assurance</div>
            <p className="leading-relaxed">
              Every purchase inquiry receives a permanent tracking reference number so you can monitor verification and delivery status anytime.
            </p>
          </div>
        </div>

        {/* Right Column: Contact Form */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="p-5 sm:p-8 rounded-lg border border-white/[0.1] bg-[#111114] space-y-5"
          >
            <h3 className="text-sm sm:text-base font-bold text-[#F4F2ED]">Send a Direct Message</h3>

            {error && (
              <div className="p-3.5 rounded-md bg-rose-950/60 border border-rose-800 text-rose-200 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="space-y-2.5">
                <div className="p-4 rounded-md bg-emerald-950/60 border border-emerald-800 text-emerald-200 text-xs flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Your message has been received. We will follow up via email shortly.</span>
                </div>
                {notifPerm === 'default' && (
                  <div className="p-3.5 rounded-md bg-[#09090B] border border-white/[0.1] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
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
                      className="min-h-[38px] px-3.5 py-1.5 bg-[#F4F2ED] hover:bg-white text-[#09090B] rounded-md font-semibold flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-300">Your Name *</label>
                <input
                  type="text"
                  required
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#09090B] border border-white/[0.12] rounded-md text-xs text-[#F4F2ED] placeholder-zinc-500 focus:outline-none focus:border-[#2563EB] transition-colors"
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
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#09090B] border border-white/[0.12] rounded-md text-xs text-[#F4F2ED] placeholder-zinc-500 focus:outline-none focus:border-[#2563EB] transition-colors"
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
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#09090B] border border-white/[0.12] rounded-md text-xs text-[#F4F2ED] placeholder-zinc-500 focus:outline-none focus:border-[#2563EB] transition-colors"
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
                className="w-full p-3.5 bg-[#09090B] border border-white/[0.12] rounded-md text-xs text-[#F4F2ED] placeholder-zinc-500 focus:outline-none focus:border-[#2563EB] leading-relaxed transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto min-h-[44px] px-7 py-3 text-xs font-semibold text-[#09090B] bg-[#F4F2ED] hover:bg-white disabled:opacity-50 rounded-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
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
