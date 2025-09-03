'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Track, Pilot } from '@/lib/types';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { Tabs } from '@/components/ui/Tabs';
import ResponsiveImage from '@/components/ui/ResponsiveImage';
import MediaGallery from '@/components/ui/MediaGallery';
import Track3DViewer from '@/components/3d/Track3DViewer';
import { cn } from '@/lib/utils';

interface TrackDetailClientProps {
  initialTrack: Track;
}

export default function TrackDetailClient({ initialTrack }: TrackDetailClientProps) {
  const [track] = useState<Track>(initialTrack);
  const [recordHolder, setRecordHolder] = useState<Pilot | null>(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (track.lapRecord?.pilotId) {
      fetchRecordHolder(track.lapRecord.pilotId);
    }
  }, [track.lapRecord?.pilotId]);

  const fetchRecordHolder = async (pilotId: string) => {
    try {
      const response = await fetch(`/api/pilots`);
      if (response.ok) {
        const data = await response.json();
        const pilots = data.data || [];
        const pilot = pilots.find((p: Pilot) => p.id === pilotId);
        setRecordHolder(pilot || null);
      }
    } catch (error) {
      console.error('Error fetching pilot:', error);
    }
  };

  const tabs = [
    { id: 'overview', label: 'Información General' },
    { id: '3d', label: 'Vista 3D', disabled: !track.model3dUrl },
    { id: 'gallery', label: 'Galería', disabled: !track.gallery?.length },
    { id: 'records', label: 'Récords', disabled: !track.lapRecord },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="mb-8">
          <ol className="flex items-center space-x-2 text-sm text-gray-500">
            <li>
              <Link href="/" className="hover:text-blue-600">Inicio</Link>
            </li>
            <li>/</li>
            <li>
              <Link href="/pistas" className="hover:text-blue-600">Pistas</Link>
            </li>
            <li>/</li>
            <li className="text-gray-900">{track.name}</li>
          </ol>
        </nav>

        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">
                {track.name}
              </h1>
              <p className="text-xl text-gray-600 flex items-center">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {track.location}
              </p>
            </div>
            <div className="mt-4 lg:mt-0">
              <Link href="/pistas">
                <Button variant="outline">
                  ← Volver a pistas
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Track Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="p-6 text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">{track.length}m</div>
            <div className="text-gray-600">Longitud del circuito</div>
          </Card>
          <Card className="p-6 text-center">
            <div className="text-3xl font-bold text-red-600 mb-2">{track.turns}</div>
            <div className="text-gray-600">Número de curvas</div>
          </Card>
          <Card className="p-6 text-center">
            {track.lapRecord ? (
              <>
                <div className="text-3xl font-bold text-green-600 mb-2">{track.lapRecord.time}</div>
                <div className="text-gray-600">Récord de vuelta</div>
              </>
            ) : (
              <>
                <div className="text-3xl font-bold text-gray-400 mb-2">--:--</div>
                <div className="text-gray-600">Sin récord registrado</div>
              </>
            )}
          </Card>
        </div>

        {/* Tabs */}
        <Card className="overflow-hidden">
          <Tabs
            defaultValue={activeTab}
            value={activeTab}
            onValueChange={setActiveTab}
          >
            <div className="border-b border-gray-200">
              <nav className="flex space-x-8 px-6">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    disabled={tab.disabled}
                    className={cn(
                      'py-4 px-1 border-b-2 font-medium text-sm transition-colors',
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300',
                      tab.disabled && 'opacity-50 cursor-not-allowed'
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </nav>
            </div>
          </Tabs>

          <div className="p-6">
            {activeTab === 'overview' && (
              <div className="space-y-8">
                {/* Layout Image */}
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Layout del circuito</h3>
                  <div className="relative h-96 rounded-lg overflow-hidden">
                    <ResponsiveImage
                      src={track.layoutImage}
                      alt={`Layout de ${track.name}`}
                      width={800}
                      height={600}
                      className="object-contain bg-white w-full h-full"
                    />
                  </div>
                </div>

                {/* Description */}
                {track.description && (
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Descripción</h3>
                    <p className="text-gray-700 leading-relaxed">{track.description}</p>
                  </div>
                )}

                {/* Technical Info */}
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Información técnica</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Longitud:</span>
                        <span className="font-medium">{track.length} metros</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Curvas:</span>
                        <span className="font-medium">{track.turns}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Ubicación:</span>
                        <span className="font-medium">{track.location}</span>
                      </div>
                    </div>
                    <div className="space-y-3">
                      {track.lapRecord && (
                        <>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Récord de vuelta:</span>
                            <span className="font-medium text-green-600">{track.lapRecord.time}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Fecha del récord:</span>
                            <span className="font-medium">
                              {new Date(track.lapRecord.date).toLocaleDateString('es-ES')}
                            </span>
                          </div>
                          {recordHolder && (
                            <div className="flex justify-between">
                              <span className="text-gray-600">Piloto:</span>
                              <Link 
                                href={`/pilotos-y-equipos/pilotos/${recordHolder.id}`}
                                className="font-medium text-blue-600 hover:text-blue-800"
                              >
                                {recordHolder.fullName}
                              </Link>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === '3d' && track.model3dUrl && (
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">Visualización 3D</h3>
                <div className="h-96 rounded-lg overflow-hidden bg-gray-100">
                  <Track3DViewer
                    modelUrl={track.model3dUrl}
                    trackName={track.name}
                  />
                </div>
                <p className="text-sm text-gray-600 mt-4">
                  Usa el mouse para rotar, hacer zoom y explorar el circuito en 3D
                </p>
              </div>
            )}

            {activeTab === 'gallery' && track.gallery && track.gallery.length > 0 && (
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">Galería de imágenes</h3>
                <MediaGallery
                  items={track.gallery?.map((url, index) => ({
                    id: `gallery-${index}`,
                    url,
                    type: 'image' as const,
                    title: `${track.name} - Imagen ${index + 1}`
                  })) || []}
                />
              </div>
            )}

            {activeTab === 'records' && track.lapRecord && (
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">Récords y estadísticas</h3>
                <Card className="p-6">
                  <div className="text-center mb-6">
                    <div className="text-4xl font-bold text-green-600 mb-2">
                      {track.lapRecord.time}
                    </div>
                    <div className="text-gray-600">Récord actual de vuelta</div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-3">Información del récord</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Fecha:</span>
                          <span className="font-medium">
                            {new Date(track.lapRecord.date).toLocaleDateString('es-ES')}
                          </span>
                        </div>
                        {recordHolder && (
                          <>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Piloto:</span>
                              <Link 
                                href={`/pilotos-y-equipos/pilotos/${recordHolder.id}`}
                                className="font-medium text-blue-600 hover:text-blue-800"
                              >
                                {recordHolder.fullName}
                              </Link>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Número:</span>
                              <span className="font-medium">#{recordHolder.number}</span>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-3">Estadísticas del circuito</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Velocidad promedio:</span>
                          <span className="font-medium">
                            {Math.round((track.length / parseFloat(track.lapRecord.time.replace(':', '.')) * 60) * 3.6)} km/h
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Tiempo por curva:</span>
                          <span className="font-medium">
                            {(parseFloat(track.lapRecord.time.replace(':', '.')) / track.turns).toFixed(2)}s
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}