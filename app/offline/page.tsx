import React from 'react';
import { Button } from '@/components/ui/Button';

export default function OfflinePage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
        <div className="mb-6">
          <svg
            className="mx-auto h-16 w-16 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192L5.636 18.364M12 2.25a9.75 9.75 0 100 19.5 9.75 9.75 0 000-19.5z"
            />
          </svg>
        </div>
        
        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          Sin conexión a internet
        </h1>
        
        <p className="text-gray-600 mb-8">
          No se puede conectar a internet en este momento. Verifica tu conexión y vuelve a intentarlo.
        </p>
        
        <div className="space-y-4">
          <Button
            onClick={() => window.location.reload()}
            className="w-full"
          >
            Intentar de nuevo
          </Button>
          
          <Button
            variant="outline"
            onClick={() => window.history.back()}
            className="w-full"
          >
            Volver atrás
          </Button>
        </div>
        
        <div className="mt-8 p-4 bg-blue-50 rounded-lg">
          <h3 className="text-sm font-medium text-blue-900 mb-2">
            Contenido disponible sin conexión:
          </h3>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>• Páginas visitadas recientemente</li>
            <li>• Eventos y noticias guardadas</li>
            <li>• Información de pilotos y equipos</li>
          </ul>
        </div>
        
        <div className="mt-6 text-xs text-gray-500">
          <p>IAME Series Perú - Modo sin conexión</p>
        </div>
      </div>
    </div>
  );
}

export const metadata = {
  title: 'Sin conexión - IAME Series Perú',
  description: 'Página mostrada cuando no hay conexión a internet',
};