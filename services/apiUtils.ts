import { ApiResponse } from './apiFetch';

// Utility functions for handling standardized API responses

/**
 * Check if the API response is successful
 */
export const isApiSuccess = <T>(response: ApiResponse<T>): boolean => {
  return response.success === true;
};

/**
 * Get error messages from API response
 */
export const getApiErrors = <T>(response: ApiResponse<T>): string[] => {
  return response.errors || [];
};

/**
 * Get the first error message from API response
 */
export const getFirstApiError = <T>(response: ApiResponse<T>): string | null => {
  const errors = getApiErrors(response);
  return errors.length > 0 ? errors[0] : null;
};

/**
 * Check if the response has pagination data
 */
export const hasPagination = <T>(response: ApiResponse<T>): boolean => {
  return response.totalCount > 0 && response.totalPages > 0;
};

/**
 * Get pagination info from API response
 */
export const getPaginationInfo = <T>(response: ApiResponse<T>) => {
  return {
    page: response.page,
    limit: response.limit,
    totalCount: response.totalCount,
    totalPages: response.totalPages,
    hasNext: response.page < response.totalPages,
    hasPrev: response.page > 1,
  };
};

/**
 * Extract data from API response with error handling
 */
export const extractApiData = <T>(response: ApiResponse<T>): T | null => {
  if (!isApiSuccess(response)) {
    const error = getFirstApiError(response);
    throw new Error(error || 'API request failed');
  }
  return response.data;
};

/**
 * Handle API response with success/error callbacks
 */
export const handleApiResponse = <T>(
  response: ApiResponse<T>,
  onSuccess: (data: T) => void,
  onError?: (errors: string[]) => void
) => {
  if (isApiSuccess(response)) {
    onSuccess(response.data);
  } else {
    const errors = getApiErrors(response);
    if (onError) {
      onError(errors);
    } else {
      console.error('API Error:', errors);
    }
  }
};

/**
 * Create a mock API response for testing
 */
export const createMockApiResponse = <T>(
  data: T,
  options: Partial<ApiResponse<T>> = {}
): ApiResponse<T> => {
  return {
    data,
    message: options.message || 'Success',
    success: options.success !== undefined ? options.success : true,
    errors: options.errors || [],
    page: options.page || 1,
    limit: options.limit || 10,
    totalCount: options.totalCount || 0,
    totalPages: options.totalPages || 1,
  };
};

/**
 * Create a mock error API response for testing
 */
export const createMockErrorResponse = <T>(
  errors: string[],
  message?: string
): ApiResponse<T> => {
  return {
    data: null as T,
    message: message || 'Request failed',
    success: false,
    errors,
    page: 1,
    limit: 10,
    totalCount: 0,
    totalPages: 1,
  };
};
