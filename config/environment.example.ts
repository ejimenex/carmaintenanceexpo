// Environment configuration example
// Copy this file to environment.ts and update the values as needed

export const ENV = {
  // API Configuration
  API_BASE_URL: __DEV__ 
    ? 'https://localhost:44373/api' // Development URL - CHANGE THIS
    : 'https://your-production-api.com/api', // Production URL - CHANGE THIS
  
  // API Settings
  API_TIMEOUT: 10000, // 10 seconds
  API_RETRY_ATTEMPTS: 3,
  
  // Environment
  NODE_ENV: __DEV__ ? 'development' : 'production',
  
  // Debug settings
  DEBUG_API_CALLS: __DEV__, // Log API calls in development
  DEBUG_STORAGE: __DEV__, // Log AsyncStorage operations in development
};

// Helper function to get API base URL
export const getApiBaseUrl = (): string => {
  return ENV.API_BASE_URL;
};

// Helper function to check if we're in development
export const isDevelopment = (): boolean => {
  return __DEV__;
};

// Helper function to check if we're in production
export const isProduction = (): boolean => {
  return !__DEV__;
};

