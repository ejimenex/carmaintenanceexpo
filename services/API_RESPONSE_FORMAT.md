# Standardized API Response Format

This document describes the standardized API response format used throughout the vehicle maintenance application.

## Response Structure

All API responses follow this consistent structure:

```typescript
export interface ApiResponse<T = any> {
  data: T;                    // The actual response data
  message?: string;           // Optional success/error message
  success: boolean;           // Whether the request was successful
  errors?: string[];          // Array of error messages (if any)
  page: number;               // Current page number (for paginated responses)
  limit: number;              // Number of items per page
  totalCount: number;         // Total number of items available
  totalPages: number;         // Total number of pages
}
```

## Response Examples

### Successful Response (Single Item)
```json
{
  "data": {
    "id": "123",
    "userName": "john_doe",
    "name": "John Doe",
    "role": "technician"
  },
  "message": "User retrieved successfully",
  "success": true,
  "errors": [],
  "page": 1,
  "limit": 10,
  "totalCount": 1,
  "totalPages": 1
}
```

### Successful Response (Paginated List)
```json
{
  "data": [
    {
      "id": "1",
      "title": "Fix conveyor belt",
      "status": "pending",
      "priority": "high"
    },
    {
      "id": "2", 
      "title": "Replace motor",
      "status": "in_progress",
      "priority": "medium"
    }
  ],
  "message": "Maintenance requests retrieved successfully",
  "success": true,
  "errors": [],
  "page": 1,
  "limit": 10,
  "totalCount": 25,
  "totalPages": 3
}
```

### Error Response
```json
{
  "data": null,
  "message": "Validation failed",
  "success": false,
  "errors": [
    "Username is required",
    "Password must be at least 8 characters"
  ],
  "page": 1,
  "limit": 10,
  "totalCount": 0,
  "totalPages": 1
}
```

## Utility Functions

The API service provides utility functions to work with the standardized response format:

### `isApiSuccess(response)`
Check if the API response is successful.

```typescript
import { isApiSuccess } from '@/services';

const response = await apiService.get('/users');
if (isApiSuccess(response)) {
  console.log('Success:', response.data);
} else {
  console.log('Failed:', response.errors);
}
```

### `getApiErrors(response)`
Get error messages from the API response.

```typescript
import { getApiErrors } from '@/services';

const response = await apiService.get('/users');
const errors = getApiErrors(response);
if (errors.length > 0) {
  console.error('Errors:', errors);
}
```

### `getPaginationInfo(response)`
Get pagination information from the response.

```typescript
import { getPaginationInfo } from '@/services';

const response = await apiService.get('/maintenance/requests');
const pagination = getPaginationInfo(response);
console.log('Current page:', pagination.page);
console.log('Total pages:', pagination.totalPages);
console.log('Has next page:', pagination.hasNext);
```

### `extractApiData(response)`
Extract data from API response with automatic error handling.

```typescript
import { extractApiData } from '@/services';

try {
  const response = await apiService.get('/users');
  const data = extractApiData(response);
  console.log('Data:', data);
} catch (error) {
  console.error('Failed to extract data:', error.message);
}
```

### `handleApiResponse(response, onSuccess, onError)`
Handle API response with success and error callbacks.

```typescript
import { handleApiResponse } from '@/services';

const response = await apiService.get('/maintenance/requests');
handleApiResponse(
  response,
  (data) => {
    console.log('Success! Data:', data);
    setMaintenanceRequests(data);
  },
  (errors) => {
    console.error('API errors:', errors);
    setError(errors.join(', '));
  }
);
```

## Usage in React Components

### Basic Usage
```typescript
import React, { useState, useEffect } from 'react';
import { apiService, isApiSuccess, getApiErrors } from '@/services';

export default function MaintenanceList() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchRequests = async () => {
      setLoading(true);
      try {
        const response = await apiService.get('/maintenance/requests');
        
        if (isApiSuccess(response)) {
          setRequests(response.data);
        } else {
          const errors = getApiErrors(response);
          setError(errors.join(', '));
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, []);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      {requests.map(request => (
        <div key={request.id}>{request.title}</div>
      ))}
    </div>
  );
}
```

### With Pagination
```typescript
import React, { useState, useEffect } from 'react';
import { apiService, isApiSuccess, getPaginationInfo } from '@/services';

export default function PaginatedList() {
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const fetchData = async (page = 1) => {
    try {
      const response = await apiService.get(`/items?page=${page}&limit=10`);
      
      if (isApiSuccess(response)) {
        setData(response.data);
        setPagination(getPaginationInfo(response));
      }
    } catch (error) {
      console.error('Failed to fetch data:', error);
    }
  };

  useEffect(() => {
    fetchData(currentPage);
  }, [currentPage]);

  const handleNextPage = () => {
    if (pagination?.hasNext) {
      setCurrentPage(prev => prev + 1);
    }
  };

  const handlePrevPage = () => {
    if (pagination?.hasPrev) {
      setCurrentPage(prev => prev - 1);
    }
  };

  return (
    <div>
      {data.map(item => (
        <div key={item.id}>{item.name}</div>
      ))}
      
      <div>
        <button onClick={handlePrevPage} disabled={!pagination?.hasPrev}>
          Previous
        </button>
        <span>Page {pagination?.page} of {pagination?.totalPages}</span>
        <button onClick={handleNextPage} disabled={!pagination?.hasNext}>
          Next
        </button>
      </div>
    </div>
  );
}
```

## Error Handling Best Practices

1. **Always check `success` field** before accessing `data`
2. **Use utility functions** for consistent error handling
3. **Display user-friendly error messages** from the `errors` array
4. **Handle network errors** separately from API errors
5. **Provide loading states** for better user experience

## Migration from Old Format

If you have existing code using the old API response format, update it as follows:

### Before (Old Format)
```typescript
const response = await apiService.get('/users');
if (response.success) {
  console.log(response.data);
}
```

### After (New Format)
```typescript
const response = await apiService.get('/users');
if (isApiSuccess(response)) {
  console.log(response.data);
  console.log('Total items:', response.totalCount);
}
```

The new format provides more information and better error handling while maintaining backward compatibility for the core functionality.
