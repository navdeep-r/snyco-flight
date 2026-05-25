import axios, { AxiosError } from 'axios';

const RETRYABLE_STATUS = new Set([429, 502, 503, 504]);
const DEFAULT_MAX_RETRIES = 3;

export async function retryWithBackoff<T>(fn: () => Promise<T>, maxRetries = DEFAULT_MAX_RETRIES): Promise<T> {
  let attempt = 0;
  let lastError: unknown;

  while (attempt <= maxRetries) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      const status = error instanceof AxiosError ? error.response?.status : undefined;
      const isRetryable = status === undefined || RETRYABLE_STATUS.has(status);
      const isClientError = status !== undefined && status >= 400 && status < 500 && status !== 429;

      if (isClientError || attempt >= maxRetries || !isRetryable) {
        throw error;
      }

      attempt += 1;
      const delayMs = Math.min(1000 * 2 ** (attempt - 1), 8000);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  throw lastError;
}
