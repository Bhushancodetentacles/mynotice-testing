// Environment Configuration
export const config = {
  apiUrl: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  razorpayKeyId: import.meta.env.VITE_RAZORPAY_KEY_ID || '',
  appEnv: import.meta.env.VITE_APP_ENV || 'development',
  isDevelopment: import.meta.env.VITE_APP_ENV === 'development',
  isProduction: import.meta.env.VITE_APP_ENV === 'production',
} as const;

// Validate required environment variables
const validateEnv = () => {
  const requiredVars = {
    VITE_API_URL: config.apiUrl,
    VITE_RAZORPAY_KEY_ID: config.razorpayKeyId,
  };

  const missing = Object.entries(requiredVars)
    .filter(([_, value]) => !value)
    .map(([key]) => key);

  if (missing.length > 0) {
    console.warn(
      `Warning: Missing required environment variables: ${missing.join(', ')}`
    );
  }
};

// Run validation in development mode
if (config.isDevelopment) {
  validateEnv();
}

export default config;
