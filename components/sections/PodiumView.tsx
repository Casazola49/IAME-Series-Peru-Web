'use client';

import { Event, Pilot, Team } from '@/lib/types';
import Card from '@/components/ui/Card';
import ResponsiveImage from '@/components/ui/ResponsiveImage';
import { Trophy, Medal, Award, Clock, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface PodiumViewProps {
  events: Event[];
  pilots: Pilot[];
  teams: Team[];
  searchTerm: string;
}

interface PodiumStats {
  pilotId: string;
  pilot: Pilot;
  team: Team;
  wins: number;
  podiums: number;
  totalPoints: number;
  bestTime?: string;
  lastRace?: string;
}

export default function PodiumView({ events, pilots, teams, searchTerm }: PodiumViewProps) {
  // Calculate podium statistics
  const calculatePodiumStats = (): PodiumStats[] => {
    const stats: { [pilotId: string]: PodiumStats } = {};

    // Initialize stats for all pilots
    pilots.forEach(pilot => {
      const team = teams.find(t => t.id === pilot.teamId);
      if (team) {
        stats[pilot.id] = {
          pilotId: pilot.id,
          pilot,
          team,
          wins: 0,
          podiums: 0,
          totalPoints: 0,
        };
      }
    });

    // Process events with results
    events.forEach(event => {
      if (event.results && event.results.length > 0) {
        event.results.forEach(result => {
          if (stats[result.pilotId]) {
            // Count wins (1st place)
            if (result.position === 1) {
              stats[result.pilotId].wins++;
            }
            
            // Count podiums (top 3)
            if (result.position <= 3) {
              stats[result.pilotId].podiums++;
            }
            
            // Add points
            stats[result.pilotId].totalPoints += result.points;
            
            // Track best time
            if (result.time && (!stats[result.pilotId].bestTime || 
                result.time < stats[result.pilotId].bestTime!)) {
              stats[result.pilotId].bestTime = result.time;
            }
            
            // Track last race
            stats[result.pilotId].lastRace = event.name;
          }
        });
      }
    });

    return Object.values(stats);
  };

  const podiumStats = calculatePodiumStats();

  // Filter stats based on search term
  const filteredStats = podiumStats.filter(stat => {
    if (!searchTerm) return true;
    
    const searchLower = searchTerm.toLowerCase();
    return (
      stat.pilot.fullName.toLowerCase().includes(searchLower) ||
      stat.pilot.number.toString().includes(searchTerm) ||
      stat.team.name.toLowerCase().includes(searchLower) ||
      (stat.lastRace && stat.lastRace.toLowerCase().includes(searchLower))
    );
  });

  // Sort by total points (championship standings)
  const sortedStats = filteredStats.sort((a, b) => {
    if (b.totalPoints !== a.totalPoints) {
      return b.totalPoints - a.totalPoints;
    }
    if (b.wins !== a.wins) {
      return b.wins - a.wins;
    }
    return b.podiums - a.podiums;
  });

  // Get recent race results
  const recentEvents = events
    .filter(e => e.results && e.results.length > 0)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 3);

  const getPilotName = (pilotId: string) => {
    const pilot = pilots.find(p => p.id === pilotId);
    return pilot?.fullName || 'Piloto Desconocido';
  };

  const getTeamName = (teamId: string) => {
    const team = teams.find(t => t.id === teamId);
    return team?.name || 'Equipo Desconocido';
  };

  const getPositionIcon = (position: number) => {
    switch (position) {
      case 1:
        return <Trophy className="w-5 h-5 text-yellow-500" />;
      case 2:
        return <Medal className="w-5 h-5 text-gray-400" />;
      case 3:
        return <Award className="w-5 h-5 text-amber-600" />;
      default:
        return <span className="w-5 h-5 flex items-center justify-center text-sm font-bold text-gray-600">{position}</span>;
    }
  };

  return (
    <div className="space-y-8">
      {/* Championship Standings */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
          <Trophy className="w-6 h-6 text-yellow-500" />
          Clasificación del Campeonato
        </h2>
        
        <div className="grid gap-4">
          {sortedStats.map((stat, index) => (
            <Card key={stat.pilotId} className="p-4">
              <div className="flex items-center gap-4">
                {/* Position */}
                <div className="flex-shrink-0">
                  <div className={`
                    w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg
                    ${index === 0 ? 'bg-yellow-100 text-yellow-800' :
                      index === 1 ? 'bg-gray-100 text-gray-800' :
                      index === 2 ? 'bg-amber-100 text-amber-800' :
                      'bg-gray-50 text-gray-600'}
                  `}>
                    {index + 1}
                  </div>
                </div>

                {/* Pilot Photo */}
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-100">
                    <ResponsiveImage
                      src={stat.pilot.photo}
                      alt={stat.pilot.fullName}
                      width={48}
                      height={48}
                      className="object-cover"
                    />
                  </div>
                </div>

                {/* Pilot Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-gray-900 truncate">
                      {stat.pilot.fullName}
                    </h3>
                    <span className="text-sm text-gray-500">#{stat.pilot.number}</span>
                  </div>
                  <p className="text-sm text-gray-600">{stat.team.name}</p>
                </div>

                {/* Stats */}
                <div className="flex items-center gap-6 text-sm">
                  <div className="text-center">
                    <div className="font-bold text-lg text-gray-900">{stat.totalPoints}</div>
                    <div className="text-gray-500">Puntos</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-lg text-yellow-600">{stat.wins}</div>
                    <div className="text-gray-500">Victorias</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-lg text-blue-600">{stat.podiums}</div>
                    <div className="text-gray-500">Podios</div>
                  </div>
                  {stat.bestTime && (
                    <div className="text-center">
                      <div className="font-bold text-lg text-green-600">{stat.bestTime}</div>
                      <div className="text-gray-500">Mejor Tiempo</div>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          ))}
          
          {sortedStats.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">No se encontraron resultados con los filtros aplicados.</p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Race Results */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
          <Calendar className="w-6 h-6 text-blue-500" />
          Resultados Recientes
        </h2>
        
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {recentEvents.map(event => (
            <Card key={event.id} className="p-6">
              <div className="mb-4">
                <h3 className="font-semibold text-gray-900 mb-1">{event.name}</h3>
                <p className="text-sm text-gray-600 flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {format(new Date(event.date), 'dd MMM yyyy', { locale: es })}
                </p>
              </div>
              
              <div className="space-y-3">
                {event.results?.slice(0, 3).map(result => (
                  <div key={`${event.id}-${result.pilotId}`} className="flex items-center gap-3">
                    <div className="flex-shrink-0">
                      {getPositionIcon(result.position)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-gray-900 truncate">
                        {getPilotName(result.pilotId)}
                      </div>
                      <div className="text-sm text-gray-600 truncate">
                        {getTeamName(result.teamId)}
                      </div>
                    </div>
                    {result.time && (
                      <div className="flex-shrink-0 text-sm text-gray-600 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {result.time}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          ))}
          
          {recentEvents.length === 0 && (
            <div className="col-span-full text-center py-12">
              <p className="text-gray-500">No hay resultados recientes disponibles.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}