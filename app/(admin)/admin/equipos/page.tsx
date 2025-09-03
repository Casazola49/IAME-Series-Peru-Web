'use client';

import React, { useState, useEffect } from 'react';
import { Team, Pilot } from '@/lib/types';
import { useAuthenticatedApi } from '@/lib/hooks/useApi';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import TeamForm from '@/components/admin/TeamForm';

export default function TeamsAdminPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [pilots, setPilots] = useState<Pilot[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  const { get, post, put, delete: del } = useAuthenticatedApi();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [teamsResponse, pilotsResponse] = await Promise.all([
        get('/teams'),
        get('/pilots')
      ]);
      
      if (teamsResponse.success) {
        setTeams((teamsResponse.data as Team[]) || []);
      }
      if (pilotsResponse.success) {
        setPilots((pilotsResponse.data as Pilot[]) || []);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTeam = async (teamData: Omit<Team, 'id'>) => {
    try {
      const response = await post('/admin/teams', teamData);

      if (response.success) {
        await loadData();
        setShowCreateModal(false);
      }
    } catch (error) {
      console.error('Error creating team:', error);
    }
  };

  const handleUpdateTeam = async (teamData: Team | Omit<Team, 'id'>) => {
    try {
      const response = await put(`/admin/teams/${(teamData as Team).id}`, teamData);

      if (response.success) {
        await loadData();
        setEditingTeam(null);
      }
    } catch (error) {
      console.error('Error updating team:', error);
    }
  };

  const handleDeleteTeam = async (teamId: string) => {
    // Check if team has pilots
    const teamPilots = pilots.filter(pilot => pilot.teamId === teamId);
    if (teamPilots.length > 0) {
      alert(`No se puede eliminar el equipo porque tiene ${teamPilots.length} piloto(s) asignado(s). Primero reasigna o elimina los pilotos.`);
      return;
    }

    if (!confirm('¿Estás seguro de que quieres eliminar este equipo?')) {
      return;
    }

    try {
      const response = await del(`/admin/teams/${teamId}`);

      if (response.success) {
        await loadData();
      }
    } catch (error) {
      console.error('Error deleting team:', error);
    }
  };

  const getTeamPilots = (teamId: string) => {
    return pilots.filter(pilot => pilot.teamId === teamId);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-iame-blue"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestión de Equipos</h1>
          <p className="text-gray-600">Administra los equipos de karting</p>
        </div>
        <Button
          onClick={() => setShowCreateModal(true)}
          className="bg-iame-blue hover:bg-blue-700"
        >
          Crear Equipo
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {teams.length === 0 ? (
          <div className="col-span-full text-center py-12 text-gray-500">
            No hay equipos registrados
          </div>
        ) : (
          teams.map((team) => {
            const teamPilots = getTeamPilots(team.id);
            return (
              <div key={team.id} className="bg-white rounded-lg shadow-md overflow-hidden">
                <div 
                  className="h-24 flex items-center justify-center"
                  style={{ backgroundColor: team.colorHex }}
                >
                  {team.logo ? (
                    <img
                      src={team.logo}
                      alt={team.name}
                      className="h-16 w-16 object-contain bg-white rounded-full p-2"
                    />
                  ) : (
                    <div className="h-16 w-16 bg-white rounded-full flex items-center justify-center">
                      <span className="text-2xl font-bold text-gray-400">
                        {team.name.charAt(0)}
                      </span>
                    </div>
                  )}
                </div>
                
                <div className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {team.name}
                    </h3>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      team.status === 'active' 
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {team.status === 'active' ? 'Activo' : 'Inactivo'}
                    </span>
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-3">
                    📍 {team.origin}
                  </p>

                  {team.description && (
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                      {team.description}
                    </p>
                  )}

                  <div className="mb-3">
                    <p className="text-xs text-gray-500 mb-1">
                      Pilotos: {teamPilots.length}
                    </p>
                    {teamPilots.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {teamPilots.slice(0, 3).map((pilot) => (
                          <span
                            key={pilot.id}
                            className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800"
                          >
                            #{pilot.number} {pilot.fullName.split(' ')[0]}
                          </span>
                        ))}
                        {teamPilots.length > 3 && (
                          <span className="text-xs text-gray-500">
                            +{teamPilots.length - 3} más
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {team.website && (
                    <div className="mb-3">
                      <a
                        href={team.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-iame-blue hover:underline"
                      >
                        🌐 Sitio web
                      </a>
                    </div>
                  )}

                  <div className="flex justify-end space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setEditingTeam(team)}
                    >
                      Editar
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteTeam(team.id)}
                      className="text-red-600 border-red-300 hover:bg-red-50"
                    >
                      Eliminar
                    </Button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Create Team Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Crear Nuevo Equipo"
      >
        <TeamForm
          onSubmit={handleCreateTeam}
          onCancel={() => setShowCreateModal(false)}
        />
      </Modal>

      {/* Edit Team Modal */}
      <Modal
        isOpen={!!editingTeam}
        onClose={() => setEditingTeam(null)}
        title="Editar Equipo"
      >
        {editingTeam && (
          <TeamForm
            team={editingTeam}
            onSubmit={handleUpdateTeam}
            onCancel={() => setEditingTeam(null)}
          />
        )}
      </Modal>
    </div>
  );
}