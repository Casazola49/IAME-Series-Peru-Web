'use client';

import { useState, useEffect, useRef } from 'react';
import { Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import Button from './Button';

interface PDFViewerProps {
  url: string;
  title?: string;
  height?: string;
  className?: string;
}

export default function PDFViewer({ 
  url, 
  title = 'PDF Document', 
  height = '600px',
  className = '' 
}: PDFViewerProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const maxRetries = 3;

  useEffect(() => {
    setLoading(true);
    setError(null);
  }, [url, retryCount]);

  const handleLoad = () => {
    setLoading(false);
    setError(null);
  };

  const handleError = () => {
    setLoading(false);
    setError('Error al cargar el documento PDF. Por favor, inténtalo de nuevo.');
  };

  const handleIframeError = () => {
    handleError();
  };

  const handleRetry = () => {
    if (retryCount < maxRetries) {
      setRetryCount(prev => prev + 1);
    }
  };

  // Security measures: disable right-click and text selection
  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
  };

  const iframeSrc = `${url}#toolbar=0&navpanes=0&scrollbar=1&view=FitH&zoom=100`;

  return (
    <div className={`relative bg-white ${className}`}>
      {/* Loading State */}
      {loading && (
        <div 
          className="absolute inset-0 flex items-center justify-center bg-gray-50 z-10"
          style={{ height }}
        >
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
            <p className="text-gray-600">Cargando documento...</p>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div 
          className="absolute inset-0 flex items-center justify-center bg-gray-50 z-10"
          style={{ height }}
        >
          <div className="text-center max-w-md mx-auto p-6">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Error al cargar el documento
            </h3>
            <p className="text-gray-600 mb-4">{error}</p>
            {retryCount < maxRetries && (
              <Button
                onClick={handleRetry}
                variant="outline"
                className="flex items-center gap-2 mx-auto"
              >
                <RefreshCw className="h-4 w-4" />
                Reintentar ({retryCount + 1}/{maxRetries})
              </Button>
            )}
            {retryCount >= maxRetries && (
              <p className="text-sm text-gray-500">
                Si el problema persiste, por favor contacta al soporte técnico.
              </p>
            )}
          </div>
        </div>
      )}

      {/* PDF Iframe */}
      <div 
        className="relative overflow-hidden rounded-lg border border-gray-200"
        onContextMenu={handleContextMenu}
        style={{ 
          height,
          userSelect: 'none',
          WebkitUserSelect: 'none',
          MozUserSelect: 'none',
          msUserSelect: 'none'
        }}
      >
        <iframe
          ref={iframeRef}
          src={iframeSrc}
          title={title}
          className="w-full h-full border-0"
          onLoad={handleLoad}
          onError={handleIframeError}
          sandbox="allow-scripts allow-same-origin"
          style={{
            pointerEvents: loading ? 'none' : 'auto'
          }}
        />
        
        {/* Overlay to prevent direct PDF access */}
        <div 
          className="absolute inset-0 pointer-events-none"
          style={{ 
            background: 'transparent',
            zIndex: 1
          }}
        />
      </div>

      {/* Responsive Message */}
      <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg md:hidden">
        <p className="text-sm text-blue-800">
          💡 Para una mejor experiencia de visualización en dispositivos móviles, 
          recomendamos descargar el documento PDF.
        </p>
      </div>
    </div>
  );
}