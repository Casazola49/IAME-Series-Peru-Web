# Error Handling and Loading States Implementation

This document describes the comprehensive error handling and loading states system implemented for the IAME Series Perú website.

## Overview

The error handling system provides:
- Global error boundaries for React components
- Comprehensive loading states for async operations
- Retry mechanisms for failed API calls
- Offline support with service worker
- User-friendly error messages and fallbacks

## Components

### 1. Error Boundary (`components/ui/ErrorBoundary.tsx`)

A React error boundary that catches JavaScript errors anywhere in the component tree.

**Features:**
- Catches and displays user-friendly error messages
- Provides retry functionality
- Logs errors for debugging (development) and monitoring (production)
- Fallback UI with recovery options

**Usage:**
```tsx
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';

<ErrorBoundary>
  <YourComponent />
</ErrorBoundary>
```

### 2. Loading States (`components/ui/LoadingStates.tsx`)

Comprehensive loading components for different scenarios.

**Components:**
- `EnhancedLoadingSpinner` - Configurable spinner with sizes and variants
- `Skeleton` - Content placeholder while loading
- `CardSkeleton` - Card-specific loading placeholder
- `ListSkeleton` - List-specific loading placeholder
- `PageLoadingOverlay` - Full-page loading overlay
- `LoadingButton` - Button with loading state
- `FormLoadingOverlay` - Form-specific loading overlay
- `ImageLoadingPlaceholder` - Image loading placeholder

**Usage:**
```tsx
import { EnhancedLoadingSpinner, CardSkeleton } from '@/components/ui/LoadingStates';

// Spinner
<EnhancedLoadingSpinner size="lg" variant="primary" />

// Card skeleton
<CardSkeleton />
```

### 3. Error Messages (`components/ui/ErrorMessages.tsx`)

User-friendly error message components for different error types.

**Components:**
- `ErrorMessage` - Generic error message with customizable content
- `NetworkError` - Network-specific error with retry
- `NotFoundError` - 404 error message
- `OfflineError` - Offline state error
- `ServerError` - Server error message
- `UnauthorizedError` - Authentication error
- `InlineError` - Small inline error for forms

**Usage:**
```tsx
import { NetworkError, ErrorMessage } from '@/components/ui/ErrorMessages';

// Network error with retry
<NetworkError onRetry={handleRetry} isRetrying={isRetrying} />

// Custom error message
<ErrorMessage
  type="validation"
  title="Invalid Data"
  message="Please check your input"
  onRetry={handleRetry}
/>
```

## Hooks

### 1. Loading State Hook (`lib/hooks/useLoadingState.ts`)

Manages loading states for async operations.

**Features:**
- Loading state management
- Progress tracking
- Error handling
- Timeout support
- Async operation wrapper

**Usage:**
```tsx
import { useLoadingState } from '@/lib/hooks/useLoadingState';

function MyComponent() {
  const { isLoading, error, setLoading, setError, withLoading } = useLoadingState();

  const handleAsyncOperation = async () => {
    await withLoading(async (setProgress) => {
      setProgress(25);
      // ... async operation
      setProgress(100);
    });
  };

  return (
    <div>
      {isLoading && <LoadingSpinner />}
      {error && <ErrorMessage message={error} />}
      <button onClick={handleAsyncOperation}>Start Operation</button>
    </div>
  );
}
```

### 2. Form Loading State Hook

Specialized hook for form loading states.

**Features:**
- Submission state
- Validation state
- Saving state
- Field-specific errors
- Form operation wrapper

**Usage:**
```tsx
import { useFormLoadingState } from '@/lib/hooks/useLoadingState';

function MyForm() {
  const { 
    isSubmitting, 
    fieldErrors, 
    setFieldErrors, 
    withSubmit 
  } = useFormLoadingState();

  const handleSubmit = async (data) => {
    await withSubmit(async () => {
      // Submit form data
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      {fieldErrors.email && <InlineError message={fieldErrors.email} />}
      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Submitting...' : 'Submit'}
      </button>
    </form>
  );
}
```

### 3. Enhanced API Hook (`lib/hooks/useApi.ts`)

Enhanced version of the API hook with retry support.

**Features:**
- Automatic retry for failed requests
- Configurable retry options
- Loading and error states
- Network error handling

**Usage:**
```tsx
import { useApi } from '@/lib/hooks/useApi';

function MyComponent() {
  const { 
    data, 
    isLoading, 
    error, 
    retry, 
    isRetrying 
  } = useApi('/api/events', [], {
    enableRetry: true,
    maxAttempts: 3,
    delay: 1000
  });

  if (isLoading) return <LoadingSpinner />;
  if (error) return <NetworkError onRetry={retry} isRetrying={isRetrying} />;
  
  return <div>{/* Render data */}</div>;
}
```

## Utilities

### 1. Retry Mechanism (`lib/utils/retry.ts`)

Utility for retrying failed operations with configurable options.

**Features:**
- Exponential backoff
- Configurable retry conditions
- Error classification
- React hook integration

**Usage:**
```tsx
import { retryApiCall, useRetry } from '@/lib/utils/retry';

// Direct usage
const result = await retryApiCall(
  () => fetch('/api/data'),
  {
    maxAttempts: 3,
    delay: 1000,
    backoff: 'exponential'
  }
);

// Hook usage
const { execute, isRetrying, retryCount } = useRetry(
  () => fetch('/api/data'),
  { maxAttempts: 3 }
);
```

