import axios from 'axios';
import { ENV } from '../../config/env';

export const apiClient = axios.create({
  baseURL: ENV.API_BASE_URL,
  timeout: 30000, // 30 seconds timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to handle network error wrapping and standard HTTP status categories
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Standardize error payload details
    const category = !error.response
      ? 'OFFLINE'
      : error.response.status === 400
      ? 'VALIDATION'
      : error.response.status === 401
      ? 'AUTH'
      : error.response.status === 404
      ? 'NOT_FOUND'
      : error.response.status === 410
      ? 'EXPIRED'
      : error.response.status === 429
      ? 'RATE_LIMIT'
      : 'SERVER';

    const message = error.response?.data?.message || error.message || 'An unexpected error occurred.';
    
    return Promise.reject({
      category,
      message,
      recoverable: category !== 'AUTH' && category !== 'EXPIRED',
      statusCode: error.response?.status,
      timestamp: new Date(),
    });
  }
);
