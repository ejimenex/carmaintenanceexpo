# Environment Configuration

This directory contains environment configuration files for the MaintenanceExpo application.

## Files

- `environment.ts` - Main environment configuration (DO NOT commit to git)
- `environment.example.ts` - Example configuration file (safe to commit)

## Setup

1. Copy `environment.example.ts` to `environment.ts`
2. Update the values in `environment.ts` according to your environment

## Configuration Options

### API Configuration
- `API_BASE_URL`: The base URL for your API
  - Development: `http://localhost:5000/api`
  - Production: `https://your-production-api.com/api`

### API Settings
- `API_TIMEOUT`: Request timeout in milliseconds (default: 10000)
- `API_RETRY_ATTEMPTS`: Number of retry attempts for failed requests (default: 3)

### Debug Settings
- `DEBUG_API_CALLS`: Enable API call logging in development
- `DEBUG_STORAGE`: Enable AsyncStorage operation logging in development

## Usage

```typescript
import { ENV, getApiBaseUrl, isDevelopment } from '../config/environment';

// Use environment variables
const apiUrl = ENV.API_BASE_URL;
const timeout = ENV.API_TIMEOUT;

// Use helper functions
const baseUrl = getApiBaseUrl();
const isDev = isDevelopment();
```

## Security Note

Never commit the actual `environment.ts` file to version control as it may contain sensitive information. Only commit the example file.

