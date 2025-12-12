import axios, { AxiosInstance, AxiosError } from 'axios';
import { API_CONFIG } from '@/config/api.config';
import { toast } from 'sonner';

/**
 * Hardcoded auth-info token for testing
 * TODO: Replace with actual auth token from authentication system
 */
const HARDCODED_AUTH_TOKEN = 'eyJleHAiOjE3NjI1ODY2MDgsImlhdCI6MTc2MjU4NjMwOCwianRpIjoib25ydHJvOmUzOWNmNGM2LTYyMGUtNDY3My1iYTIzLTQxYjQ2NWNkNzcyNyIsImlzcyI6Imh0dHBzOi8vMTAuMS4wLjEwOjMwMTY4L3JlYWxtcy9yb290IiwiYXVkIjpbImNvbnRyb2xsZXIiLCJhY2NvdW50Il0sInN1YiI6ImY3NmMwN2VlLTAxNzItNDc4NS04YjliLWI3YjEwMjI2MmYwYiIsInR5cCI6IkJlYXJlciIsImF6cCI6ImNvbnRyb2xsZXIiLCJzaWQiOiIwYmFiMWNmYi00MWY2LTQ5MmYtYWI0Yy1mYTMxNTViOGI3ZjMiLCJhY3IiOiIxIiwiYWxsb3dlZC1vcmlnaW5zIjpbIioiXSwicmVhbG1fYWNjZXNzIjp7InJvbGVzIjpbImRlZmF1bHQtcm9sZXMtcm9vdCIsIm9mZmxpbmVfYWNjZXNzIiwiYWRtaW4iLCJ1bWFfYXV0aG9yaXphdGlvbiJdfSwicmVzb3VyY2VfYWNjZXNzIjp7ImFjY291bnQiOnsicm9sZXMiOlsibWFuYWdlLWFjY291bnQiLCJtYW5hZ2UtYWNjb3VudC1saW5rcyIsInZpZXctcHJvZmlsZSJdfX0sInNjb3BlIjoicHJvZmlsZSBlbWFpbCIsImVtYWlsX3ZlcmlmaWVkIjp0cnVlLCJuYW1lIjoiQmlsYWwgS2x1aXN6IiwicmVhbG0iOiJyb290IiwicHJlZmVycmVkX3VzZXJuYW1lIjoiYWRtaW4iLCJnaXZlbl9uYW1lIjoiQmlsYWwiLCJmYW1pbHlfbmFtZSI6IktsdWlzeiIsImVtYWlsIjoidGVzdEBleGFtcGxlLmNvbSJ9';

/**
 * Create axios instance with default configuration
 */
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_CONFIG.baseURL,
  timeout: API_CONFIG.timeout,
  headers: API_CONFIG.headers,
});

/**
 * Request interceptor - add authentication headers
 */
apiClient.interceptors.request.use(
  (config) => {
    // Use hardcoded auth-info token for testing
    config.headers['auth-info'] = HARDCODED_AUTH_TOKEN;

    // Log requests in development
    if (import.meta.env.DEV) {
      console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`, config.data);
      console.log('[API Headers]', config.headers);
    }

    return config;
  },
  (error) => {
    console.error('[API Request Error]', error);
    return Promise.reject(error);
  }
);

/**
 * Response interceptor - handle errors globally
 */
apiClient.interceptors.response.use(
  (response) => {
    // Log responses in development
    if (import.meta.env.DEV) {
      console.log(`[API Response] ${response.config.url}`, response.data);
    }
    return response;
  },
  (error: AxiosError) => {
    // Handle different error types
    if (error.response) {
      // Server responded with error status
      const status = error.response.status;
      const message = (error.response.data as { message?: string })?.message || error.message;

      switch (status) {
        case 401:
          toast.error('Unauthorized - Please login again');
          break;
        case 403:
          toast.error('Forbidden - You do not have permission');
          break;
        case 404:
          toast.error('Resource not found');
          break;
        case 500:
          toast.error('Server error - Please try again later');
          break;
        default:
          toast.error(message || 'An error occurred');
      }
    } else if (error.request) {
      // Request made but no response received
      toast.error('Network error - Please check your connection');
    } else {
      // Something else happened
      toast.error(error.message || 'An unexpected error occurred');
    }

    console.error('[API Error]', error);
    return Promise.reject(error);
  }
);

/**
 * Helper to handle API errors
 */
export function handleApiError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    return (error.response?.data as { message?: string })?.message || error.message;
  }
  return 'An unexpected error occurred';
}
