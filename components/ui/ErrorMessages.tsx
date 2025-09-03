'use client';

import React from 'react';
import { Button } from './Button';
import { EnhancedLoadingSpinner } from './LoadingStates';

// Error message types
export type ErrorType = 
  | 'network' 
  | 'not-found' 
  | 'unauthorized' 
  | 'server' 
  | 'validation' 
  | 'offline'
  | 'generic';

export interface ErrorMessageProps {
  type?: ErrorType;
  title?: string;
  message?: string;
  onRetry?: () => void;
  onGoBack?: () => void;
  showRetry?: boolean;
  showGoBack?: boolean;
  className?: string;
}

// Main error message component
export function ErrorMessage({
  type = 'generic',
  title,
  message,
  onRetry,
  onGoBack,
  showRetry = true,
  showGoBack = false,
  className = ''
}: ErrorMessageProps) {
  const errorConfig = getErrorConfig(type);
  
  const finalTitle = title || errorConfig.title;
  const finalMessage = message || errorConfig.message;
  const Icon = errorConfig.icon;

  return (
    <div className={`text-center py-12 px-4 ${className}`}>
      <div className="max-w-md mx-auto">
        <div className="mb-6">
          <Icon className="mx-auto h-16 w-16 text-gray-400" />
        </div>
        
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          {finalTitle}
        </h2>
        
        <p className="text-gray-600 mb-8">
          {finalMessage}
        </p>
        
        <div className="space-y-3">
          {showRetry && onRetry && (
            <Button onClick={onRetry} className="w-full">
              Intentar de nuevo
            </Button>
          )}
          
          {showGoBack && onGoBack && (
            <Button 
              variant="outline" 
              onClick={onGoBack}
              className="w-full"
            >
              Volver atrás
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

// Inline error message for forms and smaller components
export function InlineError({ 
  message, 
  className = '' 
}: { 
  message: string; 
  className?: string; 
}) {
  return (
    <div className={`flex items-center text-red-600 text-sm mt-2 ${className}`}>
      <svg className="w-4 h-4 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
      </svg>
      <span>{message}</span>
    </div>
  );
}

// Network error with retry
export function NetworkError({ 
  onRetry, 
  isRetrying = false 
}: { 
  onRetry: () => void; 
  isRetrying?: boolean; 
}) {
  return (
    <ErrorMessage
      type="network"
      onRetry={onRetry}
      showRetry={!isRetrying}
    >
      {isRetrying && (
        <div className="mt-4 flex items-center justify-center">
          <EnhancedLoadingSpinner size="sm" className="mr-2" />
          <span className="text-sm text-gray-600">Reintentando...</span>
        </div>
      )}
    </ErrorMessage>
  );
}

// Not found error
export function NotFoundError({ 
  resource = 'página',
  onGoHome
}: { 
  resource?: string;
  onGoHome?: () => void;
}) {
  return (
    <ErrorMessage
      type="not-found"
      title={`${resource.charAt(0).toUpperCase() + resource.slice(1)} no encontrada`}
      message={`La ${resource} que buscas no existe o ha sido movida.`}
      onRetry={onGoHome}
      showRetry={!!onGoHome}
    />
  );
}

// Offline error
export function OfflineError({ onRetry }: { onRetry?: () => void }) {
  return (
    <ErrorMessage
      type="offline"
      onRetry={onRetry}
      showRetry={!!onRetry}
    />
  );
}

// Server error
export function ServerError({ onRetry }: { onRetry?: () => void }) {
  return (
    <ErrorMessage
      type="server"
      onRetry={onRetry}
      showRetry={!!onRetry}
    />
  );
}

// Unauthorized error
export function UnauthorizedError({ onLogin }: { onLogin?: () => void }) {
  return (
    <ErrorMessage
      type="unauthorized"
      onRetry={onLogin}
      showRetry={!!onLogin}
    />
  );
}

// Error configuration
function getErrorConfig(type: ErrorType) {
  const configs = {
    network: {
      title: 'Error de conexión',
      message: 'No se pudo conectar al servidor. Verifica tu conexión a internet e intenta de nuevo.',
      icon: NetworkIcon
    },
    'not-found': {
      title: 'No encontrado',
      message: 'El contenido que buscas no existe o ha sido movido.',
      icon: NotFoundIcon
    },
    unauthorized: {
      title: 'Acceso denegado',
      message: 'No tienes permisos para acceder a este contenido. Inicia sesión e intenta de nuevo.',
      icon: UnauthorizedIcon
    },
    server: {
      title: 'Error del servidor',
      message: 'Ha ocurrido un error en el servidor. Por favor, intenta de nuevo más tarde.',
      icon: ServerIcon
    },
    validation: {
      title: 'Error de validación',
      message: 'Los datos ingresados no son válidos. Por favor, revisa la información e intenta de nuevo.',
      icon: ValidationIcon
    },
    offline: {
      title: 'Sin conexión',
      message: 'No hay conexión a internet. Algunas funciones pueden no estar disponibles.',
      icon: OfflineIcon
    },
    generic: {
      title: 'Ha ocurrido un error',
      message: 'Algo salió mal. Por favor, intenta de nuevo.',
      icon: GenericIcon
    }
  };

  return configs[type];
}

// Error icons
function NetworkIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" />
    </svg>
  );
}

function NotFoundIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 20.5a7.962 7.962 0 01-5-1.709V15.5a2 2 0 002-2V9a2 2 0 012-2h2a2 2 0 012 2v4.5a2 2 0 002 2v3.291z" />
    </svg>
  );
}

function UnauthorizedIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
    </svg>
  );
}

function ServerIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
    </svg>
  );
}

function ValidationIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 16.5c-.77.833.192 2.5 1.732 2.5z" />
    </svg>
  );
}

function OfflineIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192L5.636 18.364M12 2.25a9.75 9.75 0 100 19.5 9.75 9.75 0 000-19.5z" />
    </svg>
  );
}

function GenericIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}