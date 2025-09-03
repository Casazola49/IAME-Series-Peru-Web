import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { ErrorMessage, NetworkError, NotFoundError } from '@/components/ui/ErrorMessages';
import { useLoadingState, useFormLoadingState } from '@/lib/hooks/useLoadingState';
import { classifyError, ApiError, ValidationError, NetworkError as NetworkErrorClass } from '@/lib/utils/error-handling';
import { retryApiCall } from '@/lib/utils/retry';
import { it } from 'zod/locales';
import { it } from 'zod/locales';
import { it } from 'zod/locales';
import { describe } from 'node:test';
import { it } from 'zod/locales';
import { describe } from 'node:test';
import { it } from 'zod/locales';
import { it } from 'zod/locales';
import { describe } from 'node:test';
import { describe } from 'node:test';
import { it } from 'zod/locales';
import { it } from 'zod/locales';
import { it } from 'zod/locales';
import { describe } from 'node:test';
import { it } from 'zod/locales';
import { it } from 'zod/locales';
import { it } from 'zod/locales';
import { describe } from 'node:test';
import { it } from 'zod/locales';
import { it } from 'zod/locales';
import { it } from 'zod/locales';
import { describe } from 'node:test';
import { describe } from 'node:test';

// Mock Button component
jest.mock('@/components/ui/Button', () => ({
  Button: ({ children, onClick, ...props }: any) => (
    <button onClick={onClick} {...props}>
      {children}
    </button>
  ),
}));

// Mock component that throws an error
function ThrowError({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) {
    throw new Error('Test error');
  }
  return <div>No error</div>;
}

// Test component for loading states
function LoadingStateTest() {
  const { isLoading, error, setLoading, setError, withLoading } = useLoadingState();

  const handleAsyncOperation = async () => {
    await withLoading(async () => {
      await new Promise(resolve => setTimeout(resolve, 100));
      return 'success';
    });
  };

  const handleError = () => {
    setError('Test error message');
  };

  return (
    <div>
      <div data-testid="loading">{isLoading ? 'Loading...' : 'Not loading'}</div>
      <div data-testid="error">{error || 'No error'}</div>
      <button onClick={handleAsyncOperation}>Start async operation</button>
      <button onClick={handleError}>Set error</button>
      <button onClick={() => setLoading(true)}>Set loading</button>
    </div>
  );
}

// Test component for form loading states
function FormLoadingTest() {
  const { isSubmitting, error, fieldErrors, withSubmit, setFieldErrors } = useFormLoadingState();

  const handleSubmit = async () => {
    await withSubmit(async () => {
      await new Promise(resolve => setTimeout(resolve, 100));
      return 'submitted';
    });
  };

  const handleValidationError = () => {
    setFieldErrors({ email: 'Invalid email', name: 'Name is required' });
  };

  return (
    <div>
      <div data-testid="submitting">{isSubmitting ? 'Submitting...' : 'Not submitting'}</div>
      <div data-testid="error">{error || 'No error'}</div>
      <div data-testid="field-errors">{JSON.stringify(fieldErrors)}</div>
      <button onClick={handleSubmit}>Submit form</button>
      <button onClick={handleValidationError}>Set validation errors</button>
    </div>
  );
}

