import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { CreditCard, Lock, ArrowLeft, Shield, AlertCircle, Check, Building2, FileText, Sparkles, Zap, Loader2, RefreshCw } from 'lucide-react';
import type { UserData, Plan, PaymentData, BackendOrderData } from './Checkout';
import type { SelectedPlan } from '../../types/checkout';

import * as paymentService from '../../services/payment.service';

interface PaymentStepProps {
  userData: UserData;
  selectedPlans: SelectedPlan[];
  backendOrder: BackendOrderData;
  onPaymentSuccess: (data: PaymentData) => void;
  onBack: () => void;
  isDemoMode?: boolean;
  onDemoPayment?: () => void;
}

const CardsLogo = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
    <rect x="2" y="6" width="22" height="15" rx="3" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1.5" />
    <rect x="4" y="10" width="18" height="3" fill="#94A3B8" />

    <rect x="8" y="11" width="22" height="15" rx="3" fill="#1E3A8A" />
    <circle cx="23" cy="18.5" r="3.5" fill="#EF4444" fillOpacity="0.9" />
    <circle cx="27" cy="18.5" r="3.5" fill="#F59E0B" fillOpacity="0.9" />
    <path d="M11 16H15" stroke="#60A5FA" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const UpiLogo = ({ className }: { className?: string }) => (
  // Colorful phone with QR and UPI indicators
  <svg viewBox="0 0 32 32" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
    <rect x="7" y="3" width="18" height="26" rx="4" fill="#0F172A" />
    <rect x="8.5" y="4.5" width="15" height="20" rx="2" fill="#F8FAFC" />
    <rect x="13.5" y="26" width="5" height="1.5" rx="0.5" fill="#475569" />
    <path d="M12 9H16V13H12V9Z" fill="#3B82F6" />
    <path d="M12 15H16V19H12V15Z" fill="#22C55E" />
    <path d="M17 14L20 11L20 17H17V14Z" fill="#F59E0B" />
    <circle cx="16" cy="14" r="2.5" fill="#EF4444" />
  </svg>
);

const BankLogo = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
    <path d="M3 25H29V27H3V25Z" fill="#94a3b8" />
    <path d="M5 23H27V25H5V23Z" fill="#64748b" />
    <rect x="8" y="12" width="3.5" height="11" fill="#e2e8f0" />
    <rect x="14.25" y="12" width="3.5" height="11" fill="#e2e8f0" />
    <rect x="20.5" y="12" width="3.5" height="11" fill="#e2e8f0" />
    <path d="M16 4L4 11H28L16 4Z" fill="#0EA5E9" />
    <path d="M16 6.5L8 11H24L16 6.5Z" fill="#38BDF8" />
  </svg>
);

const WalletLogo = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
    <rect x="6" y="7" width="12" height="10" rx="2" fill="#22C55E" />
    <rect x="8" y="9" width="8" height="6" rx="1" fill="#16A34A" />
    <rect x="3" y="10" width="26" height="16" rx="3" fill="#B45309" />
    <rect x="3" y="12" width="26" height="14" rx="3" fill="#D97706" />
    <rect x="18" y="12" width="11" height="14" rx="2" fill="#F59E0B" />
    <path d="M18 17C16.8954 17 16 17.8954 16 19C16 20.1046 16.8954 21 18 21V17Z" fill="#78350F" />
    <circle cx="23" cy="19" r="2.5" fill="#FCD34D" />
    <circle cx="23" cy="19" r="1.5" fill="#FBBF24" />
  </svg>
);

const paymentMethods = [
  { icon: CardsLogo, label: 'Cards' },
  { icon: UpiLogo, label: 'UPI' },
  { icon: BankLogo, label: 'NetBanking' },
  { icon: WalletLogo, label: 'Wallets' },
];

