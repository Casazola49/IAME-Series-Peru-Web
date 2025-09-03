'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Event, Track } from '@/lib/types';
import { useAuthenticatedApi } from '@/lib/hooks/useApi';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import EventForm from '@/components/admin/EventForm';

export default function EventsAdminPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const { get, post, put, delete: del } = useAuthenticatedApi();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [eventsResponse, tracksResponse] = await Promise.all([
        get('/events'),
        get('/tracks')
      ]);
      
      if (eventsResponse.success) {
        setEvents((eventsResponse.data as Event[]) || []);
      }
      if (tracksResponse.success) {
        setTracks((tracksResponse.data as Track[]) || []);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEvent = async (eventData: Omit<Event, 'id'>) => {
    try {
      const response = await post('/admin/events', eventData);

      if (response.success) {
        await loadData();
        setShowCreateModal(false);
      }
    } catch (error) {
      console.error('Error creating event:', error);
    }
  };

  const handleUpdateEvent = async (eventData: Event | Omit<Event, 'id'>) => {
    try {
      const response = await put(`/admin/events/${(eventData as Event).id}`, eventData);

      if (response.success) {
        await loadData();
        setEditingEvent(null);
      }
    } catch (error) {
      console.error('Error updating event:', error);
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    if (!confirm('¿Estás seguro de que quieres eliminar este evento?')) {
      return;
    }

    try {
      const response = await del(`/admin/events/${eventId}`);

      if (response.success) {
        await loadData();
      }
    } catch (error) {
      console.error('Error deleting event:', error);
    }
  };

  const getTrackName = (trackId: string) => {
    const track = tracks.find(t => t.id === trackId);
    return track?.name || 'Pista desconocida';
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('es-PE', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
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
          <h1 className="text-2xl font-bold text-gray-900">Gestión de Eventos</h1>
          <p className="text-gray-600">Administra los eventos de karting</p>
        </div>
        <Button
          onClick={() => setShowCreateModal(true)}
          className="bg-iame-blue hover:bg-blue-700"
        >
          Crear Evento
        </Button>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <ul className="divide-y divide-gray-200">
          {events.length === 0 ? (
            <li className="px-6 py-8 text-center text-gray-500">
              No hay eventos registrados
            </li>
          ) : (
            events.map((event) => (
              <li key={event.id} className="px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center">
                      <h3 className="text-lg font-medium text-gray-900">
                        {event.name}
                      </h3>
                      <span className={`ml-3 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        event.status === 'past' 
                          ? 'bg-gray-100 text-gray-800'
                          : event.status === 'future'
                          ? 'bg-blue-100 text-blue-800'
                          : event.status === 'confirmed'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {event.status === 'past' && 'Finalizado'}
                        {event.status === 'future' && 'Próximo'}
                        {event.status === 'confirmed' && 'Confirmado'}
                        {event.status === 'tbc' && 'Por confirmar'}
                      </span>
                    </div>
                    <div className="mt-1 text-sm text-gray-600">
                      <p>{formatDate(event.date)} • {getTrackName(event.trackId)}</p>
                      {event.description && (
                        <p className="mt-1">{event.description}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setEditingEvent(event)}
                    >
                      Editar
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteEvent(event.id)}
                      className="text-red-600 border-red-300 hover:bg-red-50"
                    >
                      Eliminar
                    </Button>
                  </div>
                </div>
              </li>
            ))
          )}
        </ul>
      </div>

      {/* Create Event Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Crear Nuevo Evento"
      >
        <EventForm
          tracks={tracks}
          onSubmit={handleCreateEvent}
          onCancel={() => setShowCreateModal(false)}
        />
      </Modal>

      {/* Edit Event Modal */}
      <Modal
        isOpen={!!editingEvent}
        onClose={() => setEditingEvent(null)}
        title="Editar Evento"
      >
        {editingEvent && (
          <EventForm
            event={editingEvent}
            tracks={tracks}
            onSubmit={handleUpdateEvent}
            onCancel={() => setEditingEvent(null)}
          />
        )}
      </Modal>
    </div>
  );
}