'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Track } from '@/lib/types';
import Card from '@/components/ui/Card';
import ResponsiveImage from '@/components/ui/ResponsiveImage';
import TrackPlaceholder from '@/components/ui/TrackPlaceholder';

interface TrackCardProps {
  track: Track;
}

export default function TrackCard({ track }: TrackCardProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <Link href={`/pistas/${track.id}`} aria-label={`Ver detalles de ${track.name} en ${track.location}`}>
      <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-300 cursor-pointer group">
        {/* Track Layout Image */}
        <div className="relative h-48 overflow-hidden">
          {imageError ? (
            <TrackPlaceholder 
              trackName={track.name}
              width={400}
              height={192}
              className="w-full h-full group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <ResponsiveImage
              src={track.layoutImage}
              alt={`Layout de ${track.name}`}
              width={400}
              height={192}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              objectFit="cover"
              onError={() => setImageError(true)}
            />
          )}
          {track.model3dUrl && (
            <div className="absolute top-2 right-2 bg-blue-600 text-white px-2 py-1 rounded text-xs font-medium">
              3D
            </div>
          )}
        </div>

        {/* Track Info */}
        <div className="p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
            {track.name}
          </h3>
          
          <p className="text-gray-600 mb-4 flex items-center">
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <title>Ubicación</title>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            {track.location}
          </p>

          {track.description && (
            <p className="text-gray-600 text-sm mb-4 line-clamp-2">
              {track.description}
            </p>
          )}

          {/* Track Stats */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{track.length}m</div>
              <div className="text-xs text-gray-500">Longitud</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">{track.turns}</div>
              <div className="text-xs text-gray-500">Curvas</div>
            </div>
          </div>

          {/* Lap Record */}
          {track.lapRecord && (
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="text-xs text-gray-500 mb-1">Récord de vuelta</div>
              <div className="font-bold text-gray-900">{track.lapRecord.time}</div>
            </div>
          )}

          {/* Gallery indicator */}
          {track.gallery && track.gallery.length > 0 && (
            <div className="mt-4 flex items-center text-sm text-gray-500">
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <title>Galería</title>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              {track.gallery.length} imagen{track.gallery.length !== 1 ? 'es' : ''}
            </div>
          )}
        </div>
      </Card>
    </Link>
  );
}