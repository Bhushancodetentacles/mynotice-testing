import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Check,
  ArrowRight,
  ArrowLeft,
  Shield,
  Building2,
  FileText,
  Sparkles,
  Zap,
  Lock,
  HelpCircle,
  Info,
  AlertCircle,
  Plus,
  CheckCircle2,
} from "lucide-react";

import type { Plan } from "./Checkout";

interface PlanSelectionStepProps {
  plans: Plan[];
  selectedPlans: Plan[];
  initialTermsAccepted: boolean;
  onSelect: (plans: Plan[], termsAccepted: boolean) => void;
  onBack: () => void;
}

const REGULAR_PLAN_IDS = ['gst-notice-alerts', 'income-tax-alerts', 'gst-it-combo'];
const TAX_NOTICE_ID = 'tax-notice-support';

export default function PlanSelectionStep({
  plans,
  selectedPlans,
  initialTermsAccepted,
  onSelect,
  onBack,
}: PlanSelectionStepProps) {
  const [selected, setSelected] = useState<Plan[]>(selectedPlans || []);
  const [acceptedTerms, setAcceptedTerms] = useState(initialTermsAccepted);
  const [showTermsError, setShowTermsError] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (selectedPlans) setSelected(selectedPlans);
  }, [selectedPlans]);

  const regularPlans = plans.filter(p => REGULAR_PLAN_IDS.includes(p.id));
  const taxNoticePlan = plans.find(p => p.id === TAX_NOTICE_ID);

  const isPlanSelected = (planId: string) => selected.some(p => p.id === planId);
  const selectedRegularPlan = selected.find(p => REGULAR_PLAN_IDS.includes(p.id));
  const isTaxNoticeSelected = isPlanSelected(TAX_NOTICE_ID);

  const handleRegularPlanSelect = (plan: Plan) => {
    setError(null);
    setSelected(prev => {
      const withoutRegular = prev.filter(p => !REGULAR_PLAN_IDS.includes(p.id));
      if (selectedRegularPlan?.id === plan.id) return withoutRegular;
      return [...withoutRegular, plan];
    });
    setShowTermsError(false);
  };

  const handleTaxNoticeToggle = () => {
    setError(null);
    setSelected(prev => {
      if (isTaxNoticeSelected) return prev.filter(p => p.id !== TAX_NOTICE_ID);
      if (taxNoticePlan) return [...prev, taxNoticePlan];
      return prev;
    });
    setShowTermsError(false);
  };

  const handleContinue = () => {
    if (selected.length === 0) {
      setError('Please select at least one plan to continue');
      return;
    }
    if (!acceptedTerms) {
      setShowTermsError(true);
      return;
    }
    onSelect(selected, acceptedTerms);
  };

  const calculateTotal = () => selected.reduce((sum, plan) => sum + plan.price, 0);

  const getDiscount = (plan: Plan) =>
    Math.round(((plan.originalPrice - plan.price) / plan.originalPrice) * 100);

  const getPlanIcon = (planId: string) => {
    switch (planId) {
      case "gst-notice-alerts": return <Building2 className="w-5 h-5" />;
      case "income-tax-alerts": return <FileText className="w-5 h-5" />;
      case "gst-it-combo": return <Sparkles className="w-5 h-5" />;
      case "tax-notice-support": return <Zap className="w-6 h-6" />;
      default: return <Shield className="w-5 h-5" />;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-5xl"
    >
      {/* How to Proceed — two-step guide */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-8">
        {/* Card header */}
        <div className="px-5 py-3 bg-slate-50 border-b border-slate-100 flex items-center gap-2">
          <div className="w-1.5 h-1.5 bg-[#356C37] rounded-full" />
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
            How to proceed
          </span>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
          {/* Step 1 */}
          <div className="flex items-center gap-4 px-5 py-4">
            <div className="w-11 h-11 bg-[#356C37] rounded-xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0 shadow-sm shadow-[#356C37]/20">
              1
            </div>
            <div>
              <p className="font-semibold text-slate-900 text-sm leading-snug">
                Pick an Annual Plan
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                Choose one — GST, Income Tax, or Combo
              </p>
            </div>
          </div>

          {/* Step 2 (Optional) */}
          <div className="flex items-center gap-4 px-5 py-4">
            <div className="w-11 h-11 bg-amber-50 rounded-xl flex items-center justify-center text-amber-500 font-bold text-xl flex-shrink-0 border border-dashed border-amber-300">
              +
            </div>
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <p className="font-semibold text-slate-900 text-sm leading-snug">
                  Tax Notice Support
                </p>
                <span className="px-2 py-0.5 bg-amber-50 border border-amber-200 text-amber-600 text-xs font-medium rounded-full">
                  Optional
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Add if you've already received a notice
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Section 1: Annual Plans ── */}
      <div className="mb-10">
        <div className="flex items-center gap-3 mb-5">
          <h3 className="text-xl font-bold text-slate-900">Annual Protection Plans</h3>
          <span className="px-3 py-1 bg-[#356C37]/10 text-[#356C37] text-xs font-semibold rounded-full border border-[#356C37]/20">
            Choose One
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {regularPlans.map((plan, index) => {
            const isSelected = isPlanSelected(plan.id);
            const discount = getDiscount(plan);
            const isPopular = plan.id === "gst-it-combo";
            const isIncomeTax = plan.id === "income-tax-alerts";

            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => handleRegularPlanSelect(plan)}
                className={`
                  relative bg-white rounded-2xl cursor-pointer overflow-hidden flex flex-col
                  transition-all duration-300
                  ${isSelected
                    ? "ring-2 ring-[#356C37] shadow-xl shadow-[#356C37]/10 scale-[1.02]"
                    : "shadow-md hover:shadow-xl hover:-translate-y-0.5 border border-slate-100"
                  }
                `}
              >
                {/* Popular Banner */}
                {isPopular && (
                  <div className="bg-gradient-to-r from-[#356C37] to-[#4a8f4c] text-white text-center py-2.5 text-xs font-bold tracking-widest uppercase">
                    ★ Most Popular
                  </div>
                )}

                <div className="p-6 flex flex-col flex-1">
                  {/* Top: Discount badge + Selection circle */}
                  <div className="flex items-start justify-between mb-5">
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${isIncomeTax ? "bg-amber-100 text-amber-700" : "bg-green-100 text-green-700"
                      }`}>
                      SAVE {discount}%
                    </span>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${isSelected ? "border-[#356C37] bg-[#356C37]" : "border-slate-300 bg-white"
                      }`}>
                      {isSelected && <Check className="w-3.5 h-3.5 text-white" />}
                    </div>
                  </div>

                  {/* Icon */}
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 ${isIncomeTax ? "bg-amber-50 text-amber-600" : "bg-[#356C37]/10 text-[#356C37]"
                    }`}>
                    {getPlanIcon(plan.id)}
                  </div>

                  {/* Name & description */}
                  <h3 className="text-lg font-bold text-slate-900 mb-1">{plan.name}</h3>
                  <p className="text-sm text-slate-500 mb-5 leading-relaxed">{plan.description}</p>

                  {/* Pricing */}
                  <div className="mb-5">
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-extrabold text-slate-900">₹{plan.price}</span>
                      <span className="text-lg text-slate-600">
                        /{plan.period.includes('/') ? plan.period.split(' / ')[0] : plan.period}
                      </span>                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-sm text-slate-400 line-through">₹{plan.originalPrice}</span>
                      <span className={`text-xs font-bold ${isIncomeTax ? "text-amber-600" : "text-[#356C37]"}`}>
                        Save ₹{plan.originalPrice - plan.price}
                      </span>
                    </div>

                  </div>
                  {/* PAN/GSTIN Badges */}
                  {(plan.period.includes('PAN') || plan.period.includes('GSTIN')) && (
                    <div className="flex flex-wrap gap-2 mb-3">
                      {plan.period.includes('PAN') && (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-yellow-50 text-yellow-700 border border-yellow-200">
                          per PAN
                        </span>
                      )}
                      {plan.period.includes('GSTIN') && (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-green-50 text-green-700 border border-green-200">
                          per GSTIN
                        </span>
                      )}
                    </div>
                  )}

                  <div className="border-t border-slate-100 mb-4" />

                  {/* Features */}
                  <div className="flex-1 mb-5">
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                      What's Included
                    </p>
                    <ul className="space-y-2.5">
                      {plan.features.map((feature, fi) => (
                        <li key={fi} className="flex items-start gap-2">
                          <div className={`w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${isIncomeTax ? "bg-amber-100" : "bg-green-100"
                            }`}>
                            <Check className={`w-2.5 h-2.5 ${isIncomeTax ? "text-amber-600" : "text-green-600"}`} />
                          </div>
                          <span className="text-sm text-slate-600 leading-snug">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* CTA pill */}
                  <div className={`w-full py-2.5 rounded-xl text-sm font-semibold text-center transition-all duration-200 ${isSelected
                    ? "bg-[#356C37] text-white"
                    : "bg-slate-50 text-slate-500 border border-slate-200 group-hover:border-[#356C37]/30"
                    }`}>
                    {isSelected ? "✓ Selected" : "Select Plan"}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* ── Divider: Already Have a Notice? ── */}
      {taxNoticePlan && (
        <div className="flex items-center gap-4 mb-8">
          <div className="flex-1 h-px bg-gradient-to-r from-transparent via-amber-200 to-amber-300" />
          <div className="flex items-center gap-2 px-4 py-2 bg-amber-50 border border-amber-200 rounded-full flex-shrink-0">
            <AlertCircle className="w-4 h-4 text-amber-600" />
            <span className="text-sm font-semibold text-amber-700">Already Received a Tax Notice?</span>
          </div>
          <div className="flex-1 h-px bg-gradient-to-l from-transparent via-amber-200 to-amber-300" />
        </div>
      )}

      {/* ── Section 2: Tax Notice Support — Premium Card ── */}
      {taxNoticePlan && (
        <div className="mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            onClick={handleTaxNoticeToggle}
            className={`
              relative overflow-hidden rounded-2xl cursor-pointer border border-transparent
              transition-all duration-300
              ${isTaxNoticeSelected
                ? "ring-2 ring-amber-400 shadow-2xl shadow-amber-100/60"
                : "shadow-lg hover:shadow-xl border border-amber-100"
              }
            `}
          >
            {/* Gradient background */}
            <div className="absolute inset-0 bg-white" />

            {/* Decorative blobs */}
            <div className="absolute top-0 right-0 w-72 h-72 bg-amber-200/20 rounded-full -translate-y-36 translate-x-36 pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-56 h-56 bg-orange-200/20 rounded-full translate-y-28 -translate-x-28 pointer-events-none" />

            {/* Top banner when selected */}
            {isTaxNoticeSelected && (
              <div className="relative z-10 bg-[#356C37] text-white text-center py-2.5 text-xs font-bold tracking-widest uppercase flex items-center justify-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Added to Your Order
              </div>
            )}

            <div className="relative p-6 md:p-8">
              <div className="flex flex-col lg:flex-row gap-6 lg:gap-10">

                {/* LEFT: Details */}
                <div className="flex-1">
                  {/* Badges */}
                  <div className="flex flex-wrap items-center gap-2 mb-4">
                    <span className="px-3 py-1 bg-amber-500 text-white text-xs font-bold rounded-full uppercase tracking-wide">
                      Expert Consultation
                    </span>
                    <span className="px-3 py-1 bg-white/80 border border-amber-200 text-amber-700 text-xs font-semibold rounded-full">
                      Optional Add-on
                    </span>
                  </div>

                  {/* Icon + Title */}
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 bg-amber-100 rounded-2xl flex items-center justify-center text-amber-600 flex-shrink-0">
                      {getPlanIcon(taxNoticePlan.id)}
                    </div>
                    <h3 className="text-2xl font-bold text-slate-900">{taxNoticePlan.name}</h3>
                  </div>
                  <p className="text-slate-600 mb-5 leading-relaxed pl-15">
                    {taxNoticePlan.description}
                  </p>

                  {/* Features grid */}
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-5">
                    {taxNoticePlan.features.map((feature, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 bg-white/60 rounded-xl px-3 py-2.5 border border-amber-100"
                      >
                        <div className="w-4 h-4 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Check className="w-2.5 h-2.5 text-amber-600" />
                        </div>
                        <span className="text-xs text-slate-700 leading-snug">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Note */}
                  {taxNoticePlan.note && (
                    <div className="flex items-start gap-2.5 p-3.5 bg-amber-100/60 border border-amber-200 rounded-xl">
                      <Info className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-amber-800 leading-relaxed">
                        <span className="font-semibold">Note: </span>
                        {taxNoticePlan.note}
                      </p>
                    </div>
                  )}
                </div>

                {/* RIGHT: Pricing box */}
                <div className="lg:w-60 flex-shrink-0">
                  <div className="bg-white/85 backdrop-blur-sm rounded-2xl p-6 border border-amber-100 shadow-sm flex flex-col items-center text-center h-full justify-center">
                    {/* Savings badge */}
                    <span className="px-3 py-1 bg-amber-100 text-amber-700 text-xs font-bold rounded-full mb-4">
                      50% OFF
                    </span>

                    {/* Price */}
                    <div className="mb-0.5 flex flex-col items-center">
                      <span className="text-5xl font-extrabold text-slate-900">
                        ₹{taxNoticePlan.price}
                      </span>
                      <span className="text-lg text-slate-600">
                        /{taxNoticePlan.period.includes('/') ? taxNoticePlan.period.split(' / ')[0] : taxNoticePlan.period}
                      </span>
                    </div>
                    {/* <span className="text-slate-500 text-sm mb-1">/{taxNoticePlan.period}</span> */}
                    <span className="text-sm text-slate-400 line-through mb-0.5">
                      ₹{taxNoticePlan.originalPrice}
                    </span>

                    {/* PAN/GSTIN Badges */}
                    {(taxNoticePlan.period.includes('PAN') || taxNoticePlan.period.includes('GSTIN')) && (
                      <div className="flex flex-wrap gap-2 mb-3">
                        {taxNoticePlan.period.includes('PAN') && (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-yellow-50 text-yellow-700 border border-yellow-200">
                            per PAN
                          </span>
                        )}
                        {taxNoticePlan.period.includes('GSTIN') && (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-green-50 text-green-700 border border-green-200">
                            per GSTIN
                          </span>
                        )}
                      </div>
                    )}

                    <p className="text-xs text-slate-400 mb-6">Inclusive of all taxes</p>

                    {/* Toggle button */}
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); handleTaxNoticeToggle(); }}
                      className={`w-full py-3 rounded-xl font-semibold text-sm transition-all duration-300 flex items-center justify-center gap-2 ${isTaxNoticeSelected
                        ? "bg-amber-500 text-white shadow-lg shadow-amber-200 hover:bg-amber-600"
                        : "bg-amber-50 border-2 border-amber-300 text-amber-700 hover:bg-amber-100"
                        }`}
                    >
                      {isTaxNoticeSelected ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          Added to Order
                        </>
                      ) : (
                        <>
                          <Plus className="w-4 h-4" />
                          Add This Service
                        </>
                      )}
                    </button>
                  </div>
                </div>

              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Error */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        </motion.div>
      )}

      {/* ── Selected Plans Summary ── */}
      {selected.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#356C37]/5 border border-[#356C37]/20 rounded-2xl p-5 mb-6"
        >
          <h4 className="font-semibold text-[#356C37] mb-3 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            Your Order ({selected.length} {selected.length === 1 ? "plan" : "plans"})
          </h4>
          <div className="space-y-2">
            {selected.map((plan) => (
              <div key={plan.id} className="flex justify-between items-center">
                <span className="text-slate-700 text-sm">{plan.name}</span>
                <span className="font-semibold text-slate-900 text-sm">₹{plan.price}</span>
              </div>
            ))}
            <div className="border-t border-[#356C37]/20 pt-2.5 mt-2">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-[#356C37]">Total</span>
                <span className="font-bold text-xl text-[#356C37]">₹{calculateTotal()}</span>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* ── Terms ── */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 mb-6">
        <label className="flex items-start gap-3 cursor-pointer">
          <div className="relative flex items-center mt-0.5 flex-shrink-0">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => {
                setAcceptedTerms(e.target.checked);
                if (e.target.checked) setShowTermsError(false);
              }}
              className="sr-only peer"
            />
            <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all duration-200 ${acceptedTerms ? "bg-[#356C37] border-[#356C37]" : "bg-white border-slate-300"
              }`}>
              {acceptedTerms && <Check className="w-3 h-3 text-white" />}
            </div>
          </div>
          <div className="flex-1">
            <span className="text-sm text-slate-600">
              I agree to the{" "}
              <a
                href="/terms-of-service"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#356C37] hover:underline font-medium"
                onClick={(e) => e.stopPropagation()}
              >
                Terms of Service
              </a>{" "}
              and{" "}
              <a
                href="/privacy-policy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#356C37] hover:underline font-medium"
                onClick={(e) => e.stopPropagation()}
              >
                Privacy Policy
              </a>
            </span>
            {showTermsError && (
              <motion.p
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-sm text-red-500 mt-2 flex items-center gap-1.5"
              >
                <AlertCircle className="w-3.5 h-3.5" />
                Please accept the terms to continue
              </motion.p>
            )}
          </div>
        </label>
      </div>

      {/* ── Action Buttons ── */}
      <div className="flex flex-col-reverse sm:flex-row items-center justify-center gap-3">
        <button
          onClick={onBack}
          className="flex items-center justify-center px-6 py-3.5 text-slate-600 hover:text-slate-900 font-medium transition-colors rounded-xl hover:bg-slate-100"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </button>

        <motion.button
          onClick={handleContinue}
          disabled={selected.length === 0}
          whileHover={selected.length > 0 ? { scale: 1.02 } : {}}
          whileTap={selected.length > 0 ? { scale: 0.98 } : {}}
          className={`
            flex items-center justify-center px-8 py-3.5 rounded-xl font-semibold transition-all duration-200
            ${selected.length > 0
              ? "bg-[#356C37] hover:bg-[#2d5c2f] text-white shadow-lg shadow-[#356C37]/20"
              : "bg-slate-200 text-slate-400 cursor-not-allowed"
            }
          `}
        >
          Continue to Service Details
          <ArrowRight className="w-4 h-4 ml-2" />
        </motion.button>
      </div>

      {/* Trust Badges */}
      <div className="mt-10 pt-8 border-t border-slate-200">
        <div className="flex flex-wrap items-center justify-center gap-6">
          {[
            { icon: Lock, title: "Secure SSL" },
            { icon: Shield, title: "Privacy" },
            { icon: Check, title: "Instant Setup" },
            { icon: HelpCircle, title: "24/7 Support" },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-2 text-sm text-slate-500">
              <item.icon className="w-4 h-4 text-[#356C37]" />
              <span>{item.title}</span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
