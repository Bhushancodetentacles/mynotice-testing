// Checkout Types - Updated for Multi-Select Flow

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

// Service-specific details for each selected plan
export interface ServiceDetails {
  // GST Alert
  gstin?: string;
  
  // Income Tax Alert
  pan?: string;
  
  // GST + Income Tax Combo
  comboPan?: string;
  comboGstins?: string[]; // Multiple GSTINs
  
  // Tax Notice Support
  noticeType?: 'gst' | 'income_tax';
  documents?: File[];
  documentUrls?: string[]; // After upload
}

// Selected plan with its details
export interface SelectedPlan {
  plan: Plan;
  details: ServiceDetails;
  isValid: boolean;
  errors: Record<string, string>;
}

// Order summary for invoice
export interface OrderSummary {
  selectedPlans: SelectedPlan[];
  baseAmount: number;
  extraGstinCount: number;
  extraGstinCharge: number; // ₹365 × count
  gstAmount: number;
  totalAmount: number;
}

export interface PaymentData {
  orderId: string;
  paymentId: string;
  amount: number;
  gstAmount: number;
  totalAmount: number;
  timestamp: string;
  invoiceNumber?: string;
}

export interface BackendOrderData {
  id: string;
  invoiceNumber: string;
  razorpayOrderId: string;
  razorpayKeyId: string;
  totalAmount: number;
}

// Validation response from backend
export interface ValidationResponse {
  valid: boolean;
  message?: string;
  alreadySubscribed?: boolean;
}

// Plan IDs
export const PLAN_IDS = {
  GST_NOTICE: 'gst-notice-alerts',
  INCOME_TAX: 'income-tax-alerts',
  GST_IT_COMBO: 'gst-it-combo',
  TAX_NOTICE_SUPPORT: 'tax-notice-support',
} as const;

// Extra GSTIN pricing - now dynamic based on plan price
// For GST Notice Alerts: ₹499 per extra GSTIN
// For GST + IT Combo: ₹799 per extra GSTIN
