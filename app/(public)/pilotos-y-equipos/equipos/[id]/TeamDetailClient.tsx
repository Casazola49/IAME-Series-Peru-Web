'use client';

import { useState, useEffect } from 'react';
import { Team, Pilot, Event } from '@/lib/types';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import ResponsiveImage from '@/components/ui/ResponsiveImage';
import PilotCard from '@/components/cards/PilotCard';
import { 
  MapPin, 
  Users, 
  Globe, 
  ExternalLink, 
  Trophy, 
  Medal, 
  Award,
  ArrowLeft,
  Calendar,
  Clock
} from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface TeamDetailClientProps {
  teamId: string;
}

interface TeamStats {
  totalPoints: number;
  wins: number;
  podiums: number;
  races: number;
  bestResult: number;
  lastRace?: string;
}

export default function TeamDetailClient({ teamId }: TeamDetailClientProps) {
  const [team, setTeam] = useState<Team | null>(null);
  const [pilots, setPilots] = useState<Pilot[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const [teamsRes, pilotsRes, eventsRes] = await Promise.all([
          fetch('/api/teams'),
          fetch('/api/pilots'),
          fetch('/api/events?status=past')
        ]);

        if (!teamsRes.ok || !pilotsRes.ok || !eventsRes.ok) {
          throw new Error('Failed to fetch data');
        }

        const [teamsData, pilotsData, eventsData] = await Promise.all([
          teamsRes.json(),
          pilotsRes.json(),
          eventsRes.json()
        ]);

        const foundTeam = teamsData.data?.find((t: Team) => t.id === teamId);
        if (!foundTeam) {
          notFound();
          return;
        }

        setTeam(foundTeam);
        setPilots(pilotsData.data?.filter((p: Pilot) => p.teamId === teamId) || []);
        setEvents(eventsData.data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error loading data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [teamId]);

  // Calculate team statistics
  const calculateTeamStats = (): TeamStats => {
    const stats: TeamStats = {
      totalPoints: 0,
      wins: 0,
      podiums: 0,
      races: 0,
      bestResult: Infinity,
    };

    const teamPilotIds = pilots.map(p => p.id);

    events.forEach(event => {
      if (event.results && event.results.length > 0) {
        const teamResults = event.results.filter(r => teamPilotIds.includes(r.pilotId));
        
        if (teamResults.length > 0) {
          stats.races++;
          stats.lastRace = event.name;
          
          teamResults.forEach(result => {
            stats.totalPoints += result.points;
            
            if (result.position === 1) {
              stats.wins++;
            }
            
            if (result.position <= 3) {
              stats.podiums++;
            }
            
            if (result.position < stats.bestResult) {
              stats.bestResult = result.position;
            }
          });
        }
      }
    });

    if (stats.bestResult === Infinity) {
      stats.bestResult = 0;
    }

    return stats;
  };

  // Get recent team results
  const getRecentResults = () => {
    const teamPilotIds = pilots.map(p => p.id);
    
    return events
      .filter(event => 
        event.results && 
        event.results.some(r => teamPilotIds.includes(r.pilotId))
      )
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5)
      .map(event => ({
        event,
        results: event.results!.filter(r => teamPilotIds.includes(r.pilotId))
      }));
  };

  const getPilotName = (pilotId: string) => {
    const pilot = pilots.find(p => p.id === pilotId);
    return pilot?.fullName || 'Piloto Desconocido';
  };

  const getPositionIcon = (position: number) => {
    switch (position) {
      case 1:
        return <Trophy className="w-4 h-4 text-yellow-500" />;
      case 2:
        return <Medal className="w-4 h-4 text-gray-400" />;
      case 3:
        return <Award className="w-4 h-4 text-amber-600" />;
      default:
        return <span className="w-4 h-4 flex items-center justify-center text-xs font-bold text-gray-600">{position}</span>;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Cargando información del equipo...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !team) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-red-600">Error: {error || 'Equipo no encontrado'}</p>
            <Link href="/pilotos-y-equipos">
              <Button className="mt-4">
                Volver a Pilotos y Equipos
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const teamStats = calculateTeamStats();
  const recentResults = getRecentResults();
  const activePilots = pilots.filter(p => p.status === 'active');

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <div className="mb-6">
          <Link href="/pilotos-y-equipos">
            <Button variant="outline" className="flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" />
              Volver a Pilotos y Equipos
            </Button>
          </Link>
        </div>

        {/* Team Header */}
        <Card className="p-8 mb-8">
          <div 
            className="h-2 -mx-8 -mt-8 mb-6"
            style={{ backgroundColor: team.colorHex }}
          />
          
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
            {/* Team Logo */}
            <div className="flex-shrink-0">
              <div className="w-32 h-32 rounded-full overflow-hidden bg-gray-100 flex items-center justify-center">
                <ResponsiveImage
                  src={team.logo}
                  alt={`Logo de ${team.name}`}
                  width={128}
                  height={128}
                  className="object-cover"
                />
              </div>
            </div>

            {/* Team Info */}
            <div className="flex-1 text-center md:text-left">
              <h1 className="text-4xl font-bold text-gray-900 mb-2">{team.name}</h1>
              
              <div className="flex flex-wrap justify-center md:justify-start gap-4 mb-4">
                <div className="flex items-center text-gray-600">
                  <MapPin className="w-5 h-5 mr-2" />
                  <span>{team.origin}</span>
                </div>
                
                <div className="flex items-center text-gray-600">
                  <Users className="w-5 h-5 mr-2" />
                  <span>{activePilots.length} {activePilots.length === 1 ? 'piloto' : 'pilotos'}</span>
                </div>
              </div>

              {team.description && (
                <p className="text-gray-600 mb-4 max-w-2xl">{team.description}</p>
              )}

              <div className="flex flex-wrap justify-center md:justify-start gap-2 mb-4">
                <span className={`
                  px-3 py-1 rounded-full text-sm font-medium
                  ${team.status === 'active' 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-gray-100 text-gray-800'
                  }
                `}>
                  {team.status === 'active' ? 'Activo' : 'Inactivo'}
                </span>
              </div>

              {team.website && (
                <a 
                  href={team.website} 
                  target="_blank" 
                  rel="noopener noreferrer"
                >
                  <Button variant="outline" className="flex items-center gap-2">
                    <Globe className="w-4 h-4" />
                    Sitio Web
                    <ExternalLink className="w-4 h-4" />
                  </Button>
                </a>
              )}
            </div>
          </div>
        </Card>

        {/* Team Statistics */}
        <Card className="p-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Estadísticas del Equipo</h2>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">{teamStats.totalPoints}</div>
              <div className="text-sm text-gray-600">Puntos Totales</div>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold text-yellow-600">{teamStats.wins}</div>
              <div className="text-sm text-gray-600">Victorias</div>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">{teamStats.podiums}</div>
              <div className="text-sm text-gray-600">Podios</div>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">{teamStats.races}</div>
              <div className="text-sm text-gray-600">Carreras</div>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold text-red-600">
                {teamStats.bestResult > 0 ? `${teamStats.bestResult}°` : '-'}
              </div>
              <div className="text-sm text-gray-600">Mejor Resultado</div>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold text-indigo-600">{activePilots.length}</div>
              <div className="text-sm text-gray-600">Pilotos Activos</div>
            </div>
          </div>
        </Card>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Team Pilots */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Pilotos del Equipo</h2>
            
            {activePilots.length > 0 ? (
              <div className="grid gap-4">
                {activePilots.map(pilot => (
                  <PilotCard
                    key={pilot.id}
                    pilot={pilot}
                    teamName={team.name}
                    teamColor={team.colorHex}
                    compact
                  />
                ))}
              </div>
            ) : (
              <Card className="p-6 text-center">
                <p className="text-gray-500">No hay pilotos activos en este equipo.</p>
              </Card>
            )}
          </div>

          {/* Recent Results */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Resultados Recientes</h2>
            
            {recentResults.length > 0 ? (
              <div className="space-y-4">
                {recentResults.map(({ event, results }) => (
                  <Card key={event.id} className="p-4">
                    <div className="mb-3">
                      <h3 className="font-semibold text-gray-900">{event.name}</h3>
                      <p className="text-sm text-gray-600 flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {format(new Date(event.date), 'dd MMM yyyy', { locale: es })}
                      </p>
                    </div>
                    
                    <div className="space-y-2">
                      {results.map(result => (
                        <div key={result.pilotId} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {getPositionIcon(result.position)}
                            <span className="font-medium text-gray-900">
                              {getPilotName(result.pilotId)}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            {result.time && (
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {result.time}
                              </span>
                            )}
                            <span className="font-medium">{result.points} pts</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-6 text-center">
                <p className="text-gray-500">No hay resultados recientes disponibles.</p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}