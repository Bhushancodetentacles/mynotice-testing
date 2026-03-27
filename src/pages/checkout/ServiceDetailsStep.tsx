import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  ArrowLeft,
  Building2,
  FileText,
  Sparkles,
  Zap,
  Plus,
  X,
  Upload,
  Check,
  AlertCircle,
  Loader2,
  View,
  Eye,
} from 'lucide-react';
import type { Plan, UserData } from './Checkout';
import type { ServiceDetails, SelectedPlan } from '../../types/checkout';
import { PLAN_IDS } from '../../types/checkout';
import * as uploadService from '../../services/upload.service';
import config from '../../config/env.config';

const BACKEND_ORIGIN = config.apiUrl.replace(/\/api$/, '');

interface ServiceDetailsStepProps {
  selectedPlans: Plan[];
  userData: UserData;
  onSubmit: (selectedPlansWithDetails: SelectedPlan[], orderTotal: number) => void;
  onBack: () => void;
}

// GSTIN Format: 22ABCDE1234F1Z5
const validateGSTIN = (gstin: string): boolean => {
  const gstinRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
  return gstinRegex.test(gstin.toUpperCase());
};

// PAN Format: ABCDE1234F
const validatePAN = (pan: string): boolean => {
  const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
  return panRegex.test(pan.toUpperCase());
};

// Mock API call for subscription check
const checkSubscriptionStatus = async (
  type: 'pan' | 'gstin',
  value: string
): Promise<{ alreadySubscribed: boolean; message?: string }> => {
  // TODO: Replace with actual API call
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 500));

  // Mock check - in production, this would call backend
  // For demo, let's say these are already subscribed:
  const mockSubscribed = ['ABCDE1234F', '22ABCDE1234F1Z5'];

  if (mockSubscribed.includes(value.toUpperCase())) {
    return {
      alreadySubscribed: true,
      message: `This ${type.toUpperCase()} is already active under an existing subscription.`,
    };
  }

  return { alreadySubscribed: false };
};

