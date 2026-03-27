import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, CheckCircle2, Shield, Lock, Loader2 } from 'lucide-react';
import logo from '../../images/logo.png';
import UserInfoStep from './UserInfoStep';
import PlanSelectionStep from './PlanSelectionStep';
import ServiceDetailsStep from './ServiceDetailsStep';
import PaymentStep from './PaymentStep';
import InvoiceStep from './InvoiceStep';
import * as authService from '../../services/auth.service';
import * as paymentService from '../../services/payment.service';
import * as subscriptionService from '../../services/subscription.service';
import type { Subscription } from '../../services/subscription.service';
import { useAuth } from '../../contexts/AuthContext';
import type { SelectedPlan } from '../../types/checkout';

export interface UserData {
  fullName: string;
  mobile: string;
  pan: string;
  gstin: string;
  email: string;
}

export interface Plan {
  id: string;
  name: string;
  price: number;
  originalPrice: number;
  period: string;
  description: string;
  features: string[];
  note?: string;
}

export interface PaymentData {
  orderId: string;
  paymentId: string;
  amount: number;
  gstAmount: number;
  totalAmount: number;
  timestamp: string;
  invoiceNumber?: string;
  autoRenewal?: boolean;
}

export interface BackendOrderData {
  id: string;
  invoiceNumber: string;
  razorpayOrderId: string;
  razorpayKeyId: string;
  totalAmount: number;
}

const plans: Plan[] = [
  {
    id: 'gst-notice-alerts',
    name: 'GST Notice Alerts',
    price: 499,
    originalPrice: 999,
    period: "year / GSTIN",
    description: 'Perfect for businesses with GST registration',
    features: [
      "GST portal monitoring",
      "Instant Email alerts",
      "WhatsApp notifications",
      "Notice PDF downloads",
      "365 days protection",
      "Dashboard access (Coming soon)",
    ],
  },
  {
    id: 'income-tax-alerts',
    name: 'Income Tax Alerts',
    price: 499,
    originalPrice: 999,
    period: "year / PAN",
    description: 'Ideal for professionals and individuals',
    features: [
      "Income Tax portal monitoring",
      "Instant Email alerts",
      "WhatsApp notifications",
      "Notice PDF downloads",
      "365 days protection",
      "Dashboard access (Coming soon)",
    ],
  },
  {
    id: 'gst-it-combo',
    name: "GST + Income Tax alert",
    price: 799,
    originalPrice: 1800,
    period: "year / PAN / GSTIN",
    description: 'Complete protection for your business',
    features: [
      "GST+ Income Tax monitoring",
      "Instant Email alerts",
      "WhatsApp notifications",
      "Notice PDF downloads",
      "365 days protection",
      "Dashboard access (Coming soon)",
      "Multi- GSTIN Protection Available  ",
    ],
  },
  {
    id: 'tax-notice-support',
    name: 'Tax Notice Support',
    price: 999,
    originalPrice: 2000,
    period: "per notice / PAN / GSTIN",
    description: 'For those who have already received a tax notice',
    features: [
      "Review of the tax notice received",
      "Clear explanation of the issue involved",
      "Consultation session with a tax professional",
      "Guidance on documents & information required",
      "Advice on available options and next steps",
    ],
    note: "Drafting, filing, or representation charged at actuals*",

  }
];

// Updated steps for new flow
const steps = [
  { id: 1, name: 'Personal Info', description: 'Enter your details' },
  { id: 2, name: 'Select Plans', description: 'Choose your services' },
  { id: 3, name: 'Service Details', description: 'Enter PAN/GSTIN' },
  { id: 4, name: 'Payment', description: 'Complete payment' },
  { id: 5, name: 'Confirmation', description: 'Get your invoice' }
];

