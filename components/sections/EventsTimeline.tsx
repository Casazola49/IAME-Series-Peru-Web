'use client';

import { useState, useEffect } from 'react';
import { Event, Track } from '@/lib/types';
import EventCard from '@/components/cards/EventCard';
import EventDetailModal from '@/components/ui/EventDetailModal';
import Button from '@/components/ui/Button';
import { Calendar, Clock, MapPin } from 'lucide-react';

interface EventsTimelineProps {
  className?: string;
}

export default function EventsTimeline({ className = '' }: EventsTimelineProps) {
  const [events, setEvents] = useState<Event[]>([]);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'future' | 'past'>('all');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [eventsResponse, tracksResponse] = await Promise.all([
        fetch('/api/events'),
        fetch('/api/tracks')
      ]);

      if (!eventsResponse.ok || !tracksResponse.ok) {
        const errorMessage = eventsResponse.ok 
          ? `Error al cargar pistas: ${tracksResponse.status}`
          : `Error al cargar eventos: ${eventsResponse.status}`;
        throw new Error(errorMessage);
      }

      const eventsData = await eventsResponse.json();
      const tracksData = await tracksResponse.json();

      if (!eventsData.success || !tracksData.success) {
        throw new Error(eventsData.error || tracksData.error || 'Error en la respuesta del servidor');
      }

      setEvents(eventsData.data || []);
      setTracks(tracksData.data || []);
    } catch (err) {
      console.error('Error fetching events and tracks:', err);
      setError(err instanceof Error ? err.message : 'Error desconocido al cargar los datos');
    } finally {
      setLoading(false);
    }
  };

  const getTrackById = (trackId: string): Track | undefined => {
    return tracks.find(track => track.id === trackId);
  };

  const filterEvents = (events: Event[], filter: 'all' | 'future' | 'past') => {
    const now = new Date();
    
    switch (filter) {
      case 'future':
        return events.filter(event => {
          const eventDate = new Date(event.date);
          // Future events: either date is in future OR status indicates future
          return eventDate >= now || ['future', 'confirmed', 'tbc'].includes(event.status);
        });
      case 'past':
        return events.filter(event => {
          const eventDate = new Date(event.date);
          // Past events: date is in past AND status is past, OR explicitly marked as past
          return (eventDate < now && !['future', 'confirmed', 'tbc'].includes(event.status)) || 
                 event.status === 'past';
        });
      default:
        return events;
    }
  };

  const filteredEvents = filterEvents(events, activeTab);
  const futureEvents = filterEvents(events, 'future');
  const pastEvents = filterEvents(events, 'past');

  if (loading) {
    return (
      <div className={`${className}`}>
        <div className="flex justify-center items-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600 font-medium">Cargando eventos...</p>
            <p className="text-gray-500 text-sm mt-1">Esto puede tomar unos segundos</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    const isNetworkError = error.includes('fetch') || error.includes('network') || error.includes('conexión');
    
    return (
      <div className={`${className}`}>
        <div className="text-center py-12">
          <div className="mb-6">
            {isNetworkError ? (
              <svg className="h-16 w-16 text-red-500 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" />
              </svg>
            ) : (
              <Calendar className="h-16 w-16 text-red-500 mx-auto mb-4" />
            )}
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {isNetworkError ? 'Error de conexión' : 'Error al cargar eventos'}
            </h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              {isNetworkError 
                ? 'No se pudo conectar al servidor. Verifica tu conexión a internet e intenta de nuevo.'
                : error
              }
            </p>
          </div>
          <div className="space-y-3">
            <Button onClick={fetchData} variant="primary" loading={loading}>
              Intentar de nuevo
            </Button>
            <div>
              <Button 
                onClick={() => window.location.reload()} 
                variant="outline"
                className="ml-3"
              >
                Recargar página
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`${className}`}>
      {/* Filter Tabs */}
      <div className="flex justify-center mb-8">
        <div className="bg-white rounded-lg p-1 shadow-md">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-6 py-2 rounded-md font-medium transition-colors ${
              activeTab === 'all'
                ? 'bg-blue-600 text-white'
                : 'text-gray-600 hover:text-blue-600'
            }`}
          >
            Todos ({events.length})
          </button>
          <button
            onClick={() => setActiveTab('future')}
            className={`px-6 py-2 rounded-md font-medium transition-colors ${
              activeTab === 'future'
                ? 'bg-blue-600 text-white'
                : 'text-gray-600 hover:text-blue-600'
            }`}
          >
            Próximos ({futureEvents.length})
          </button>
          <button
            onClick={() => setActiveTab('past')}
            className={`px-6 py-2 rounded-md font-medium transition-colors ${
              activeTab === 'past'
                ? 'bg-blue-600 text-white'
                : 'text-gray-600 hover:text-blue-600'
            }`}
          >
            Pasados ({pastEvents.length})
          </button>
        </div>
      </div>

      {/* Timeline */}
      {filteredEvents.length === 0 ? (
        <div className="text-center py-12">
          <Calendar className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-600 mb-2">
            No hay eventos disponibles
          </h3>
          <p className="text-gray-500">
            {activeTab === 'future' && 'No hay eventos programados próximamente.'}
            {activeTab === 'past' && 'No hay eventos pasados registrados.'}
            {activeTab === 'all' && 'No hay eventos registrados en el sistema.'}
          </p>
        </div>
      ) : (
        <div className="relative">
          {/* Timeline Line */}
          <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-blue-600 via-red-600 to-gray-300 transform md:-translate-x-0.5"></div>

          {/* Events */}
          <div className="space-y-8">
            {filteredEvents.map((event, index) => {
              const track = getTrackById(event.trackId);
              const isEven = index % 2 === 0;
              
              return (
                <div
                  key={event.id}
                  className={`relative flex items-center ${
                    isEven ? 'md:flex-row' : 'md:flex-row-reverse'
                  } flex-col md:flex-row`}
                >
                  {/* Timeline Dot */}
                  <div className="absolute left-4 md:left-1/2 w-4 h-4 bg-white border-4 border-blue-600 rounded-full transform md:-translate-x-1/2 z-10">
                    <div className="absolute inset-1 bg-blue-600 rounded-full"></div>
                  </div>

                  {/* Event Card */}
                  <div className={`w-full md:w-5/12 ml-12 md:ml-0 ${
                    isEven ? 'md:pr-8' : 'md:pl-8'
                  }`}>
                    <EventCard
                      event={event}
                      track={track}
                      onClick={() => setSelectedEvent(event)}
                      className="hover:shadow-lg transition-shadow duration-300"
                    />
                  </div>

                  {/* Date Badge (Desktop) */}
                  <div className="hidden md:block w-2/12 text-center">
                    <div className="bg-white border-2 border-gray-200 rounded-lg p-3 shadow-sm">
                      <div className="text-sm font-semibold text-gray-600">
                        {new Date(event.date).toLocaleDateString('es-PE', { 
                          month: 'short' 
                        }).toUpperCase()}
                      </div>
                      <div className="text-2xl font-bold text-gray-900">
                        {new Date(event.date).getDate()}
                      </div>
                      <div className="text-sm text-gray-600">
                        {new Date(event.date).getFullYear()}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Event Detail Modal */}
      {selectedEvent && (
        <EventDetailModal
          event={selectedEvent}
          track={getTrackById(selectedEvent.trackId)}
          isOpen={!!selectedEvent}
          onClose={() => setSelectedEvent(null)}
        />
      )}
    </div>
  );
}