export default function ServiceDetailsStep({
  selectedPlans,
  userData,
  onSubmit,
  onBack,
}: ServiceDetailsStepProps) {
  // Initialize selected plans with details
  const [plansWithDetails, setPlansWithDetails] = useState<SelectedPlan[]>([]);
  const [activeTab, setActiveTab] = useState<string>('');
  const [isValidating, setIsValidating] = useState<Record<string, boolean>>({});
  const [orderTotal, setOrderTotal] = useState(0);

  // Initialize plans with empty details
  useEffect(() => {
    const initialPlans: SelectedPlan[] = selectedPlans.map((plan) => ({
      plan,
      details: {},
      isValid: false,
      errors: {},
    }));
    setPlansWithDetails(initialPlans);
    if (selectedPlans.length > 0) {
      setActiveTab(selectedPlans[0].id);
    }
    calculateTotal(initialPlans);
  }, [selectedPlans]);

  // Calculate order total including extra GSTIN charges
  const calculateTotal = (plans: SelectedPlan[]) => {
    let total = 0;
    let extraGstinCount = 0;

    plans.forEach((p) => {
      total += p.plan.price;

      // Count extra GSTINs for combo plan (beyond the first one)
      if (p.plan.id === PLAN_IDS.GST_IT_COMBO && p.details.comboGstins) {
        const extraCount = Math.max(0, p.details.comboGstins.length - 1);
        extraGstinCount += extraCount;
        total += extraCount * p.plan.price; // Use plan price for extra GSTINs
      }
    });

    setOrderTotal(total);
    return { total, extraGstinCount };
  };

  // Check if a plan has all required fields filled (without async validation)
  const checkPlanHasRequiredFields = (planData: SelectedPlan): boolean => {
    switch (planData.plan.id) {
      case PLAN_IDS.GST_NOTICE:
        return !!planData.details.gstin;
      case PLAN_IDS.INCOME_TAX:
        return !!planData.details.pan;
      case PLAN_IDS.GST_IT_COMBO:
        const hasPan = !!planData.details.comboPan;
        const hasGstins = planData.details.comboGstins && planData.details.comboGstins.length > 0 &&
          planData.details.comboGstins.every(g => g.trim() !== '');
        return hasPan && !!hasGstins;
      case PLAN_IDS.TAX_NOTICE_SUPPORT:
        const hasNoticeType = !!planData.details.noticeType;
        const hasDocuments = planData.details.documentUrls && planData.details.documentUrls.length > 0;
        return hasNoticeType && hasDocuments;
      default:
        return false;
    }
  };

  // Update details for a specific plan.
  // Also auto-clears errors for the fields being updated so that selecting /
  // uploading a value gives immediate positive feedback without needing to
  // re-run full async validation (which would read stale state anyway).
  const updatePlanDetails = (planId: string, details: Partial<ServiceDetails>) => {
    setPlansWithDetails((prev) => {
      const updated = prev.map((p) => {
        if (p.plan.id === planId) {
          const clearedErrors = { ...p.errors };
          Object.keys(details).forEach((key) => {
            delete clearedErrors[key];
            // Also wipe per-index combo errors when comboGstins array is updated
            if (key === 'comboGstins') {
              Object.keys(clearedErrors).forEach((errKey) => {
                if (errKey.startsWith('comboGstin_')) delete clearedErrors[errKey];
              });
            }
            // Also wipe documents error when documentUrls is updated
            if (key === 'documentUrls') {
              delete clearedErrors.documents;
            }
          });

          // Create updated plan data to check validity
          const updatedPlan = {
            ...p,
            details: { ...p.details, ...details },
            errors: clearedErrors
          };

          // If no errors remain and all required fields are filled, mark as valid
          const hasNoErrors = Object.keys(clearedErrors).length === 0;
          const hasRequiredFields = checkPlanHasRequiredFields(updatedPlan);

          return {
            ...updatedPlan,
            isValid: hasNoErrors && hasRequiredFields
          };
        }
        return p;
      });
      calculateTotal(updated);
      return updated;
    });
  };

  // Update errors for a specific plan
  const updatePlanErrors = (planId: string, errors: Record<string, string>) => {
    setPlansWithDetails((prev) =>
      prev.map((p) => {
        if (p.plan.id === planId) {
          return { ...p, errors };
        }
        return p;
      })
    );
  };

  // Validate a specific plan
  const validatePlan = async (planId: string, currentDetails?: Partial<ServiceDetails>): Promise<boolean> => {
    const planData = plansWithDetails.find((p) => p.plan.id === planId);
    if (!planData) return false;

    // Use currentDetails if provided to avoid stale state during onChange events
    const details = { ...planData.details, ...currentDetails };

    setIsValidating((prev) => ({ ...prev, [planId]: true }));
    const errors: Record<string, string> = {};
    try {
      switch (planId) {
        case PLAN_IDS.GST_NOTICE:
          if (!details.gstin) {
            errors.gstin = 'GSTIN is required';
          } else if (!validateGSTIN(details.gstin)) {
            errors.gstin = 'Invalid GSTIN format';
          } else {
            // Check subscription status
            const status = await checkSubscriptionStatus('gstin', details.gstin);
            if (status.alreadySubscribed) {
              errors.gstin = status.message || 'This GSTIN is already subscribed';
            }
          }
          break;

        case PLAN_IDS.INCOME_TAX:
          if (!details.pan) {
            errors.pan = 'PAN is required';
          } else if (!validatePAN(details.pan)) {
            errors.pan = 'Invalid PAN format';
          } else {
            const status = await checkSubscriptionStatus('pan', details.pan);
            if (status.alreadySubscribed) {
              errors.pan = status.message || 'This PAN is already subscribed';
            }
          }
          break;

        case PLAN_IDS.GST_IT_COMBO:
          if (!details.comboPan) {
            errors.comboPan = 'PAN is required';
          } else if (!validatePAN(details.comboPan)) {
            errors.comboPan = 'Invalid PAN format';
          } else {
            const panStatus = await checkSubscriptionStatus('pan', details.comboPan);
            if (panStatus.alreadySubscribed) {
              errors.comboPan = panStatus.message || 'This PAN is already subscribed';
            }
          }

          if (!details.comboGstins || details.comboGstins.length === 0) {
            errors.comboGstins = 'At least one GSTIN is required';
          } else {
            // Validate each GSTIN
            for (let i = 0; i < details.comboGstins.length; i++) {
              const gstin = details.comboGstins[i];
              if (!validateGSTIN(gstin)) {
                errors[`comboGstin_${i}`] = 'Invalid GSTIN format';
              } else {
                const gstinStatus = await checkSubscriptionStatus('gstin', gstin);
                if (gstinStatus.alreadySubscribed) {
                  errors[`comboGstin_${i}`] = gstinStatus.message || 'This GSTIN is already subscribed';
                }
              }
            }
          }
          break;

        case PLAN_IDS.TAX_NOTICE_SUPPORT:
          if (!planData.details.noticeType) {
            errors.noticeType = 'Please select notice type';
          }
          // Check for documents - use documentUrls as the source of truth
          const hasDocuments = planData.details.documentUrls && planData.details.documentUrls.length > 0;
          if (!hasDocuments) {
            errors.documents = 'At least one document is required';
          }
          break;
      }

      updatePlanErrors(planId, errors);

      // Update isValid status
      setPlansWithDetails((prev) =>
        prev.map((p) => {
          if (p.plan.id === planId) {
            return { ...p, isValid: Object.keys(errors).length === 0 };
          }
          return p;
        })
      );

      return Object.keys(errors).length === 0;
    } finally {
      setIsValidating((prev) => ({ ...prev, [planId]: false }));
    }
  };

  // Validate all plans before submitting
  const validateAllPlans = async (): Promise<boolean> => {
    const validationResults = await Promise.all(
      plansWithDetails.map((p) => validatePlan(p.plan.id))
    );
    return validationResults.every((v) => v);
  };

  const handleSubmit = async () => {
    const isValid = await validateAllPlans();
    if (isValid) {
      onSubmit(plansWithDetails, orderTotal);
    }
  };

  // Get tab icon
  const getTabIcon = (planId: string) => {
    switch (planId) {
      case PLAN_IDS.GST_NOTICE:
        return <Building2 className="w-4 h-4" />;
      case PLAN_IDS.INCOME_TAX:
        return <FileText className="w-4 h-4" />;
      case PLAN_IDS.GST_IT_COMBO:
        return <Sparkles className="w-4 h-4" />;
      case PLAN_IDS.TAX_NOTICE_SUPPORT:
        return <Zap className="w-4 h-4" />;
      default:
        return null;
    }
  };

  // Check if all plans are valid
  const allPlansValid = plansWithDetails.every((p) => p.isValid);
  const completedCount = plansWithDetails.filter((p) => p.isValid).length;
  const activeIndex = plansWithDetails.findIndex((p) => p.plan.id === activeTab);

  // Validate current plan and advance to next
  const handleSaveAndNext = async () => {
    const isValid = await validatePlan(activeTab);
    if (isValid && activeIndex < plansWithDetails.length - 1) {
      setActiveTab(plansWithDetails[activeIndex + 1].plan.id);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto"
    >
      {/* Multi-plan progress banner */}
      {plansWithDetails.length > 1 && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-6">
          <div className="px-5 py-4 flex items-center justify-between">
            <div>
              <p className="font-semibold text-slate-900 text-sm">
                Fill in details for all {plansWithDetails.length} plans
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                Complete each section — all are required before proceeding
              </p>
            </div>
            <div className="text-right flex-shrink-0 ml-4">
              <div className="flex items-baseline gap-0.5 justify-end">
                <span className="text-2xl font-bold text-[#356C37]">{completedCount}</span>
                <span className="text-slate-400 text-sm">/{plansWithDetails.length}</span>
              </div>
              <p className="text-xs text-slate-400">completed</p>
            </div>
          </div>
          {/* Progress bar */}
          <div className="h-1.5 bg-slate-100">
            <motion.div
              className="h-full bg-[#356C37]"
              initial={{ width: 0 }}
              animate={{ width: `${(completedCount / plansWithDetails.length) * 100}%` }}
              transition={{ duration: 0.4 }}
            />
          </div>
        </div>
      )}

      {/* Step indicator cards */}
      <div className={`grid gap-3 mb-6 ${plansWithDetails.length === 1 ? 'grid-cols-1' :
        plansWithDetails.length === 2 ? 'grid-cols-2' :
          'grid-cols-2 sm:grid-cols-3'
        }`}>
        {plansWithDetails.map((p, index) => {
          const isActive = activeTab === p.plan.id;
          return (
            <button
              key={p.plan.id}
              onClick={() => setActiveTab(p.plan.id)}
              className={`relative flex items-center gap-3 p-4 rounded-2xl border-2 text-left transition-all duration-200 ${isActive
                ? 'border-[#356C37] bg-[#356C37]/5 shadow-sm'
                : p.isValid
                  ? 'border-green-200 bg-green-50 hover:border-green-300'
                  : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
            >
              {/* Step number / check */}
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0 transition-all ${p.isValid
                ? 'bg-green-500 text-white'
                : isActive
                  ? 'bg-[#356C37] text-white'
                  : 'bg-slate-100 text-slate-500'
                }`}>
                {p.isValid ? <Check className="w-4 h-4" /> : index + 1}
              </div>

              <div className="flex-1 min-w-0">
                <p className={`font-semibold text-sm truncate ${isActive ? 'text-[#356C37]' : p.isValid ? 'text-green-700' : 'text-slate-700'
                  }`}>
                  {p.plan.name}
                </p>
                <p className={`text-xs mt-0.5 ${p.isValid ? 'text-green-600' : isActive ? 'text-[#356C37]/60' : 'text-slate-400'
                  }`}>
                  {p.isValid ? 'Details complete' : isActive ? 'Fill in below ↓' : 'Pending'}
                </p>
              </div>

              {/* Active pulse dot */}
              {isActive && !p.isValid && (
                <div className="w-2 h-2 bg-[#356C37] rounded-full flex-shrink-0 animate-pulse" />
              )}
            </button>
          );
        })}
      </div>

      {/* Active form card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-6">
        {/* Form context bar */}
        <div className="px-6 py-3.5 bg-slate-50 border-b border-slate-100 flex-col md:flex-row flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-[#356C37] flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
              {activeIndex + 1}
            </div>
            <span className="text-sm font-semibold text-slate-700">
              {plansWithDetails[activeIndex]?.plan.name}
            </span>
            {plansWithDetails.length > 1 && (
              <span className="text-xs text-slate-400">
                — Step {activeIndex + 1} of {plansWithDetails.length}
              </span>
            )}
          </div>

          {/* Quick-jump to next pending */}
          {plansWithDetails.length > 1 && activeIndex < plansWithDetails.length - 1 && (
            <button
              onClick={() => setActiveTab(plansWithDetails[activeIndex + 1].plan.id)}
              className="text-xs text-slate-400 hover:text-[#356C37] flex items-center gap-1 transition-colors"
            >
              Next: {plansWithDetails[activeIndex + 1]?.plan.name}
              <ArrowRight className="w-3 h-3" />
            </button>
          )}
        </div>

        <div className="p-6">
          <AnimatePresence mode="wait">
            {plansWithDetails.map((planData) => {
              if (planData.plan.id !== activeTab) return null;
              return (
                <motion.div
                  key={planData.plan.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  {planData.plan.id === PLAN_IDS.GST_NOTICE && (
                    <GstAlertTab
                      planData={planData}
                      onUpdate={(details) => updatePlanDetails(planData.plan.id, details)}
                      onValidate={(details) => validatePlan(planData.plan.id, details)}
                      isValidating={isValidating[planData.plan.id]}
                    />
                  )}
                  {planData.plan.id === PLAN_IDS.INCOME_TAX && (
                    <IncomeTaxTab
                      planData={planData}
                      onUpdate={(details) => updatePlanDetails(planData.plan.id, details)}
                      onValidate={(details) => validatePlan(planData.plan.id, details)}
                      isValidating={isValidating[planData.plan.id]}
                    />
                  )}
                  {planData.plan.id === PLAN_IDS.GST_IT_COMBO && (
                    <GstItComboTab
                      planData={planData}
                      onUpdate={(details) => updatePlanDetails(planData.plan.id, details)}
                      onValidate={(details) => validatePlan(planData.plan.id, details)}
                      isValidating={isValidating[planData.plan.id]}
                    />
                  )}
                  {planData.plan.id === PLAN_IDS.TAX_NOTICE_SUPPORT && (
                    <TaxNoticeTab
                      planData={planData}
                      onUpdate={(details) => updatePlanDetails(planData.plan.id, details)}
                      isValidating={isValidating[planData.plan.id]}
                    />
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>

          {/* Save & Next — only when multiple plans and not on last one */}
          {plansWithDetails.length > 1 && activeIndex < plansWithDetails.length - 1 && (
            <div className="mt-6 pt-5 border-t border-slate-100 flex justify-end">
              <button
                onClick={handleSaveAndNext}
                disabled={isValidating[activeTab]}
                className="flex items-center gap-2 px-5 py-2.5 bg-[#356C37]/10 hover:bg-[#356C37]/20 text-[#356C37] font-semibold text-sm rounded-xl transition-all disabled:opacity-50"
              >
                {isValidating[activeTab] ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                Save & Go to Next Plan
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Order Summary */}
      <div className="bg-[#356C37]/5 border border-[#356C37]/20 rounded-2xl p-5 mb-6">
        <h4 className="font-semibold text-[#356C37] mb-3">Order Summary</h4>
        <div className="space-y-2">
          {plansWithDetails.map((p) => (
            <div key={p.plan.id} className="flex justify-between items-center">
              <span className="text-slate-700">{p.plan.name}</span>
              <span className="font-semibold text-slate-900">₹{p.plan.price}</span>
            </div>
          ))}

          {/* Extra GSTIN charges */}
          {plansWithDetails
            .filter((p) => p.plan.id === PLAN_IDS.GST_IT_COMBO && p.details.comboGstins && p.details.comboGstins.length > 1)
            .map((p) => {
              const extraCount = (p.details.comboGstins?.length || 1) - 1;
              return (
                <div key="extra-gstin" className="flex justify-between items-center text-sm">
                  <span className="text-slate-600">
                    Extra GSTINs ({extraCount} × ₹{p.plan.price})
                  </span>
                  <span className="font-medium text-slate-900">
                    ₹{extraCount * p.plan.price}
                  </span>
                </div>
              );
            })}

          <div className="border-t border-[#356C37]/20 pt-2 mt-2">
            <div className="flex justify-between items-center font-semibold text-lg">
              <span className="text-[#356C37]">Total</span>
              <span className="text-[#356C37]">₹{orderTotal}</span>
            </div>

          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        <button
          onClick={onBack}
          className="flex items-center justify-center px-6 py-3.5 text-slate-600 hover:text-slate-900 font-medium transition-colors rounded-xl hover:bg-slate-100"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Plans
        </button>

        <motion.button
          onClick={handleSubmit}
          disabled={!allPlansValid}
          whileHover={allPlansValid ? { scale: 1.02 } : {}}
          whileTap={allPlansValid ? { scale: 0.98 } : {}}
          className={`
            flex items-center justify-center px-8 py-3.5 rounded-xl font-semibold transition-all duration-200
            ${allPlansValid
              ? 'bg-[#356C37] hover:bg-[#2d5c2f] text-white shadow-lg shadow-[#356C37]/20'
              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }
          `}
        >
          Proceed to Payment
          <ArrowRight className="w-4 h-4 ml-2" />
        </motion.button>
      </div>
    </motion.div>
  );
}

// GST Alert Tab Component
function GstAlertTab({
  planData,
  onUpdate,
  onValidate,
  isValidating,
}: {
  planData: SelectedPlan;
  onUpdate: (details: Partial<ServiceDetails>) => void;
  onValidate: (details: Partial<ServiceDetails>) => void;
  isValidating: boolean;
}) {
  const [gstin, setGstin] = useState(planData.details.gstin || '');

  // Debounce validation to avoid excessive API calls during typing
  useEffect(() => {
    if (gstin) {
      const timer = setTimeout(() => {
        onValidate({ gstin });
      }, 400); // 400ms is a good balance for "real-time" feel
      return () => clearTimeout(timer);
    }
  }, [gstin]);

  const handleChange = (value: string) => {
    const upperValue = value.toUpperCase();
    setGstin(upperValue);
    onUpdate({ gstin: upperValue });
  };



  return (
    <div className="space-y-4">
      {/* <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-[#356C37]/10 rounded-xl flex items-center justify-center">
          <Building2 className="w-5 h-5 text-[#356C37]" />
        </div>
        <div>
          <h3 className="font-bold text-[#1a1a1a]">GST Alert Details</h3>
          <p className="text-sm text-slate-500">
            Enter your GSTIN for GST portal monitoring
          </p>
        </div>
      </div> */}

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          GSTIN Number <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <input
            type="text"
            value={gstin}
            onChange={(e) => handleChange(e.target.value)}
            placeholder="22ABCDE1234F1Z5"
            maxLength={15}
            className={`w-full px-4 py-3 bg-white border rounded-xl text-sm outline-none transition-all ${planData.errors.gstin
              ? 'border-red-300 focus:border-red-500'
              : 'border-slate-200 focus:border-[#356C37]'
              } ${isValidating ? 'pr-10' : ''}`}
          />
          {isValidating && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
              <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
            </div>
          )}
        </div>
        {planData.errors.gstin && (
          <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5" />
            {planData.errors.gstin}
          </p>
        )}
        <p className="mt-1.5 text-xs text-slate-400">
          Format: 22ABCDE1234F1Z5 (15 characters)
        </p>
      </div>


    </div>
  );
}

// Income Tax Alert Tab Component
function IncomeTaxTab({
  planData,
  onUpdate,
  onValidate,
  isValidating,
}: {
  planData: SelectedPlan;
  onUpdate: (details: Partial<ServiceDetails>) => void;
  onValidate: (details: Partial<ServiceDetails>) => void;
  isValidating: boolean;
}) {
  const [pan, setPan] = useState(planData.details.pan || '');

  const handleChange = (value: string) => {
    const upperValue = value.toUpperCase();
    setPan(upperValue);
    onUpdate({ pan: upperValue });
  };

  useEffect(() => {
    if (pan) {
      const timer = setTimeout(() => {
        onValidate({ pan });
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [pan]);

  return (
    <div className="space-y-4">
      {/* <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-[#FFAC33]/10 rounded-xl flex items-center justify-center">
          <FileText className="w-5 h-5 text-[#FFAC33]" />
        </div>
        <div>
          <h3 className="font-bold text-[#1a1a1a]">Income Tax Alert Details</h3>
          <p className="text-sm text-slate-500">
            Enter your PAN for Income Tax portal monitoring
          </p>
        </div>
      </div> */}

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          PAN Number <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <input
            type="text"
            value={pan}
            onChange={(e) => handleChange(e.target.value)}
            onBlur={onValidate}
            placeholder="ABCDE1234F"
            maxLength={10}
            className={`w-full px-4 py-3 bg-white border rounded-xl text-sm outline-none transition-all ${planData.errors.pan
              ? 'border-red-300 focus:border-red-500'
              : 'border-slate-200 focus:border-[#356C37]'
              } ${isValidating ? 'pr-10' : ''}`}
          />
          {isValidating && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
              <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
            </div>
          )}
        </div>
        {planData.errors.pan && (
          <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5" />
            {planData.errors.pan}
          </p>
        )}
        <p className="mt-1.5 text-xs text-slate-400">
          Format: ABCDE1234F (10 characters)
        </p>
      </div>
    </div>
  );
}

// GST + Income Tax Combo Tab Component
function GstItComboTab({
  planData,
  onUpdate,
  onValidate,
  isValidating,
}: {
  planData: SelectedPlan;
  onUpdate: (details: Partial<ServiceDetails>) => void;
  onValidate: (details: Partial<ServiceDetails>) => void;
  isValidating: boolean;
}) {
  const [pan, setPan] = useState(planData.details.comboPan || '');
  const [gstins, setGstins] = useState<string[]>(planData.details.comboGstins || ['']);

  const handlePanChange = (value: string) => {
    const upperValue = value.toUpperCase();
    setPan(upperValue);
    onUpdate({ comboPan: upperValue });
  };

  const handleGstinChange = (index: number, value: string) => {
    const upperValue = value.toUpperCase();
    const newGstins = [...gstins];
    newGstins[index] = upperValue;
    setGstins(newGstins);
    onUpdate({ comboGstins: newGstins });
  };

  useEffect(() => {
    if (pan || gstins.some(g => g)) {
      const timer = setTimeout(() => {
        onValidate({ comboPan: pan, comboGstins: gstins });
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [pan, gstins]);

  const addGstin = () => {
    const newGstins = [...gstins, ''];
    setGstins(newGstins);
    onUpdate({ comboGstins: newGstins });
  };

  const removeGstin = (index: number) => {
    const newGstins = gstins.filter((_, i) => i !== index);
    setGstins(newGstins);
    onUpdate({ comboGstins: newGstins });
  };

  const extraGstinCount = Math.max(0, gstins.length - 1);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-[#356C37]/10 rounded-xl flex items-center justify-center">
          <Sparkles className="w-5 h-5 text-[#356C37]" />
        </div>
        <div>
          <h3 className="font-bold text-[#1a1a1a]">GST + Income Tax Combo</h3>
          <p className="text-sm text-slate-500">
            Enter PAN and one or more GSTINs
          </p>
        </div>
      </div>

      {/* PAN Field */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          PAN Number <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <input
            type="text"
            value={pan}
            onChange={(e) => handlePanChange(e.target.value)}
            onBlur={onValidate}
            placeholder="ABCDE1234F"
            maxLength={10}
            className={`w-full px-4 py-3 bg-white border rounded-xl text-sm outline-none transition-all ${planData.errors.comboPan
              ? 'border-red-300 focus:border-red-500'
              : 'border-slate-200 focus:border-[#356C37]'
              } ${isValidating ? 'pr-10' : ''}`}
          />
          {isValidating && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
              <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
            </div>
          )}
        </div>
        {planData.errors.comboPan && (
          <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5" />
            {planData.errors.comboPan}
          </p>
        )}
      </div>

      {/* GSTIN Fields */}
      <div className="space-y-3">
        <label className="block text-sm font-medium text-slate-700">
          GSTIN Numbers <span className="text-red-500">*</span>
        </label>
        {gstins.map((gstin, index) => (
          <div key={index} className="flex gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={gstin}
                onChange={(e) => handleGstinChange(index, e.target.value)}
                onBlur={onValidate}
                placeholder="22ABCDE1234F1Z5"
                maxLength={15}
                className={`w-full px-4 py-3 bg-white border rounded-xl text-sm outline-none transition-all ${planData.errors[`comboGstin_${index}`] || planData.errors.comboGstins
                  ? 'border-red-300 focus:border-red-500'
                  : 'border-slate-200 focus:border-[#356C37]'
                  } ${isValidating ? 'pr-10' : ''}`}
              />
              {isValidating && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                  <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                </div>
              )}
            </div>
            {index > 0 && (
              <button
                onClick={() => removeGstin(index)}
                className="px-3 py-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        ))}

        {/* Error messages for GSTINs */}
        {planData.errors.comboGstins && (
          <p className="text-xs text-red-500 flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5" />
            {planData.errors.comboGstins}
          </p>
        )}
        {gstins.map((_, index) =>
          planData.errors[`comboGstin_${index}`] ? (
            <p key={index} className="text-xs text-red-500 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" />
              GSTIN {index + 1}: {planData.errors[`comboGstin_${index}`]}
            </p>
          ) : null
        )}

        <button
          onClick={addGstin}
          className="flex items-center gap-2 px-4 py-2 text-[#356C37] font-medium hover:bg-[#356C37]/10 rounded-xl transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Another GSTIN
        </button>

        {extraGstinCount > 0 && (
          <p className="text-sm text-amber-600 bg-amber-50 p-3 rounded-lg">
            <span className="font-semibold">Note:</span> {extraGstinCount} extra GSTIN
            {extraGstinCount > 1 ? 's' : ''} will add ₹{extraGstinCount * planData.plan.price} to your total
          </p>
        )}
      </div>


    </div>
  );
}

// Tax Notice Support Tab Component
function TaxNoticeTab({
  planData,
  onUpdate,
  isValidating,
}: {
  planData: SelectedPlan;
  onUpdate: (details: Partial<ServiceDetails>) => void;
  isValidating: boolean;
}) {
  const [noticeType, setNoticeType] = useState<'gst' | 'income_tax' | undefined>(
    planData.details.noticeType
  );
  const [documents, setDocuments] = useState<File[]>([]);
  const [uploadedDocs, setUploadedDocs] = useState<uploadService.UploadedFile[]>(
    planData.details.documentUrls ?
      planData.details.documentUrls.map((url, idx) => ({
        originalName: `Document ${idx + 1}`,
        filename: url.split('/').pop() || '',
        url,
        size: 0,
        mimetype: 'application/pdf',
      })) : []
  );
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Auto-clear the documents error when a file is uploaded/removed.
  // updatePlanDetails already clears the error, but if uploadedDocs were
  // restored from existing state on mount we clear it here too.
  useEffect(() => {
    if (uploadedDocs.length > 0) {
      onUpdate({ documentUrls: uploadedDocs.map((d) => d.url) });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uploadedDocs.length]);

  const handleNoticeTypeChange = (type: 'gst' | 'income_tax') => {
    setNoticeType(type);
    onUpdate({ noticeType: type });
    // No need to call onValidate() here — updatePlanDetails auto-clears the
    // noticeType error, and calling validate synchronously would read stale state.
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    // Convert to array immediately — resetting the input below invalidates the FileList
    const fileArray = Array.from(files);

    // Reset input so the same file can be re-selected after removal
    e.target.value = '';

    // Only one file allowed
    if (uploadedDocs.length >= 1) {
      setUploadError('Only one file can be uploaded. Please remove the existing file first.');
      return;
    }

    if (fileArray.length > 1) {
      setUploadError('Only one file can be uploaded at a time.');
      return;
    }

    setUploadError(null);
    setIsUploading(true);

    try {
      // Validate file
      const config = await uploadService.getUploadConfig();
      const validation = uploadService.validateFiles(fileArray, config);

      if (!validation.valid) {
        setUploadError(validation.errors.join(', '));
        setIsUploading(false);
        return;
      }

      // Upload single file
      const response = await uploadService.uploadNoticeDocuments(fileArray);

      // Add to uploaded docs
      const newDocs = [...uploadedDocs, ...response.files];
      setUploadedDocs(newDocs);

      // Update parent with URLs - this will auto-clear the documents error
      onUpdate({
        documents: [...documents, ...fileArray],
        documentUrls: newDocs.map(d => d.url)
      });
      // Note: Don't call onValidate() here - it would read stale state
      // The parent auto-clears errors when documentUrls is updated

    } catch (error: any) {
      setUploadError(error.message || 'Failed to upload files');
    } finally {
      setIsUploading(false);
    }
  };

  const removeDocument = async (index: number) => {
    const docToRemove = uploadedDocs[index];

    try {
      // Delete from server
      if (docToRemove.filename) {
        await uploadService.deleteUploadedFile(docToRemove.filename);
      }
    } catch (error) {
      console.error('Failed to delete file:', error);
    }

    // Remove from state
    const newDocs = uploadedDocs.filter((_, i) => i !== index);
    setUploadedDocs(newDocs);

    const newFiles = documents.filter((_, i) => i !== index);
    setDocuments(newFiles);

    // Update parent - this will auto-clear the documents error
    onUpdate({
      documents: newFiles,
      documentUrls: newDocs.map(d => d.url)
    });
    // Note: Don't call onValidate() here - it would read stale state
    // The parent auto-clears errors when documentUrls is updated
  };

  return (
    <div className="space-y-4">
      {/* <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-[#FFAC33]/10 rounded-xl flex items-center justify-center">
          <Zap className="w-5 h-5 text-[#FFAC33]" />
        </div>
        <div>
          <h3 className="font-bold text-[#1a1a1a]">Tax Notice Support</h3>
          <p className="text-sm text-slate-500">
            Select notice type and upload relevant documents
          </p>
        </div>
      </div> */}

      {/* Notice Type Selection */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">
          Notice Type <span className="text-red-500">*</span>
        </label>
        <div className="grid grid-cols-2 gap-3">
          {/* GST Notice Option */}
          <button
            type="button"
            onClick={() => handleNoticeTypeChange('gst')}
            className={`flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-all duration-200 ${noticeType === 'gst'
              ? 'border-[#356C37] bg-[#356C37]/5'
              : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
              }`}
          >
            {/* Radio dot */}
            <div className={`mt-0.5 w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${noticeType === 'gst' ? 'border-[#356C37]' : 'border-slate-300'
              }`}>
              {noticeType === 'gst' && (
                <div className="w-2 h-2 rounded-full bg-[#356C37]" />
              )}
            </div>
            <div>
              <p className={`font-semibold text-sm leading-tight ${noticeType === 'gst' ? 'text-[#356C37]' : 'text-slate-800'
                }`}>
                GST Notice
              </p>
              <p className="text-xs text-slate-400 mt-0.5 leading-snug">
                Related to GST portal
              </p>
            </div>
          </button>

          {/* Income Tax Notice Option */}
          <button
            type="button"
            onClick={() => handleNoticeTypeChange('income_tax')}
            className={`flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-all duration-200 ${noticeType === 'income_tax'
              ? 'border-[#356C37] bg-[#356C37]/5'
              : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
              }`}
          >
            {/* Radio dot */}
            <div className={`mt-0.5 w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${noticeType === 'income_tax' ? 'border-[#356C37]' : 'border-slate-300'
              }`}>
              {noticeType === 'income_tax' && (
                <div className="w-2 h-2 rounded-full bg-[#356C37]" />
              )}
            </div>
            <div>
              <p className={`font-semibold text-sm leading-tight ${noticeType === 'income_tax' ? 'text-[#356C37]' : 'text-slate-800'
                }`}>
                Income Tax Notice
              </p>
              <p className="text-xs text-slate-400 mt-0.5 leading-snug">
                Related to IT department
              </p>
            </div>
          </button>
        </div>
        {planData.errors.noticeType && (
          <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5" />
            {planData.errors.noticeType}
          </p>
        )}
      </div>

      {/* Document Upload */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">
          Upload Document <span className="text-red-500">*</span>
        </label>
        {uploadedDocs.length === 0 && (
          <div className={`border-2 border-dashed rounded-xl p-6 text-center transition-colors ${isUploading ? 'border-[#356C37] bg-[#356C37]/5' : 'border-slate-300 hover:border-[#356C37]'
            }`}>
            <input
              type="file"
              accept=".pdf"
              onChange={handleFileUpload}
              disabled={isUploading}
              className="hidden"
              id="document-upload"
            />
            <label
              htmlFor="document-upload"
              className={`cursor-pointer flex flex-col items-center ${isUploading ? 'pointer-events-none' : ''}`}
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-8 h-8 text-[#356C37] mb-2 animate-spin" />
                  <span className="text-sm text-slate-600">Uploading...</span>
                </>
              ) : (
                <>
                  <Upload className="w-8 h-8 text-slate-400 mb-2" />
                  <span className="text-sm text-slate-600">
                    Click to upload PDF documents
                  </span>
                  <span className="text-xs text-slate-400 mt-1">
                    Only PDF files are allowed (Max 20MB each)
                  </span>
                </>
              )}
            </label>
          </div>
        )}

        {/* Upload Error */}
        {uploadError && (
          <p className="mt-2 text-xs text-red-500 flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5" />
            {uploadError}
          </p>
        )}

        {/* Uploaded Documents List */}
        {uploadedDocs.length > 0 && (
          <div className="mt-4 space-y-2">
            {uploadedDocs.map((doc, index) => (
              <div
                key={index}
                className="flex items-center justify-between bg-slate-50 px-4 py-2 rounded-lg"
              >
                <div className="flex items-center gap-2 flex-wrap">
                  <FileText className="w-4 h-4 text-slate-400" />
                  <span className="text-sm text-slate-700 truncate max-w-[200px]">
                    {doc.originalName}
                  </span>
                  {doc.size > 0 && (
                    <span className="text-xs text-slate-400">
                      ({(doc.size / 1024).toFixed(1)} KB)
                    </span>
                  )}

                </div>
                <div className='flex items-center gap-4'>

                  <a
                    href={doc.url.startsWith('http') ? doc.url : `${BACKEND_ORIGIN}${doc.url}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-[#356C37] hover:underline ml-2"
                  >
                    <Eye className="w-4 h-4" />
                  </a>
                  <button
                    onClick={() => removeDocument(index)}
                    disabled={isUploading}
                    className="text-red-500 hover:text-red-700 disabled:opacity-50"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {planData.errors.documents && (
          <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5" />
            {planData.errors.documents}
          </p>
        )}
      </div>

      {isValidating && (
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Loader2 className="w-4 h-4 animate-spin" />
          Validating...
        </div>
      )}
    </div>
  );
}
