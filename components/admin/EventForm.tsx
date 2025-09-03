'use client';

import React, { useState } from 'react';
import { Event, Track } from '@/lib/types';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

interface EventFormProps {
  event?: Event;
  tracks: Track[];
  onSubmit: (event: Event | Omit<Event, 'id'>) => Promise<void>;
  onCancel: () => void;
}

export default function EventForm({ event, tracks, onSubmit, onCancel }: EventFormProps) {
  const [formData, setFormData] = useState({
    name: event?.name || '',
    date: event?.date ? new Date(event.date).toISOString().split('T')[0] : '',
    trackId: event?.trackId || '',
    status: event?.status || 'future' as const,
    description: event?.description || '',
    colorHex: event?.colorHex || '#0033A0'
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'El nombre del evento es requerido';
    }

    if (!formData.date) {
      newErrors.date = 'La fecha del evento es requerida';
    }

    if (!formData.trackId) {
      newErrors.trackId = 'Debes seleccionar una pista';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const eventData = {
        ...formData,
        date: new Date(formData.date),
        ...(event && { id: event.id })
      };

      await onSubmit(eventData as Event);
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Input
          label="Nombre del Evento"
          value={formData.name}
          onChange={(e) => handleChange('name', e.target.value)}
          error={errors.name}
          required
        />
      </div>

      <div>
        <Input
          type="date"
          label="Fecha del Evento"
          value={formData.date}
          onChange={(e) => handleChange('date', e.target.value)}
          error={errors.date}
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Pista
        </label>
        <select
          value={formData.trackId}
          onChange={(e) => handleChange('trackId', e.target.value)}
          className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-iame-blue focus:border-iame-blue ${
            errors.trackId ? 'border-red-300' : 'border-gray-300'
          }`}
          required
        >
          <option value="">Seleccionar pista</option>
          {tracks.map((track) => (
            <option key={track.id} value={track.id}>
              {track.name} - {track.location}
            </option>
          ))}
        </select>
        {errors.trackId && (
          <p className="mt-1 text-sm text-red-600">{errors.trackId}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Estado
        </label>
        <select
          value={formData.status}
          onChange={(e) => handleChange('status', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-iame-blue focus:border-iame-blue"
        >
          <option value="future">Próximo</option>
          <option value="confirmed">Confirmado</option>
          <option value="tbc">Por confirmar</option>
          <option value="past">Finalizado</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Descripción
        </label>
        <textarea
          value={formData.description}
          onChange={(e) => handleChange('description', e.target.value)}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-iame-blue focus:border-iame-blue"
          placeholder="Descripción opcional del evento"
        />
      </div>

      <div>
        <Input
          type="color"
          label="Color del Evento"
          value={formData.colorHex}
          onChange={(e) => handleChange('colorHex', e.target.value)}
        />
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={loading}
        >
          Cancelar
        </Button>
        <Button
          type="submit"
          disabled={loading}
          className="bg-iame-blue hover:bg-blue-700"
        >
          {loading ? 'Guardando...' : event ? 'Actualizar' : 'Crear'} Evento
        </Button>
      </div>
    </form>
  );
}