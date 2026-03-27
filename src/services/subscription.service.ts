import { api } from './api';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface PaymentMethod {
  _id: string;
  methodType: 'card' | 'upi';
  last4?: string;
  network?: string;
  expiryMonth?: number;
  expiryYear?: number;
  upiId?: string;
  isDefault: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface Subscription {
  _id: string;
  type: 'gst' | 'income_tax' | 'gst_it_combo' | 'tax_notice';
  planId: string;
  status: 'active' | 'expired' | 'cancelled';
  startDate: string;
  endDate: string;
  totalAmount: number;
  autoRenewal: boolean;
  autoRenewalEnabledAt?: string;
  nextRenewalDate?: string;
  retryCount: number;
  renewalStatus?: 'pending' | 'processing' | 'failed' | 'success';
  paymentMethodId?: PaymentMethod | null;
  pan?: string;
  gstin?: string;
  additionalGstins?: string[];
  noticeType?: 'gst' | 'income_tax';
  orderId?: string;
  invoiceNumber?: string;
  createdAt: string;
}

export interface InitiateAutoRenewalResponse {
  razorpayOrderId: string;
  razorpayCustomerId: string;
  amount: number;
  currency: string;
  razorpayKeyId: string;
}

// ─── Plan helpers ─────────────────────────────────────────────────────────────

export const PLAN_LABELS: Record<string, string> = {
  gst: 'GST Notice Alerts',
  income_tax: 'Income Tax Alerts',
  gst_it_combo: 'GST + IT Alert',
  tax_notice: 'Tax Notice Support',
};

export const isAnnualPlan = (type: Subscription['type']): boolean =>
  type !== 'tax_notice';

// ─── API calls ────────────────────────────────────────────────────────────────

/** Fetch all subscriptions for the logged-in user. */
export const getMySubscriptions = async (): Promise<Subscription[]> => {
  const res = await api.get<{ subscriptions: Subscription[] }>('/subscriptions');
  return res.data.subscriptions;
};

/** Fetch a single subscription by ID. */
export const getSubscriptionById = async (id: string): Promise<Subscription> => {
  const res = await api.get<{ subscription: Subscription }>(`/subscriptions/${id}`);
  return res.data.subscription;
};

/**
 * Step 1: Create a Razorpay Customer (if needed) + ₹1 recurring setup order.
 * Returns the order details needed to open Razorpay checkout.
 */
export const initiateAutoRenewal = async (
  subscriptionId: string
): Promise<InitiateAutoRenewalResponse> => {
  const res = await api.post<InitiateAutoRenewalResponse>(
    `/subscriptions/${subscriptionId}/auto-renewal/initiate`,
    {}
  );
  return res.data;
};

/**
 * Step 2: After the user completes Razorpay checkout, send the 3 verification
 * fields. The backend fetches the token from Razorpay and enables auto-renewal.
 */
export const confirmAutoRenewal = async (
  subscriptionId: string,
  data: {
    razorpayPaymentId: string;
    razorpayOrderId: string;
    razorpaySignature: string;
  }
): Promise<Subscription> => {
  const res = await api.post<{ subscription: Subscription }>(
    `/subscriptions/${subscriptionId}/auto-renewal/confirm`,
    data
  );
  return res.data.subscription;
};

/**
 * Enable auto-renewal using an already-saved payment method — no Razorpay modal needed.
 * Enables all passed subscriptions in one go using the user's existing default token.
 */
export const enableAutoRenewalWithExisting = async (subscriptionId: string): Promise<Subscription> => {
  const res = await api.post<{ subscription: Subscription }>(
    `/subscriptions/${subscriptionId}/auto-renewal/enable-with-existing`,
    {}
  );
  return res.data.subscription;
};

/** Disable auto-renewal on a subscription. */
export const disableAutoRenewal = async (subscriptionId: string): Promise<Subscription> => {
  const res = await api.delete<{ subscription: Subscription }>(
    `/subscriptions/${subscriptionId}/auto-renewal`
  );
  return res.data.subscription;
};

/** Fetch all saved payment methods for the logged-in user. */
export const getPaymentMethods = async (): Promise<PaymentMethod[]> => {
  const res = await api.get<{ paymentMethods: PaymentMethod[] }>(
    '/subscriptions/payment-methods'
  );
  return res.data.paymentMethods;
};

/** Deactivate a saved payment method. */
export const deletePaymentMethod = async (methodId: string): Promise<void> => {
  await api.delete(`/subscriptions/payment-methods/${methodId}`);
};

/** Set a payment method as the default. */
export const setDefaultPaymentMethod = async (methodId: string): Promise<PaymentMethod> => {
  const res = await api.put<{ paymentMethod: PaymentMethod }>(
    `/subscriptions/payment-methods/${methodId}/default`,
    {}
  );
  return res.data.paymentMethod;
};
