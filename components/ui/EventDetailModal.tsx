'use client';

import { useState, useEffect } from 'react';
import { Event, Track, Pilot, Team } from '@/lib/types';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import ResponsiveImage from '@/components/ui/ResponsiveImage';
import { 
  Calendar, 
  MapPin, 
  Clock, 
  Trophy, 
  Users, 
  X,
  ExternalLink,
  Medal,
  Timer
} from 'lucide-react';

interface EventDetailModalProps {
  event: Event;
  track?: Track;
  isOpen: boolean;
  onClose: () => void;
}

export default function EventDetailModal({ 
  event, 
  track, 
  isOpen, 
  onClose 
}: EventDetailModalProps) {
  const [pilots, setPilots] = useState<Pilot[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && event.results && event.results.length > 0) {
      fetchResultsData();
    }
  }, [isOpen, event.results]);

  const fetchResultsData = async () => {
    try {
      setLoading(true);
      const [pilotsResponse, teamsResponse] = await Promise.all([
        fetch('/api/pilots'),
        fetch('/api/teams')
      ]);

      if (pilotsResponse.ok && teamsResponse.ok) {
        const pilotsData = await pilotsResponse.json();
        const teamsData = await teamsResponse.json();
        setPilots(pilotsData.data || []);
        setTeams(teamsData.data || []);
      }
    } catch (error) {
      console.error('Error fetching results data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPilotById = (pilotId: string): Pilot | undefined => {
    return pilots.find(pilot => pilot.id === pilotId);
  };

  const getTeamById = (teamId: string): Team | undefined => {
    return teams.find(team => team.id === teamId);
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('es-PE', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('es-PE', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusConfig = (status: Event['status']) => {
    const configs = {
      past: {
        label: 'Finalizado',
        variant: 'secondary' as const,
        color: 'text-gray-600',
        bgColor: 'bg-gray-100',
      },
      future: {
        label: 'Próximo',
        variant: 'primary' as const,
        color: 'text-blue-600',
        bgColor: 'bg-blue-50',
      },
      confirmed: {
        label: 'Confirmado',
        variant: 'success' as const,
        color: 'text-green-600',
        bgColor: 'bg-green-50',
      },
      tbc: {
        label: 'Por Confirmar',
        variant: 'warning' as const,
        color: 'text-yellow-600',
        bgColor: 'bg-yellow-50',
      },
    };
    return configs[status];
  };

  const getPositionIcon = (position: number) => {
    switch (position) {
      case 1:
        return <Medal className="w-5 h-5 text-yellow-500" />;
      case 2:
        return <Medal className="w-5 h-5 text-gray-400" />;
      case 3:
        return <Medal className="w-5 h-5 text-amber-600" />;
      default:
        return <div className="w-5 h-5 flex items-center justify-center text-sm font-bold text-gray-600">{position}</div>;
    }
  };

  const isPast = () => {
    const now = new Date();
    return new Date(event.date) < now || event.status === 'past';
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="lg">
      <div className="relative max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <h2 className="text-2xl font-bold text-gray-900">{event.name}</h2>
            <Badge variant={getStatusConfig(event.status).variant}>
              {getStatusConfig(event.status).label}
            </Badge>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="p-2"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Event Image */}
          {event.images && event.images.length > 0 && (
            <div className="relative h-64 rounded-lg overflow-hidden">
              <ResponsiveImage
                src={event.images[0]}
                alt={event.name}
                fill
                className="object-cover"
              />
            </div>
          )}

          {/* Event Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Basic Info */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Información del Evento</h3>
              
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Calendar className="w-5 h-5 text-gray-400" />
                  <div>
                    <div className="font-medium text-gray-900">{formatDate(event.date)}</div>
                    <div className="text-sm text-gray-600">{formatTime(event.date)}</div>
                  </div>
                </div>

                {track && (
                  <div className="flex items-center space-x-3">
                    <MapPin className="w-5 h-5 text-gray-400" />
                    <div>
                      <div className="font-medium text-gray-900">{track.name}</div>
                      <div className="text-sm text-gray-600">{track.location}</div>
                    </div>
                  </div>
                )}

                {event.description && (
                  <div className="flex items-start space-x-3">
                    <Clock className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <div className="font-medium text-gray-900 mb-1">Descripción</div>
                      <p className="text-sm text-gray-600">{event.description}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Track Info */}
            {track && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">Información de la Pista</h3>
                
                {track.layoutImage && (
                  <div className="relative h-32 rounded-lg overflow-hidden bg-gray-100">
                    <ResponsiveImage
                      src={track.layoutImage}
                      alt={`Layout de ${track.name}`}
                      fill
                      className="object-contain"
                    />
                  </div>
                )}

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Longitud:</span>
                    <span className="font-medium">{track.length}m</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Curvas:</span>
                    <span className="font-medium">{track.turns}</span>
                  </div>
                  {track.lapRecord && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Récord de vuelta:</span>
                      <span className="font-medium">{track.lapRecord.time}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Results Section */}
          {isPast() && event.results && event.results.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Trophy className="w-5 h-5 text-yellow-500" />
                <h3 className="text-lg font-semibold text-gray-900">Resultados</h3>
              </div>

              {loading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : (
                <div className="bg-gray-50 rounded-lg overflow-hidden">
                  <div className="grid grid-cols-5 gap-4 p-4 bg-gray-100 text-sm font-medium text-gray-700">
                    <div>Pos.</div>
                    <div>Piloto</div>
                    <div>Equipo</div>
                    <div>Tiempo</div>
                    <div>Puntos</div>
                  </div>
                  
                  <div className="divide-y divide-gray-200">
                    {event.results
                      .sort((a, b) => a.position - b.position)
                      .map((result) => {
                        const pilot = getPilotById(result.pilotId);
                        const team = getTeamById(result.teamId);
                        
                        return (
                          <div key={`${result.pilotId}-${result.position}`} className="grid grid-cols-5 gap-4 p-4 text-sm">
                            <div className="flex items-center space-x-2">
                              {getPositionIcon(result.position)}
                              <span className="font-medium">#{result.position}</span>
                            </div>
                            <div className="font-medium text-gray-900">
                              {pilot ? pilot.fullName : `Piloto ${result.pilotId}`}
                            </div>
                            <div className="text-gray-600">
                              {team ? team.name : `Equipo ${result.teamId}`}
                            </div>
                            <div className="font-mono text-gray-900">
                              {result.time || '-'}
                            </div>
                            <div className="font-medium text-blue-600">
                              {result.points} pts
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Image Gallery */}
          {event.images && event.images.length > 1 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Galería</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {event.images.slice(1).map((image, index) => (
                  <div key={index} className="relative h-24 rounded-lg overflow-hidden bg-gray-100">
                    <ResponsiveImage
                      src={image}
                      alt={`${event.name} - Imagen ${index + 2}`}
                      fill
                      className="object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6 flex justify-end space-x-3">
          <Button variant="outline" onClick={onClose}>
            Cerrar
          </Button>
          {track && (
            <Button variant="primary">
              <ExternalLink className="w-4 h-4 mr-2" />
              Ver Pista
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}