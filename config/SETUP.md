# Environment Setup Guide

## ✅ What's Been Configured

### 1. Environment Configuration Files
- `config/environment.ts` - Main environment configuration
- `config/environments.ts` - Multiple environment presets
- `config/environment.example.ts` - Example configuration

### 2. API Configuration
- **Base URL**: `http://localhost:5000/api` (development)
- **Login Endpoint**: `/Auth/login`
- **Request Structure**: `{ "username": "string", "password": "string" }`

### 3. Updated Files
- `services/apiFetch.ts` - Now uses centralized environment config
- `app/login.tsx` - Updated to use `username` instead of `userName`
- `services/types.ts` - Updated User interface to use `username`

## 🚀 How to Use

### Current Configuration
Your app is now configured to:
1. Send login requests to: `http://localhost:5000/api/Auth/login`
2. Use the structure: `{ "username": "string", "password": "string" }`
3. Store authentication tokens in AsyncStorage
4. Handle API responses with the standardized format

### Testing the Login
1. Make sure your API server is running on `http://localhost:5000`
2. The login endpoint should accept POST requests to `/api/Auth/login`
3. Expected request body:
   ```json
   {
     "username": "your_username",
     "password": "your_password"
   }
   ```

### Switching Environments
To test on different environments, edit `config/environments.ts`:

```typescript
// In getCurrentEnvironment() function, change:
return ENVIRONMENTS.development; // For localhost
// to:
return ENVIRONMENTS.localNetwork; // For testing on physical device
```

### For Physical Device Testing
1. Find your computer's IP address
2. Update `config/environments.ts`:
   ```typescript
   localNetwork: {
     API_BASE_URL: 'http://YOUR_IP_ADDRESS:5000/api',
     // ... other settings
   }
   ```
3. Change the environment in `getCurrentEnvironment()` to `ENVIRONMENTS.localNetwork`

## 🔧 Debugging

The app now includes extensive logging:
- Login button press detection
- API call details
- Response handling
- Error messages

Check the console/logs to see what's happening during login attempts.

## 📝 Next Steps

1. **Test the login** with your actual API server
2. **Verify the endpoint** is working with the correct structure
3. **Check network connectivity** if you get connection errors
4. **Update environment configs** for different deployment stages

## 🆘 Troubleshooting

### Common Issues:
1. **Network Error**: Make sure your API server is running on port 5000
2. **CORS Error**: Configure your API server to allow requests from your app
3. **404 Error**: Verify the endpoint path is `/api/Auth/login`
4. **Authentication Error**: Check that your API expects `username` and `password` fields
