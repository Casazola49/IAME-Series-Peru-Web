'use client';

import { useState, useEffect } from 'react';
import { Pilot, Team, Event } from '@/lib/types';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import PilotCard from '@/components/cards/PilotCard';
import TeamCard from '@/components/cards/TeamCard';
import PodiumView from '@/components/sections/PodiumView';
import { Search, Trophy, Users, User } from 'lucide-react';

type FilterType = 'pilots' | 'teams' | 'podiums';

interface PilotsTeamsClientProps {
  className?: string;
}

export default function PilotsTeamsClient({ className }: PilotsTeamsClientProps) {
  const [activeFilter, setActiveFilter] = useState<FilterType>('pilots');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTeam, setSelectedTeam] = useState<string>('');
  const [pilots, setPilots] = useState<Pilot[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch data on component mount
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

        setPilots(pilotsData.data || []);
        setTeams(teamsData.data || []);
        setEvents(eventsData.data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error loading data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Filter pilots based on search and team selection
  const filteredPilots = pilots.filter(pilot => {
    const matchesSearch = pilot.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         pilot.number.toString().includes(searchTerm);
    const matchesTeam = !selectedTeam || pilot.teamId === selectedTeam;
    return matchesSearch && matchesTeam;
  });

  // Filter teams based on search
  const filteredTeams = teams.filter(team => {
    return team.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
           team.origin.toLowerCase().includes(searchTerm.toLowerCase());
  });

  // Get team name by ID
  const getTeamName = (teamId: string) => {
    const team = teams.find(t => t.id === teamId);
    return team?.name || 'Unknown Team';
  };

  // Get team color by ID
  const getTeamColor = (teamId: string) => {
    const team = teams.find(t => t.id === teamId);
    return team?.colorHex || '#666666';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Cargando datos...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-red-600">Error: {error}</p>
            <Button 
              onClick={() => window.location.reload()} 
              className="mt-4"
            >
              Reintentar
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-6 sm:py-8 lg:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8 sm:mb-10 lg:mb-12">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2 sm:mb-4">
            Pilotos y Equipos
          </h1>
          <p className="text-base sm:text-lg lg:text-xl text-gray-600 max-w-3xl mx-auto">
            Conoce a los competidores que hacen emocionante cada carrera de IAME Series Perú
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap justify-center gap-2 sm:gap-4 mb-6 sm:mb-8">
          <Button
            variant={activeFilter === 'pilots' ? 'primary' : 'outline'}
            onClick={() => setActiveFilter('pilots')}
            className="flex items-center gap-1 sm:gap-2 text-sm sm:text-base px-3 sm:px-4 py-2"
          >
            <User className="w-3 h-3 sm:w-4 sm:h-4" />
            Pilotos
          </Button>
          <Button
            variant={activeFilter === 'teams' ? 'primary' : 'outline'}
            onClick={() => setActiveFilter('teams')}
            className="flex items-center gap-1 sm:gap-2 text-sm sm:text-base px-3 sm:px-4 py-2"
          >
            <Users className="w-3 h-3 sm:w-4 sm:h-4" />
            Equipos
          </Button>
          <Button
            variant={activeFilter === 'podiums' ? 'primary' : 'outline'}
            onClick={() => setActiveFilter('podiums')}
            className="flex items-center gap-1 sm:gap-2 text-sm sm:text-base px-3 sm:px-4 py-2"
          >
            <Trophy className="w-3 h-3 sm:w-4 sm:h-4" />
            Podios
          </Button>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 mb-6 sm:mb-8">
          <div className="flex flex-col gap-3 sm:gap-4 md:flex-row">
            {/* Search Input */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5" />
              <Input
                type="text"
                placeholder={
                  activeFilter === 'pilots' ? 'Buscar por nombre o número...' :
                  activeFilter === 'teams' ? 'Buscar por nombre o ciudad...' :
                  'Buscar en resultados...'
                }
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 sm:pl-10 text-sm sm:text-base"
              />
            </div>

            {/* Team Filter (only for pilots) */}
            {activeFilter === 'pilots' && (
              <div className="w-full md:w-64">
                <Select
                  value={selectedTeam}
                  onChange={(value) => setSelectedTeam(value)}
                  options={[
                    { value: '', label: 'Todos los equipos' },
                    ...teams.map(team => ({
                      value: team.id,
                      label: team.name
                    }))
                  ]}
                />
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        {activeFilter === 'pilots' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {filteredPilots.map(pilot => (
              <PilotCard
                key={pilot.id}
                pilot={pilot}
                teamName={getTeamName(pilot.teamId)}
                teamColor={getTeamColor(pilot.teamId)}
              />
            ))}
            {filteredPilots.length === 0 && (
              <div className="col-span-full text-center py-8 sm:py-12">
                <p className="text-gray-500 text-sm sm:text-base">
                  No se encontraron pilotos con los filtros aplicados.
                </p>
              </div>
            )}
          </div>
        )}

        {activeFilter === 'teams' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {filteredTeams.map(team => (
              <TeamCard
                key={team.id}
                team={team}
                pilots={pilots.filter(p => p.teamId === team.id)}
              />
            ))}
            {filteredTeams.length === 0 && (
              <div className="col-span-full text-center py-8 sm:py-12">
                <p className="text-gray-500 text-sm sm:text-base">
                  No se encontraron equipos con los filtros aplicados.
                </p>
              </div>
            )}
          </div>
        )}

        {activeFilter === 'podiums' && (
          <PodiumView
            events={events}
            pilots={pilots}
            teams={teams}
            searchTerm={searchTerm}
          />
        )}
      </div>
    </div>
  );
}