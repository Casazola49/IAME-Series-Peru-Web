'use client';

import { useState, useCallback, useRef } from 'react';

export interface LoadingState {
  isLoading: boolean;
  error: string | null;
  progress?: number;
}

export interface UseLoadingStateOptions {
  initialLoading?: boolean;
  timeout?: number;
  onTimeout?: () => void;
}

export function useLoadingState(options: UseLoadingStateOptions = {}) {
  const { initialLoading = false, timeout, onTimeout } = options;
  
  const [state, setState] = useState<LoadingState>({
    isLoading: initialLoading,
    error: null,
    progress: undefined,
  });

  const timeoutRef = useRef<NodeJS.Timeout>();

  const setLoading = useCallback((loading: boolean, progress?: number) => {
    setState(prev => ({
      ...prev,
      isLoading: loading,
      progress,
      error: loading ? null : prev.error, // Clear error when starting to load
    }));

    // Handle timeout
    if (loading && timeout) {
      timeoutRef.current = setTimeout(() => {
        setState(prev => ({
          ...prev,
          isLoading: false,
          error: 'La operación tardó demasiado tiempo',
        }));
        onTimeout?.();
      }, timeout);
    } else if (!loading && timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = undefined;
    }
  }, [timeout, onTimeout]);

  const setError = useCallback((error: string | null) => {
    setState(prev => ({
      ...prev,
      error,
      isLoading: false,
      progress: undefined,
    }));

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = undefined;
    }
  }, []);

  const setProgress = useCallback((progress: number) => {
    setState(prev => ({
      ...prev,
      progress: Math.max(0, Math.min(100, progress)),
    }));
  }, []);

  const reset = useCallback(() => {
    setState({
      isLoading: false,
      error: null,
      progress: undefined,
    });

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = undefined;
    }
  }, []);

  const withLoading = useCallback(async <T>(
    operation: (setProgress?: (progress: number) => void) => Promise<T>
  ): Promise<T> => {
    setLoading(true);
    
    try {
      const result = await operation(setProgress);
      setLoading(false);
      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ha ocurrido un error';
      setError(errorMessage);
      throw error;
    }
  }, [setLoading, setError, setProgress]);

  return {
    ...state,
    setLoading,
    setError,
    setProgress,
    reset,
    withLoading,
  };
}

// Hook for managing multiple loading states
export function useMultipleLoadingStates<T extends string>(keys: T[]) {
  const [states, setStates] = useState<Record<T, LoadingState>>(() =>
    keys.reduce((acc, key) => ({
      ...acc,
      [key]: { isLoading: false, error: null }
    }), {} as Record<T, LoadingState>)
  );

  const setLoading = useCallback((key: T, loading: boolean, progress?: number) => {
    setStates(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        isLoading: loading,
        progress,
        error: loading ? null : prev[key].error,
      }
    }));
  }, []);

  const setError = useCallback((key: T, error: string | null) => {
    setStates(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        error,
        isLoading: false,
        progress: undefined,
      }
    }));
  }, []);

  const setProgress = useCallback((key: T, progress: number) => {
    setStates(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        progress: Math.max(0, Math.min(100, progress)),
      }
    }));
  }, []);

  const reset = useCallback((key?: T) => {
    if (key) {
      setStates(prev => ({
        ...prev,
        [key]: { isLoading: false, error: null, progress: undefined }
      }));
    } else {
      setStates(prev =>
        keys.reduce((acc, k) => ({
          ...acc,
          [k]: { isLoading: false, error: null, progress: undefined }
        }), {} as Record<T, LoadingState>)
      );
    }
  }, [keys]);

  const withLoading = useCallback(async <R>(
    key: T,
    operation: (setProgress?: (progress: number) => void) => Promise<R>
  ): Promise<R> => {
    setLoading(key, true);
    
    try {
      const result = await operation((progress) => setProgress(key, progress));
      setLoading(key, false);
      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ha ocurrido un error';
      setError(key, errorMessage);
      throw error;
    }
  }, [setLoading, setError, setProgress]);

  const isAnyLoading = Object.values(states).some(state => state.isLoading);
  const hasAnyError = Object.values(states).some(state => state.error);

  return {
    states,
    setLoading,
    setError,
    setProgress,
    reset,
    withLoading,
    isAnyLoading,
    hasAnyError,
  };
}

// Hook for form loading states
export function useFormLoadingState() {
  const [state, setState] = useState({
    isSubmitting: false,
    isValidating: false,
    isSaving: false,
    error: null as string | null,
    fieldErrors: {} as Record<string, string>,
  });

  const setSubmitting = useCallback((submitting: boolean) => {
    setState(prev => ({
      ...prev,
      isSubmitting: submitting,
      error: submitting ? null : prev.error,
    }));
  }, []);

  const setValidating = useCallback((validating: boolean) => {
    setState(prev => ({
      ...prev,
      isValidating: validating,
    }));
  }, []);

  const setSaving = useCallback((saving: boolean) => {
    setState(prev => ({
      ...prev,
      isSaving: saving,
      error: saving ? null : prev.error,
    }));
  }, []);

  const setError = useCallback((error: string | null) => {
    setState(prev => ({
      ...prev,
      error,
      isSubmitting: false,
      isSaving: false,
    }));
  }, []);

  const setFieldErrors = useCallback((errors: Record<string, string>) => {
    setState(prev => ({
      ...prev,
      fieldErrors: errors,
      isValidating: false,
    }));
  }, []);

  const clearFieldError = useCallback((field: string) => {
    setState(prev => ({
      ...prev,
      fieldErrors: {
        ...prev.fieldErrors,
        [field]: undefined,
      },
    }));
  }, []);

  const reset = useCallback(() => {
    setState({
      isSubmitting: false,
      isValidating: false,
      isSaving: false,
      error: null,
      fieldErrors: {},
    });
  }, []);

  const withSubmit = useCallback(async <T>(
    operation: () => Promise<T>
  ): Promise<T> => {
    setSubmitting(true);
    
    try {
      const result = await operation();
      setSubmitting(false);
      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error al enviar el formulario';
      setError(errorMessage);
      throw error;
    }
  }, [setSubmitting, setError]);

  const isLoading = state.isSubmitting || state.isValidating || state.isSaving;

  return {
    ...state,
    setSubmitting,
    setValidating,
    setSaving,
    setError,
    setFieldErrors,
    clearFieldError,
    reset,
    withSubmit,
    isLoading,
  };
}