export default function Checkout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, register, logout } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [userData, setUserData] = useState<UserData>({
    fullName: '',
    mobile: '',
    pan: '',
    gstin: '',
    email: ''
  });

  // Multi-select plans
  const [selectedPlans, setSelectedPlans] = useState<Plan[]>([]);
  const [selectedPlansWithDetails, setSelectedPlansWithDetails] = useState<SelectedPlan[]>([]);

  const [paymentData, setPaymentData] = useState<PaymentData | null>(null);
  const [backendOrder, setBackendOrder] = useState<BackendOrderData | null>(null);
  const [createdSubscriptions, setCreatedSubscriptions] = useState<Subscription[]>([]);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Check for demo mode
  const isDemoMode = new URLSearchParams(location.search).get('demo') === 'true';

  // Pre-fill user data if already logged in
  useEffect(() => {
    if (isAuthenticated && user) {
      setUserData({
        fullName: user.fullName,
        mobile: user.mobile,
        pan: user.pan,
        gstin: user.gstin || '',
        email: user.email
      });
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const planId = searchParams.get('plan');
    if (planId) {
      const plan = plans.find(p => p.id === planId);
      if (plan) {
        setSelectedPlans([plan]);
      }
    }
  }, [location.search]);

  const handleUserInfoSubmit = async (data: UserData) => {
    setIsLoading(true);
    setError(null);

    try {
      // If not authenticated OR logged in user has different email, register/login user
      const shouldRegister = !isAuthenticated || (user && user.email !== data.email);

      if (shouldRegister) {
        // If logged in as different user, logout first
        if (isAuthenticated && user) {
          logout();
        }

        // Register the user (backend will return existing user if email already exists)
        await register({
          fullName: data.fullName,
          email: data.email,
          mobile: data.mobile,
          pan: data.pan || 'DEMOPAN123', // Use dummy PAN if missing but register requires it
          gstin: data.gstin
        });
        // Note: Backend handles both new registration and existing user login
      }

      setUserData(data);
      setCurrentStep(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      // Only show error if it's not about existing user
      if (err.message?.includes('Mobile number already registered')) {
        setError(err.message);
      } else {
        setError(err.message || 'Registration failed. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Handle multi-plan selection
  const handlePlanSelect = (selected: Plan[], termsAccepted: boolean) => {
    setSelectedPlans(selected);
    setAcceptedTerms(termsAccepted);
    setCurrentStep(3); // Go to Service Details step
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Extract PAN from service details if not at user level
  const extractPanFromServiceDetails = (plansWithDetails: SelectedPlan[]): string => {
    // First check if user has a PAN
    if (userData.pan && userData.pan.trim() !== '') {
      return userData.pan;
    }

    // Otherwise, extract from service details
    for (const plan of plansWithDetails) {
      if (plan.details.pan) {
        return plan.details.pan;
      }
      if (plan.details.comboPan) {
        return plan.details.comboPan;
      }
    }

    return 'DEMOPAN123'; // Fallback for backward compatibility
  };

  // Handle service details submission
  const handleServiceDetailsSubmit = async (
    plansWithDetails: SelectedPlan[],
    orderTotal: number
  ) => {
    setSelectedPlansWithDetails(plansWithDetails);
    setIsLoading(true);
    setError(null);

    try {
      // Create order in backend with all selected plans and details
      const primaryPlan = plansWithDetails[0];

      // Extract PAN from service details if needed
      const pan = extractPanFromServiceDetails(plansWithDetails);

      // Extract GSTIN from service details if available
      const gstin = plansWithDetails.find(p => p.details.gstin)?.details.gstin || userData.gstin;

      const orderResponse = await paymentService.createOrder({
        fullName: userData.fullName,
        email: userData.email,
        mobile: userData.mobile,
        pan,
        gstin,
        planId: primaryPlan.plan.id,
        additionalPlans: plansWithDetails.slice(1).map(p => p.plan.id),
        serviceDetails: plansWithDetails.map(p => ({
          planId: p.plan.id,
          pan: p.details.pan,
          gstin: p.details.gstin,
          comboPan: p.details.comboPan,
          comboGstins: p.details.comboGstins,
          noticeType: p.details.noticeType,
          documentUrls: p.details.documentUrls,
        }))
      });

      setBackendOrder({
        id: orderResponse.order.id,
        invoiceNumber: orderResponse.order.invoiceNumber,
        razorpayOrderId: orderResponse.razorpayOrder.id,
        razorpayKeyId: orderResponse.razorpayKeyId,
        totalAmount: orderResponse.order.totalAmount
      });

      setCurrentStep(4);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      setError(err.message || 'Failed to create order. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePaymentSuccess = async (data: PaymentData) => {
    setPaymentData(data);

    // Fetch subscriptions created for this payment so InvoiceStep can offer auto-renewal
    try {
      const allSubs = await subscriptionService.getMySubscriptions();
      // Keep active annual subscriptions matching the plans purchased
      const purchasedTypes = selectedPlansWithDetails
        .filter(p => p.plan.id !== 'tax-notice-support')
        .map(p => {
          if (p.plan.id === 'gst-notice-alerts') return 'gst';
          if (p.plan.id === 'income-tax-alerts') return 'income_tax';
          if (p.plan.id === 'gst-it-combo') return 'gst_it_combo';
          return null;
        })
        .filter(Boolean) as Subscription['type'][];
      setCreatedSubscriptions(
        allSubs.filter(s => purchasedTypes.includes(s.type) && s.status === 'active' && !s.autoRenewal)
      );
    } catch {
      // Non-critical — InvoiceStep works fine without subscriptions
    }

    setCurrentStep(5);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Demo mode: skip payment and show invoice directly
  const handleDemoPayment = () => {
    if (!backendOrder) return;

    const baseAmount = selectedPlansWithDetails.reduce((sum, p) => sum + p.plan.price, 0);
    const totalAmount = baseAmount; // Prices are inclusive of taxes

    const demoPaymentData: PaymentData = {
      orderId: backendOrder.razorpayOrderId,
      paymentId: `pay_demo_${Date.now()}`,
      amount: baseAmount,
      gstAmount: 0, // Prices are inclusive of taxes
      totalAmount: totalAmount,
      timestamp: new Date().toISOString(),
      invoiceNumber: backendOrder.invoiceNumber
    };

    setPaymentData(demoPaymentData);
    setCurrentStep(5);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen bg-[#fafafa] flex flex-col">
      {/* Subtle Background Pattern */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-[#356C37]/[0.03] rounded-full blur-[100px]" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-[#FFAC33]/[0.03] rounded-full blur-[100px]" />
        <div
          className="absolute inset-0 opacity-[0.015]"
          style={{
            backgroundImage: `radial-gradient(circle, #356C37 1px, transparent 1px)`,
            backgroundSize: '24px 24px'
          }}
        />
      </div>

      {/* Header */}
      <header className="relative bg-white/80 backdrop-blur-md border-b border-slate-200/60 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo & Back */}
            <div className="flex items-center gap-3">
              <button
                onClick={handleBack}
                className="flex items-center justify-center w-9 h-9 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <Link to="/" className="flex items-center">
                <img src={logo} alt="MyNotice Alert" className="h-10 w-auto object-contain" />
              </Link>
            </div>

            {/* Secure Badge */}
            <div className="flex items-center gap-2 px-3 py-1.5 bg-[#356C37]/5 rounded-full border border-[#356C37]/10">
              <Lock className="w-3.5 h-3.5 text-[#356C37]" />
              <span className="text-xs font-medium text-[#356C37]">Secure</span>
            </div>
          </div>
        </div>

        {/* Mobile Progress */}
        <div className="lg:hidden h-1 bg-slate-100">
          <motion.div
            className="h-full bg-[#356C37]"
            initial={{ width: 0 }}
            animate={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
          />
        </div>
      </header>

      <nav className="w-full overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 overflow-x-auto [ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden py-4">
          <div className="w-max mx-auto flex items-center justify-center bg-white/40 backdrop-blur-xl border border-white/40 rounded-3xl px-6 py-3 shadow-[0_8px_32px_0_rgba(0,0,0,0.03)]">
            <div className="flex items-center whitespace-nowrap">
              {steps.map((step, index) => {
                const isCompleted = step.id < currentStep;
                const isCurrent = step.id === currentStep;

                return (
                  <div key={step.id} className="flex items-center">
                    <div className={`
                        flex items-center gap-2 px-3 py-1.5 rounded-full transition-all duration-300
                        ${isCompleted ? 'bg-[#356C37]/10' : ''}
                        ${isCurrent ? 'bg-[#356C37]' : ''}
                      `}>
                      <div className={`
                          w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold
                          ${isCompleted ? 'bg-[#356C37] text-white' : ''}
                          ${isCurrent ? 'bg-white text-[#356C37]' : ''}
                          ${!isCompleted && !isCurrent ? 'bg-slate-200 text-slate-400' : ''}
                        `}>
                        {isCompleted ? <CheckCircle2 className="w-3.5 h-3.5" /> : step.id}
                      </div>
                      <span className={`
                          text-sm font-medium
                          ${isCompleted ? 'text-[#356C37]' : ''}
                          ${isCurrent ? 'text-white' : ''}
                          ${!isCompleted && !isCurrent ? 'text-slate-400' : ''}
                        `}>
                        {step.name}
                      </span>
                    </div>
                    {index < steps.length - 1 && (
                      <div className={`
                          w-8 h-0.5 mx-1 rounded-full
                          ${step.id < currentStep ? 'bg-[#356C37]' : 'bg-slate-200'}
                        `} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="relative mx-auto px-4 sm:px-6 lg:px-8 pb-8 lg:pb-12 flex-1 w-full">
        {/* Section Header */}
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-2xl lg:text-3xl font-bold text-[#1a1a1a] mb-2">
            {steps[currentStep - 1].name}
          </h1>
          <p className="text-slate-500">
            {steps[currentStep - 1].description}
          </p>
        </motion.div>

        {/* Error Message */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-2xl mx-auto mb-6"
          >
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
              <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                <span className="text-red-600 text-lg">⚠️</span>
              </div>
              <p className="text-red-700">{error}</p>
            </div>
          </motion.div>
        )}

        {/* Loading Overlay */}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center"
          >
            <div className="bg-white rounded-2xl p-8 flex flex-col items-center gap-4 shadow-xl">
              <Loader2 className="w-8 h-8 text-[#356C37] animate-spin" />
              <p className="text-slate-600 font-medium">Processing...</p>
            </div>
          </motion.div>
        )}

        {/* Step Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25 }}
          >
            {currentStep === 1 && (
              <UserInfoStep
                initialData={userData}
                onSubmit={handleUserInfoSubmit}
                isAuthenticated={isAuthenticated}
              />
            )}
            {currentStep === 2 && (
              <PlanSelectionStep
                plans={plans}
                selectedPlans={selectedPlans}
                initialTermsAccepted={acceptedTerms}
                onSelect={handlePlanSelect}
                onBack={handleBack}
              />
            )}
            {currentStep === 3 && selectedPlans.length > 0 && (
              <ServiceDetailsStep
                selectedPlans={selectedPlans}
                userData={userData}
                onSubmit={handleServiceDetailsSubmit}
                onBack={handleBack}
              />
            )}
            {currentStep === 4 && selectedPlansWithDetails.length > 0 && backendOrder && (
              <PaymentStep
                userData={userData}
                selectedPlans={selectedPlansWithDetails}
                backendOrder={backendOrder}
                onPaymentSuccess={handlePaymentSuccess}
                onBack={handleBack}
                isDemoMode={isDemoMode}
                onDemoPayment={handleDemoPayment}
              />
            )}
            {currentStep === 5 && paymentData && selectedPlansWithDetails.length > 0 && (
              <InvoiceStep
                userData={userData}
                selectedPlans={selectedPlansWithDetails}
                paymentData={paymentData}
                subscriptions={createdSubscriptions}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="relative bg-white border-t border-slate-200 mt-auto">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <img src={logo} alt="MyNotice Alert" className="h-8 w-auto object-contain opacity-80" />
              <span className="text-sm text-slate-400">
                © {new Date().getFullYear()} MyNotice Alert
              </span>
            </div>

            <div className="flex items-center gap-6 text-sm">
              {['FAQ', 'Terms', 'Privacy', 'Support'].map((link) => (
                <Link
                  key={link}
                  to={`/${link.toLowerCase()}`}
                  className="text-slate-500 hover:text-[#356C37] transition-colors"
                  target='_blank'
                >
                  {link}
                </Link>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Shield className="w-3.5 h-3.5 text-[#356C37]" />
              <span>256-bit SSL Encrypted</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
