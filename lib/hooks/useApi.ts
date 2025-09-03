import { useState, useEffect, useCallback } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '../firebase/config';
import { ApiResponse } from '../types';
import { retryApiCall, RetryOptions } from '../utils/retry';

// Enhanced API state interface
interface ApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  isRetrying: boolean;
  retryCount: number;
}

interface UseApiOptions extends Partial<RetryOptions> {
  enableRetry?: boolean;
}

// Generic API hook for GET requests with retry support
export function useApi<T>(
  endpoint: string, 
  dependencies: unknown[] = [],
  options: UseApiOptions = {}
) {
  const { enableRetry = true, maxAttempts = 3, delay = 1000, ...retryOptions } = options;
  
  const [state, setState] = useState<ApiState<T>>({
    data: null,
    loading: true,
    error: null,
    isRetrying: false,
    retryCount: 0,
  });

  const fetchData = useCallback(async (isRetry = false) => {
    setState(prev => ({ 
      ...prev, 
      loading: !isRetry, 
      isRetrying: isRetry,
      error: null 
    }));

    try {
      const apiCall = () => fetch(`/api${endpoint}`);
      
      const response = enableRetry 
        ? await retryApiCall(apiCall, {
            maxAttempts,
            delay,
            ...retryOptions,
            onRetry: (attempt, error) => {
              setState(prev => ({ 
                ...prev, 
                retryCount: attempt,
                isRetrying: true 
              }));
            }
          })
        : await apiCall();

      const result: ApiResponse<T> = await response.json();

      if (result.success) {
        setState({
          data: result.data || null,
          loading: false,
          error: null,
          isRetrying: false,
          retryCount: 0,
        });
      } else {
        setState({
          data: null,
          loading: false,
          error: result.error || 'Unknown error occurred',
          isRetrying: false,
          retryCount: 0,
        });
      }
    } catch (err) {
      setState({
        data: null,
        loading: false,
        error: err instanceof Error ? err.message : 'Network error',
        isRetrying: false,
        retryCount: 0,
      });
    }
  }, [endpoint, enableRetry, maxAttempts, delay, retryOptions]);

  useEffect(() => {
    fetchData();
  }, [...dependencies, fetchData]);

  const refetch = useCallback(() => fetchData(false), [fetchData]);
  const retry = useCallback(() => fetchData(true), [fetchData]);

  return { 
    ...state, 
    refetch, 
    retry 
  };
}

// Hook for authenticated API requests with retry support
export function useAuthenticatedApi() {
  const [user] = useAuthState(auth);

  const makeRequest = async <T>(
    endpoint: string,
    options: RequestInit = {},
    retryOptions: UseApiOptions = {}
  ): Promise<ApiResponse<T>> => {
    if (!user) {
      throw new Error('User not authenticated');
    }

    const token = await user.getIdToken();
    
    const apiCall = () => fetch(`/api${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...options.headers,
      },
    });

    const { enableRetry = true, maxAttempts = 3, delay = 1000, ...otherRetryOptions } = retryOptions;

    const response = enableRetry 
      ? await retryApiCall(apiCall, {
          maxAttempts,
          delay,
          ...otherRetryOptions,
          shouldRetry: (error) => {
            // Don't retry authentication errors
            if ('status' in error && (error as any).status === 401) {
              return false;
            }
            return true;
          }
        })
      : await apiCall();

    return response.json();
  };

  const get = async <T>(endpoint: string, retryOptions?: UseApiOptions): Promise<ApiResponse<T>> => {
    return makeRequest<T>(endpoint, { method: 'GET' }, retryOptions);
  };

  const post = async <T>(endpoint: string, data: unknown, retryOptions?: UseApiOptions): Promise<ApiResponse<T>> => {
    return makeRequest<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    }, { ...retryOptions, enableRetry: false }); // Don't retry POST by default
  };

  const put = async <T>(endpoint: string, data: unknown, retryOptions?: UseApiOptions): Promise<ApiResponse<T>> => {
    return makeRequest<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    }, { ...retryOptions, enableRetry: false }); // Don't retry PUT by default
  };

  const del = async <T>(endpoint: string, retryOptions?: UseApiOptions): Promise<ApiResponse<T>> => {
    return makeRequest<T>(endpoint, { method: 'DELETE' }, { ...retryOptions, enableRetry: false }); // Don't retry DELETE by default
  };

  return { get, post, put, delete: del, isAuthenticated: !!user };
}

// Specific hooks for common API calls
export function useEvents() {
  return useApi('/events');
}

export function useNews() {
  return useApi('/news');
}

export function useProducts() {
  return useApi('/products');
}

export function usePilots() {
  return useApi('/pilots');
}

export function useTeams() {
  return useApi('/teams');
}

export function useTracks() {
  return useApi('/tracks');
}

// Hook for featured content
export function useFeaturedProducts() {
  return useApi('/products?featured=true');
}

export function useRecentNews(limit: number = 5) {
  return useApi(`/news?limit=${limit}`, [limit]);
}

export function useUpcomingEvents(limit: number = 3) {
  return useApi(`/events?status=future&limit=${limit}`, [limit]);
}