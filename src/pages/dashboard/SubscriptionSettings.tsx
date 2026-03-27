import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, Shield, RefreshCw, CheckCircle2, XCircle, Clock,
  CreditCard, Smartphone, Trash2, Star, Loader2, AlertCircle,
  Building2, FileText, Sparkles, Zap, ChevronRight,
} from 'lucide-react';
import logo from '../../images/logo.png';
import { useAuth } from '../../contexts/AuthContext';
import * as subscriptionService from '../../services/subscription.service';
import type { Subscription, PaymentMethod } from '../../services/subscription.service';
import { loadRazorpayScript } from '../../services/payment.service';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const planIcon = (type: Subscription['type']) => {
  switch (type) {
    case 'gst': return <Building2 className="w-5 h-5" />;
    case 'income_tax': return <FileText className="w-5 h-5" />;
    case 'gst_it_combo': return <Sparkles className="w-5 h-5" />;
    case 'tax_notice': return <Zap className="w-5 h-5" />;
  }
};

const planColor = (type: Subscription['type']) => {
  switch (type) {
    case 'gst': return 'bg-[#356C37]/10 text-[#356C37]';
    case 'income_tax': return 'bg-amber-50 text-amber-600';
    case 'gst_it_combo': return 'bg-[#356C37]/10 text-[#356C37]';
    case 'tax_notice': return 'bg-amber-50 text-amber-600';
  }
};

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

