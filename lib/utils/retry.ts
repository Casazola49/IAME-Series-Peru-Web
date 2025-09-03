// Retry utility for failed operations
export interface RetryOptions {
  maxAttempts?: number;
  delay?: number;
  backoff?: 'linear' | 'exponential';
  shouldRetry?: (error: Error) => boolean;
  onRetry?: (attempt: number, error: Error) => void;
}

export class RetryError extends Error {
  constructor(
    message: string,
    public attempts: number,
    public lastError: Error
  ) {
    super(message);
    this.name = 'RetryError';
  }
}

export async function withRetry<T>(
  operation: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const {
    maxAttempts = 3,
    delay = 1000,
    backoff = 'exponential',
    shouldRetry = (error) => !isClientError(error),
    onRetry
  } = options;

  let lastError: Error;
  
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error as Error;
      
      if (attempt === maxAttempts || !shouldRetry(lastError)) {
        throw new RetryError(
          `Operation failed after ${attempt} attempts: ${lastError.message}`,
          attempt,
          lastError
        );
      }

      onRetry?.(attempt, lastError);

      // Calculate delay based on backoff strategy
      const currentDelay = backoff === 'exponential' 
        ? delay * Math.pow(2, attempt - 1)
        : delay * attempt;

      await sleep(currentDelay);
    }
  }

  throw lastError!;
}

// Helper function to determine if error is a client error (4xx)
function isClientError(error: Error): boolean {
  if ('status' in error) {
    const status = (error as any).status;
    return status >= 400 && status < 500;
  }
  return false;
}

// Sleep utility
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Retry hook for React components
import { useState, useCallback } from 'react';

export interface UseRetryState {
  isRetrying: boolean;
  retryCount: number;
  lastError: Error | null;
}

export function useRetry<T>(
  operation: () => Promise<T>,
  options: RetryOptions = {}
) {
  const [state, setState] = useState<UseRetryState>({
    isRetrying: false,
    retryCount: 0,
    lastError: null
  });

  const execute = useCallback(async (): Promise<T> => {
    setState(prev => ({ ...prev, isRetrying: true }));

    try {
      const result = await withRetry(operation, {
        ...options,
        onRetry: (attempt, error) => {
          setState(prev => ({ 
            ...prev, 
            retryCount: attempt,
            lastError: error 
          }));
          options.onRetry?.(attempt, error);
        }
      });

      setState(prev => ({ ...prev, isRetrying: false, lastError: null }));
      return result;
    } catch (error) {
      setState(prev => ({ 
        ...prev, 
        isRetrying: false, 
        lastError: error as Error 
      }));
      throw error;
    }
  }, [operation, options]);

  const reset = useCallback(() => {
    setState({
      isRetrying: false,
      retryCount: 0,
      lastError: null
    });
  }, []);

  return {
    ...state,
    execute,
    reset
  };
}

// API-specific retry wrapper
export async function retryApiCall<T>(
  apiCall: () => Promise<T>,
  options: Partial<RetryOptions> = {}
): Promise<T> {
  return withRetry(apiCall, {
    maxAttempts: 3,
    delay: 1000,
    backoff: 'exponential',
    shouldRetry: (error) => {
      // Don't retry client errors (4xx) except for 408, 429
      if ('status' in error) {
        const status = (error as any).status;
        if (status >= 400 && status < 500) {
          return status === 408 || status === 429; // Timeout or Rate Limited
        }
      }
      return true; // Retry network errors and 5xx errors
    },
    ...options
  });
}

// Fetch with retry
export async function fetchWithRetry(
  url: string,
  options: RequestInit = {},
  retryOptions: RetryOptions = {}
): Promise<Response> {
  return retryApiCall(async () => {
    const response = await fetch(url, options);
    
    if (!response.ok) {
      const error = new Error(`HTTP ${response.status}: ${response.statusText}`) as any;
      error.status = response.status;
      error.response = response;
      throw error;
    }
    
    return response;
  }, retryOptions);
}

// Additional functions for testing
export interface RetryConfig {
  maxAttempts: number;
  baseDelay: number;
  backoffMultiplier: number;
}

export const retryWithBackoff = async <T>(
  operation: () => Promise<T>,
  config: { maxAttempts: number; baseDelay: number }
): Promise<T> => {
  return withRetry(operation, {
    maxAttempts: config.maxAttempts,
    delay: config.baseDelay,
    backoff: 'exponential'
  });
};

export const createRetryConfig = (options: Partial<RetryConfig>): RetryConfig => {
  return {
    maxAttempts: options.maxAttempts || 3,
    baseDelay: options.baseDelay || 1000,
    backoffMultiplier: options.backoffMultiplier || 2
  };
};