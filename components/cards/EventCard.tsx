'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { cn } from '../../lib/utils';
import { Event, Track } from '@/lib/types';
import Card, { CardContent, CardFooter } from '../ui/Card';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { Calendar, MapPin, Clock, Trophy, Users } from 'lucide-react';

export interface EventCardProps {
  event: Event;
  track?: Track;
  onClick?: () => void;
  className?: string;
}

// Legacy interface for backward compatibility
export interface LegacyEventCardProps {
  id: string;
  title: string;
  date: string;
  time?: string;
  location: string;
  track: string;
  image?: string;
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  category?: string;
  participantsCount?: number;
  maxParticipants?: number;
  registrationOpen?: boolean;
  className?: string;
}

const EventCard: React.FC<EventCardProps> = ({
  event,
  track,
  onClick,
  className,
}) => {
  const statusConfig = {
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

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('es-PE', {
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

  const isUpcoming = () => {
    const now = new Date();
    return new Date(event.date) >= now || event.status === 'future' || event.status === 'confirmed' || event.status === 'tbc';
  };

  const isPast = () => {
    const now = new Date();
    return new Date(event.date) < now || event.status === 'past';
  };

  return (
    <Card 
      className={cn(
        'overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer',
        statusConfig[event.status].bgColor,
        className
      )}
      hover
      onClick={onClick}
    >
      {/* Image */}
      <div className="relative h-32 md:h-40 bg-gray-100">
        {event.images && event.images.length > 0 ? (
          <Image
            src={event.images[0]}
            alt={event.name}
            fill
            className="object-cover"
          />
        ) : (
          <div className="flex items-center justify-center h-full bg-gradient-to-br from-blue-600 to-red-600">
            <div className="text-white text-3xl">🏁</div>
          </div>
        )}
        
        {/* Status Badge */}
        <div className="absolute top-3 left-3">
          <Badge variant={statusConfig[event.status].variant}>
            {statusConfig[event.status].label}
          </Badge>
        </div>

        {/* Date Badge (Mobile) */}
        <div className="absolute top-3 right-3 md:hidden">
          <div className="bg-white/90 backdrop-blur-sm rounded-lg px-2 py-1 text-xs font-semibold text-gray-900">
            {new Date(event.date).toLocaleDateString('es-PE', { 
              day: 'numeric',
              month: 'short'
            })}
          </div>
        </div>
      </div>

      <CardContent className="p-4">
        {/* Title */}
        <h3 className="text-lg font-semibold text-gray-900 mb-3 line-clamp-2">
          {event.name}
        </h3>

        {/* Date and Time */}
        <div className="flex items-center text-sm text-gray-600 mb-2">
          <Calendar className="w-4 h-4 mr-2" />
          <span>
            {formatDate(event.date)} • {formatTime(event.date)}
          </span>
        </div>

        {/* Track */}
        {track && (
          <div className="flex items-center text-sm text-gray-600 mb-2">
            <MapPin className="w-4 h-4 mr-2" />
            <span>{track.name} - {track.location}</span>
          </div>
        )}

        {/* Description */}
        {event.description && (
          <p className="text-sm text-gray-600 mb-3 line-clamp-2">
            {event.description}
          </p>
        )}

        {/* Results indicator for past events */}
        {isPast() && event.results && event.results.length > 0 && (
          <div className="flex items-center text-sm text-green-600 mb-2">
            <Trophy className="w-4 h-4 mr-2" />
            <span>Resultados disponibles</span>
          </div>
        )}
      </CardContent>

      <CardFooter className="p-4 pt-0">
        <div className="flex items-center justify-between w-full">
          <div className="text-xs text-gray-500">
            Haz clic para ver detalles
          </div>
          
          {isPast() && event.results && event.results.length > 0 && (
            <Badge variant="outline" className="text-xs">
              {event.results.length} resultados
            </Badge>
          )}
          
          {isUpcoming() && (
            <Badge variant="outline" className="text-xs">
              Próximamente
            </Badge>
          )}
        </div>
      </CardFooter>
    </Card>
  );
};

export default EventCard;

// Legacy EventCard component for backward compatibility
export const LegacyEventCard: React.FC<LegacyEventCardProps> = ({
  id,
  title,
  date,
  time,
  location,
  track,
  image,
  status,
  category,
  participantsCount,
  maxParticipants,
  registrationOpen = false,
  className,
}) => {
  const statusConfig = {
    upcoming: {
      label: 'Próximo',
      variant: 'primary' as const,
      color: 'text-blue-600',
    },
    ongoing: {
      label: 'En Curso',
      variant: 'success' as const,
      color: 'text-green-600',
    },
    completed: {
      label: 'Finalizado',
      variant: 'secondary' as const,
      color: 'text-gray-600',
    },
    cancelled: {
      label: 'Cancelado',
      variant: 'danger' as const,
      color: 'text-red-600',
    },
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-PE', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const formatTime = (timeString?: string) => {
    if (!timeString) return null;
    const time = new Date(`2000-01-01T${timeString}`);
    return time.toLocaleTimeString('es-PE', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Card 
      className={cn('overflow-hidden hover:shadow-lg transition-all duration-300', className)}
      hover
    >
      {/* Image */}
      <div className="relative h-48 bg-gray-100">
        {image ? (
          <Image
            src={image}
            alt={title}
            fill
            className="object-cover"
          />
        ) : (
          <div className="flex items-center justify-center h-full bg-gradient-to-br from-blue-600 to-red-600">
            <div className="text-white text-4xl">🏁</div>
          </div>
        )}
        
        {/* Status Badge */}
        <div className="absolute top-3 left-3">
          <Badge variant={statusConfig[status].variant}>
            {statusConfig[status].label}
          </Badge>
        </div>

        {/* Category Badge */}
        {category && (
          <div className="absolute top-3 right-3">
            <Badge variant="outline" className="bg-white/90 backdrop-blur-sm">
              {category}
            </Badge>
          </div>
        )}
      </div>

      <CardContent className="p-4">
        {/* Title */}
        <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
          {title}
        </h3>

        {/* Date and Time */}
        <div className="flex items-center text-sm text-gray-600 mb-2">
          <Calendar className="w-4 h-4 mr-2" />
          <span>
            {formatDate(date)}
            {time && ` • ${formatTime(time)}`}
          </span>
        </div>

        {/* Location */}
        <div className="flex items-center text-sm text-gray-600 mb-2">
          <MapPin className="w-4 h-4 mr-2" />
          <span>{location}</span>
        </div>

        {/* Track */}
        <div className="flex items-center text-sm text-gray-600 mb-4">
          <Clock className="w-4 h-4 mr-2" />
          <span>{track}</span>
        </div>

        {/* Participants */}
        {participantsCount !== undefined && maxParticipants && (
          <div className="flex items-center justify-between text-sm mb-4">
            <span className="text-gray-600">Participantes:</span>
            <div className="flex items-center space-x-2">
              <span className="font-medium">
                {participantsCount}/{maxParticipants}
              </span>
              <div className="w-16 bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.min((participantsCount / maxParticipants) * 100, 100)}%`,
                  }}
                />
              </div>
            </div>
          </div>
        )}
      </CardContent>

      <CardFooter className="p-4 pt-0 flex flex-col sm:flex-row gap-2">
        <Link href={`/eventos/${id}`} className="flex-1">
          <Button variant="outline" size="sm" className="w-full">
            Ver Detalles
          </Button>
        </Link>
        
        {status === 'upcoming' && registrationOpen && (
          <Link href={`/eventos/${id}/inscripcion`} className="flex-1">
            <Button size="sm" className="w-full">
              Inscribirse
            </Button>
          </Link>
        )}
        
        {status === 'completed' && (
          <Link href={`/eventos/${id}/resultados`} className="flex-1">
            <Button variant="secondary" size="sm" className="w-full">
              Ver Resultados
            </Button>
          </Link>
        )}
      </CardFooter>
    </Card>
  );
};