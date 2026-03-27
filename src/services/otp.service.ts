import { api } from './api';
import config from '../config/env.config';

// Types
export interface SendOtpResponse {
  success: boolean;
  message: string;
  requestId?: string;
  expiresIn?: number;
  otp?: string; // Only in development mode
  devNote?: string;
}

export interface VerifyOtpResponse {
  success: boolean;
  message: string;
  verified: boolean;
}

export interface CheckVerifiedResponse {
  success: boolean;
  message: string;
  verified: boolean;
  mobile: string;
  verifiedAt?: string;
}

// Store requestId in sessionStorage
const OTP_REQUEST_KEY = 'mynotice_otp_request';

const storeRequestData = (data: { mobile: string; requestId: string; timestamp: number }) => {
  sessionStorage.setItem(OTP_REQUEST_KEY, JSON.stringify(data));
};

const getRequestData = () => {
  const data = sessionStorage.getItem(OTP_REQUEST_KEY);
  return data ? JSON.parse(data) : null;
};

const clearRequestData = () => {
  sessionStorage.removeItem(OTP_REQUEST_KEY);
};

// Store the last OTP (for development mode display)
let lastReceivedOtp: string | null = null;

/**
 * Send OTP to mobile number via WhatsApp
 * Calls the backend API which handles WhatsApp integration
 */
export const sendOtp = async (mobile: string): Promise<SendOtpResponse> => {
  // Validate mobile number
  if (!mobile || !/^[6-9]\d{9}$/.test(mobile)) {
    throw new Error('Invalid mobile number');
  }

  try {
    // Call backend API
    const response = await api.post<SendOtpResponse>('/otp/send', {
      mobile,
      channel: 'whatsapp'
    });

    // Store requestId for verification
    if (response.data.requestId) {
      storeRequestData({
        mobile,
        requestId: response.data.requestId,
        timestamp: Date.now()
      });
    }

    // Store OTP if received (development mode only)
    if (response.data.otp) {
      lastReceivedOtp = response.data.otp;
    }

    return response.data;
  } catch (error: any) {
    console.error('Send OTP Error:', error);
    throw new Error(error.message || 'Failed to send OTP. Please try again.');
  }
};

/**
 * Verify OTP entered by user
 * Calls the backend API for verification
 */
export const verifyOtp = async (
  mobile: string, 
  otp: string, 
  requestId?: string
): Promise<VerifyOtpResponse> => {
  try {
    // Validate inputs
    if (!otp || otp.length !== 6 || !/^\d{6}$/.test(otp)) {
      throw new Error('Please enter a valid 6-digit OTP');
    }

    // Get requestId from storage if not provided
    const storedData = getRequestData();
    const finalRequestId = requestId || storedData?.requestId;

    if (!finalRequestId) {
      throw new Error('OTP session expired. Please request a new OTP.');
    }

    // Call backend API
    const response = await api.post<VerifyOtpResponse>('/otp/verify', {
      mobile,
      otp,
      requestId: finalRequestId
    });

    // Clear request data on successful verification
    if (response.data.verified) {
      clearRequestData();
      lastReceivedOtp = null;
    }

    return response.data;
  } catch (error: any) {
    console.error('Verify OTP Error:', error);
    throw new Error(error.message || 'Failed to verify OTP. Please try again.');
  }
};

/**
 * Resend OTP
 * Clears previous OTP data and sends new OTP
 */
export const resendOtp = async (mobile: string): Promise<SendOtpResponse> => {
  // Clear previous request data
  clearRequestData();
  lastReceivedOtp = null;
  
  try {
    // Call backend API
    const response = await api.post<SendOtpResponse>('/otp/resend', {
      mobile,
      channel: 'whatsapp'
    });

    // Store new requestId
    if (response.data.requestId) {
      storeRequestData({
        mobile,
        requestId: response.data.requestId,
        timestamp: Date.now()
      });
    }

    // Store OTP if received (development mode only)
    if (response.data.otp) {
      lastReceivedOtp = response.data.otp;
    }

    return response.data;
  } catch (error: any) {
    console.error('Resend OTP Error:', error);
    throw new Error(error.message || 'Failed to resend OTP. Please try again.');
  }
};

/**
 * Check if mobile is already verified
 * Can be used to skip verification for already verified numbers
 */
export const isMobileVerified = async (mobile: string): Promise<boolean> => {
  try {
    const response = await api.post<CheckVerifiedResponse>('/otp/check-verified', {
      mobile
    });

    return response.data.verified;
  } catch (error) {
    return false;
  }
};

/**
 * Get current request ID (for demo/debug purposes)
 */
export const getCurrentRequestId = (): string | null => {
  const data = getRequestData();
  return data?.requestId || null;
};

/**
 * Get the last received OTP (for development mode display)
 */
export const getLastOtp = (): string | null => {
  return lastReceivedOtp;
};
