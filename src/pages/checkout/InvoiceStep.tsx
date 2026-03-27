import { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Download, Home, Copy, Printer, Shield, Sparkles, Mail, Bell, RefreshCw, ChevronRight, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import logo from '../../images/logo.png';
import type { UserData, Plan, PaymentData } from './Checkout';
import type { SelectedPlan } from '../../types/checkout';
import type { Subscription } from '../../services/subscription.service';
import * as subscriptionService from '../../services/subscription.service';
import { loadRazorpayScript } from '../../services/payment.service';
import { useAuth } from '../../contexts/AuthContext';

interface InvoiceStepProps {
  userData: UserData;
  selectedPlans: SelectedPlan[];
  paymentData: PaymentData;
  subscriptions?: Subscription[];
}

export default function InvoiceStep({
  userData,
  selectedPlans,
  paymentData,
  subscriptions = [],
}: InvoiceStepProps) {
  const invoiceRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { user } = useAuth();

  // Auto-renewal inline setup state
  const [arState, setArState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [arError, setArError] = useState<string | null>(null);
  const [showToast, setShowToast] = useState(false);
  // Guard against React StrictMode double-invoking the auto-trigger effect
  const autoTriggeredRef = useRef(false);
  // Tracks if a fault/error occurred so ondismiss doesn't overwrite the error state
  const faultFiredRef = useRef(false);

  // Annual subscriptions purchased in this order that don't yet have auto-renewal
  const annualSubs = subscriptions.filter(
    (s) => s.type !== 'tax_notice' && s.status === 'active' && !s.autoRenewal
  );

  const handleEnableAutoRenewal = async () => {
    if (annualSubs.length === 0) return;

    setArState('loading');
    setArError(null);

    try {
      // ── Fast path: user already has a saved payment method ──────────────────
      // Skip the Razorpay modal entirely and enable auto-renewal on ALL annual
      // subscriptions in this order using the existing token.
      const existingMethods = await subscriptionService.getPaymentMethods();
      if (existingMethods.length > 0) {
        console.log('[AutoRenewal] Existing payment method found — enabling without Razorpay modal');
        for (const sub of annualSubs) {
          await subscriptionService.enableAutoRenewalWithExisting(sub._id);
          console.log('[AutoRenewal] Enabled for subscription:', sub._id, sub.type);
        }
        setArState('done');
        return;
      }

      // ── First-time setup: open Razorpay for the first subscription ──────────
      const sub = annualSubs[0];
      console.log('[AutoRenewal] No existing method — initiating Razorpay setup for:', sub._id, sub.type);
      const orderData = await subscriptionService.initiateAutoRenewal(sub._id);
      console.log('[AutoRenewal] Order created:', {
        orderId: orderData.razorpayOrderId,
        customerId: orderData.razorpayCustomerId,
        amount: orderData.amount,
      });
      await loadRazorpayScript();

      // Razorpay calls window.alert() directly for "No appropriate payment method found".
      // The payment.error event does NOT fire for this case, so we intercept window.alert.
      // We also need to call rzp.close() after the fault so Razorpay restores body scroll
      // and removes its overlay — without this the page becomes unresponsive.
      // rzp is declared with let so the interceptor closure can reference it once assigned.
      let rzp: any = null;
      const originalAlert = window.alert.bind(window);
      faultFiredRef.current = false;
      window.alert = (message: string) => {
        console.warn('[AutoRenewal] Razorpay alert intercepted:', message);
        window.alert = originalAlert;
        faultFiredRef.current = true;
        const msg = String(message);
        // Translate Razorpay's generic error into something actionable for the user
        const userMsg = msg.toLowerCase().includes('payment method')
          ? 'Auto-renewal setup requires a card or UPI that supports recurring payments. You can try again later from Subscription Settings.'
          : msg;
        setArError(userMsg);
        setArState('error');
        // Defer close so we don't re-enter Razorpay's onfault handler synchronously
        setTimeout(() => {
          try { rzp?.close(); } catch { }
          // Safety net: restore body scroll in case Razorpay didn't clean up
          document.body.style.overflow = '';
          document.body.style.position = '';
        }, 0);
      };

      rzp = new window.Razorpay({
        key: orderData.razorpayKeyId,
        amount: orderData.amount,
        currency: orderData.currency,
        order_id: orderData.razorpayOrderId,
        customer_id: orderData.razorpayCustomerId,
        recurring: '1',
        name: 'MyNotice Alert',
        description: `Auto-Renewal Setup — ${subscriptionService.PLAN_LABELS[sub.type]}`,
        prefill: {
          name: user?.fullName ?? userData.fullName,
          email: user?.email ?? userData.email,
          contact: user?.mobile ?? userData.mobile,
        },
        theme: { color: '#356C37' },
        handler: async (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) => {
          window.alert = originalAlert;
          faultFiredRef.current = false;
          console.log('[AutoRenewal] Payment done, confirming:', response.razorpay_payment_id);
          try {
            // Confirm + save payment method for the first subscription
            await subscriptionService.confirmAutoRenewal(sub._id, {
              razorpayPaymentId: response.razorpay_payment_id,
              razorpayOrderId: response.razorpay_order_id,
              razorpaySignature: response.razorpay_signature,
            });
            console.log('[AutoRenewal] Confirmed for:', sub._id);

            // Enable remaining annual subs using the now-saved payment method token
            for (const remaining of annualSubs.slice(1)) {
              await subscriptionService.enableAutoRenewalWithExisting(remaining._id);
              console.log('[AutoRenewal] Enabled (existing) for:', remaining._id, remaining.type);
            }

            setArState('done');
          } catch (err) {
            console.error('[AutoRenewal] Confirm failed:', err);
            setArError('Setup failed. You can enable auto-renewal later from Subscription Settings.');
            setArState('error');
          }
        },
        modal: {
          ondismiss: () => {
            window.alert = originalAlert;
            console.log('[AutoRenewal] Modal dismissed, faultFired:', faultFiredRef.current);
            if (!faultFiredRef.current) {
              setArState('idle');
            }
            faultFiredRef.current = false;
          },
        },
      });

      rzp.on('payment.error', (err: any) => {
        window.alert = originalAlert;
        faultFiredRef.current = true;
        const msg = err?.error?.description || 'Payment failed. Please try again.';
        console.error('[AutoRenewal] payment.error event:', err);
        setArError(msg);
        setArState('error');
      });

      console.log('[AutoRenewal] Opening Razorpay modal...');
      rzp.open();
    } catch (err: any) {
      console.error('[AutoRenewal] Setup error:', err);
      setArError(err.message || 'Failed to start auto-renewal setup.');
      setArState('idle');
    }
  };

  // Auto-trigger when user selected auto-renewal on the payment page and subscriptions have loaded.
  // The ref guard prevents React StrictMode from double-invoking this (which would create two orders).
  useEffect(() => {
    if (paymentData.autoRenewal && annualSubs.length > 0 && !autoTriggeredRef.current) {
      autoTriggeredRef.current = true;
      handleEnableAutoRenewal();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [annualSubs.length]);

  // True if any of the purchased plans is an annual plan (auto-renewable)
  const hasAnnualPlan = selectedPlans.some(
    (p) => p.plan.id !== 'tax-notice-support'
  );


  // Calculate amounts (all prices inclusive of taxes)
  const calculateAmounts = () => {
    let baseAmount = 0;
    let extraGstinCount = 0;
    let extraGstinAmount = 0;

    selectedPlans.forEach((planData) => {
      baseAmount += planData.plan.price;

      if (planData.plan.id === 'gst-it-combo' && planData.details.comboGstins) {
        const extraCount = Math.max(0, planData.details.comboGstins.length - 1);
        extraGstinCount += extraCount;
        extraGstinAmount += extraCount * planData.plan.price; // Use plan price for extra GSTINs
      }
    });

    return {
      baseAmount,
      extraGstinCount,
      extraGstinAmount,
      subtotal: baseAmount + extraGstinAmount,
    };
  };

  const amounts = calculateAmounts();

  // GST Calculations (18%)
  const subtotal = paymentData.totalAmount / 1.18;
  const totalGst = paymentData.totalAmount - subtotal;
  const cgst = totalGst / 2;
  const sgst = totalGst / 2;

  // Get invoice from backend
  useEffect(() => {
    const fetchInvoice = async () => {
      try {
        // In a real scenario, we would fetch the invoice from the backend
        // const invoiceData = await paymentService.getInvoice(paymentData.orderId);
      } catch (error) {
        console.error('Failed to fetch invoice:', error);
      }
    };

    if (paymentData.orderId) {
      fetchInvoice();
    }
  }, [paymentData.orderId]);

  // Pre-calculate rows for the print template to avoid nested backtick confusion
  const printItemsHtml = selectedPlans.map(p => `
    <tr>
      <td>
        <div class="item-service">Service : ${p.plan.name}</div>
        <div class="item-detail">${p.plan.description}</div>
        ${p.details.comboGstins && p.details.comboGstins.length > 1 ? `<div class="item-detail">${p.details.comboGstins.length} GSTINs included</div>` : ''}
      </td>
      <td>1</td>
      <td>₹ ${p.plan.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
      <td>998312</td>
      <td>₹ ${p.plan.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
    </tr>
  `).join('');

  const extraGstinHtml = amounts.extraGstinAmount > 0 ? `
    <tr>
      <td>
        <div class="item-service">Extra GSTIN Access</div>
        <div class="item-detail">${amounts.extraGstinCount} Additional Registrations</div>
      </td>
      <td>${amounts.extraGstinCount}</td>
      <td>₹ ${(selectedPlans.find(planData => planData.plan.id === 'gst-it-combo')?.plan.price || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
      <td>998312</td>
      <td>₹ ${amounts.extraGstinAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
    </tr>
  ` : '';

  const handleDownload = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const invoiceHTML = `
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Invoice - MyNotice Alert</title>
    <link href="https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;600;700&display=swap" rel="stylesheet" />
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body { 
        font-family: "Open Sans", Arial, sans-serif; 
        background: #f0f0f0; 
        display: flex; 
        justify-content: center; 
        padding: 30px 10px;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      .page { background: #fff; width: 794px; padding: 36px 40px 30px; box-shadow: 0 2px 18px rgba(0, 0, 0, 0.13); }
      .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px; }
      .logo-icon { height: 52px; }
      .invoice-title { font-size: 28px; font-weight: 700; color: #356c37; letter-spacing: 1px; text-align: right; }
      .seller-meta { display: flex; justify-content: space-between; margin-bottom: 14px; align-items: center; }
      .seller-info { font-size: 12.5px; color: #333; line-height: 1.7; }
      .meta-table { font-size: 12.5px; color: #333; border-collapse: collapse; }
      .meta-table td { padding: 1px 6px 1px 0; vertical-align: top; }
      .meta-table td:first-child { color: #555; white-space: nowrap; padding-right: 10px; }
      .meta-table td:last-child { font-weight: 600; text-align: right; background-color: #f8fafc; }
      .section-header-row { display: flex; gap: 0; margin-bottom: 0; }
      .billed-ship-header { background: #356c37 !important; color: #fff !important; font-weight: 700; font-size: 12.5px; padding: 5px 14px; width: 50%; letter-spacing: 0.3px; }
      .billed-ship-body { display: flex; margin-bottom: 18px; border: 1px solid #e0e0e0; border-top: none; }
      .billed-col, .ship-col { width: 50%; padding: 10px 14px; font-size: 12.5px; color: #444; line-height: 2; }
      .billed-col { border-right: 1px solid #e0e0e0; }
      .items-table { width: 100%; border-collapse: collapse; margin-bottom: 0; font-size: 12.5px; }
      .items-table thead tr { background: #356c37 !important; color: #fff !important; }
      .items-table thead th { padding: 7px 10px; font-weight: 700; text-align: center; letter-spacing: 0.3px; color: #fff !important; }
      .items-table thead th:first-child { text-align: left; width: 52%; }
      .items-table tbody tr { border-bottom: 1px solid #e8e8e8; }
      .items-table tbody td { padding: 10px 10px; vertical-align: middle; color: #333; text-align: center; }
      .items-table tbody td:first-child { text-align: left; }
      .item-service { font-weight: 600; color: #333; line-height: 1.5; }
      .item-detail { color: #333; font-size: 11.5px; line-height: 1.5; }
      .totals-section { display: flex; justify-content: flex-end; margin-top: 0; border-top: 1px solid #e0e0e0; }
      .totals-table { width: 280px; border-collapse: collapse; font-size: 12.5px; }
      .totals-table tr td { padding: 5px 10px; color: #555; font-weight: 600; }
      .totals-table tr td:last-child { text-align: right; font-weight: 600; }
      .totals-table tr.total-row td { font-weight: 800; font-size: 16px; color: #222; padding-top: 8px; padding-bottom: 8px; }
      .thankyou-row { display: flex; justify-content: space-between; align-items: center; margin-top: 6px; padding: 4px 0 10px; }
      .thankyou-text { font-size: 14px; font-weight: 700; color: #356C37; }
      .total-amount-display { font-size: 30px; font-weight: 800; color: #222; display: flex; align-items: center; gap: 8px; }
      .total-label { font-size: 13px; font-weight: 700; color: #333; }
      .footer { background: #2e6b35 !important; color: #fff !important; text-align: center; padding: 10px 16px; font-size: 13px; font-weight: 600; margin-top: 12px; border-radius: 2px; }
      .detail-bill { font-weight: 700; color: #444; }
    </style>
  </head>
  <body>
    <div class="page">
      <div class="header">
        <div class="logo-wrap"><img src="${window.location.origin}${logo}" alt="logo" class="logo-icon" /></div>
        <div class="invoice-title">Invoice</div>
      </div>
      <div class="seller-meta">
        <div class="seller-info">
          <strong>Lexellence Business Consulting LLP</strong><br />
          Pune, India<br />Maharashtra<br />412308<br />
          GSTIN : 27AALFL0112B1ZZ
        </div>
        <table class="meta-table">
          <tr><td>Date:</td><td>${new Date(paymentData.timestamp).toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' })}</td></tr>
          <tr><td>Invoice number:</td><td>${paymentData.invoiceNumber || 'INV-' + paymentData.paymentId.slice(-8).toUpperCase()}</td></tr>
          <tr><td>Payment ID:</td><td>${paymentData.paymentId}</td></tr>
        </table>
      </div>
      <div class="section-header-row">
        <div class="billed-ship-header" style="border-right: 2px solid #fff">Billed to</div>
        <div class="billed-ship-header">Ship to (if different)</div>
      </div>
      <div class="billed-ship-body">
        <div class="billed-col">
          Client Name: <span class="detail-bill">${userData.fullName}</span><br />
          Phone: <span class="detail-bill">+91 ${userData.mobile}</span><br />
          PAN: <span class="detail-bill" style="text-transform:uppercase">${userData.pan}</span><br />
          GSTIN: <span class="detail-bill" style="text-transform:uppercase">${userData.gstin || '-'}</span><br />
          Email id: <span class="detail-bill">${userData.email}</span>
        </div>
        <div class="ship-col">
          Client Name: <span class="detail-bill">${userData.fullName}</span><br />
          Phone: <span class="detail-bill">+91 ${userData.mobile}</span><br />
          Email id: <span class="detail-bill">${userData.email}</span>
        </div>
      </div>
      <table class="items-table">
        <thead>
          <tr><th>Description</th><th>Qty</th><th>Unit cost</th><th>SAC</th><th>Amount</th></tr>
        </thead>
        <tbody style="background-color: #f8fafc;">
          ${printItemsHtml}
          ${extraGstinHtml}
        </tbody>
      </table>
      <div class="totals-section">
        <table class="totals-table">
          <tr><td>SUBTOTAL</td><td>₹ ${subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td></tr>
          <tr><td>DISCOUNT</td><td>₹ 0.00</td></tr>
          <tr><td>(TAX RATE)</td><td>18.00%</td></tr>
          <tr><td>CGST</td><td>₹ ${cgst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td></tr>
          <tr><td>SGST</td><td>₹ ${sgst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td></tr>
          <tr><td>IGST</td><td>₹ 0.00</td></tr>
        </table>
      </div>
      <div class="thankyou-row">
        <div class="thankyou-text">Thank you for your business!</div>
        <div class="total-amount-display"><span class="total-label">TOTAL</span><span>₹ ${paymentData.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span></div>
      </div>
      <p style="font-size: 11px; color: #777; margin-bottom: 12px">If you have any enquiries concerning this invoice, please contact us.</p>
      <div class="footer">
        <a href="mailto:info@mynoticetrack.com" style="color:#fff;text-decoration:none;">info@mynoticetrack.com</a>
        <span>&nbsp;|&nbsp;</span>
        <a href="https://www.mynoticetrack.com" target="_blank" rel="noopener noreferrer" style="color:#fff;text-decoration:none;">www.mynoticetrack.com</a>
      </div>
    </div>
  </body>
</html>
    `;

    printWindow.document.write(invoiceHTML);
    printWindow.document.close();
    printWindow.print();
  };

  const handleShare = async () => {
    const text = `I've successfully subscribed to ${selectedPlans.length} service${selectedPlans.length > 1 ? 's' : ''} for ₹${paymentData.totalAmount}. - ${window.location.origin}`;
    await navigator.clipboard.writeText(text);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  };



  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto"
    >
      {/* Success Animation */}
      <div className="text-center mb-8">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15 }}
          className="w-20 h-20 bg-[#356C37] rounded-full flex items-center justify-center mx-auto mb-4 shadow-xl shadow-[#356C37]/30"
        >
          <Check className="w-10 h-10 text-white" />
        </motion.div>
        <h2 className="text-2xl font-bold text-[#1a1a1a] mb-1">Payment Successful!</h2>
        <p className="text-slate-500">Thank you for subscribing to MyNotice Alert</p>
      </div>

      {/* Invoice Card */}
      <div
        ref={invoiceRef}
        className="bg-white mb-8 max-w-4xl mx-auto rounded-xl p-4 sm:p-10 font-['Open_Sans',sans-serif] text-[#333]"
      >
        {/* HEADER */}
        <div className="flex flex-col sm:flex-row justify-between items-center sm:items-start mb-8 gap-4 text-center sm:text-left">
          <img src={logo} alt="MyNotice Logo" className="h-12 sm:h-14 w-auto object-contain" />
          <div className="text-2xl sm:text-3xl font-bold text-[#356c37] tracking-tight">Invoice</div>
        </div>

        {/* SELLER + META */}
        <div className="flex flex-col sm:flex-row justify-between mb-6 gap-6 items-start sm:items-center">
          <div className="text-xs leading-relaxed">
            <strong className="text-sm">Lexellence Business Consulting LLP</strong><br />
            Pune, India<br />
            Maharashtra<br />
            412308<br />
            GSTIN : 27AALFL0112B1ZZ
          </div>
          <div className="w-full sm:w-auto overflow-x-auto">
            <table className="text-xs w-full sm:w-auto">
              <tbody>
                <tr>
                  <td className="pr-4 py-1 text-[#555]">Date:</td>
                  <td className="font-semibold text-right bg-slate-50 px-2 py-1">{new Date(paymentData.timestamp).toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' })}</td>
                </tr>
                <tr>
                  <td className="pr-4 py-1 text-[#555]">Invoice number:</td>
                  <td className="font-semibold text-right bg-slate-50 px-2 py-1">{paymentData.invoiceNumber || `INV-${paymentData.paymentId.slice(-8).toUpperCase()}`}</td>
                </tr>
                <tr>
                  <td className="pr-4 py-1 text-[#555]">Payment ID:</td>
                  <td className="font-semibold text-right bg-slate-50 px-2 py-1 truncate max-w-[150px]">{paymentData.paymentId || "-"}</td>
                </tr>
                <tr>
                  <td className="pr-4 py-1 text-[#555]">Status:</td>
                  <td className="font-semibold text-right">
                    <span className="text-green-700 bg-green-50 px-2 py-1 rounded">Completed</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* BILLED TO / SHIP TO HEADERS */}
        <div className="flex">
          <div className="bg-[#356c37] text-white font-bold text-xs p-2 w-full tracking-wide rounded-t-sm">Billed to</div>
        </div>

        {/* BILLED TO BODY */}
        <div className="flex mb-6 border border-[#e0e0e0] border-t-0 rounded-b-sm">
          <div className="w-full p-4 text-xs leading-loose">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1">
              <div><span className="font-semibold">Client Name:</span> {userData.fullName || "-"}</div>
              <div><span className="font-semibold">Phone:</span> +91 {userData.mobile || "-"}</div>
              <div><span className="font-semibold">Email id:</span> {userData.email || "-"}</div>
              <div><span className="font-semibold">PAN:</span> <span className="uppercase">{userData.pan || "-"}</span></div>
              {userData.gstin && (
                <div className="sm:col-span-2">
                  <span className="font-semibold">GSTIN:</span> <span className="uppercase">{userData.gstin}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ITEMS TABLE */}
        <div className="overflow-x-auto -mx-4 sm:mx-0 border sm:border-0 border-slate-100">
          <table className="w-full border-collapse mb-0 text-xs min-w-[550px]">
            <thead>
              <tr className="bg-[#356c37] text-white">
                <th className="p-3 font-bold text-left tracking-wide">Description</th>
                <th className="p-3 font-bold text-center tracking-wide">Qty</th>
                <th className="p-3 font-bold text-center tracking-wide">Unit cost</th>
                <th className="p-3 font-bold text-center tracking-wide">SAC</th>
                <th className="p-3 font-bold text-right tracking-wide">Amount</th>
              </tr>
            </thead>
            <tbody>
              {selectedPlans.map((planData) => (
                <tr key={planData.plan.id} className="border-b border-[#e8e8e8]">
                  <td className="p-3 text-left">
                    <div className="font-semibold text-slate-800">{`Service : ${planData.plan.name}`}</div>
                    <div className="text-[#555] mt-0.5">{planData.plan.description}</div>
                    {planData.details.comboGstins && planData.details.comboGstins.length > 1 && (
                      <div className="text-[#356c37] font-medium mt-1">
                        {planData.details.comboGstins.length} GSTINs included
                      </div>
                    )}
                  </td>
                  <td className="p-3 text-center">1</td>
                  <td className="p-3 text-center">₹ {planData.plan.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                  <td className="p-3 text-center">998312</td>
                  <td className="p-3 text-right font-medium">₹ {planData.plan.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                </tr>
              ))}
              {amounts.extraGstinAmount > 0 && (
                <tr className="border-b border-[#e8e8e8]">
                  <td className="p-3 text-left">
                    <div className="font-semibold text-amber-700">Extra GSTIN Charges</div>
                    <div className="text-amber-600 mt-0.5">{`${amounts.extraGstinCount} × ₹${selectedPlans.find(planData => planData.plan.id === 'gst-it-combo')?.plan.price.toLocaleString('en-IN')}`}</div>
                  </td>
                  <td className="p-3 text-center">{amounts.extraGstinCount || "-"}</td>
                  <td className="p-3 text-center">₹ {selectedPlans.find(planData => planData.plan.id === 'gst-it-combo')?.plan.price?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                  <td className="p-3 text-center">998312</td>
                  <td className="p-3 text-right font-medium">₹ {amounts.extraGstinAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* THANK YOU + TOTAL */}
        <div className="flex flex-col sm:flex-row justify-between items-center my-6 py-6 gap-4">
          <div className="text-sm font-bold text-[#356c37]">Thank you for your business!</div>
          <div className="flex flex-col items-center sm:items-end gap-1">
            <span className="text-[10px] font-bold text-[#777] tracking-widest uppercase">Total Amount</span>
            <div className="flex items-baseline gap-2">
              <span className="text-sm font-bold text-[#333]">₹</span>
              <span className="text-3xl sm:text-4xl font-black text-[#222] tracking-tight">
                {paymentData.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </div>

        <p className="text-[10px] sm:text-[11px] text-[#777] mb-6 text-center sm:text-left leading-relaxed max-w-md">
          This is a computer generated invoice. If you have any enquiries concerning this invoice, please contact us at info@mynoticetrack.com
        </p>

        {/* FOOTER */}
        <div className="bg-[#2e6b35] text-white text-center p-3 sm:p-4 text-xs sm:text-sm font-semibold tracking-wide rounded-lg flex flex-col sm:flex-row justify-center gap-2 sm:gap-6 shadow-md shadow-[#2e6b35]/20">
          <a href="mailto:info@mynoticetrack.com" className="hover:text-white/80 transition-colors">info@mynoticetrack.com</a>
          <span className="hidden sm:inline opacity-40">|</span>
          <a href="https://www.mynoticetrack.com" target="_blank" rel="noopener noreferrer" className="hover:text-white/80 transition-colors">www.mynoticetrack.com</a>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-4 gap-3 mb-8">
        {[
          { icon: Printer, label: 'Print', onClick: handleDownload },
          { icon: Download, label: 'Save', onClick: handleDownload },
          { icon: Copy, label: 'Copy', onClick: handleShare },
          { icon: Home, label: 'Home', href: '/', primary: true },
        ].map((action, i) => (
          action.href ? (
            <a
              key={i}
              href={action.href}
              className="flex flex-col items-center justify-center gap-1.5 p-3 bg-[#356C37] hover:bg-[#2d5c2f] text-white rounded-xl font-medium text-sm transition-colors shadow-lg shadow-[#356C37]/20"
            >
              <action.icon className="w-5 h-5" />
              {action.label}
            </a>
          ) : (
            <button
              key={i}
              onClick={action.onClick}
              className="flex flex-col items-center justify-center gap-1.5 p-3 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 rounded-xl text-slate-700 font-medium text-sm transition-colors"
            >
              <action.icon className="w-5 h-5" />
              {action.label}
            </button>
          )
        ))}
      </div>

      {/* Next Steps */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5">
        <h3 className="font-semibold text-[#1a1a1a] mb-4 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#356C37]" />
          What's Next?
        </h3>
        <div className="space-y-3">
          {[
            { icon: Mail, title: 'Welcome Email', desc: 'Check your inbox for invoice details', color: 'bg-blue-500' },
            { icon: Shield, title: 'Monitoring Active', desc: `Now monitoring PAN: ${userData.pan}`, color: 'bg-[#356C37]' },
            { icon: Bell, title: 'Email Alerts', desc: `Tax notice alerts will be sent to ${userData.email}`, color: 'bg-green-500' },
          ].map((item, i) => (
            <div key={i} className="flex items-start gap-3">
              <div className={`w-9 h-9 ${item.color} rounded-lg flex items-center justify-center flex-shrink-0`}>
                <item.icon className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="font-medium text-slate-900 text-sm">{item.title}</p>
                <p className="text-xs text-slate-500">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Auto-Renewal — only for annual plans */}
      {hasAnnualPlan && annualSubs.length > 0 && arState !== 'done' && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="relative overflow-hidden bg-gradient-to-br from-[#1a3a1b] to-[#2d5c2f] rounded-2xl p-5 text-white mt-5"
        >
          {/* Decorative circles */}
          <div className="absolute -top-8 -right-8 w-32 h-32 bg-white/5 rounded-full" />
          <div className="absolute -bottom-6 -left-6 w-24 h-24 bg-white/5 rounded-full" />

          <div className="relative">
            <div className="flex items-start gap-3 mb-3">
              <div className="w-10 h-10 bg-white/15 rounded-xl flex items-center justify-center flex-shrink-0">
                <RefreshCw className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-base leading-tight">Never Miss a Renewal</h3>
                <p className="text-white/70 text-xs mt-0.5">
                  Enable auto-renewal and we'll take care of your subscription every year
                </p>
              </div>
            </div>

            <div className="grid  md:grid-cols-3 gap-2 mb-4">
              {['Set up once', 'Auto-charged yearly', 'Cancel anytime'].map((f) => (
                <div key={f} className="flex items-center gap-1.5">
                  <div className="w-4 h-4 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                    <Check className="w-2.5 h-2.5 text-white" />
                  </div>
                  <span className="text-xs text-white/80">{f}</span>
                </div>
              ))}
            </div>

            {/* Error message */}
            {arError && (
              <div className="flex items-start gap-2 mb-3 p-3 bg-red-500/20 rounded-xl">
                <AlertCircle className="w-4 h-4 text-red-300 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-red-200">{arError}</p>
              </div>
            )}

            <div className="flex items-center gap-3">
              <button
                onClick={annualSubs.length > 0 ? handleEnableAutoRenewal : () => navigate('/dashboard/subscriptions')}
                disabled={arState === 'loading'}
                className="flex-1 flex items-center justify-center gap-2 bg-white text-[#356C37] font-semibold text-sm py-2.5 rounded-xl hover:bg-white/90 disabled:opacity-60 transition-colors"
              >
                {arState === 'loading' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Setting up…
                  </>
                ) : (
                  <>
                    Enable Auto-Renewal
                    <ChevronRight className="w-4 h-4" />
                  </>
                )}
              </button>
              <button
                onClick={() => navigate('/')}
                disabled={arState === 'loading'}
                className="text-white/60 text-xs hover:text-white/90 transition-colors whitespace-nowrap"
              >
                Skip for now
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Auto-Renewal success confirmation */}
      {arState === 'done' && (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex items-center gap-4 bg-green-50 border border-green-100 rounded-2xl p-5"
        >
          <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <CheckCircle2 className="w-5 h-5 text-green-600" />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-green-800">Auto-Renewal Enabled!</p>
            <p className="text-xs text-green-600 mt-0.5">
              Your subscription will renew automatically each year.
            </p>
          </div>
          <button
            onClick={() => navigate('/')}
            className="text-sm font-medium text-[#356C37] hover:underline"
          >
            Go Home
          </button>
        </motion.div>
      )}

      {/* Toast Notification */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="fixed top-8 left-1/2 -translate-x-1/2 z-[100] bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-white/10"
          >
            <div className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center">
              <Check className="w-3.5 h-3.5 text-green-500" />
            </div>
            <span className="text-sm font-bold tracking-tight">Copied successfully!</span>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
