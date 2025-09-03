// Comprehensive error handling utilities

export interface AppError {
  code: string;
  message: string;
  details?: any;
  timestamp: Date;
  stack?: string;
}

export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public status?: number,
    public details?: any
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export class ValidationError extends Error {
  constructor(
    message: string,
    public field?: string,
    public details?: any
  ) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class NetworkError extends Error {
  constructor(
    message: string,
    public originalError?: Error
  ) {
    super(message);
    this.name = 'NetworkError';
  }
}

// Error type guards
export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export function isValidationError(error: unknown): error is ValidationError {
  return error instanceof ValidationError;
}

export function isNetworkError(error: unknown): error is NetworkError {
  return error instanceof NetworkError;
}

// Error classification
export function classifyError(error: unknown): {
  type: 'network' | 'api' | 'validation' | 'client' | 'server' | 'unknown';
  message: string;
  shouldRetry: boolean;
  userMessage: string;
} {
  if (isNetworkError(error)) {
    return {
      type: 'network',
      message: error.message,
      shouldRetry: true,
      userMessage: 'Error de conexión. Verifica tu internet e intenta de nuevo.'
    };
  }

  if (isApiError(error)) {
    const shouldRetry = error.status ? error.status >= 500 : false;
    let userMessage = 'Ha ocurrido un error. Intenta de nuevo.';

    if (error.status === 401) {
      userMessage = 'Sesión expirada. Inicia sesión de nuevo.';
    } else if (error.status === 403) {
      userMessage = 'No tienes permisos para realizar esta acción.';
    } else if (error.status === 404) {
      userMessage = 'El contenido solicitado no fue encontrado.';
    } else if (error.status === 429) {
      userMessage = 'Demasiadas solicitudes. Espera un momento e intenta de nuevo.';
    } else if (error.status && error.status >= 500) {
      userMessage = 'Error del servidor. Intenta de nuevo más tarde.';
    }

    return {
      type: error.status && error.status >= 400 && error.status < 500 ? 'client' : 'server',
      message: error.message,
      shouldRetry,
      userMessage
    };
  }

  if (isValidationError(error)) {
    return {
      type: 'validation',
      message: error.message,
      shouldRetry: false,
      userMessage: error.message
    };
  }

  // Handle fetch errors
  if (error instanceof TypeError && error.message.includes('fetch')) {
    return {
      type: 'network',
      message: error.message,
      shouldRetry: true,
      userMessage: 'Error de conexión. Verifica tu internet e intenta de nuevo.'
    };
  }

  return {
    type: 'unknown',
    message: error instanceof Error ? error.message : 'Unknown error',
    shouldRetry: false,
    userMessage: 'Ha ocurrido un error inesperado. Intenta de nuevo.'
  };
}

// Error logging
export function logError(error: unknown, context?: string): void {
  const errorInfo = {
    message: error instanceof Error ? error.message : 'Unknown error',
    stack: error instanceof Error ? error.stack : undefined,
    context,
    timestamp: new Date().toISOString(),
    userAgent: typeof window !== 'undefined' ? window.navigator.userAgent : undefined,
    url: typeof window !== 'undefined' ? window.location.href : undefined,
  };

  console.error('Error logged:', errorInfo);

  // In production, send to error tracking service
  if (process.env.NODE_ENV === 'production') {
    // Send to Sentry, LogRocket, or other error tracking service
    // Example: Sentry.captureException(error, { extra: errorInfo });
  }
}

// Error boundary error handler
export function handleErrorBoundaryError(error: Error, errorInfo: React.ErrorInfo): void {
  logError(error, 'ErrorBoundary');
  
  // Additional error boundary specific logging
  console.error('Component stack:', errorInfo.componentStack);
}

// API response error handler
export function handleApiResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = new ApiError(
      `HTTP_${response.status}`,
      `HTTP ${response.status}: ${response.statusText}`,
      response.status
    );
    throw error;
  }
  
  return response.json();
}

// Safe async operation wrapper
export async function safeAsync<T>(
  operation: () => Promise<T>,
  fallback?: T,
  onError?: (error: unknown) => void
): Promise<T | undefined> {
  try {
    return await operation();
  } catch (error) {
    logError(error, 'safeAsync');
    onError?.(error);
    return fallback;
  }
}

// Form validation error handler
export function handleFormErrors(errors: Record<string, string[]>): ValidationError[] {
  return Object.entries(errors).map(([field, messages]) => 
    new ValidationError(messages[0], field, { allMessages: messages })
  );
}

// Global error handler for unhandled promise rejections
export function setupGlobalErrorHandlers(): void {
  if (typeof window === 'undefined') return;

  window.addEventListener('unhandledrejection', (event) => {
    logError(event.reason, 'unhandledrejection');
    
    // Prevent the default browser behavior
    event.preventDefault();
  });

  window.addEventListener('error', (event) => {
    logError(event.error, 'global error handler');
  });
}

// Error recovery utilities
export function createErrorRecovery<T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  delay: number = 1000
) {
  return async (): Promise<T> => {
    let lastError: unknown;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error;
        const errorClass = classifyError(error);
        
        if (!errorClass.shouldRetry || attempt === maxRetries) {
          throw error;
        }
        
        // Wait before retrying
        await new Promise(resolve => setTimeout(resolve, delay * attempt));
      }
    }
    
    throw lastError;
  };
}

// User-friendly error messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Error de conexión. Verifica tu internet e intenta de nuevo.',
  SERVER_ERROR: 'Error del servidor. Intenta de nuevo más tarde.',
  NOT_FOUND: 'El contenido solicitado no fue encontrado.',
  UNAUTHORIZED: 'Sesión expirada. Inicia sesión de nuevo.',
  FORBIDDEN: 'No tienes permisos para realizar esta acción.',
  VALIDATION_ERROR: 'Los datos ingresados no son válidos.',
  RATE_LIMITED: 'Demasiadas solicitudes. Espera un momento e intenta de nuevo.',
  OFFLINE: 'Sin conexión a internet. Algunas funciones pueden no estar disponibles.',
  GENERIC: 'Ha ocurrido un error inesperado. Intenta de nuevo.',
} as const;

export type ErrorMessageKey = keyof typeof ERROR_MESSAGES;

// Additional functions for testing
export const formatError = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === 'string') {
    return error;
  }
  return 'Unknown error occurred';
};

export const isNetworkErrorSimple = (error: unknown): boolean => {
  if (error instanceof Error) {
    return error.message.toLowerCase().includes('network') ||
           error.message.toLowerCase().includes('fetch') ||
           error.message.toLowerCase().includes('connection');
  }
  return false;
};

export const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === 'string') {
    return error;
  }
  if (error === null || error === undefined) {
    return 'Unknown error occurred';
  }
  return String(error);
};