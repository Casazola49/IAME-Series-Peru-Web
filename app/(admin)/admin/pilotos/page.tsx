'use client';

import React, { useState, useEffect } from 'react';
import { Pilot, Team } from '@/lib/types';
import { useAuthenticatedApi } from '@/lib/hooks/useApi';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import PilotForm from '@/components/admin/PilotForm';

export default function PilotsAdminPage() {
  const [pilots, setPilots] = useState<Pilot[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingPilot, setEditingPilot] = useState<Pilot | null>(null);
  const { get, post, put, delete: del } = useAuthenticatedApi();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [pilotsResponse, teamsResponse] = await Promise.all([
        get('/pilots'),
        get('/teams')
      ]);
      
      if (pilotsResponse.success) {
        setPilots((pilotsResponse.data as Pilot[]) || []);
      }
      if (teamsResponse.success) {
        setTeams((teamsResponse.data as Team[]) || []);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePilot = async (pilotData: Omit<Pilot, 'id'>) => {
    try {
      const response = await post('/admin/pilots', pilotData);

      if (response.success) {
        await loadData();
        setShowCreateModal(false);
      }
    } catch (error) {
      console.error('Error creating pilot:', error);
    }
  };

  const handleUpdatePilot = async (pilotData: Pilot | Omit<Pilot, 'id'>) => {
    try {
      const response = await put(`/admin/pilots/${(pilotData as Pilot).id}`, pilotData);

      if (response.success) {
        await loadData();
        setEditingPilot(null);
      }
    } catch (error) {
      console.error('Error updating pilot:', error);
    }
  };

  const handleDeletePilot = async (pilotId: string) => {
    if (!confirm('¿Estás seguro de que quieres eliminar este piloto?')) {
      return;
    }

    try {
      const response = await del(`/admin/pilots/${pilotId}`);

      if (response.success) {
        await loadData();
      }
    } catch (error) {
      console.error('Error deleting pilot:', error);
    }
  };

  const getTeamName = (teamId: string) => {
    const team = teams.find(t => t.id === teamId);
    return team?.name || 'Sin equipo';
  };

  const getTeamColor = (teamId: string) => {
    const team = teams.find(t => t.id === teamId);
    return team?.colorHex || '#6B7280';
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
          <h1 className="text-2xl font-bold text-gray-900">Gestión de Pilotos</h1>
          <p className="text-gray-600">Administra la información de los pilotos</p>
        </div>
        <Button
          onClick={() => setShowCreateModal(true)}
          className="bg-iame-blue hover:bg-blue-700"
        >
          Registrar Piloto
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {pilots.length === 0 ? (
          <div className="col-span-full text-center py-12 text-gray-500">
            No hay pilotos registrados
          </div>
        ) : (
          pilots.map((pilot) => (
            <div key={pilot.id} className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="aspect-w-1 aspect-h-1">
                <img
                  src={pilot.photo || '/placeholder-pilot.jpg'}
                  alt={pilot.fullName}
                  className="w-full h-48 object-cover"
                />
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {pilot.fullName}
                  </h3>
                  <span className="text-2xl font-bold text-iame-blue">
                    #{pilot.number}
                  </span>
                </div>
                
                <div className="flex items-center mb-3">
                  <div 
                    className="w-3 h-3 rounded-full mr-2"
                    style={{ backgroundColor: getTeamColor(pilot.teamId) }}
                  />
                  <span className="text-sm text-gray-600">
                    {getTeamName(pilot.teamId)}
                  </span>
                </div>

                <div className="flex items-center justify-between mb-3">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    pilot.status === 'active' 
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {pilot.status === 'active' ? 'Activo' : 'Inactivo'}
                  </span>
                </div>

                {pilot.biography && (
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                    {pilot.biography}
                  </p>
                )}

                {pilot.achievements && pilot.achievements.length > 0 && (
                  <div className="mb-3">
                    <p className="text-xs text-gray-500 mb-1">Logros:</p>
                    <div className="flex flex-wrap gap-1">
                      {pilot.achievements.slice(0, 2).map((achievement, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800"
                        >
                          {achievement}
                        </span>
                      ))}
                      {pilot.achievements.length > 2 && (
                        <span className="text-xs text-gray-500">
                          +{pilot.achievements.length - 2} más
                        </span>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex justify-end space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditingPilot(pilot)}
                  >
                    Editar
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDeletePilot(pilot.id)}
                    className="text-red-600 border-red-300 hover:bg-red-50"
                  >
                    Eliminar
                  </Button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create Pilot Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Registrar Nuevo Piloto"
        size="xl"
      >
        <PilotForm
          teams={teams}
          onSubmit={handleCreatePilot}
          onCancel={() => setShowCreateModal(false)}
        />
      </Modal>

      {/* Edit Pilot Modal */}
      <Modal
        isOpen={!!editingPilot}
        onClose={() => setEditingPilot(null)}
        title="Editar Piloto"
        size="xl"
      >
        {editingPilot && (
          <PilotForm
            pilot={editingPilot}
            teams={teams}
            onSubmit={handleUpdatePilot}
            onCancel={() => setEditingPilot(null)}
          />
        )}
      </Modal>
    </div>
  );
}