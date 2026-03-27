import { api } from './api';
import type { UserData, Plan, PaymentData } from '../pages/checkout/Checkout';

export interface CreateOrderRequest {
  fullName: string;
  email: string;
  mobile: string;
  pan: string;
  gstin?: string;
  planId: string;
}

export interface CreateOrderResponse {
  order: {
    id: string;
    invoiceNumber: string;
    totalAmount: number;
    status: string;
  };
  razorpayOrder: {
    id: string;
    amount: number;
    currency: string;
  };
  razorpayKeyId: string;
}

export interface VerifyPaymentRequest {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

export interface VerifyPaymentResponse {
  order: {
    id: string;
    invoiceNumber: string;
    status: string;
    totalAmount: number;
    planName: string;
  };
}

export interface Order {
  _id: string;
  planName: string;
  totalAmount: number;
  status: 'pending' | 'paid' | 'failed' | 'refunded';
  invoiceNumber: string;
  createdAt: string;
}

export interface InvoiceData {
  invoice: {
    invoiceNumber: string;
    date: string;
    customer: {
      fullName: string;
      email: string;
      mobile: string;
      pan: string;
      gstin?: string;
    };
    items: Array<{
      name: string;
      description: string;
      price: number;
    }>;
    pricing: {
      subtotal: number;
      gstAmount: number;
      total: number;
    };
    paymentId: string;
  };
}

// Create order
export const createOrder = async (data: CreateOrderRequest): Promise<CreateOrderResponse> => {
  const response = await api.post<CreateOrderResponse>('/payments/create-order', data);
  return response.data;
};

// Verify payment
export const verifyPayment = async (data: VerifyPaymentRequest): Promise<VerifyPaymentResponse> => {
  const response = await api.post<VerifyPaymentResponse>('/payments/verify', data);
  return response.data;
};

// Get user's orders
export const getMyOrders = async (): Promise<Order[]> => {
  const response = await api.get<{ orders: Order[] }>('/payments/my-orders');
  return response.data.orders;
};

// Get order by ID
export const getOrderById = async (orderId: string): Promise<Order> => {
  const response = await api.get<{ order: Order }>(`/payments/orders/${orderId}`);
  return response.data.order;
};

// Get invoice
export const getInvoice = async (orderId: string): Promise<InvoiceData> => {
  const response = await api.get<InvoiceData>(`/payments/invoice/${orderId}`);
  return response.data;
};

// Get all plans
export const getPlans = async (): Promise<Record<string, Plan>> => {
  const response = await api.get<{ plans: Record<string, Plan> }>('/payments/plans');
  return response.data.plans;
};

// Razorpay types for frontend
declare global {
  interface Window {
    Razorpay: any;
  }
}

// Initialize Razorpay payment
export const initializeRazorpay = (
  options: {
    key: string;
    amount: number;
    currency: string;
    order_id: string;
    name: string;
    description: string;
    prefill: {
      name: string;
      email: string;
      contact: string;
    };
    handler: (response: {
      razorpay_payment_id: string;
      razorpay_order_id: string;
      razorpay_signature: string;
    }) => void;
    theme?: {
      color: string;
    };
  }
): any => {
  if (typeof window.Razorpay === 'undefined') {
    throw new Error('Razorpay SDK not loaded');
  }
  
  return new window.Razorpay(options);
};

// Load Razorpay script
export const loadRazorpayScript = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (document.getElementById('razorpay-script')) {
      resolve();
      return;
    }

    const script = document.createElement('script');
    script.id = 'razorpay-script';
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Razorpay'));
    document.body.appendChild(script);
  });
};
