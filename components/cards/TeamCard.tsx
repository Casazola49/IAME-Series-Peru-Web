'use client';

import { Team, Pilot } from '@/lib/types';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import ResponsiveImage from '@/components/ui/ResponsiveImage';
import { MapPin, Users, ExternalLink, Globe } from 'lucide-react';
import Link from 'next/link';

interface TeamCardProps {
  team: Team;
  pilots: Pilot[];
}

export default function TeamCard({ team, pilots }: TeamCardProps) {
  const activePilots = pilots.filter(p => p.status === 'active');

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-300">
      {/* Team Header with Color */}
      <div 
        className="h-2"
        style={{ backgroundColor: team.colorHex }}
      />
      
      {/* Team Logo */}
      <div className="p-6 pb-4">
        <div className="flex items-center justify-center mb-4">
          <div className="w-20 h-20 rounded-full overflow-hidden bg-gray-100 flex items-center justify-center">
            <ResponsiveImage
              src={team.logo}
              alt={`Logo de ${team.name}`}
              width={80}
              height={80}
              className="object-cover"
            />
          </div>
        </div>

        {/* Team Name */}
        <h3 className="text-xl font-bold text-center text-gray-900 mb-2">
          {team.name}
        </h3>

        {/* Team Origin */}
        <div className="flex items-center justify-center text-gray-600 mb-4">
          <MapPin className="w-4 h-4 mr-1" />
          <span className="text-sm">{team.origin}</span>
        </div>

        {/* Team Description */}
        {team.description && (
          <p className="text-gray-600 text-sm text-center mb-4 line-clamp-2">
            {team.description}
          </p>
        )}

        {/* Pilots Count */}
        <div className="flex items-center justify-center text-gray-600 mb-4">
          <Users className="w-4 h-4 mr-1" />
          <span className="text-sm">
            {activePilots.length} {activePilots.length === 1 ? 'piloto' : 'pilotos'}
          </span>
        </div>

        {/* Status Badge */}
        <div className="flex justify-center mb-4">
          <span className={`
            px-2 py-1 rounded-full text-xs font-medium
            ${team.status === 'active' 
              ? 'bg-green-100 text-green-800' 
              : 'bg-gray-100 text-gray-800'
            }
          `}>
            {team.status === 'active' ? 'Activo' : 'Inactivo'}
          </span>
        </div>

        {/* Pilots List */}
        {activePilots.length > 0 && (
          <div className="mb-4">
            <h4 className="text-sm font-medium text-gray-900 mb-2">Pilotos:</h4>
            <div className="space-y-1">
              {activePilots.slice(0, 3).map(pilot => (
                <div key={pilot.id} className="flex items-center text-sm text-gray-600">
                  <span className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center text-xs font-medium mr-2">
                    {pilot.number}
                  </span>
                  <span className="truncate">{pilot.fullName}</span>
                </div>
              ))}
              {activePilots.length > 3 && (
                <div className="text-xs text-gray-500 text-center">
                  +{activePilots.length - 3} más
                </div>
              )}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col gap-2">
          <Link href={`/pilotos-y-equipos/equipos/${team.id}`}>
            <Button variant="primary" size="sm" className="w-full">
              Ver Equipo
            </Button>
          </Link>
          
          {team.website && (
            <a 
              href={team.website} 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-full"
            >
              <Button variant="outline" size="sm" className="w-full flex items-center gap-2">
                <Globe className="w-4 h-4" />
                Sitio Web
                <ExternalLink className="w-3 h-3" />
              </Button>
            </a>
          )}
        </div>
      </div>
    </Card>
  );
}