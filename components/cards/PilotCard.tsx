'use client';

import React from 'react';
import Link from 'next/link';
import { Pilot } from '@/lib/types';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import ResponsiveImage from '@/components/ui/ResponsiveImage';
import { Trophy } from 'lucide-react';

export interface PilotCardProps {
  pilot: Pilot;
  teamName: string;
  teamColor: string;
  compact?: boolean;
  className?: string;
}

// Legacy interface for backward compatibility
export interface LegacyPilotCardProps {
  id: string;
  name: string;
  lastName: string;
  number?: number;
  team?: string;
  category: string;
  nationality: string;
  age?: number;
  avatar?: string;
  points?: number;
  position?: number;
  wins?: number;
  podiums?: number;
  isChampion?: boolean;
  isRookie?: boolean;
  className?: string;
}

const PilotCard: React.FC<PilotCardProps> = ({
  pilot,
  teamName,
  teamColor,
  compact = false,
  className,
}) => {
  return (
    <Card className={`overflow-hidden hover:shadow-lg transition-shadow duration-300 ${className || ''}`}>
      {/* Team Color Header */}
      <div 
        className="h-1"
        style={{ backgroundColor: teamColor }}
      />
      
      <div className={compact ? 'p-4' : 'p-6'}>
        <div className="flex items-center gap-4">
          {/* Pilot Photo */}
          <div className="flex-shrink-0">
            <div className={`${compact ? 'w-12 h-12' : 'w-16 h-16'} rounded-full overflow-hidden bg-gray-100 relative`}>
              <ResponsiveImage
                src={pilot.photo}
                alt={pilot.fullName}
                width={compact ? 48 : 64}
                height={compact ? 48 : 64}
                className="object-cover"
              />
              
              {/* Number Badge */}
              <div className={`
                absolute -bottom-1 -right-1 ${compact ? 'w-5 h-5' : 'w-6 h-6'} 
                rounded-full flex items-center justify-center text-white font-bold
                ${compact ? 'text-xs' : 'text-sm'}
              `}
              style={{ backgroundColor: teamColor }}>
                {pilot.number}
              </div>
            </div>
          </div>

          {/* Pilot Info */}
          <div className="flex-1 min-w-0">
            <h3 className={`font-bold text-gray-900 truncate ${compact ? 'text-lg' : 'text-xl'}`}>
              {pilot.fullName}
            </h3>
            <p className={`text-gray-600 truncate ${compact ? 'text-sm' : 'text-base'}`}>
              {teamName}
            </p>
            
            {/* Status Badge */}
            <div className="mt-1">
              <span className={`
                px-2 py-1 rounded-full text-xs font-medium
                ${pilot.status === 'active' 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-gray-100 text-gray-800'
                }
              `}>
                {pilot.status === 'active' ? 'Activo' : 'Inactivo'}
              </span>
            </div>
          </div>
        </div>

        {/* Biography (only in full mode) */}
        {!compact && pilot.biography && (
          <p className="text-gray-600 text-sm mt-4 line-clamp-2">
            {pilot.biography}
          </p>
        )}

        {/* Achievements */}
        {pilot.achievements && pilot.achievements.length > 0 && (
          <div className="mt-4">
            <div className="flex items-center gap-1 mb-2">
              <Trophy className="w-4 h-4 text-yellow-500" />
              <span className="text-sm font-medium text-gray-700">Logros</span>
            </div>
            <div className="flex flex-wrap gap-1">
              {pilot.achievements.slice(0, compact ? 2 : 3).map((achievement, index) => (
                <span 
                  key={index}
                  className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full"
                >
                  {achievement}
                </span>
              ))}
              {pilot.achievements.length > (compact ? 2 : 3) && (
                <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                  +{pilot.achievements.length - (compact ? 2 : 3)} más
                </span>
              )}
            </div>
          </div>
        )}

        {/* Actions */}
        {!compact && (
          <div className="mt-4">
            <Link href={`/pilotos-y-equipos/pilotos/${pilot.id}`}>
              <Button variant="outline" size="sm" className="w-full">
                Ver Perfil Completo
              </Button>
            </Link>
          </div>
        )}
      </div>
    </Card>
  );
};

// Legacy component for backward compatibility
export const LegacyPilotCard: React.FC<LegacyPilotCardProps> = ({
  id,
  name,
  lastName,
  number,
  team,
  category,
  nationality,
  age,
  avatar,
  points,
  position,
  wins,
  podiums,
  isChampion = false,
  isRookie = false,
  className,
}) => {
  // Convert legacy props to new format
  const pilot: Pilot = {
    id,
    fullName: `${name} ${lastName}`,
    number: number || 0,
    photo: avatar || '',
    teamId: 'legacy',
    status: 'active',
    achievements: []
  };

  return (
    <PilotCard
      pilot={pilot}
      teamName={team || ''}
      teamColor="#0033A0"
      className={className}
    />
  );
};

export default PilotCard;