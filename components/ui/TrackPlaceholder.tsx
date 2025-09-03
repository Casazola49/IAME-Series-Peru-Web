'use client';

interface TrackPlaceholderProps {
  trackName: string;
  width?: number;
  height?: number;
  className?: string;
}

export default function TrackPlaceholder({ 
  trackName, 
  width = 400, 
  height = 192, 
  className = '' 
}: TrackPlaceholderProps) {
  return (
    <div 
      className={`bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center ${className}`}
      style={{ width, height }}
    >
      <div className="text-center p-4">
        <div className="w-16 h-16 mx-auto mb-3 bg-blue-300 rounded-full flex items-center justify-center">
          <svg 
            className="w-8 h-8 text-blue-600" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <title>Pista de karting</title>
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" 
            />
          </svg>
        </div>
        <p className="text-sm font-medium text-blue-700 text-center">
          Layout de {trackName}
        </p>
        <p className="text-xs text-blue-600 mt-1">
          Imagen no disponible
        </p>
      </div>
    </div>
  );
}