### 2. Error Handling Utilities (`lib/utils/error-handling.ts`)

Comprehensive error handling utilities.

**Features:**
- Error classification
- User-friendly error messages
- Error logging
- Global error handlers
- Error recovery utilities

**Usage:**
```tsx
import { classifyError, logError, safeAsync } from '@/lib/utils/error-handling';

// Classify error
const errorInfo = classifyError(error);
console.log(errorInfo.type); // 'network', 'api', 'validation', etc.
console.log(errorInfo.userMessage); // User-friendly message

// Safe async operation
const result = await safeAsync(
  () => riskyOperation(),
  'fallback value',
  (error) => console.error('Operation failed:', error)
);
```

### 3. Service Worker (`public/sw.js` & `lib/utils/service-worker.ts`)

Offline support with service worker.

**Features:**
- Offline page caching
- API response caching
- Background sync
- Update notifications
- Cache management

**Usage:**
```tsx
import { useServiceWorker } from '@/lib/utils/service-worker';

function App() {
  const { isOnline, updateAvailable, updateApp } = useServiceWorker();

  return (
    <div>
      {!isOnline && <OfflineBanner />}
      {updateAvailable && (
        <UpdateBanner onUpdate={updateApp} />
      )}
      {/* App content */}
    </div>
  );
}
```

## Implementation Examples

### 1. Enhanced Component with Error Handling

```tsx
import { useApi } from '@/lib/hooks/useApi';
import { ErrorMessage, NetworkError } from '@/components/ui/ErrorMessages';
import { ListSkeleton } from '@/components/ui/LoadingStates';
import { classifyError } from '@/lib/utils/error-handling';

function EventsList() {
  const { data: events, isLoading, error, retry, isRetrying } = useApi('/api/events');

  if (isLoading && !isRetrying) {
    return <ListSkeleton items={5} />;
  }

  if (error) {
    const errorInfo = classifyError(new Error(error));
    
    if (errorInfo.type === 'network') {
      return <NetworkError onRetry={retry} isRetrying={isRetrying} />;
    }

    return (
      <ErrorMessage
        type={errorInfo.type}
        message={errorInfo.userMessage}
        onRetry={retry}
        showRetry={errorInfo.shouldRetry}
      />
    );
  }

  return (
    <div>
      {isRetrying && <RetryIndicator />}
      {events?.map(event => <EventCard key={event.id} event={event} />)}
    </div>
  );
}
```

### 2. Form with Comprehensive Error Handling

```tsx
import { useFormLoadingState } from '@/lib/hooks/useLoadingState';
import { InlineError } from '@/components/ui/ErrorMessages';
import Button from '@/components/ui/Button';

function ContactForm() {
  const { 
    isSubmitting, 
    error, 
    fieldErrors, 
    setFieldErrors, 
    withSubmit 
  } = useFormLoadingState();

  const handleSubmit = async (formData) => {
    try {
      await withSubmit(async () => {
        const response = await fetch('/api/contact', {
          method: 'POST',
          body: JSON.stringify(formData)
        });

        if (!response.ok) {
          const errorData = await response.json();
          if (errorData.fieldErrors) {
            setFieldErrors(errorData.fieldErrors);
            return;
          }
          throw new Error(errorData.message);
        }
      });
    } catch (error) {
      // Error is handled by withSubmit
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && <ErrorMessage message={error} />}
      
      <div>
        <input name="email" type="email" />
        {fieldErrors.email && <InlineError message={fieldErrors.email} />}
      </div>

      <Button type="submit" loading={isSubmitting}>
        Send Message
      </Button>
    </form>
  );
}
```

## Best Practices

### 1. Error Classification
- Always classify errors to provide appropriate user messages
- Use specific error types for different scenarios
- Provide retry options for recoverable errors

### 2. Loading States
- Show loading states for operations longer than 200ms
- Use skeleton loaders for content areas
- Provide progress indicators for long operations

### 3. User Experience
- Use friendly, non-technical error messages
- Provide clear recovery actions
- Show retry indicators during retry attempts

### 4. Performance
- Implement proper error boundaries to prevent app crashes
- Use service worker for offline support
- Cache API responses appropriately

### 5. Monitoring
- Log errors for debugging and monitoring
- Track error rates and types
- Monitor retry success rates

## Testing

The error handling system includes comprehensive tests:

```bash
npm test -- __tests__/error-handling.test.tsx
```

Tests cover:
- Error boundary functionality
- Error message components
- Loading state hooks
- Retry mechanisms
- Error classification

## Configuration

### Environment Variables

```env
# Error tracking (optional)
NEXT_PUBLIC_SENTRY_DSN=your_sentry_dsn

# Service worker (optional)
NEXT_PUBLIC_SW_ENABLED=true
```

### Service Worker Registration

The service worker is automatically registered in the root layout. To disable:

```tsx
// In app/layout.tsx
// Remove or comment out ServiceWorkerProvider
```

## Conclusion

This comprehensive error handling and loading states system provides:
- Robust error recovery
- Excellent user experience
- Offline support
- Performance optimization
- Easy maintenance and testing

The system is designed to be modular and extensible, allowing for easy customization and enhancement as needed.