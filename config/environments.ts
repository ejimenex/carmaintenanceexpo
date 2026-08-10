// Different environment configurations
// This file allows you to easily switch between different environments

export const ENVIRONMENTS = {
  development: {
    API_BASE_URL: 'https://localhost:44373/api',
    API_TIMEOUT: 10000,
    DEBUG_API_CALLS: true,
    DEBUG_STORAGE: true,
  },
  
  staging: {
    API_BASE_URL: 'https://staging-api.yourdomain.com/api',
    API_TIMEOUT: 15000,
    DEBUG_API_CALLS: true,
    DEBUG_STORAGE: false,
  },
  
  production: {
    API_BASE_URL: 'https://api.yourdomain.com/api',
    API_TIMEOUT: 10000,
    DEBUG_API_CALLS: false,
    DEBUG_STORAGE: false,
  },
  
  // Local network testing (for testing on physical devices)
  localNetwork: {
    API_BASE_URL: 'http://192.168.1.100:5000/api', // Replace with your computer's IP
    API_TIMEOUT: 10000,
    DEBUG_API_CALLS: true,
    DEBUG_STORAGE: true,
  }
};

// Helper function to get current environment
export const getCurrentEnvironment = () => {
  if (__DEV__) {
    // In development, you can switch between different configs
    // Change this to test different environments
    return ENVIRONMENTS.development;
    // return ENVIRONMENTS.localNetwork; // Uncomment to test on physical device
  }
  
  // In production builds, always use production config
  return ENVIRONMENTS.production;
};

// Export current environment config
export const CURRENT_ENV = getCurrentEnvironment();