describe('Error Handling', () => {
  describe('ErrorBoundary', () => {
    it('should catch and display errors', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      
      render(
        <ErrorBoundary>
          <ThrowError shouldThrow={true} />
        </ErrorBoundary>
      );

      expect(screen.getByText('Algo salió mal')).toBeInTheDocument();
      expect(screen.getByText('Intentar de nuevo')).toBeInTheDocument();
      
      consoleSpy.mockRestore();
    });

    it('should render children when no error', () => {
      render(
        <ErrorBoundary>
          <ThrowError shouldThrow={false} />
        </ErrorBoundary>
      );

      expect(screen.getByText('No error')).toBeInTheDocument();
    });

    it('should allow retry', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      
      const { rerender } = render(
        <ErrorBoundary>
          <ThrowError shouldThrow={true} />
        </ErrorBoundary>
      );

      expect(screen.getByText('Algo salió mal')).toBeInTheDocument();
      
      fireEvent.click(screen.getByText('Intentar de nuevo'));
      
      rerender(
        <ErrorBoundary>
          <ThrowError shouldThrow={false} />
        </ErrorBoundary>
      );

      expect(screen.getByText('No error')).toBeInTheDocument();
      
      consoleSpy.mockRestore();
    });
  });

  describe('Error Messages', () => {
    it('should display network error with retry', () => {
      const onRetry = jest.fn();
      
      render(<NetworkError onRetry={onRetry} />);

      expect(screen.getByText('Error de conexión')).toBeInTheDocument();
      expect(screen.getByText('Intentar de nuevo')).toBeInTheDocument();
      
      fireEvent.click(screen.getByText('Intentar de nuevo'));
      expect(onRetry).toHaveBeenCalled();
    });

    it('should display not found error', () => {
      render(<NotFoundError resource="página" />);

      expect(screen.getByText('Página no encontrada')).toBeInTheDocument();
    });

    it('should display custom error message', () => {
      render(
        <ErrorMessage
          type="validation"
          title="Custom Title"
          message="Custom message"
        />
      );

      expect(screen.getByText('Custom Title')).toBeInTheDocument();
      expect(screen.getByText('Custom message')).toBeInTheDocument();
    });
  });

  describe('Error Classification', () => {
    it('should classify API errors correctly', () => {
      const apiError = new ApiError('NOT_FOUND', 'Resource not found', 404);
      const result = classifyError(apiError);

      expect(result.type).toBe('client');
      expect(result.shouldRetry).toBe(false);
      expect(result.userMessage).toContain('no fue encontrado');
    });

    it('should classify network errors correctly', () => {
      const networkError = new NetworkErrorClass('Connection failed');
      const result = classifyError(networkError);

      expect(result.type).toBe('network');
      expect(result.shouldRetry).toBe(true);
      expect(result.userMessage).toContain('conexión');
    });

    it('should classify validation errors correctly', () => {
      const validationError = new ValidationError('Invalid input', 'email');
      const result = classifyError(validationError);

      expect(result.type).toBe('validation');
      expect(result.shouldRetry).toBe(false);
    });
  });
});

describe('Loading States', () => {
  describe('useLoadingState', () => {
    it('should manage loading state correctly', async () => {
      render(<LoadingStateTest />);

      expect(screen.getByTestId('loading')).toHaveTextContent('Not loading');
      expect(screen.getByTestId('error')).toHaveTextContent('No error');

      fireEvent.click(screen.getByText('Set loading'));
      expect(screen.getByTestId('loading')).toHaveTextContent('Loading...');

      fireEvent.click(screen.getByText('Set error'));
      expect(screen.getByTestId('error')).toHaveTextContent('Test error message');
      expect(screen.getByTestId('loading')).toHaveTextContent('Not loading');
    });

    it('should handle async operations', async () => {
      render(<LoadingStateTest />);

      fireEvent.click(screen.getByText('Start async operation'));
      expect(screen.getByTestId('loading')).toHaveTextContent('Loading...');

      await waitFor(() => {
        expect(screen.getByTestId('loading')).toHaveTextContent('Not loading');
      });
    });
  });

  describe('useFormLoadingState', () => {
    it('should manage form states correctly', async () => {
      render(<FormLoadingTest />);

      expect(screen.getByTestId('submitting')).toHaveTextContent('Not submitting');
      expect(screen.getByTestId('field-errors')).toHaveTextContent('{}');

      fireEvent.click(screen.getByText('Set validation errors'));
      expect(screen.getByTestId('field-errors')).toHaveTextContent('Invalid email');

      fireEvent.click(screen.getByText('Submit form'));
      expect(screen.getByTestId('submitting')).toHaveTextContent('Submitting...');

      await waitFor(() => {
        expect(screen.getByTestId('submitting')).toHaveTextContent('Not submitting');
      });
    });
  });
});

describe('Retry Mechanism', () => {
  it('should retry failed operations', async () => {
    let attempts = 0;
    const failingOperation = jest.fn(() => {
      attempts++;
      if (attempts < 3) {
        throw new Error('Temporary failure');
      }
      return Promise.resolve('success');
    });

    const result = await retryApiCall(failingOperation, {
      maxAttempts: 3,
      delay: 10,
    });

    expect(result).toBe('success');
    expect(failingOperation).toHaveBeenCalledTimes(3);
  });

  it('should not retry client errors', async () => {
    const clientError = new Error('Client error') as any;
    clientError.status = 400;
    
    const failingOperation = jest.fn(() => {
      throw clientError;
    });

    await expect(
      retryApiCall(failingOperation, {
        maxAttempts: 3,
        delay: 10,
      })
    ).rejects.toThrow('Client error');

    expect(failingOperation).toHaveBeenCalledTimes(1);
  });

  it('should retry server errors', async () => {
    const serverError = new Error('Server error') as any;
    serverError.status = 500;
    
    const failingOperation = jest.fn(() => {
      throw serverError;
    });

    await expect(
      retryApiCall(failingOperation, {
        maxAttempts: 2,
        delay: 10,
      })
    ).rejects.toThrow();

    expect(failingOperation).toHaveBeenCalledTimes(2);
  });
});