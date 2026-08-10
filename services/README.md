# API Service Documentation

This directory contains a comprehensive API service setup for the MaintenanceExpo app.

## Files Overview

- `apiFetch.ts` - Main API service with authentication and generic HTTP methods
- `types.ts` - TypeScript type definitions for API responses and data models
- `endpoints.ts` - Centralized API endpoint configuration
- `maintenanceService.ts` - Specialized service for maintenance-related operations
- `index.ts` - Barrel export file for clean imports

## Quick Start

### Basic Usage

```typescript
import { apiService } from '@/services';

// GET request
const response = await apiService.get('/users');

// POST request
const newUser = await apiService.post('/users', { name: 'John', email: 'john@example.com' });

// PUT request
const updatedUser = await apiService.put('/users/123', { name: 'John Smith' });

// DELETE request
await apiService.delete('/users/123');
```

### Authentication

```typescript
import { apiService } from '@/services';

// Login
const loginResponse = await apiService.login({
  email: 'user@example.com',
  password: 'password123'
});

// Check authentication status
const isAuthenticated = await apiService.isAuthenticated();

// Get current user
const currentUser = await apiService.getCurrentUser();

// Logout
await apiService.logout();
```

### Maintenance Service

```typescript
import { maintenanceService } from '@/services';

// Get maintenance requests
const requests = await maintenanceService.getMaintenanceRequests({
  page: 1,
  limit: 10,
  status: 'pending'
});

// Create new request
const newRequest = await maintenanceService.createMaintenanceRequest({
  title: 'Fix equipment',
  description: 'Equipment needs repair',
  priority: 'high',
  category: 'Equipment',
  location: 'Warehouse A'
});
```

## Features

### 🔐 Authentication
- Automatic token management with AsyncStorage
- Token refresh handling
- Automatic logout on token expiration
- Secure token storage

### 🌐 HTTP Methods
- GET, POST, PUT, PATCH, DELETE
- Request/Response interceptors
- Automatic error handling
- TypeScript support

### 🔄 Error Handling
- Centralized error processing
- Network error detection
- HTTP status code handling
- User-friendly error messages

### 📱 React Native Integration
- AsyncStorage for token persistence
- Proper error handling for mobile
- Network connectivity awareness

### 🎯 TypeScript Support
- Full type safety
- IntelliSense support
- Compile-time error checking

## Configuration

### Environment Setup

The API service automatically detects the environment and uses appropriate URLs:

```typescript
const API_BASE_URL = __DEV__ 
  ? 'http://localhost:3000/api' // Development
  : 'https://your-production-api.com/api'; // Production
```

### Custom Configuration

```typescript
import { apiService } from '@/services';

// Change base URL
apiService.setBaseURL('https://new-api-url.com/api');

// Set timeout
apiService.setTimeout(15000); // 15 seconds

// Set auth token manually
apiService.setAuthToken('your-token-here');
```

## Error Handling

The API service provides comprehensive error handling:

```typescript
try {
  const response = await apiService.get('/some-endpoint');
  // Handle success
} catch (error) {
  // Error object structure:
  // {
  //   message: string,
  //   status?: number,
  //   code?: string,
  //   details?: any
  // }
  
  if (error.status === 401) {
    // Handle unauthorized
  } else if (error.status === 403) {
    // Handle forbidden
  } else if (error.status >= 500) {
    // Handle server error
  }
}
```

## Adding New Endpoints

1. Add the endpoint to `endpoints.ts`:
```typescript
export const API_ENDPOINTS = {
  // ... existing endpoints
  NEW_FEATURE: {
    BASE: '/new-feature',
    LIST: '/new-feature',
    CREATE: '/new-feature',
    UPDATE: (id: string) => `/new-feature/${id}`,
  },
};
```

2. Create a service file if needed:
```typescript
// services/newFeatureService.ts
import { apiService } from './apiFetch';
import { API_ENDPOINTS } from './endpoints';

class NewFeatureService {
  async getItems() {
    return apiService.get(API_ENDPOINTS.NEW_FEATURE.LIST);
  }
  
  async createItem(data: any) {
    return apiService.post(API_ENDPOINTS.NEW_FEATURE.CREATE, data);
  }
}

export const newFeatureService = new NewFeatureService();
```

3. Export from `index.ts`:
```typescript
export { newFeatureService } from './newFeatureService';
```

## Best Practices

1. **Always use try-catch blocks** when calling API methods
2. **Handle loading states** in your components
3. **Provide user feedback** for errors and success states
4. **Use TypeScript types** for better development experience
5. **Test error scenarios** to ensure proper error handling
6. **Keep API calls in services** rather than directly in components

## Troubleshooting

### Common Issues

1. **Network errors**: Check your internet connection and API server status
2. **Authentication errors**: Ensure tokens are properly stored and valid
3. **CORS issues**: Configure your API server to allow requests from your app
4. **Timeout errors**: Increase timeout value if needed

### Debug Mode

Enable debug logging by setting:
```typescript
// In your app initialization
console.log('API Base URL:', apiService.getBaseURL());
```

## Contributing

When adding new features to the API service:

1. Follow the existing patterns
2. Add proper TypeScript types
3. Include error handling
4. Update this documentation
5. Update examples in this document when API patterns change
