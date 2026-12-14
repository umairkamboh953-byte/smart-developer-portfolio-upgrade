import React, { useState, useEffect, useRef } from 'react';
import { X, Search, CheckCircle2, Clock, AlertCircle, Download, Loader2, Radio, XCircle } from 'lucide-react';
import { safeFetchJson } from '../utils/api';
import { firestoreService, resolveOrderStatus } from '../utils/firestoreService';
import { OrderStatus } from '../types';

interface OrderStatusModalProps {
  onClose: () => void;
}

const PROGRESS_STEPS: OrderStatus[] = ['Pending', 'In Progress', 'Completed'];

export const OrderStatusModal: React.FC<OrderStatusModalProps> = ({ onClose }) => {
  const [orderQuery, setOrderQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderData, setOrderData] = useState<any | null>(null);
  const [isLive, setIsLive] = useState(false);
  const unsubscribeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
        unsubscribeRef.current = null;
      }
    };
  }, [onClose]);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = orderQuery.trim().toUpperCase();
    if (!cleaned) return;

    if (unsubscribeRef.current) {
      unsubscribeRef.current();
      unsubscribeRef.current = null;
    }

    setLoading(true);
    setError(null);
    setOrderData(null);
    setIsLive(false);

    let firstSnapshotHandled = false;

    const unsub = firestoreService.subscribeOrderStatus(
      cleaned,
      async (cloudStatus) => {
        if (cloudStatus) {
          setOrderData(cloudStatus);
          setError(null);
          setIsLive(true);
          setLoading(false);
          firstSnapshotHandled = true;
          return;
        }

        if (!firstSnapshotHandled) {
          firstSnapshotHandled = true;
          try {
            const res = await safeFetchJson<{ success: boolean; order: any; error?: string }>(
              `/api/orders/${encodeURIComponent(cleaned)}`
            );
            if (res.ok && res.data?.order) {
              setOrderData({
                ...res.data.order,
                orderStatus: resolveOrderStatus(res.data.order)
              });
              setError(null);
            } else {
              setError('Order reference not found. Please check your Order ID.');
            }
          } catch (err: any) {
            setError(err.message || 'Unable to find order matching that reference code.');
          } finally {
            setLoading(false);
          }
        }
      },
      async () => {
        if (!firstSnapshotHandled) {
          firstSnapshotHandled = true;
          try {
            const res = await safeFetchJson<{ success: boolean; order: any }>(
              `/api/orders/${encodeURIComponent(cleaned)}`
            );
            if (res.ok && res.data?.order) {
              setOrderData({
                ...res.data.order,
                orderStatus: resolveOrderStatus(res.data.order)
              });
            } else {
              setError('Unable to find order matching that reference code.');
            }
          } catch {
            setError('Unable to connect to real-time order tracking.');
          } finally {
            setLoading(false);
          }
        }
      }
    );

    unsubscribeRef.current = unsub;
  };

  const currentStatus: OrderStatus = resolveOrderStatus(orderData);
  const currentStepIdx = PROGRESS_STEPS.indexOf(currentStatus);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Track order and deliverables"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-lg bg-[#111114] border border-white/[0.12] rounded-lg p-6 sm:p-8 shadow-2xl text-[#F4F2ED] max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close order tracking dialog"
          className="absolute top-4 right-4 min-w-[36px] min-h-[36px] flex items-center justify-center text-zinc-400 hover:text-white rounded-md hover:bg-white/[0.08] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-4">
          <div className="space-y-1.5 pr-8">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono font-semibold text-[#60A5FA] uppercase tracking-wider">
                Verification &amp; Deliverables Portal
              </span>
              {isLive && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-bold text-emerald-300">
                  <Radio className="w-3 h-3" />
                  <span>Live Sync</span>
                </span>
              )}
            </div>
            <h2 className="text-xl font-bold text-[#F4F2ED]">Track Order &amp; Package</h2>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Enter your Order Reference Number (e.g. ORD-2026-XXXX) to watch live progress and download authorized deliverables.
            </p>
          </div>

          <form onSubmit={handleLookup} className="flex gap-2">
            <label htmlFor="order-lookup-input" className="sr-only">
              Order Reference Number
            </label>
            <input
              id="order-lookup-input"
              type="text"
              required
              placeholder="e.g. ORD-2026-7842"
              value={orderQuery}
              onChange={(e) => setOrderQuery(e.target.value.toUpperCase())}
              className="flex-1 min-h-[42px] px-3.5 py-2 bg-[#09090B] border border-white/[0.12] rounded-md text-xs text-[#F4F2ED] placeholder-zinc-500 font-mono focus:outline-none focus:border-[#2563EB]"
            />
            <button
              type="submit"
              disabled={loading}
              className="min-h-[42px] px-5 py-2 bg-[#2563EB] hover:bg-blue-500 disabled:opacity-50 text-white rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer"
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
              <span>Track</span>
            </button>
          </form>

          {error && (
            <div className="p-3.5 rounded-md bg-rose-950/50 border border-rose-800 text-rose-200 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {orderData && (
            <div className="pt-4 border-t border-white/10 space-y-4 text-xs animate-in fade-in duration-200">
              {/* Live Progress Stepper */}
              <div className="p-4 rounded-2xl bg-[#101426] border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Order Progress
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                      currentStatus === 'Completed'
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                        : currentStatus === 'In Progress'
                        ? 'bg-blue-500/15 text-blue-300 border-blue-500/30'
                        : currentStatus === 'Cancelled'
                        ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                        : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                    }`}
                  >
                    {currentStatus}
                  </span>
                </div>

                {currentStatus === 'Cancelled' ? (
                  <div className="flex items-center gap-2 p-2.5 rounded-xl bg-rose-950/40 border border-rose-800/40 text-rose-200 text-[11px]">
                    <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>This order was marked as Cancelled. Contact support if you need assistance.</span>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-2">
                    {PROGRESS_STEPS.map((step, idx) => {
                      const reached = currentStepIdx >= idx;
                      return (
                        <div key={step} className="space-y-1.5">
                          <div
                            className={`h-1.5 rounded-full transition-all duration-300 ${
                              reached
                                ? currentStatus === 'Completed'
                                  ? 'bg-emerald-500'
                                  : 'bg-blue-500'
                                : 'bg-white/10'
                            }`}
                          />
                          <div
                            className={`text-[10px] font-semibold text-center ${
                              reached ? 'text-white' : 'text-slate-500'
                            }`}
                          >
                            {step}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="p-4 rounded-xl bg-[#13172c] border border-white/10 space-y-2">
                <div className="flex justify-between items-center gap-3">
                  <span className="text-slate-400">Website Package:</span>
                  <span className="text-white font-semibold text-right">{orderData.websiteTitle}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Order Reference:</span>
                  <span className="text-white font-mono">{orderData.orderNumber}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Amount:</span>
                  <span className="text-white font-mono font-bold">
                    {orderData.currency === 'PKR' ? '₨' : '$'}
                    {Number(orderData.amount || 0).toLocaleString()} {orderData.currency}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Payment Status:</span>
                  <span
                    className={`font-semibold ${
                      orderData.paymentStatus === 'Verified & Paid'
                        ? 'text-emerald-400'
                        : orderData.paymentStatus === 'Rejected'
                        ? 'text-rose-400'
                        : 'text-amber-400'
                    }`}
                  >
                    {orderData.paymentStatus}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Delivery Status:</span>
                  <span className="text-slate-200 font-medium">{orderData.deliveryStatus}</span>
                </div>
                {orderData.updatedAt && (
                  <div className="flex justify-between items-center text-[11px] pt-1 border-t border-white/5">
                    <span className="text-slate-500">Last Updated:</span>
                    <span className="text-slate-400 font-mono">
                      {new Date(orderData.updatedAt).toLocaleString()}
                    </span>
                  </div>
                )}
              </div>

              {/* Verified Deliverables state */}
              {orderData.paymentStatus === 'Verified & Paid' && orderData.downloadLink ? (
                <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-700/50 space-y-3">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Deliverable Package Ready for Download</span>
                  </div>
                  {orderData.deliveryPackageNotes && (
                    <p className="text-[11px] text-slate-300 whitespace-pre-line leading-relaxed">
                      {orderData.deliveryPackageNotes}
                    </p>
                  )}
                  <a
                    href={orderData.downloadLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-md transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Source Code (ZIP)</span>
                  </a>
                </div>
              ) : orderData.paymentStatus === 'Verified & Paid' || currentStatus === 'In Progress' ? (
                <div className="p-4 rounded-xl bg-blue-950/40 border border-blue-800 text-blue-200 space-y-1">
                  <div className="font-semibold text-white">Order In Progress</div>
                  <p className="text-[11px] text-slate-300">
                    The developer is preparing your source code package and setup documentation. This view updates automatically as soon as it is completed.
                  </p>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-800/40 text-amber-200/90 space-y-1">
                  <div className="font-semibold flex items-center gap-1.5 text-amber-400">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Pending Bank / Transfer Verification</span>
                  </div>
                  <p className="text-[11px] text-slate-300">
                    Your purchase request is registered. If you haven&apos;t completed the transfer or need assistance, email <strong className="text-white">elvoravision@gmail.com</strong> with your order reference.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
