'use client';

import React, { useState, useEffect } from 'react';
import { Track } from '@/lib/types';
import { useAuthenticatedApi } from '@/lib/hooks/useApi';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import TrackForm from '@/components/admin/TrackForm';

export default function TracksAdminPage() {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingTrack, setEditingTrack] = useState<Track | null>(null);
  const { get, post, put, delete: del } = useAuthenticatedApi();

  useEffect(() => {
    loadTracks();
  }, []);

  const loadTracks = async () => {
    try {
      setLoading(true);
      const response = await get('/tracks');
      
      if (response.success) {
        setTracks((response.data as Track[]) || []);
      }
    } catch (error) {
      console.error('Error loading tracks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTrack = async (trackData: Omit<Track, 'id'>) => {
    try {
      const response = await post('/admin/tracks', trackData);

      if (response.success) {
        await loadTracks();
        setShowCreateModal(false);
      }
    } catch (error) {
      console.error('Error creating track:', error);
    }
  };

  const handleUpdateTrack = async (trackData: Track | Omit<Track, 'id'>) => {
    try {
      const response = await put(`/admin/tracks/${(trackData as Track).id}`, trackData);

      if (response.success) {
        await loadTracks();
        setEditingTrack(null);
      }
    } catch (error) {
      console.error('Error updating track:', error);
    }
  };

  const handleDeleteTrack = async (trackId: string) => {
    if (!confirm('¿Estás seguro de que quieres eliminar esta pista?')) {
      return;
    }

    try {
      const response = await del(`/admin/tracks/${trackId}`);

      if (response.success) {
        await loadTracks();
      }
    } catch (error) {
      console.error('Error deleting track:', error);
    }
  };

  const formatLength = (length: number) => {
    return `${length.toLocaleString()} m`;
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
          <h1 className="text-2xl font-bold text-gray-900">Gestión de Pistas</h1>
          <p className="text-gray-600">Administra la información de los circuitos</p>
        </div>
        <Button
          onClick={() => setShowCreateModal(true)}
          className="bg-iame-blue hover:bg-blue-700"
        >
          Crear Pista
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tracks.length === 0 ? (
          <div className="col-span-full text-center py-12 text-gray-500">
            No hay pistas registradas
          </div>
        ) : (
          tracks.map((track) => (
            <div key={track.id} className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="aspect-w-16 aspect-h-9">
                <img
                  src={track.layoutImage || '/placeholder-track.jpg'}
                  alt={track.name}
                  className="w-full h-48 object-cover"
                />
              </div>
              <div className="p-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-1">
                  {track.name}
                </h3>
                <p className="text-sm text-gray-600 mb-3">
                  📍 {track.location}
                </p>

                <div className="grid grid-cols-2 gap-4 mb-3">
                  <div>
                    <p className="text-xs text-gray-500">Longitud</p>
                    <p className="text-sm font-medium">{formatLength(track.length)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Curvas</p>
                    <p className="text-sm font-medium">{track.turns}</p>
                  </div>
                </div>

                {track.lapRecord && (
                  <div className="mb-3 p-2 bg-yellow-50 rounded">
                    <p className="text-xs text-gray-500">Récord de vuelta</p>
                    <p className="text-sm font-medium">{track.lapRecord.time}</p>
                  </div>
                )}

                {track.description && (
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                    {track.description}
                  </p>
                )}

                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    {track.model3dUrl && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                        🎯 Modelo 3D
                      </span>
                    )}
                    {track.gallery && track.gallery.length > 0 && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                        📸 {track.gallery.length} fotos
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex justify-end space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditingTrack(track)}
                  >
                    Editar
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDeleteTrack(track.id)}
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

      {/* Create Track Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Crear Nueva Pista"
        size="xl"
      >
        <TrackForm
          onSubmit={handleCreateTrack}
          onCancel={() => setShowCreateModal(false)}
        />
      </Modal>

      {/* Edit Track Modal */}
      <Modal
        isOpen={!!editingTrack}
        onClose={() => setEditingTrack(null)}
        title="Editar Pista"
        size="xl"
      >
        {editingTrack && (
          <TrackForm
            track={editingTrack}
            onSubmit={handleUpdateTrack}
            onCancel={() => setEditingTrack(null)}
          />
        )}
      </Modal>
    </div>
  );
}