const daysUntil = (iso: string) => {
  const diff = new Date(iso).getTime() - Date.now();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

const paymentMethodLabel = (m: PaymentMethod) => {
  if (m.methodType === 'upi') return m.upiId ?? 'UPI';
  return `${m.network ?? 'Card'} •••• ${m.last4}`;
};

const paymentMethodSub = (m: PaymentMethod) => {
  if (m.methodType === 'upi') return 'UPI';
  if (m.expiryMonth && m.expiryYear)
    return `Expires ${String(m.expiryMonth).padStart(2, '0')}/${m.expiryYear}`;
  return 'Card';
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function SubscriptionSettings() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null); // ID of sub/method currently being processed
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // ── Load data ──────────────────────────────────────────────────────────────

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [subs, methods] = await Promise.all([
        subscriptionService.getMySubscriptions(),
        subscriptionService.getPaymentMethods(),
      ]);
      setSubscriptions(subs);
      setPaymentMethods(methods);
    } catch {
      setError('Failed to load subscription data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      loadData();
    }
  }, [authLoading, isAuthenticated, loadData]);

  // ── Flash message helper ───────────────────────────────────────────────────

  const flash = (msg: string, type: 'success' | 'error') => {
    if (type === 'success') { setSuccess(msg); setTimeout(() => setSuccess(null), 4000); }
    else { setError(msg); setTimeout(() => setError(null), 6000); }
  };

  // ── Auto-renewal actions ───────────────────────────────────────────────────

  const handleEnableAutoRenewal = async (sub: Subscription) => {
    if (actionId) return;
    setActionId(sub._id);
    setError(null);

    try {
      console.log('[AutoRenewal] Initiating for subscription:', sub._id, sub.type);
      const orderData = await subscriptionService.initiateAutoRenewal(sub._id);
      console.log('[AutoRenewal] Order created:', {
        orderId: orderData.razorpayOrderId,
        customerId: orderData.razorpayCustomerId,
        amount: orderData.amount,
      });
      await loadRazorpayScript();

      // Razorpay calls window.alert() directly for "No appropriate payment method found".
      // The payment.error event does NOT fire for this case, so we intercept window.alert.
      const originalAlert = window.alert.bind(window);
      window.alert = (message: string) => {
        console.warn('[AutoRenewal] Razorpay alert intercepted:', message);
        window.alert = originalAlert;
        const msg = String(message);
        const userMsg = msg.toLowerCase().includes('payment method')
          ? 'Auto-renewal requires a card or UPI that supports recurring payments. Please contact support to enable this feature.'
          : msg;
        flash(userMsg, 'error');
        setActionId(null);
      };

      const rzp = new window.Razorpay({
        key: orderData.razorpayKeyId,
        amount: orderData.amount,
        currency: orderData.currency,
        order_id: orderData.razorpayOrderId,
        customer_id: orderData.razorpayCustomerId,
        recurring: '1',
        name: 'MyNotice Alert',
        description: `Auto-Renewal Setup — ${subscriptionService.PLAN_LABELS[sub.type]}`,
        prefill: {
          name: user?.fullName ?? '',
          email: user?.email ?? '',
          contact: user?.mobile ?? '',
        },
        theme: { color: '#356C37' },
        handler: async (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) => {
          window.alert = originalAlert;
          console.log('[AutoRenewal] Payment done, confirming:', response.razorpay_payment_id);
          try {
            await subscriptionService.confirmAutoRenewal(sub._id, {
              razorpayPaymentId: response.razorpay_payment_id,
              razorpayOrderId: response.razorpay_order_id,
              razorpaySignature: response.razorpay_signature,
            });
            console.log('[AutoRenewal] Confirmed successfully');
            await loadData();
            flash('Auto-renewal enabled successfully!', 'success');
          } catch {
            flash('Failed to enable auto-renewal. Please try again.', 'error');
          }
        },
        modal: {
          ondismiss: () => {
            window.alert = originalAlert;
            console.log('[AutoRenewal] Modal dismissed');
            setActionId(null);
          },
        },
      });

      rzp.on('payment.error', (err: any) => {
        window.alert = originalAlert;
        const msg = err?.error?.description || 'Payment failed. Please try again.';
        console.error('[AutoRenewal] payment.error event:', err);
        flash(msg, 'error');
        setActionId(null);
      });

      console.log('[AutoRenewal] Opening Razorpay modal...');
      rzp.open();
    } catch (err: any) {
      console.error('[AutoRenewal] Setup error:', err);
      flash(err.message || 'Failed to start auto-renewal setup.', 'error');
    } finally {
      setActionId(null);
    }
  };

  const handleDisableAutoRenewal = async (sub: Subscription) => {
    if (actionId) return;
    setActionId(sub._id);
    try {
      await subscriptionService.disableAutoRenewal(sub._id);
      await loadData();
      flash('Auto-renewal disabled.', 'success');
    } catch {
      flash('Failed to disable auto-renewal.', 'error');
    } finally {
      setActionId(null);
    }
  };

  // ── Payment method actions ─────────────────────────────────────────────────

  const handleDeleteMethod = async (method: PaymentMethod) => {
    if (actionId) return;
    setActionId(method._id);
    try {
      await subscriptionService.deletePaymentMethod(method._id);
      await loadData();
      flash('Payment method removed.', 'success');
    } catch {
      flash('Failed to remove payment method.', 'error');
    } finally {
      setActionId(null);
    }
  };

  const handleSetDefault = async (method: PaymentMethod) => {
    if (actionId || method.isDefault) return;
    setActionId(method._id);
    try {
      await subscriptionService.setDefaultPaymentMethod(method._id);
      await loadData();
      flash('Default payment method updated.', 'success');
    } catch {
      flash('Failed to update default method.', 'error');
    } finally {
      setActionId(null);
    }
  };

  // ── Not authenticated ──────────────────────────────────────────────────────

  if (!authLoading && !isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#fafafa] flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center max-w-sm">
          <Shield className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-slate-800 mb-2">Sign In Required</h2>
          <p className="text-slate-500 text-sm mb-5">Please complete a purchase to access subscription settings.</p>
          <Link
            to="/checkout"
            className="inline-flex items-center gap-2 bg-[#356C37] text-white font-medium text-sm px-5 py-2.5 rounded-xl hover:bg-[#2d5c2f] transition-colors"
          >
            Go to Checkout
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  // ── Loading skeleton ───────────────────────────────────────────────────────

  const Skeleton = () => (
    <div className="animate-pulse space-y-4">
      {[1, 2].map((i) => (
        <div key={i} className="bg-white rounded-2xl border border-slate-100 p-5 space-y-3">
          <div className="flex gap-3">
            <div className="w-12 h-12 bg-slate-100 rounded-xl" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-slate-100 rounded w-2/3" />
              <div className="h-3 bg-slate-100 rounded w-1/3" />
            </div>
          </div>
          <div className="h-10 bg-slate-100 rounded-xl" />
        </div>
      ))}
    </div>
  );

  // ── Render ─────────────────────────────────────────────────────────────────

  const annualSubs = subscriptions.filter(
    (s) => s.status === 'active' && subscriptionService.isAnnualPlan(s.type)
  );
  const otherSubs = subscriptions.filter(
    (s) => !annualSubs.find((a) => a._id === s._id)
  );

  return (
    <div className="min-h-screen bg-[#fafafa] flex flex-col">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200/60 sticky top-0 z-50">
        <div className="max-w-2xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="w-9 h-9 flex items-center justify-center rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <Link to="/">
              <img src={logo} alt="MyNotice Alert" className="h-10 w-auto object-contain" />
            </Link>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-[#356C37] font-medium">
            <Shield className="w-3.5 h-3.5" />
            Secure
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-8 space-y-6">
        {/* Page title */}
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Subscriptions</h1>
          <p className="text-slate-500 text-sm mt-1">
            Manage your plans and auto-renewal settings
          </p>
        </div>

        {/* Flash messages */}
        <AnimatePresence>
          {success && (
            <motion.div
              key="success"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-xl px-4 py-3"
            >
              <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
              <p className="text-sm text-green-700">{success}</p>
            </motion.div>
          )}
          {error && (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3"
            >
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
              <p className="text-sm text-red-700">{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Subscriptions */}
        {loading ? (
          <Skeleton />
        ) : subscriptions.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-100 p-8 text-center">
            <Shield className="w-10 h-10 text-slate-200 mx-auto mb-3" />
            <p className="font-medium text-slate-600">No subscriptions yet</p>
            <p className="text-sm text-slate-400 mt-1 mb-5">Start protecting your business today</p>
            <Link
              to="/checkout"
              className="inline-flex items-center gap-2 bg-[#356C37] text-white text-sm font-medium px-5 py-2.5 rounded-xl hover:bg-[#2d5c2f] transition-colors"
            >
              Browse Plans <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <>
            {/* Annual (auto-renewable) subscriptions */}
            {annualSubs.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">
                  Annual Plans
                </h2>
                {annualSubs.map((sub) => {
                  const days = daysUntil(sub.endDate);
                  const isExpiringSoon = days <= 30 && days > 0;
                  const linkedMethod =
                    sub.paymentMethodId &&
                      typeof sub.paymentMethodId === 'object'
                      ? (sub.paymentMethodId as PaymentMethod)
                      : null;
                  const busy = actionId === sub._id;

                  return (
                    <motion.div
                      key={sub._id}
                      layout
                      className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden"
                    >
                      {/* Plan header */}
                      <div className="p-5">
                        <div className="flex items-start gap-3">
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${planColor(sub.type)}`}>
                            {planIcon(sub.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-semibold text-slate-900">
                                {subscriptionService.PLAN_LABELS[sub.type]}
                              </h3>
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-green-700 bg-green-50 px-2 py-0.5 rounded-full">
                                <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                                Active
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5 text-xs text-slate-500">
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                Valid until {formatDate(sub.endDate)}
                              </span>
                              {isExpiringSoon && (
                                <span className="text-amber-600 font-medium">
                                  Expires in {days} day{days !== 1 ? 's' : ''}
                                </span>
                              )}
                            </div>
                            {sub.gstin && (
                              <p className="text-xs text-slate-400 mt-0.5">GSTIN: {sub.gstin}</p>
                            )}
                            {sub.pan && (
                              <p className="text-xs text-slate-400 mt-0.5">PAN: {sub.pan}</p>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Auto-renewal panel */}
                      <div className={`px-5 pb-5 ${sub.autoRenewal ? '' : 'pt-0'}`}>
                        {sub.autoRenewal ? (
                          <div className="bg-green-50 border border-green-100 rounded-xl p-4">
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                  <RefreshCw className="w-4 h-4 text-green-700" />
                                </div>
                                <div>
                                  <p className="text-sm font-medium text-green-800">Auto-Renewal On</p>
                                  {sub.nextRenewalDate && (
                                    <p className="text-xs text-green-600 mt-0.5">
                                      Renews {formatDate(sub.nextRenewalDate)}
                                    </p>
                                  )}
                                  {linkedMethod && (
                                    <p className="text-xs text-green-600 mt-0.5">
                                      via {paymentMethodLabel(linkedMethod)}
                                    </p>
                                  )}
                                </div>
                              </div>
                              <button
                                onClick={() => handleDisableAutoRenewal(sub)}
                                disabled={busy}
                                className="text-xs text-red-500 hover:text-red-700 font-medium transition-colors flex items-center gap-1 flex-shrink-0"
                              >
                                {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <XCircle className="w-3.5 h-3.5" />}
                                Disable
                              </button>
                            </div>

                            {sub.renewalStatus === 'failed' && (
                              <div className="mt-3 pt-3 border-t border-green-100 flex items-center gap-2 text-amber-700">
                                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                                <p className="text-xs">
                                  Last renewal attempt failed. Retry {sub.retryCount}/3.
                                  {sub.nextRenewalDate && ` Next retry: ${formatDate(sub.nextRenewalDate)}`}
                                </p>
                              </div>
                            )}
                          </div>
                        ) : (
                          <button
                            onClick={() => handleEnableAutoRenewal(sub)}
                            disabled={!!actionId}
                            className="w-full flex items-center justify-center gap-2 bg-[#356C37] hover:bg-[#2d5c2f] disabled:opacity-60 text-white font-medium text-sm py-2.5 rounded-xl transition-colors"
                          >
                            {busy ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <RefreshCw className="w-4 h-4" />
                            )}
                            {busy ? 'Setting up…' : 'Enable Auto-Renewal'}
                          </button>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </section>
            )}

            {/* Other subscriptions (expired / tax notice) */}
            {otherSubs.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">
                  Other Plans
                </h2>
                {otherSubs.map((sub) => (
                  <div
                    key={sub._id}
                    className="bg-white rounded-2xl border border-slate-100 p-5 opacity-75"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${planColor(sub.type)}`}>
                        {planIcon(sub.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-slate-700">
                            {subscriptionService.PLAN_LABELS[sub.type]}
                          </h3>
                          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${sub.status === 'expired'
                              ? 'bg-slate-100 text-slate-500'
                              : 'bg-amber-50 text-amber-600'
                            }`}>
                            {sub.status.charAt(0).toUpperCase() + sub.status.slice(1)}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {sub.status === 'active' ? 'Valid until' : 'Expired'} {formatDate(sub.endDate)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </section>
            )}
          </>
        )}

        {/* Saved Payment Methods */}
        {!loading && paymentMethods.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">
              Saved Payment Methods
            </h2>
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm divide-y divide-slate-50">
              {paymentMethods.map((method) => {
                const busy = actionId === method._id;
                return (
                  <div key={method._id} className="flex items-center gap-3 p-4">
                    <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center flex-shrink-0">
                      {method.methodType === 'upi' ? (
                        <Smartphone className="w-5 h-5 text-slate-500" />
                      ) : (
                        <CreditCard className="w-5 h-5 text-slate-500" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800">
                        {paymentMethodLabel(method)}
                      </p>
                      <p className="text-xs text-slate-400">{paymentMethodSub(method)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {method.isDefault ? (
                        <span className="flex items-center gap-1 text-xs text-[#356C37] font-medium">
                          <Star className="w-3 h-3 fill-[#356C37]" />
                          Default
                        </span>
                      ) : (
                        <button
                          onClick={() => handleSetDefault(method)}
                          disabled={!!actionId}
                          className="text-xs text-slate-400 hover:text-[#356C37] transition-colors"
                        >
                          {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Set default'}
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteMethod(method)}
                        disabled={!!actionId}
                        className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-300 hover:text-red-400 hover:bg-red-50 transition-colors"
                      >
                        {busy ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Renewal history / plan renewal CTA */}
        {!loading && annualSubs.some((s) => !s.autoRenewal) && (
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-5 text-white">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center flex-shrink-0">
                <RefreshCw className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold">Set Up Auto-Renewal</h3>
                <p className="text-white/60 text-sm mt-0.5">
                  Never miss a renewal. Enable auto-renewal on your annual plans above.
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-100 mt-auto py-5">
        <div className="max-w-2xl mx-auto px-4 flex items-center justify-center gap-1.5 text-xs text-slate-400">
          <Shield className="w-3.5 h-3.5 text-[#356C37]" />
          256-bit SSL Encrypted · Payments secured by Razorpay
        </div>
      </footer>
    </div>
  );
}