export default function PaymentStep({
  userData,
  selectedPlans,
  backendOrder,
  onPaymentSuccess,
  onBack,
  isDemoMode,
  onDemoPayment
}: PaymentStepProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [enableAutoRenewal, setEnableAutoRenewal] = useState(false);

  // Show auto-renewal option only if at least one annual plan is selected
  const hasAnnualPlan = selectedPlans.some((p) => p.plan.id !== 'tax-notice-support');

  useEffect(() => {
    const existingScript = document.getElementById('razorpay-script');
    if (existingScript) {
      setRazorpayLoaded(true);
      return;
    }

    const script = document.createElement('script');
    script.id = 'razorpay-script';
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => setRazorpayLoaded(true);
    script.onerror = () => setError('Failed to load payment gateway');
    document.body.appendChild(script);
  }, []);

  // Calculate amounts (all prices inclusive of taxes)
  const calculateAmounts = () => {
    let baseAmount = 0;
    let extraGstinCount = 0;
    let extraGstinAmount = 0;

    selectedPlans.forEach((planData) => {
      // Add plan price (inclusive of taxes)
      baseAmount += planData.plan.price;

      // Check for extra GSTINs in combo plan (extra GSTINs cost the same as the plan price)
      if (planData.plan.id === 'gst-it-combo' && planData.details.comboGstins) {
        const extraCount = Math.max(0, planData.details.comboGstins.length - 1);
        extraGstinCount += extraCount;
        extraGstinAmount += extraCount * planData.plan.price; // Use plan price for extra GSTINs
      }
    });

    const subtotal = baseAmount + extraGstinAmount;
    const totalAmount = subtotal; // Prices are inclusive of taxes

    return {
      baseAmount,
      extraGstinCount,
      extraGstinAmount,
      subtotal,
      totalAmount,
    };
  };

  const amounts = calculateAmounts();

  const getPlanIcon = (planId: string) => {
    switch (planId) {
      case 'gst-notice-alerts':
        return <Building2 className="w-5 h-5" />;
      case 'income-tax-alerts':
        return <FileText className="w-5 h-5" />;
      case 'gst-it-combo':
        return <Sparkles className="w-5 h-5" />;
      case 'tax-notice-support':
        return <Zap className="w-5 h-5" />;
      default:
        return <Shield className="w-5 h-5" />;
    }
  };

  const getIconColors = (planId: string) => {
    switch (planId) {
      case 'gst-notice-alerts':
      case 'gst-it-combo':
        return { bg: 'bg-[#356C37]/10', text: 'text-[#356C37]' };
      case 'income-tax-alerts':
      case 'tax-notice-support':
        return { bg: 'bg-[#FFAC33]/10', text: 'text-[#FFAC33]' };
      default:
        return { bg: 'bg-[#356C37]/10', text: 'text-[#356C37]' };
    }
  };

  const handlePayment = useCallback(async () => {
    if (!razorpayLoaded || !window.Razorpay) {
      setError('Payment gateway is loading. Please wait.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const options = {
        key: backendOrder.razorpayKeyId,
        amount: amounts.totalAmount * 100, // in paise
        currency: 'INR',
        name: 'MyNotice Alert',
        description: `Payment for ${selectedPlans.length} service${selectedPlans.length > 1 ? 's' : ''}`,
        order_id: backendOrder.razorpayOrderId,
        prefill: {
          name: userData.fullName,
          email: userData.email,
          contact: userData.mobile,
        },
        theme: {
          color: '#356C37',
        },
        handler: async function (response: any) {
          try {
            // Verify payment with backend
            const verifyResponse = await paymentService.verifyPayment({
              razorpayOrderId: backendOrder.razorpayOrderId,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });

            // Create payment data
            const paymentData: PaymentData = {
              orderId: backendOrder.razorpayOrderId,
              paymentId: response.razorpay_payment_id,
              amount: amounts.baseAmount + amounts.extraGstinAmount,
              gstAmount: 0, // Prices are inclusive of taxes
              totalAmount: amounts.totalAmount,
              timestamp: new Date().toISOString(),
              invoiceNumber: verifyResponse.order.invoiceNumber,
              autoRenewal: enableAutoRenewal,
            };

            onPaymentSuccess(paymentData);
          } catch (verifyError: any) {
            setError(verifyError.message || 'Payment verification failed');
            setIsLoading(false);
          }
        },
        modal: {
          ondismiss: function () {
            setIsLoading(false);
          },
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (err: any) {
      setError(err.message || 'Failed to initiate payment');
      setIsLoading(false);
    }
  }, [razorpayLoaded, amounts, backendOrder, userData, selectedPlans, onPaymentSuccess, enableAutoRenewal]);

  const handleDemoPayment = () => {
    if (onDemoPayment) {
      onDemoPayment();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto"
    >
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left: Payment Form */}
        <div className="lg:col-span-3">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-[#356C37]/10 rounded-xl flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-[#356C37]" />
              </div>
              <div>
                <h3 className="font-bold text-[#1a1a1a]">Payment Details</h3>
                <p className="text-sm text-slate-500">Secure payment powered by Razorpay</p>
              </div>
            </div>

            {/* Payment Methods — informational only */}
            <div className="mb-6">
              <p className="text-xs text-slate-400 font-medium mb-2.5 uppercase tracking-wide">We accept</p>
              <div className="flex items-center gap-2 flex-wrap justify-center">
                {paymentMethods.map((method, i) => (
                  <div key={method.label} className="flex items-center gap-1.5">
                    <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-100 rounded-lg px-2.5 py-1.5">
                      <method.icon className="w-[36px] h-[36px]" />
                      <span className="text-xs text-slate-600 font-medium">{method.label}</span>
                    </div>
                    {i < paymentMethods.length - 1 && (
                      <span className="text-slate-200 text-sm select-none">·</span>
                    )}
                  </div>
                ))}
              </div>
            </div>



            {/* Payment Mode — only for annual plans */}
            {hasAnnualPlan && (
              <div className="mb-6 space-y-2">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
                  Payment Mode
                </p>

                {/* Pay Normally */}
                <button
                  type="button"
                  onClick={() => setEnableAutoRenewal(false)}
                  className={`w-full flex items-center gap-3 p-3.5 rounded-xl border-2 text-left transition-all ${!enableAutoRenewal
                    ? 'border-[#356C37] bg-[#356C37]/5'
                    : 'border-slate-200 hover:border-slate-300'
                    }`}
                >
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${!enableAutoRenewal ? 'border-[#356C37]' : 'border-slate-300'
                    }`}>
                    {!enableAutoRenewal && (
                      <div className="w-2.5 h-2.5 rounded-full bg-[#356C37]" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800">Pay Once</p>
                    <p className="text-xs text-slate-500 mt-0.5">Single payment, renew manually next year</p>
                  </div>
                </button>

                {/* Enable Auto-Renewal */}
                <button
                  type="button"
                  onClick={() => setEnableAutoRenewal(true)}
                  className={`w-full flex items-center gap-3 p-3.5 rounded-xl border-2 text-left transition-all ${enableAutoRenewal
                    ? 'border-[#356C37] bg-[#356C37]/5'
                    : 'border-slate-200 hover:border-slate-300'
                    }`}
                >
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${enableAutoRenewal ? 'border-[#356C37]' : 'border-slate-300'
                    }`}>
                    {enableAutoRenewal && (
                      <div className="w-2.5 h-2.5 rounded-full bg-[#356C37]" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-slate-800">Enable Auto-Renewal</p>
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#356C37] bg-[#356C37]/10 px-1.5 py-0.5 rounded-full">
                        <RefreshCw className="w-2.5 h-2.5" />
                        Recommended
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">Save payment method &amp; auto-renew yearly — cancel anytime</p>
                  </div>
                </button>
              </div>
            )}

            {/* Pay Button */}
            <button
              onClick={isDemoMode ? handleDemoPayment : handlePayment}
              disabled={isLoading || (!razorpayLoaded && !isDemoMode)}
              className="w-full bg-[#356C37] hover:bg-[#2d5c2f] text-white py-4 rounded-xl font-semibold transition-all duration-200 shadow-lg shadow-[#356C37]/20 disabled:opacity-50 disabled:shadow-none flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  Pay ₹{amounts.totalAmount.toLocaleString('en-IN')}
                  <ArrowLeft className="w-4 h-4 rotate-180" />
                </>
              )}
            </button>

            {/* Back Button */}
            <button
              onClick={onBack}
              disabled={isLoading}
              className="w-full mt-3 text-slate-600 hover:text-slate-900 font-medium py-3 rounded-xl hover:bg-slate-100 transition-colors flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Service Details
            </button>
            {/* Error */}
            {error && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-red-500" />
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            {/* Demo Mode Banner */}
            {isDemoMode && (
              <div className="mb-2 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                <p className="text-sm text-amber-800 font-medium">🧪 Demo Mode</p>
                <p className="text-xs text-amber-600 mt-1">
                  No actual payment will be charged. Click "Pay Now" to simulate a successful payment.
                </p>
              </div>
            )}

            {/* Secure Note */}
            <div className="flex items-center gap-2 p-4 bg-slate-50 rounded-xl">
              <Lock className="w-4 h-4 text-slate-400" />
              <p className="text-xs text-slate-500">
                Your payment details are encrypted and secure. We never store your card information.
              </p>
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            {/* Card Header */}
            <div className="px-5 py-4 border-b border-slate-100 bg-slate-50">
              <h3 className="font-bold text-base text-[#1a1a1a]">Order Summary</h3>
            </div>

            {/* Selected Plans */}
            <div className="px-5 py-4 space-y-3">
              {selectedPlans.map((planData) => {
                const colors = getIconColors(planData.plan.id);
                return (
                  <div key={planData.plan.id} className="flex items-center gap-3">
                    <div className={`w-9 h-9 ${colors.bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
                      <span className={colors.text}>
                        {getPlanIcon(planData.plan.id)}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-800 text-sm leading-tight truncate">{planData.plan.name}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{planData.plan.period}</p>
                      {/* Show GSTINs for combo plan */}
                      {planData.plan.id === 'gst-it-combo' && planData.details.comboGstins && (
                        <p className="text-xs text-slate-400 mt-0.5">
                          {planData.details.comboGstins.length} GSTIN{planData.details.comboGstins.length > 1 ? 's' : ''}
                        </p>
                      )}
                    </div>
                    <p className="font-semibold text-slate-800 text-sm flex-shrink-0">
                      ₹{planData.plan.price}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Breakdown Section */}
            <div className="border-t border-slate-100 px-5 py-3 space-y-2">
              {/* Extra GSTIN Charges */}
              {amounts.extraGstinCount > 0 && (
                <div className="flex justify-between items-center">
                  <span className="text-xs text-slate-500">
                    Extra GSTINs ({amounts.extraGstinCount} × ₹{selectedPlans.find(p => p.plan.id === 'gst-it-combo')?.plan.price})
                  </span>
                  <span className="text-xs font-medium text-slate-700">
                    ₹{amounts.extraGstinAmount}
                  </span>
                </div>
              )}

              {/* Tax Note */}
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400">Inclusive of all taxes</span>
              </div>
            </div>

            {/* Total Row */}
            <div className="mx-5 mb-5 mt-1 rounded-xl bg-[#356C37]/8 border border-[#356C37]/20 px-4 py-3 flex justify-between items-center" style={{ background: 'rgba(53,108,55,0.07)' }}>
              <span className="font-bold text-slate-800 text-sm">Total Amount</span>
              <span className="text-xl font-extrabold text-[#356C37]">
                ₹{amounts.totalAmount.toLocaleString('en-IN')}
              </span>
            </div>

            {/* Trust Badges */}
            <div className="border-t border-slate-100 px-5 py-4 space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-[#356C37]/10 flex items-center justify-center flex-shrink-0">
                  <Check className="w-3 h-3 text-[#356C37]" />
                </div>
                <span className="text-xs text-slate-500">Invoice will be generated after payment</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-[#356C37]/10 flex items-center justify-center flex-shrink-0">
                  <Check className="w-3 h-3 text-[#356C37]" />
                </div>
                <span className="text-xs text-slate-500">Data Security — 256-bit Encryption</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
