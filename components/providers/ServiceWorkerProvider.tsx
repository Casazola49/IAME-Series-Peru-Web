'use client';

import React, { useEffect, useState } from 'react';
import { useServiceWorker } from '@/lib/utils/service-worker';
import { Button } from '@/components/ui/Button';

interface ServiceWorkerProviderProps {
  children: React.ReactNode;
}

export function ServiceWorkerProvider({ children }: ServiceWorkerProviderProps) {
  const { isOnline, updateAvailable, updateApp } = useServiceWorker();
  const [showOfflineBanner, setShowOfflineBanner] = useState(false);
  const [showUpdateBanner, setShowUpdateBanner] = useState(false);

  useEffect(() => {
    setShowOfflineBanner(!isOnline);
  }, [isOnline]);

  useEffect(() => {
    setShowUpdateBanner(updateAvailable);
  }, [updateAvailable]);

  return (
    <>
      {/* Offline Banner */}
      {showOfflineBanner && (
        <div className="fixed top-0 left-0 right-0 bg-yellow-500 text-white px-4 py-2 text-center text-sm z-50">
          <div className="flex items-center justify-center space-x-2">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
            <span>Sin conexión a internet. Algunas funciones pueden no estar disponibles.</span>
            <button
              onClick={() => setShowOfflineBanner(false)}
              className="ml-2 text-white hover:text-gray-200"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Update Available Banner */}
      {showUpdateBanner && (
        <div className="fixed top-0 left-0 right-0 bg-blue-600 text-white px-4 py-2 text-center text-sm z-50">
          <div className="flex items-center justify-center space-x-4">
            <span>Nueva versión disponible</span>
            <div className="space-x-2">
              <Button
                size="sm"
                variant="outline"
                onClick={updateApp}
                className="text-xs bg-white text-blue-600 hover:bg-gray-100"
              >
                Actualizar
              </Button>
              <button
                onClick={() => setShowUpdateBanner(false)}
                className="text-white hover:text-gray-200"
              >
                ×
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main content with padding when banners are shown */}
      <div 
        className={`transition-all duration-300 ${
          (showOfflineBanner || showUpdateBanner) ? 'pt-10' : ''
        }`}
      >
        {children}
      </div>
    </>
  );
}