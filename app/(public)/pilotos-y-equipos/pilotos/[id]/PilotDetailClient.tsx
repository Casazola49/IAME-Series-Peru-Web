'use client';

import { useState, useEffect } from 'react';
import { Pilot, Team, Event } from '@/lib/types';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import ResponsiveImage from '@/components/ui/ResponsiveImage';
import { 
  ArrowLeft,
  User,
  Users,
  Trophy,
  Medal,
  Award,
  Calendar,
  Clock,
  MapPin,
  Instagram,
  Facebook,
  Twitter,
  Youtube,
  ExternalLink
} from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface PilotDetailClientProps {
  pilotId: string;
}

interface PilotStats {
  totalPoints: number;
  wins: number;
  podiums: number;
  races: number;
  bestResult: number;
  averagePosition: number;
  lastRace?: string;
}

export default function PilotDetailClient({ pilotId }: PilotDetailClientProps) {
  const [pilot, setPilot] = useState<Pilot | null>(null);
  const [team, setTeam] = useState<Team | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const [pilotsRes, teamsRes, eventsRes] = await Promise.all([
          fetch('/api/pilots'),
          fetch('/api/teams'),
          fetch('/api/events?status=past')
        ]);

        if (!pilotsRes.ok || !teamsRes.ok || !eventsRes.ok) {
          throw new Error('Failed to fetch data');
        }

        const [pilotsData, teamsData, eventsData] = await Promise.all([
          pilotsRes.json(),
          teamsRes.json(),
          eventsRes.json()
        ]);

        const foundPilot = pilotsData.data?.find((p: Pilot) => p.id === pilotId);
        if (!foundPilot) {
          notFound();
          return;
        }

        const pilotTeam = teamsData.data?.find((t: Team) => t.id === foundPilot.teamId);

        setPilot(foundPilot);
        setTeam(pilotTeam || null);
        setEvents(eventsData.data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error loading data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [pilotId]);

  // Calculate pilot statistics
  const calculatePilotStats = (): PilotStats => {
    const stats: PilotStats = {
      totalPoints: 0,
      wins: 0,
      podiums: 0,
      races: 0,
      bestResult: Infinity,
      averagePosition: 0,
    };

    let totalPositions = 0;

    events.forEach(event => {
      if (event.results && event.results.length > 0) {
        const pilotResult = event.results.find(r => r.pilotId === pilotId);
        
        if (pilotResult) {
          stats.races++;
          stats.totalPoints += pilotResult.points;
          stats.lastRace = event.name;
          totalPositions += pilotResult.position;
          
          if (pilotResult.position === 1) {
            stats.wins++;
          }
          
          if (pilotResult.position <= 3) {
            stats.podiums++;
          }
          
          if (pilotResult.position < stats.bestResult) {
            stats.bestResult = pilotResult.position;
          }
        }
      }
    });

    if (stats.races > 0) {
      stats.averagePosition = Math.round(totalPositions / stats.races * 10) / 10;
    }

    if (stats.bestResult === Infinity) {
      stats.bestResult = 0;
    }

    return stats;
  };

  // Get pilot's race history
  const getPilotRaceHistory = () => {
    return events
      .filter(event => 
        event.results && 
        event.results.some(r => r.pilotId === pilotId)
      )
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .map(event => ({
        event,
        result: event.results!.find(r => r.pilotId === pilotId)!
      }));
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

  const getSocialIcon = (platform: string) => {
    switch (platform) {
      case 'instagram':
        return <Instagram className="w-4 h-4" />;
      case 'facebook':
        return <Facebook className="w-4 h-4" />;
      case 'twitter':
        return <Twitter className="w-4 h-4" />;
      case 'youtube':
        return <Youtube className="w-4 h-4" />;
      default:
        return <ExternalLink className="w-4 h-4" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Cargando información del piloto...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !pilot) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-red-600">Error: {error || 'Piloto no encontrado'}</p>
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

  const pilotStats = calculatePilotStats();
  const raceHistory = getPilotRaceHistory();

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

        {/* Pilot Header */}
        <Card className="p-8 mb-8">
          {team && (
            <div 
              className="h-2 -mx-8 -mt-8 mb-6"
              style={{ backgroundColor: team.colorHex }}
            />
          )}
          
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
            {/* Pilot Photo */}
            <div className="flex-shrink-0 relative">
              <div className="w-32 h-32 rounded-full overflow-hidden bg-gray-100 flex items-center justify-center">
                <ResponsiveImage
                  src={pilot.photo}
                  alt={pilot.fullName}
                  width={128}
                  height={128}
                  className="object-cover"
                />
              </div>
              
              {/* Number Badge */}
              <div 
                className="absolute -bottom-2 -right-2 w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg"
                style={{ backgroundColor: team?.colorHex || '#666666' }}
              >
                {pilot.number}
              </div>
            </div>

            {/* Pilot Info */}
            <div className="flex-1 text-center md:text-left">
              <h1 className="text-4xl font-bold text-gray-900 mb-2">{pilot.fullName}</h1>
              
              <div className="flex flex-wrap justify-center md:justify-start gap-4 mb-4">
                <div className="flex items-center text-gray-600">
                  <span className="font-medium">#{pilot.number}</span>
                </div>
                
                {team && (
                  <div className="flex items-center text-gray-600">
                    <Users className="w-5 h-5 mr-2" />
                    <Link 
                      href={`/pilotos-y-equipos/equipos/${team.id}`}
                      className="hover:text-blue-600 transition-colors"
                    >
                      {team.name}
                    </Link>
                  </div>
                )}

                {team && (
                  <div className="flex items-center text-gray-600">
                    <MapPin className="w-5 h-5 mr-2" />
                    <span>{team.origin}</span>
                  </div>
                )}
              </div>

              {pilot.biography && (
                <p className="text-gray-600 mb-4 max-w-2xl">{pilot.biography}</p>
              )}

              <div className="flex flex-wrap justify-center md:justify-start gap-2 mb-4">
                <span className={`
                  px-3 py-1 rounded-full text-sm font-medium
                  ${pilot.status === 'active' 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-gray-100 text-gray-800'
                  }
                `}>
                  {pilot.status === 'active' ? 'Activo' : 'Inactivo'}
                </span>
              </div>

              {/* Social Media Links */}
              {pilot.socialMedia && (
                <div className="flex justify-center md:justify-start gap-2">
                  {Object.entries(pilot.socialMedia).map(([platform, url]) => (
                    <a
                      key={platform}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors"
                    >
                      {getSocialIcon(platform)}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Card>

        {/* Achievements */}
        {pilot.achievements && pilot.achievements.length > 0 && (
          <Card className="p-6 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Trophy className="w-6 h-6 text-yellow-500" />
              Logros y Reconocimientos
            </h2>
            
            <div className="flex flex-wrap gap-2">
              {pilot.achievements.map((achievement, index) => (
                <span 
                  key={index}
                  className="px-4 py-2 bg-yellow-100 text-yellow-800 rounded-full font-medium"
                >
                  {achievement}
                </span>
              ))}
            </div>
          </Card>
        )}

        {/* Statistics */}
        <Card className="p-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Estadísticas de Carrera</h2>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">{pilotStats.totalPoints}</div>
              <div className="text-sm text-gray-600">Puntos Totales</div>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold text-yellow-600">{pilotStats.wins}</div>
              <div className="text-sm text-gray-600">Victorias</div>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">{pilotStats.podiums}</div>
              <div className="text-sm text-gray-600">Podios</div>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">{pilotStats.races}</div>
              <div className="text-sm text-gray-600">Carreras</div>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold text-red-600">
                {pilotStats.bestResult > 0 ? `${pilotStats.bestResult}°` : '-'}
              </div>
              <div className="text-sm text-gray-600">Mejor Resultado</div>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold text-indigo-600">
                {pilotStats.averagePosition > 0 ? pilotStats.averagePosition : '-'}
              </div>
              <div className="text-sm text-gray-600">Posición Promedio</div>
            </div>
          </div>
        </Card>

        {/* Race History */}
        <Card className="p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Historial de Carreras</h2>
          
          {raceHistory.length > 0 ? (
            <div className="space-y-4">
              {raceHistory.map(({ event, result }) => (
                <div key={event.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="flex-shrink-0">
                      {getPositionIcon(result.position)}
                    </div>
                    
                    <div>
                      <h3 className="font-semibold text-gray-900">{event.name}</h3>
                      <p className="text-sm text-gray-600 flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {format(new Date(event.date), 'dd MMM yyyy', { locale: es })}
                      </p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="font-bold text-gray-900">
                      {result.position}° Lugar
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
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500">No hay historial de carreras disponible.</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}